// Google sign-in, authorised against the employee master table.
// Flow: browser gets a Google ID token -> POST /api/auth/google -> we verify it with Google,
// look the verified email up in the employee table (must be active) -> signed httpOnly session cookie.
const express = require("express");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

const env = process.env;
const COOKIE = "gdm_session";
const MAX_AGE_MS = (Number(env.SESSION_HOURS) || 8) * 3600 * 1000;

// Employee table (optionally schema-qualified), e.g. EMP_TABLE=public.jadenova_employee_master
const EMP_TABLE = env.EMP_TABLE || "jadenova_employee_master";
if (!/^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)?$/.test(EMP_TABLE)) throw new Error("EMP_TABLE contains invalid characters");
const empTableSql = EMP_TABLE.split(".").map((p) => `"${p}"`).join(".");

// AUTH_MODE=google (verified Google identity) or email (employee-table check only, NO proof of identity: local use only).
// Defaults to google when GOOGLE_CLIENT_ID is set, otherwise email.
const mode = () => env.AUTH_MODE || (env.GOOGLE_CLIENT_ID ? "google" : "email");
function configCheck() {
  return [...(mode() === "google" ? ["GOOGLE_CLIENT_ID"] : []), "SESSION_SECRET"].filter((k) => !env[k]);
}

function createAuth(pool) {
  const router = express.Router();
  const google = new OAuth2Client(env.GOOGLE_CLIENT_ID);

  const publicUser = (e) => ({
    employeeId: e.employee_id, name: e.full_name || [e.first_name, e.last_name].filter(Boolean).join(" "),
    email: e.email, role: e.role, title: e.title, picture: e.picture_url || "",
  });

  async function findEmployee(email) {
    const r = await pool.query(
      `SELECT employee_id, first_name, last_name, full_name, email, role, title, picture_url
         FROM ${empTableSql}
        WHERE lower(email) = lower($1) AND upper(trim(active)) = 'Y'
        LIMIT 1`,
      [email]
    );
    return r.rows[0] || null;
  }

  const sign = (e) => jwt.sign({ sub: e.employee_id, email: e.email }, env.SESSION_SECRET, { expiresIn: Math.floor(MAX_AGE_MS / 1000) });

  router.get("/config", (req, res) => {
    const missing = configCheck();
    if (missing.length) return res.status(503).json({ error: "Sign-in is not configured. Missing: " + missing.join(", ") });
    res.json({ mode: mode(), clientId: env.GOOGLE_CLIENT_ID || "" });
  });

  router.post("/email", async (req, res) => {
    if (mode() !== "email" || env.NODE_ENV === "production") return res.status(403).json({ error: "Email sign-in is disabled." });
    if (configCheck().length) return res.status(503).json({ error: "Sign-in is not configured on the server." });
    try {
      const email = String(req.body.email || "").trim();
      const emp = email && (await findEmployee(email));
      if (!emp) return res.status(403).json({ error: "That email is not an active employee in the employee master." });
      res.cookie(COOKIE, sign(emp), { httpOnly: true, sameSite: "lax", maxAge: MAX_AGE_MS });
      res.json({ user: publicUser(emp) });
    } catch (e) { console.error(e); res.status(500).json({ error: "Server error" }); }
  });

  router.post("/google", async (req, res) => {
    if (configCheck().length) return res.status(503).json({ error: "Sign-in is not configured on the server." });
    try {
      const ticket = await google.verifyIdToken({ idToken: String(req.body.credential || ""), audience: env.GOOGLE_CLIENT_ID });
      const p = ticket.getPayload();
      if (!p.email || !p.email_verified) return res.status(403).json({ error: "Your Google email is not verified." });
      const emp = await findEmployee(p.email);
      if (!emp) return res.status(403).json({ error: `${p.email} is not an active employee in the employee master.` });
      res.cookie(COOKIE, sign(emp), { httpOnly: true, sameSite: "lax", secure: env.NODE_ENV === "production", maxAge: MAX_AGE_MS });
      res.json({ user: publicUser(emp) });
    } catch (e) {
      if (/token|audience|signature|expired|Wrong/i.test(e.message || "")) return res.status(401).json({ error: "Google sign-in could not be verified." });
      console.error(e);
      res.status(500).json({ error: "Server error" });
    }
  });

  // Current session. Re-checks the table each time so deactivated employees lose access immediately.
  router.get("/me", async (req, res) => {
    try {
      const t = req.cookies[COOKIE];
      if (!t) return res.status(401).json({ error: "Not signed in" });
      const d = jwt.verify(t, env.SESSION_SECRET);
      const emp = await findEmployee(d.email);
      if (!emp) { res.clearCookie(COOKIE); return res.status(401).json({ error: "Not an active employee" }); }
      res.json({ user: publicUser(emp) });
    } catch (e) {
      res.clearCookie(COOKIE);
      res.status(401).json({ error: "Not signed in" });
    }
  });

  router.post("/logout", (req, res) => { res.clearCookie(COOKIE); res.json({ ok: true }); });

  // Guards every route registered after it.
  async function requireAuth(req, res, next) {
    try {
      const d = jwt.verify(req.cookies[COOKIE] || "", env.SESSION_SECRET);
      const emp = await findEmployee(d.email);
      if (!emp) return res.status(401).json({ error: "Not an active employee" });
      req.user = publicUser(emp);
      next();
    } catch (e) {
      res.status(401).json({ error: "Not signed in" });
    }
  }
  return { router, requireAuth };
}

module.exports = { createAuth, configCheck, empTableSql };
