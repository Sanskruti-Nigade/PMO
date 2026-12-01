const path = require("path");
// .env lives at the project root (PMO/.env); a backend/.env is used only if the root one is absent.
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, "..", ".env") });
dotenv.config({ path: path.join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { createAuth, configCheck, empTableSql } = require("./auth");
const { Pool, types } = require("pg");
const { TABLES, ddl } = require("./db/schema");

// Return DATE as 'YYYY-MM-DD' (no timezone shifting) and NUMERIC as numbers.
types.setTypeParser(1082, (v) => v);
types.setTypeParser(1700, (v) => Number(v));

// Credentials come only from the environment (.env locally, real env vars in prod).
// Accepts DB_HOST/DB_PORT/DB_NAME/DB_USER/DB_PASSWORD (preferred) or the standard PG* names, or DATABASE_URL.
const env = process.env;
const cfg = {
  host: env.DB_HOST || env.PGHOST,
  port: Number(env.DB_PORT || env.PGPORT) || 5432,
  database: env.DB_NAME || env.PGDATABASE,
  user: env.DB_USER || env.PGUSER,
  password: env.DB_PASSWORD || env.PGPASSWORD,
};
if (!env.DATABASE_URL) {
  const missing = Object.entries({ DB_HOST: cfg.host, DB_NAME: cfg.database, DB_USER: cfg.user, DB_PASSWORD: cfg.password }).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) {
    console.error("Missing environment variables: " + missing.join(", ") + ". Copy .env.example to .env and fill it in.");
    process.exit(1);
  }
}
const ssl = env.PGSSL === "true" || env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined;
const pool = new Pool(env.DATABASE_URL ? { connectionString: env.DATABASE_URL, ssl } : { ...cfg, ssl });

const app = express();
app.use(express.json({ limit: "5mb" }));
// Frontend is a separate app; allow it to call this API (comma-separated origins in CORS_ORIGIN, default any).
app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : false, credentials: true }));
app.use(cookieParser());

// ---- authentication: Google sign-in checked against the employee master table ----
const auth = createAuth(pool);
app.use("/api/auth", auth.router);
app.get("/api/health", (req, res) => pool.query("SELECT 1").then(() => res.json({ ok: true })).catch(() => res.status(500).json({ ok: false })));
app.use("/api", auth.requireAuth); // everything below needs a signed-in, active employee

const wrap = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: "Server error" }); });

// ---- workforce numbers straight from the employee master table ----
// Optional EMP_BU_FILTER (e.g. "HiTech Software and Platform") limits to one bu_assignment.
app.get("/api/workforce", wrap(async (req, res) => {
  const bu = process.env.EMP_BU_FILTER || "";
  const where = `upper(trim(active)) = 'Y'` + (bu ? ` AND bu_assignment ILIKE $1` : "");
  const args = bu ? [bu] : [];
  const group = async (col, fallback) => (await pool.query(
    `SELECT coalesce(nullif(trim(${col}), ''), '${fallback}') AS k, count(*)::int AS n FROM ${empTableSql} WHERE ${where} GROUP BY 1 ORDER BY 2 DESC`, args)).rows;
  const [total, byType, byGrade, byServiceLine] = await Promise.all([
    pool.query(`SELECT count(*)::int AS n FROM ${empTableSql} WHERE ${where}`, args).then((r) => r.rows[0].n),
    group("emp_type", "Unknown"), group("grade", "Unknown"), group("bu_service_line", "Unassigned"),
  ]);
  res.json({ total, byType, byGrade, byServiceLine, filter: bu });
}));

// ---- row <-> record mapping ----
function toRow(t, rec) {
  return t.fields.map((f) => {
    const v = rec[f.k];
    if (f.type === "j") return JSON.stringify(v == null ? (f.k === "steps" ? [] : {}) : v);
    if (f.type === "b") return !!v;
    if (v === "" || v == null) return null;
    if (f.type === "n") { const n = Number(v); return Number.isFinite(n) ? n : null; }
    return String(v);
  });
}
function fromRow(t, row) {
  const rec = { id: row.id };
  for (const f of t.fields) {
    const v = row[f.col];
    rec[f.k] = f.type === "j" || f.type === "b" ? v : v == null ? "" : v;
  }
  return rec;
}

// ---- API ----
// GET whole workspace (the UI keeps state in memory and syncs per collection).
app.get("/api/state", wrap(async (req, res) => {
  const cfg = await pool.query("SELECT value FROM settings WHERE key='config'");
  if (!cfg.rowCount) return res.json({ seeded: false });
  const state = { v: 1, config: cfg.rows[0].value };
  for (const t of Object.values(TABLES)) {
    const r = await pool.query(`SELECT * FROM "${t.table}" ORDER BY position, id`);
    state[t.key] = r.rows.map((row) => fromRow(t, row));
  }
  res.json({ seeded: true, state });
}));

// Replace one collection atomically: upsert everything sent, delete what is missing.
app.put("/api/state/:key", wrap(async (req, res) => {
  const { key } = req.params;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    if (key === "config") {
      if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) throw Object.assign(new Error("config must be an object"), { status: 400 });
      await client.query(
        `INSERT INTO settings(key,value) VALUES('config',$1) ON CONFLICT (key) DO UPDATE SET value=$1, updated_at=now()`,
        [JSON.stringify(req.body)]
      );
    } else {
      const t = TABLES[key];
      if (!t) throw Object.assign(new Error("Unknown collection"), { status: 404 });
      if (!Array.isArray(req.body)) throw Object.assign(new Error("Body must be an array"), { status: 400 });
      const cols = ["id", "position", ...t.fields.map((f) => f.col)];
      const sql = `INSERT INTO "${t.table}" (${cols.map((c) => `"${c}"`).join(",")}, updated_at)
        VALUES (${cols.map((_, i) => "$" + (i + 1)).join(",")}, now())
        ON CONFLICT (id) DO UPDATE SET ${cols.slice(1).map((c) => `"${c}"=EXCLUDED."${c}"`).join(",")}, updated_at=now()`;
      const ids = [];
      for (let i = 0; i < req.body.length; i++) {
        const rec = req.body[i];
        if (!rec || !rec.id) throw Object.assign(new Error("Every record needs an id"), { status: 400 });
        ids.push(String(rec.id));
        await client.query(sql, [String(rec.id), i, ...toRow(t, rec)]);
      }
      await client.query(`DELETE FROM "${t.table}" WHERE NOT (id = ANY($1::text[]))`, [ids]);
    }
    await client.query("COMMIT");
    res.json({ ok: true });
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    if (e.status) return res.status(e.status).json({ error: e.message });
    throw e;
  } finally {
    client.release();
  }
}));


async function migrate() { await pool.query(ddl()); }

if (require.main === module) {
  migrate()
    .then(() => {
      const port = Number(process.env.PORT) || 3000;
      const miss = configCheck();
      if (miss.length) console.warn("WARNING: sign-in disabled until these are set in .env: " + miss.join(", "));
      app.listen(port, () => console.log(`Global Delivery Management API on http://localhost:${port}`));
    })
    .catch((e) => { console.error("Database setup failed:", e.message); process.exit(1); });
}
module.exports = { app, pool, migrate };
