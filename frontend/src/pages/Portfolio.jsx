import React from "react";
import { store } from "../lib/store.js";
import {
  active, renewals, needsUpdate, ragOf, compliance, proj, band, kmoney, sum, fdate, money, daysTo, daysSince, TODAY, parse, rname,
  marginOf, onbStatus, acctNames,
} from "../lib/core.js";
import { remindRenewal, postUpdate, escalateNc, govSent, csatSend } from "../lib/actions.js";
import { Panel, Table, Pill, Toolbar, Empty, Pyramid, FilterSelect, AccountSelect, fState, filterRows, stop } from "../components/ui.jsx";

export function Accounts() {
  const S = store.S;
  return (
    <Panel title="Accounts">
      <Toolbar fkey="accounts" acctField={false} />
      <Table ent="accounts" rows={filterRows("accounts", S.accounts, null)} cols={[
        { l: "Customer name", f: (a) => <b>{a.name}</b> }, { l: "Customer address", k: "address" }, { l: "DU name", k: "du" }, { l: "Customer manager", k: "custManager" },
        { l: "Active resources", num: 1, f: (a) => active().filter((r) => r.customer === a.name).length },
        { l: "Active SOWs", num: 1, f: (a) => S.projects.filter((p) => p.customer === a.name && p.status === "Active").length },
        { l: "Funding", num: 1, f: (a) => kmoney(sum(S.projects.filter((p) => p.customer === a.name && p.status === "Active"), (p) => p.funding)) },
        { l: "Google Drive", f: (a) => (a.drive ? <a href={a.drive} target="_blank" rel="noopener noreferrer" onClick={stop}>Open folder</a> : "—") },
      ]} />
    </Panel>
  );
}

export function Projects() {
  const S = store.S, cfg = S.config;
  const ren = renewals(), nc = S.projects.filter(needsUpdate), c = compliance();
  const rows = filterRows("projects", S.projects, "customer");
  return (
    <>
      <div className="grid g2">
        <Panel title="Renewal reminders" hint={`Ending within ${cfg.renewalWindow} days`}>
          {ren.length ? <Table rows={ren} cols={[
            { l: "SOW", f: (p) => <b>{p.sow}</b> },
            { l: "Ends", nw: 1, f: (p) => <>{fdate(p.end)} <span className="muted">({daysTo(p.end)}d)</span></> },
            { l: "", f: (p) => <button className="btn sm" onClick={() => remindRenewal(p.id)}>Send reminder</button> },
          ]} /> : <Empty>No SOWs end in the next {cfg.renewalWindow} days.</Empty>}
        </Panel>
        <Panel title="7-day update compliance" hint={`${c.ok} of ${c.total} compliant (${c.pct}%)`}>
          {nc.length ? <Table rows={nc} cols={[
            { l: "Project", f: (p) => <><b>{p.sow}</b><div className="muted">PM {p.pm}, EM {p.em}</div></> },
            { l: "Last update", nw: 1, f: (p) => <span style={{ color: "var(--red)" }}>{daysSince(p.lastUpdate)} days ago</span> },
            { l: "", nw: 1, f: (p) => <><button className="btn sm" onClick={() => postUpdate(p.id)}>Record update</button> <button className="btn sm danger" onClick={() => escalateNc(p.id)}>Escalate</button></> },
          ]} /> : <Empty>All Managed Service and T&amp;M projects updated in the last 7 days.</Empty>}
        </Panel>
      </div>
      <Panel title="Projects & SOWs">
        <Toolbar fkey="projects" />
        <Table ent="projects" rows={rows} cols={[
          { l: "SOW name", f: (p) => <><b>{p.sow}</b><div className="muted">{p.customer}</div></> },
          { l: "Type", f: (p) => <span className="tag">{p.type}</span> },
          { l: "Start", nw: 1, f: (p) => fdate(p.start) }, { l: "End", nw: 1, f: (p) => fdate(p.end) },
          { l: "Hrs/day", num: 1, k: "hpd" }, { l: "Est. effort", num: 1, nw: 1, f: (p) => Number(p.effort).toLocaleString() + " h" },
          { l: "Funding", num: 1, f: (p) => money(p.funding) },
          { l: "Burn vs. time", f: (p) => {
            const b = p.funding ? (p.burned / p.funding) * 100 : 0;
            const el = Math.min(100, Math.max(0, ((TODAY - parse(p.start)) / (parse(p.end) - parse(p.start))) * 100));
            return <><div className="bar" title={`Consumed ${Math.round(b)}%, time elapsed ${Math.round(el)}%`}><i className={b > el + 10 ? "over" : ""} style={{ width: Math.min(100, b) + "%" }} /><b style={{ left: el + "%" }} /></div><div className="barlbl">{Math.round(b)}% used, {Math.round(el)}% time</div></>;
          } },
          { l: "Short closure", num: 1, f: (p) => (p.shortClosure ? money(p.shortClosure) : "—") },
          { l: "Resources", num: 1, f: (p) => active().filter((r) => r.projectId === p.id).length },
          { l: "RAG", f: (p) => <Pill r={ragOf(p)} /> }, { l: "Opportunity ID", k: "oppId", nw: 1 },
          { l: "Status", f: (p) => <>{p.status}<div className="muted" style={{ maxWidth: 220 }}>{p.statusNote || ""}</div></> },
        ]} />
      </Panel>
    </>
  );
}

