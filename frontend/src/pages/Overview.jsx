import React, { useEffect, useState } from "react";
import { store, api } from "../lib/store.js";
import {
  active, renewals, needsUpdate, ragOf, compliance, isBillable, marginOf, proj, band, kmoney, sum, fdate, iso, TODAY, daysTo,
  money, govOverdue, offboardPending, overdueTrain, missingEmergency,
} from "../lib/core.js";
import { go } from "../lib/actions.js";
import { Panel, Table, Pill, Ledger, Pyramid, HBars } from "../components/ui.jsx";

// Live date and time in both IST and Pacific time (PST/PDT switches automatically with daylight saving).
function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(t); }, []);
  const fmt = (tz, label) => {
    const date = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", month: "short", day: "numeric", year: "numeric" }).format(now);
    const time = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit", hour12: true }).format(now);
    const abbr = label === "PST" ? (new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" }).formatToParts(now).find((p) => p.type === "timeZoneName") || {}).value || "PST" : "IST";
    return <span style={{ marginRight: 18 }}><b>{date}, {time}</b> {abbr}</span>;
  };
  return <p>{fmt("Asia/Kolkata", "IST")}{fmt("America/Los_Angeles", "PST")}</p>;
}

const bandOf = (g) => (/^[CD]/i.test(g) ? "Senior" : /^B/i.test(g) ? "Mid" : "Junior");

export default function Overview() {
  const S = store.S;
  // Workforce numbers come live from the employee master table (not from sample data).
  const [wf, setWf] = useState(null), [wfErr, setWfErr] = useState("");
  useEffect(() => { api("GET", "/api/workforce").then(setWf).catch((e) => setWfErr(e.message)); }, []);
  const act = active(), ren = renewals(), nc = S.projects.filter(needsUpdate);
  const red = S.projects.filter((p) => p.status === "Active" && ragOf(p) === "Red");
  const comp = compliance();
  const inv = act.filter((r) => !isBillable(r)), bill = act.filter(isBillable);
  const avgM = bill.length ? Math.round((sum(bill, (r) => marginOf(r) || 0) / bill.length) * 10) / 10 : 0;
  const types = ["Managed Service", "Managed Capacity", "T&M", "Investment"].map((t) => ({ k: t, v: act.filter((r) => (proj(r.projectId) || {}).type === t).length, g: t === "Investment" }));
  const pyr = ["Senior", "Mid", "Junior"].map((b) => [b, wf ? wf.byGrade.filter((g) => bandOf(g.k) === b).reduce((a, g) => a + g.n, 0) : 0]);
  const rag = ["Green", "Amber", "Red"].map((c) => ({ k: c, label: <Pill r={c} />, v: S.projects.filter((p) => p.status === "Active" && ragOf(p) === c).length, bg: `var(--${c.toLowerCase()})` }));
  const openEsc = S.escalations.filter((e) => e.status !== "Resolved").length;
  const gov = govOverdue();
  const hr = new Date().getHours();
  const L = (n, l, k, cls) => [n, l, () => go(k), cls];
  const kpi = (v, k, style) => <div className="kpi"><div className="v" style={style}>{v}</div><div className="k">{k}</div></div>;
  return (
    <>
      <div className="greet"><h2>Good {hr < 12 ? "morning" : hr < 17 ? "afternoon" : "evening"}, {((store.ui.user && store.ui.user.name) || S.config.duLeader).split(" ")[0]}</h2><Clock /></div>
      <Ledger items={[
        L(ren.length, "SOWs renewing in " + S.config.renewalWindow + " days", "projects", "warm"),
        L(nc.length, "Projects missing the 7-day update", "projects", "hot"),
        L(red.length, "Projects at Red", "projects", "hot"),
        L(openEsc, "Open escalations", "escalations", "hot"),
        L(offboardPending().length, "Customer offboarding pending", "reminders", "hot"),
        L(overdueTrain().length, "Overdue trainings", "trainings", "warm"),
        L(missingEmergency().length, "Missing emergency contacts", "reminders", "warm"),
        L(gov.length, "WSR / MSR / QBR overdue", "governance", "warm"),
      ]} />
      <Panel title="Portfolio at a glance">
        <div className="kpis">
          {kpi(wf ? wf.total : "…", "Active employees (employee master)")}
          {kpi(`${bill.length} / ${inv.length}`, "Billable / investment")}
          {kpi(wf ? (wf.byType.map((t) => t.n).join(" / ") || "0") : "…", wf ? "By type: " + (wf.byType.map((t) => t.k).join(" / ") || "none") : "Employee types")}
          {kpi(avgM + "%", "Avg. billable margin")}
          {kpi(kmoney(sum(S.projects.filter((p) => p.status === "Active"), (p) => p.funding)), "Active SOW funding")}
          {kpi(comp.pct + "%", `7-day update compliance (${comp.ok}/${comp.total})`, { color: comp.pct < 100 ? "var(--red)" : "var(--green)" })}
        </div>
      </Panel>
      <div className="grid g3">
        <Panel title="Employees by service line" hint={wfErr ? "Could not load" : ""}>{wf ? <HBars rows={wf.byServiceLine.slice(0, 8).map((x) => ({ k: x.k, v: x.n }))} /> : <div className="empty">{wfErr || "Loading…"}</div>}</Panel>
        <Panel title="Resource pyramid" hint="From employee master grades"><div className="body"><Pyramid pyr={pyr} /></div></Panel>
        <Panel title="Project health">
          <HBars rows={rag.map((r) => ({ ...r, v: r.v }))} />
          <p className="muted" style={{ margin: "0 16px 14px", fontSize: 12.5 }}>Deviation under 5% Green, 5–10% Amber, over 10% Red.</p>
        </Panel>
      </div>
      <div className="grid g2">
        <Panel title="Upcoming renewals">
          <Table ent="projects" rows={ren} cols={[
            { l: "SOW", f: (p) => <><b>{p.sow}</b><div className="muted">{p.customer}</div></> },
            { l: "Ends", nw: 1, f: (p) => <>{fdate(p.end)}<div className="muted">in {daysTo(p.end)} days</div></> },
            { l: "Funding", num: 1, f: (p) => money(p.funding) },
            { l: "RAG", f: (p) => <Pill r={ragOf(p)} /> },
          ]} />
        </Panel>
        <Panel title="Resources by account">
          <Table rows={S.accounts} cols={[
            { l: "Account", k: "name" },
            { l: "Active", num: 1, f: (a) => act.filter((r) => r.customer === a.name).length },
            { l: "Billable", num: 1, f: (a) => bill.filter((r) => r.customer === a.name).length },
            { l: "Investment", num: 1, f: (a) => inv.filter((r) => r.customer === a.name).length },
            { l: "Avg. margin", num: 1, f: (a) => { const b = bill.filter((r) => r.customer === a.name); return b.length ? Math.round(sum(b, (r) => marginOf(r)) / b.length) + "%" : "—"; } },
          ]} />
        </Panel>
      </div>
    </>
  );
}
