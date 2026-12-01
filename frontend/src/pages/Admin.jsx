import React, { useState } from "react";
import { store } from "../lib/store.js";
import { rname, fdate, active, offboardPending, missingEmergency, renewals, needsUpdate } from "../lib/core.js";
import { offboardDone, replyEm, replyTr, runCycle, saveConfig, toggleTheme } from "../lib/actions.js";
import { Panel, Table, Toolbar, Empty, Ledger, filterRows } from "../components/ui.jsx";

function EmReply({ r }) {
  const [v, setV] = useState("");
  return (
    <div className="step" style={{ marginBottom: 8 }}>
      <span style={{ minWidth: 120 }}><b>{rname(r)}</b><div className="muted" style={{ fontSize: 12 }}>Emergency contact</div></span>
      <input type="text" value={v} onChange={(e) => setV(e.target.value)} placeholder="e.g. Spouse, +91 98200 12345" />
      <button className="btn sm" onClick={() => replyEm(r.id, v)}>Record reply</button>
    </div>
  );
}
function TrReply({ a, r, t }) {
  const [v, setV] = useState("Completed");
  return (
    <div className="step" style={{ marginBottom: 8 }}>
      <span style={{ minWidth: 120 }}><b>{rname(r)}</b><div className="muted" style={{ fontSize: 12 }}>{t ? t.name : ""}</div></span>
      <select value={v} aria-label="Reply" onChange={(e) => setV(e.target.value)}><option>Completed</option><option>In progress</option></select>
      <button className="btn sm" onClick={() => replyTr(a.id, v)}>Record reply</button>
    </div>
  );
}

export function Reminders() {
  const S = store.S;
  const ob = offboardPending(), me = missingEmergency();
  const ot = S.assign.filter((a) => a.status !== "Completed" && (S.resources.find((r) => r.id === a.resourceId) || {}).status === "Active");
  const noop = () => {};
  return (
    <>
      <Ledger items={[[ob.length, "Offboarding pending (daily to leader)", noop], [me.length, "Emergency contacts requested", noop], [ot.length, "Open trainings (weekly)", noop], [renewals().length + S.projects.filter(needsUpdate).length, "Renewal and compliance alerts", noop]]} />
      <Panel title="Reminder cycle"><div className="body"><p style={{ margin: "0 0 10px" }}>Runs automatically every weekday morning. Run it now to send every due reminder as one batch.</p><button className="btn gold" onClick={runCycle}>Run reminder cycle now</button></div></Panel>
      <div className="grid g2">
        <Panel title="Offboarding pending">
          {ob.length ? <Table rows={ob} cols={[
            { l: "Resource", f: (r) => <><b>{rname(r)}</b><div className="muted">{r.customer}</div></> },
            { l: "Released", nw: 1, f: (r) => <>{fdate(r.releaseDate)}<div className="muted">{r.releaseReason}</div></> },
            { l: "", f: (r) => <button className="btn sm pri" onClick={() => offboardDone(r.id)}>Mark offboarding complete</button> },
          ]} /> : <Empty>All released resources are offboarded.</Empty>}
        </Panel>
        <Panel title="Replies from resources">
          <div className="body">
            <p className="muted" style={{ margin: "0 0 10px", fontSize: 12.5 }}>Resources answer reminder emails and the system writes the reply to their record. In this prototype, type a reply to simulate one.</p>
            {me.map((r) => <EmReply key={r.id} r={r} />)}
            {ot.slice(0, 6).map((a) => <TrReply key={a.id} a={a} r={S.resources.find((x) => x.id === a.resourceId)} t={S.trainings.find((x) => x.id === a.trainingId)} />)}
          </div>
        </Panel>
      </div>
      <Panel title="Email log" hint="Prototype: emails are logged, not delivered">
        <div className="outbox">
          {S.mail.slice(0, 40).map((m) => (
            <div className="mail" key={m.id}>
              <div className="h"><span className={"dir " + m.dir}>{m.dir === "in" ? "Received" : "Sent"}</span><b>{m.subject}</b><span className="meta">{fdate(m.date)}</span></div>
              <div className="meta">{m.dir === "in" ? "From" : "To"}: {m.to}</div>
              <pre>{m.body}</pre>
            </div>
          ))}
          {!S.mail.length && <Empty>No emails yet.</Empty>}
        </div>
      </Panel>
    </>
  );
}

export function ServiceLines() {
  const S = store.S;
  return (
    <Panel title="Jade Global service lines" hint="Global level, used for release notifications">
      <Toolbar fkey="serviceLines" acctField={false} />
      <Table ent="serviceLines" rows={filterRows("serviceLines", S.serviceLines, null)} cols={[
        { l: "Service line", f: (s) => <b>{s.name}</b> },
        { l: "Leaders", f: (s) => s.leaders.split(";").map((x, i) => <div key={i}>{x}</div>) },
        { l: "Contact emails", f: (s) => (s.emails ? s.emails : <span className="muted">Not on file</span>) },
        { l: "Active resources", num: 1, f: (s) => active().filter((r) => r.serviceLine === s.name).length },
      ]} />
    </Panel>
  );
}

const FIELDS = [["hoursPerDay", "Default hours per day", "number"], ["defaultTA", "Default Jade TA for CTC", "text"], ["taEmail", "Jade TA email", "email"], ["duLeader", "DU leader", "text"], ["gdHead", "GD head", "text"], ["deliveryOps", "Delivery operations email", "email"], ["renewalWindow", "Renewal reminder window (days)", "number"], ["complianceDays", "Status update compliance (days)", "number"], ["portfolios", "Portfolios (comma separated)", "text"]];
export function Defaults() {
  const [vals, setVals] = useState(() => ({ ...store.S.config }));
  return (
    <Panel title="Global defaults" hint="Jade level settings used across modules">
      <div className="body">
        <div className="fields">
          {FIELDS.map(([k, l, t]) => (
            <div key={k} className={"field " + (k === "portfolios" ? "wide" : "")}>
              <label htmlFor={"cfg-" + k}>{l}</label>
              <input id={"cfg-" + k} type={t} value={vals[k] ?? ""} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} />
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
          <button className="btn pri" onClick={() => saveConfig(vals)}>Save defaults</button>
          <button className="btn" onClick={toggleTheme}>Switch light / dark</button>
        </div>
      </div>
    </Panel>
  );
}