export function Resources() {
  const S = store.S, f = fState("resources");
  let rows = filterRows("resources", S.resources, "customer");
  if (f.x) rows = rows.filter((r) => (f.x === "Active" || f.x === "Inactive" ? r.status === f.x : r.empType === f.x || (proj(r.projectId) || {}).type === f.x));
  const extra = <FilterSelect fkey="resources" all="Everyone" options={["Active", "Inactive", "FTE", "CTC", "Managed Service", "Managed Capacity", "T&M", "Investment"]} />;
  return (
    <Panel title="Resources">
      <Toolbar fkey="resources" addLabel="Allocate resource" extra={extra} />
      <Table ent="resources" rows={rows} cols={[
        { l: "Resource", f: (r) => <><b>{rname(r)}</b><div className="muted">{r.empId}, {r.role}</div></> },
        { l: "Customer", f: (r) => <>{r.customer}<div className="muted">{(proj(r.projectId) || {}).sow || ""}</div></> },
        { l: "Grade", k: "grade" }, { l: "Type", f: (r) => <span className="tag">{(proj(r.projectId) || {}).type || ""}</span> },
        { l: "Emp.", k: "empType" }, { l: "Location", k: "location" },
        { l: "Bill / cost", num: 1, nw: 1, f: (r) => `$${r.billRate} / $${r.costRate}` },
        { l: "Margin", num: 1, f: (r) => { const m = marginOf(r); return m == null ? <span className="muted">n/a</span> : m + "%"; } },
        { l: "Onboarding", nw: 1, f: (r) => { const s = onbStatus(r); return s === "Complete" ? <span className="muted">Complete</span> : <span style={{ color: "var(--amber)" }}>{s}</span>; } },
        { l: "Status", nw: 1, f: (r) => r.status === "Active" ? <Pill r="Green" label="Active" /> : <><span className="pill plain">Inactive</span>{r.offboarded !== "Yes" && <div style={{ color: "var(--red)", fontSize: 12 }}>Offboarding pending</div>}</> },
        { l: "Service line", f: (r) => <span className="muted">{r.serviceLine}</span> },
      ]} />
    </Panel>
  );
}

export function Governance() {
  const S = store.S;
  const lastCsat = (a) => S.csat.filter((c) => c.account === a.name).sort((x, y) => y.date.localeCompare(x.date))[0];
  const Card = (a, k, lbl, lim) => {
    const n = daysSince(a[k]), over = n == null || n > lim;
    return (
      <div>
        <div className="muted" style={{ fontSize: 12.5 }}>{lbl}</div>
        <div style={{ fontWeight: 650, color: over ? "var(--red)" : "inherit" }}>{a[k] ? fdate(a[k]) : "Never"}</div>
        <div className="muted" style={{ fontSize: 12 }}>{n == null ? "" : n + " days ago"}{over ? ", overdue" : ""}</div>
        <button className="btn sm" style={{ marginTop: 6 }} onClick={() => govSent(a.id, k)}>Mark {lbl.split(" ")[0]} done today</button>
      </div>
    );
  };
  return (
    <>
      {S.accounts.map((a) => {
        const c = lastCsat(a);
        return (
          <Panel key={a.id} title={a.name} hint="Weekly, monthly and quarterly cadence">
            <div className="gov">
              {Card(a, "wsr", "WSR last sent", 7)}{Card(a, "msr", "MSR last sent", 31)}{Card(a, "qbr", "QBR last done", 92)}
              <div>
                <div className="muted" style={{ fontSize: 12.5 }}>Latest CSAT</div>
                <div style={{ fontWeight: 650 }}>{c ? c.score + " / 5" : "No survey"}</div>
                <div className="muted" style={{ fontSize: 12 }}>{c ? fdate(c.date) + ", " + c.respondent : ""}</div>
                <button className="btn sm" style={{ marginTop: 6 }} onClick={() => csatSend(a.id)}>Dispatch CSAT survey</button>
              </div>
            </div>
          </Panel>
        );
      })}
      <Panel title="CSAT history and improvement actions">
        <Toolbar fkey="csat" />
        <Table ent="csat" rows={filterRows("csat", S.csat, "account").sort((x, y) => y.date.localeCompare(x.date))} cols={[
          { l: "Account", k: "account" }, { l: "Date", nw: 1, f: (c) => fdate(c.date) }, { l: "Respondent", k: "respondent" },
          { l: "Score", num: 1, f: (c) => <b>{c.score}</b> }, { l: "Feedback", k: "feedback" }, { l: "Action items", k: "actions" }, { l: "Action status", k: "actionStatus" },
        ]} />
      </Panel>
      <Panel title="Customer stakeholder directory">
        <Toolbar fkey="stakeholders" />
        <Table ent="stakeholders" rows={filterRows("stakeholders", S.stakeholders, "account")} cols={[
          { l: "Name", f: (s) => <b>{s.name}</b> }, { l: "Account", k: "account" }, { l: "Title", k: "title" }, { l: "Role", k: "role" }, { l: "Email", k: "email" }, { l: "Phone", k: "phone", nw: 1 },
        ]} />
      </Panel>
    </>
  );
}

