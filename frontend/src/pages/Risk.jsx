import React from "react";
import { store } from "../lib/store.js";
import { fdate, daysSince, money, kmoney, sum } from "../lib/core.js";
import { openForm } from "../lib/actions.js";
import { Panel, Table, Toolbar, Pill, Ledger, HBars, filterRows, stop } from "../components/ui.jsx";

const sev = (v) => (v === "Critical" || v === "High" ? "Red" : v === "Medium" ? "Amber" : "Green");

export function Escalations() {
  const S = store.S;
  return (
    <Panel title="Account escalations">
      <Toolbar fkey="escalations" />
      <Table ent="escalations" rows={filterRows("escalations", S.escalations, "account")} cols={[
        { l: "Escalation", f: (e) => <b>{e.title}</b> }, { l: "Account", k: "account" },
        { l: "Severity", f: (e) => <Pill r={sev(e.severity)} label={e.severity} /> }, { l: "Raised by", k: "raisedBy" },
        { l: "Raised", nw: 1, f: (e) => <>{fdate(e.date)}<div className="muted">{daysSince(e.date)} days open</div></> },
        { l: "Owner", k: "owner" }, { l: "Status", k: "status" }, { l: "Actions", f: (e) => <span className="muted">{e.actions}</span> },
      ]} />
    </Panel>
  );
}

export function Raid() {
  const S = store.S;
  return (
    <Panel title="RAID tracker" hint="Risks, assumptions, issues and dependencies">
      <Toolbar fkey="raid" />
      <Table ent="raid" rows={filterRows("raid", S.raid, "account")} cols={[
        { l: "Type", f: (x) => <span className="tag">{x.type}</span> }, { l: "Description", f: (x) => <b>{x.desc}</b> }, { l: "Account", k: "account" },
        { l: "Impact", f: (x) => <Pill r={sev(x.impact)} label={x.impact} /> }, { l: "Owner", k: "owner" }, { l: "Due", nw: 1, f: (x) => fdate(x.due) }, { l: "Status", k: "status" },
      ]} />
    </Panel>
  );
}

export function Demand() {
  const S = store.S;
  const lost = S.demand.filter((x) => x.status === "Lost");
  const lv = (x) => (Number(x.monthlyRev) || 0) * (Number(x.months) || 0);
  const by = (k) => { const m = {}; lost.forEach((x) => (m[x[k]] = (m[x[k]] || 0) + lv(x))); return Object.entries(m).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ k, v, g: true, text: kmoney(v) })); };
  const none = <div className="body muted">No lost demand.</div>;
  const open = S.demand.filter((x) => x.status === "Open");
  const noop = () => {};
  return (
    <>
      <Ledger cols={3} items={[[kmoney(sum(lost, lv)), `Total revenue lost (${lost.length} demands)`, noop], [open.length, "Open demands", noop], [kmoney(sum(open, lv)), "Open pipeline value", noop]]} />
      <div className="grid g2">
        <Panel title="Revenue lost by reason">{by("lostReason").length ? <HBars cols="170px 1fr 70px" rows={by("lostReason")} /> : none}</Panel>
        <Panel title="Revenue lost by account">{by("account").length ? <HBars cols="170px 1fr 70px" rows={by("account")} /> : none}</Panel>
      </div>
      <Panel title="Demand log">
        <Toolbar fkey="demand" />
        <Table ent="demand" rows={filterRows("demand", S.demand, "account")} cols={[
          { l: "Role", f: (x) => <><b>{x.role}</b><div className="muted">{x.skill}</div></> }, { l: "Account", k: "account" },
          { l: "Requested", nw: 1, f: (x) => fdate(x.requested) }, { l: "Duration", num: 1, f: (x) => x.months + " mo" }, { l: "Monthly rev.", num: 1, f: (x) => money(x.monthlyRev) },
          { l: "Status", f: (x) => <Pill r={x.status === "Lost" ? "Red" : x.status === "Open" ? "Amber" : "Green"} label={x.status} /> },
          { l: "Loss reason", k: "lostReason" }, { l: "Revenue lost", num: 1, f: (x) => (x.status === "Lost" ? money(lv(x)) : "—") },
        ]} />
      </Panel>
    </>
  );
}

export function Initiatives() {
  const S = store.S;
  return (
    <>
      <Panel title="GD ongoing programs">
        <div className="toolbar"><span className="muted">Tracked by GD Head, {S.config.gdHead}</span><span className="sp" /><button className="btn pri" onClick={() => openForm("gdPrograms")}>Add program</button></div>
        <Table ent="gdPrograms" rows={S.gdPrograms} cols={[
          { l: "Initiative", f: (g) => <><div className="prog-cat">{g.category}</div><b>{g.name}</b></> }, { l: "Objective", k: "objective" },
          { l: "Team members", f: (g) => <span className="muted">{g.team}</span> },
          { l: "Target date", nw: 1, f: (g) => (/^\d{4}-/.test(g.target) ? fdate(g.target) : g.target) },
          { l: "RAG", f: (g) => <Pill r={g.rag} /> }, { l: "Key risks & blockers", f: (g) => <span className="muted">{g.risks}</span> },
        ]} />
      </Panel>
      <Panel title="Account initiatives" hint="AI rollout and margin improvement">
        <Toolbar fkey="acctInit" />
        <Table ent="acctInit" rows={filterRows("acctInit", S.acctInit, "account")} cols={[
          { l: "Account", k: "account" }, { l: "Initiative", f: (x) => <b>{x.name}</b> }, { l: "Owner", k: "owner" }, { l: "Current status", k: "status" },
          { l: "Target", nw: 1, f: (x) => fdate(x.target) }, { l: "RAG", f: (x) => <Pill r={x.rag} /> },
          { l: "Plan", f: (x) => (x.link ? <a href={x.link} target="_blank" rel="noopener noreferrer" onClick={stop}>Open sheet</a> : "—") },
        ]} />
      </Panel>
    </>
  );
}
