// Single source of truth for the database design.
// Each collection maps to one table. Column types: t=text, n=numeric, d=date, b=boolean, j=jsonb.
// JS keys are camelCase; columns are snake_case (derived automatically).
// Every table also gets: id TEXT PRIMARY KEY, position INT (preserves UI ordering), updated_at.

const T = "t", N = "n", D = "d", B = "b", J = "j";

const TABLES = {
  accounts: {
    table: "accounts",
    cols: { name: T, address: T, du: T, drive: T, custManager: T, domain: T, wsr: D, msr: D, qbr: D, status: T, steps: J },
  },
  serviceLines: {
    table: "service_lines",
    cols: { name: T, leaders: T, emails: T },
  },
  holidays: {
    table: "holidays",
    cols: { customer: T, name: T, date: D },
  },
  projects: {
    table: "projects",
    cols: {
      customer: T, sow: T, type: T, start: D, end: D, hpd: N, effort: N, oppId: T, status: T,
      funding: N, burned: N, shortClosure: N, pm: T, em: T, lastUpdate: D,
      costVar: N, schedVar: N, scopeVar: N, marginVar: N, ragOverride: T, statusNote: T,
    },
  },
  resources: {
    table: "resources",
    cols: {
      empId: T, first: T, last: T, empType: T, grade: T, location: T, jadeEmail: T, phone: T,
      emergencyContact: T, address: T, portfolio: T, duLeader: T, customer: T, projectId: T, role: T,
      projStart: D, projEnd: D, status: T, serviceLine: T, supervisor: T, customerManager: T,
      costRate: N, billRate: N, jadeTA: T, vendor: T, itExpJoin: N, relExpJoin: N,
      customerEmpId: T, custEmail: T, customerAsset: T, rating: N, feedback: T,
      releaseReason: T, releaseDate: D, offboarded: T, onb: J,
    },
  },
  trainings: {
    table: "trainings",
    cols: { customer: T, name: T, source: T, dueDays: N, def: T, allocAll: B, realloc: B },
  },
  assign: {
    table: "training_assignments",
    cols: { resourceId: T, trainingId: T, assigned: D, due: D, status: T, completedOn: D, refresher: B },
  },
  escalations: {
    table: "escalations",
    cols: { account: T, title: T, severity: T, raisedBy: T, date: D, owner: T, status: T, actions: T },
  },
  raid: {
    table: "raid_items",
    cols: { account: T, type: T, desc: T, impact: T, owner: T, due: D, status: T },
  },
  demand: {
    table: "demand",
    cols: { account: T, role: T, skill: T, requested: D, months: N, monthlyRev: N, status: T, lostReason: T },
  },
  gdPrograms: {
    table: "gd_programs",
    cols: { category: T, name: T, objective: T, team: T, target: T, rag: T, risks: T },
  },
  acctInit: {
    table: "account_initiatives",
    cols: { account: T, name: T, owner: T, status: T, rag: T, link: T, target: D },
  },
  csat: {
    table: "csat",
    cols: { account: T, date: D, respondent: T, score: N, feedback: T, actions: T, actionStatus: T },
  },
  stakeholders: {
    table: "stakeholders",
    cols: { account: T, name: T, title: T, role: T, email: T, phone: T },
  },
  mail: {
    table: "mail_log",
    cols: { dir: T, date: D, to: T, subject: T, body: T },
  },
};

const snake = (s) => s.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase());
const SQL_TYPE = { t: "TEXT", n: "NUMERIC", d: "DATE", b: "BOOLEAN", j: "JSONB" };

for (const [key, t] of Object.entries(TABLES)) {
  t.key = key;
  t.fields = Object.entries(t.cols).map(([k, type]) => ({ k, col: snake(k), type }));
}

function ddl() {
  const out = [
    `CREATE TABLE IF NOT EXISTS settings (
  key        TEXT PRIMARY KEY,
  value      JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);`,
  ];
  for (const t of Object.values(TABLES)) {
    const cols = t.fields.map((f) => `  "${f.col}" ${SQL_TYPE[f.type]}`).join(",\n");
    out.push(`CREATE TABLE IF NOT EXISTS "${t.table}" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
${cols},
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);`);
  }
  // Indexes for the lookups the UI does most (by customer / account / project)
  const idx = [
    ["projects", "customer"], ["resources", "customer"], ["resources", "project_id"], ["resources", "status"],
    ["holidays", "customer"], ["trainings", "customer"], ["training_assignments", "resource_id"],
    ["escalations", "account"], ["raid_items", "account"], ["demand", "account"], ["csat", "account"],
    ["stakeholders", "account"], ["account_initiatives", "account"],
  ];
  for (const [tb, c] of idx) out.push(`CREATE INDEX IF NOT EXISTS "idx_${tb}_${c}" ON "${tb}" ("${c}");`);
  return out.join("\n\n");
}

module.exports = { TABLES, ddl };
