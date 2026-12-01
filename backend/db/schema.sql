CREATE TABLE IF NOT EXISTS settings (
  key        TEXT PRIMARY KEY,
  value      JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "accounts" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "address" TEXT,
  "du" TEXT,
  "drive" TEXT,
  "cust_manager" TEXT,
  "domain" TEXT,
  "wsr" DATE,
  "msr" DATE,
  "qbr" DATE,
  "status" TEXT,
  "steps" JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "service_lines" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "leaders" TEXT,
  "emails" TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "holidays" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "customer" TEXT,
  "name" TEXT,
  "date" DATE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "projects" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "customer" TEXT,
  "sow" TEXT,
  "type" TEXT,
  "start" DATE,
  "end" DATE,
  "hpd" NUMERIC,
  "effort" NUMERIC,
  "opp_id" TEXT,
  "status" TEXT,
  "funding" NUMERIC,
  "burned" NUMERIC,
  "short_closure" NUMERIC,
  "pm" TEXT,
  "em" TEXT,
  "last_update" DATE,
  "cost_var" NUMERIC,
  "sched_var" NUMERIC,
  "scope_var" NUMERIC,
  "margin_var" NUMERIC,
  "rag_override" TEXT,
  "status_note" TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "resources" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "emp_id" TEXT,
  "first" TEXT,
  "last" TEXT,
  "emp_type" TEXT,
  "grade" TEXT,
  "location" TEXT,
  "jade_email" TEXT,
  "phone" TEXT,
  "emergency_contact" TEXT,
  "address" TEXT,
  "portfolio" TEXT,
  "du_leader" TEXT,
  "customer" TEXT,
  "project_id" TEXT,
  "role" TEXT,
  "proj_start" DATE,
  "proj_end" DATE,
  "status" TEXT,
  "service_line" TEXT,
  "supervisor" TEXT,
  "customer_manager" TEXT,
  "cost_rate" NUMERIC,
  "bill_rate" NUMERIC,
  "jade_t_a" TEXT,
  "vendor" TEXT,
  "it_exp_join" NUMERIC,
  "rel_exp_join" NUMERIC,
  "customer_emp_id" TEXT,
  "cust_email" TEXT,
  "customer_asset" TEXT,
  "rating" NUMERIC,
  "feedback" TEXT,
  "release_reason" TEXT,
  "release_date" DATE,
  "offboarded" TEXT,
  "onb" JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "trainings" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "customer" TEXT,
  "name" TEXT,
  "source" TEXT,
  "due_days" NUMERIC,
  "def" TEXT,
  "alloc_all" BOOLEAN,
  "realloc" BOOLEAN,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "training_assignments" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "resource_id" TEXT,
  "training_id" TEXT,
  "assigned" DATE,
  "due" DATE,
  "status" TEXT,
  "completed_on" DATE,
  "refresher" BOOLEAN,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "escalations" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "account" TEXT,
  "title" TEXT,
  "severity" TEXT,
  "raised_by" TEXT,
  "date" DATE,
  "owner" TEXT,
  "status" TEXT,
  "actions" TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "raid_items" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "account" TEXT,
  "type" TEXT,
  "desc" TEXT,
  "impact" TEXT,
  "owner" TEXT,
  "due" DATE,
  "status" TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "demand" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "account" TEXT,
  "role" TEXT,
  "skill" TEXT,
  "requested" DATE,
  "months" NUMERIC,
  "monthly_rev" NUMERIC,
  "status" TEXT,
  "lost_reason" TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "gd_programs" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "category" TEXT,
  "name" TEXT,
  "objective" TEXT,
  "team" TEXT,
  "target" TEXT,
  "rag" TEXT,
  "risks" TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "account_initiatives" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "account" TEXT,
  "name" TEXT,
  "owner" TEXT,
  "status" TEXT,
  "rag" TEXT,
  "link" TEXT,
  "target" DATE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "csat" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "account" TEXT,
  "date" DATE,
  "respondent" TEXT,
  "score" NUMERIC,
  "feedback" TEXT,
  "actions" TEXT,
  "action_status" TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "stakeholders" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "account" TEXT,
  "name" TEXT,
  "title" TEXT,
  "role" TEXT,
  "email" TEXT,
  "phone" TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "mail_log" (
  id         TEXT PRIMARY KEY,
  position   INTEGER NOT NULL DEFAULT 0,
  "dir" TEXT,
  "date" DATE,
  "to" TEXT,
  "subject" TEXT,
  "body" TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "idx_projects_customer" ON "projects" ("customer");

CREATE INDEX IF NOT EXISTS "idx_resources_customer" ON "resources" ("customer");

CREATE INDEX IF NOT EXISTS "idx_resources_project_id" ON "resources" ("project_id");

CREATE INDEX IF NOT EXISTS "idx_resources_status" ON "resources" ("status");

CREATE INDEX IF NOT EXISTS "idx_holidays_customer" ON "holidays" ("customer");

CREATE INDEX IF NOT EXISTS "idx_trainings_customer" ON "trainings" ("customer");

CREATE INDEX IF NOT EXISTS "idx_training_assignments_resource_id" ON "training_assignments" ("resource_id");

CREATE INDEX IF NOT EXISTS "idx_escalations_account" ON "escalations" ("account");

CREATE INDEX IF NOT EXISTS "idx_raid_items_account" ON "raid_items" ("account");

CREATE INDEX IF NOT EXISTS "idx_demand_account" ON "demand" ("account");

CREATE INDEX IF NOT EXISTS "idx_csat_account" ON "csat" ("account");

CREATE INDEX IF NOT EXISTS "idx_stakeholders_account" ON "stakeholders" ("account");

CREATE INDEX IF NOT EXISTS "idx_account_initiatives_account" ON "account_initiatives" ("account");