export function PyramidPage() {
  const S = store.S, f = fState("pyramid");
  const acct = f.acct || S.accounts[0].name;
  const rs = active().filter((r) => r.customer === acct);
  const pyr = ["Senior", "Mid", "Junior"].map((b) => [b, rs.filter((r) => band(r.grade) === b).length]);
  const ems = rs.filter((r) => /Engagement Manager/.test(r.role));
  const sls = [...new Set(rs.map((r) => r.serviceLine))];
  const projs = S.projects.filter((p) => p.customer === acct && p.status === "Active");
  const slLeader = (sl) => { const s = S.serviceLines.find((x) => x.name === sl); return (s ? s.leaders.split(";")[0] : sl).replace(/\s*\(.*$/, ""); };
  const all = S.accounts.map((a) => { const x = active().filter((r) => r.customer === a.name); return { a, s: x.filter((r) => band(r.grade) === "Senior").length, m: x.filter((r) => band(r.grade) === "Mid").length, j: x.filter((r) => band(r.grade) === "Junior").length }; });
  return (
    <>
      <div className="toolbar panel" style={{ marginBottom: 18 }}><AccountSelect fkey="pyramid" value={acct} /><span className="muted">Showing the structure for this account</span></div>
      <div className="grid g2">
        <Panel title="Resource pyramid" hint={acct}><div className="body"><Pyramid pyr={pyr} /></div></Panel>
        <Panel title="Account hierarchy" hint="DU and SL leaders to delivery team">
          <div className="body"><div className="tree"><ul><li><span className="node"><b>{S.config.duLeader}</b><span className="r">DU Leader</span></span>
            <ul>
              {sls.map((sl) => <li key={sl}><span className="node"><b>{slLeader(sl)}</b><span className="r">SL Leader, {sl}</span></span></li>)}
              {ems.length ? ems.map((em) => (
                <li key={em.id}><span className="node"><b>{rname(em)}</b><span className="r">Engagement Manager</span></span>
                  <ul>{projs.map((p) => (
                    <li key={p.id}><span className="node"><b>{p.pm}</b><span className="r">PM, {p.sow}</span></span>
                      <ul>{rs.filter((r) => r.projectId === p.id && rname(r) !== p.pm && r !== em).map((r) => <li key={r.id}><span className="node">{rname(r)}<span className="r">{r.role}, {r.grade}</span></span></li>)}</ul>
                    </li>))}
                  </ul>
                </li>)) : <li className="muted">No engagement manager tagged</li>}
            </ul></li></ul></div></div>
        </Panel>
      </div>
      <Panel title="Pyramid by account">
        <Table rows={all} cols={[
          { l: "Account", f: (x) => <b>{x.a.name}</b> }, { l: "Senior", num: 1, f: (x) => x.s }, { l: "Mid", num: 1, f: (x) => x.m }, { l: "Junior", num: 1, f: (x) => x.j },
          { l: "Junior share", num: 1, f: (x) => { const t = x.s + x.m + x.j; return t ? Math.round((x.j / t) * 100) + "%" : "—"; } },
          { l: "Shape", f: (x) => x.s > x.j ? <Pill r="Red" label="Inverted" /> : x.j >= x.m ? <Pill r="Green" label="Healthy" /> : <Pill r="Amber" label="Diamond" /> },
        ]} />
      </Panel>
    </>
  );
}
