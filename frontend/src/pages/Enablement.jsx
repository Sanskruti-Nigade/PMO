import React, { useState } from "react";
import { store } from "../lib/store.js";
import { rname, fdate, daysTo, parse, onbStatus, acctNames } from "../lib/core.js";
import { allocAll, realloc, remindTrain, setAssignStatus, onbTick, stepAdd, stepDel, stepUp, stepRename } from "../lib/actions.js";
import { Panel, Table, Toolbar, Empty, FilterSelect, AccountSelect, fState, filterRows } from "../components/ui.jsx";

export function Trainings() {
  const S = store.S, f = fState("assign");
  let as = S.assign.map((a) => ({ ...a, r: S.resources.find((r) => r.id === a.resourceId), t: S.trainings.find((t) => t.id === a.trainingId) })).filter((a) => a.r && a.t && a.r.status === "Active");
  if (f.acct) as = as.filter((a) => a.r.customer === f.acct);
  if (f.x) as = as.filter((a) => (f.x === "Overdue" ? a.status !== "Completed" && daysTo(a.due) < 0 : a.status === f.x));
  if (f.q) as = as.filter((a) => (rname(a.r) + a.t.name).toLowerCase().includes(f.q.toLowerCase()));
  as.sort((a, b) => a.due.localeCompare(b.due));
  const extra = <FilterSelect fkey="assign" all="Any status" label="Status" options={["Overdue", "Not started", "In progress", "Completed"]} />;
  return (
    <>
      <Panel title="Training programs" hint="Default programs are assigned automatically on allocation">
        <Toolbar fkey="trainings" />
        <Table ent="trainings" rows={filterRows("trainings", S.trainings, "customer")} cols={[
          { l: "Customer", k: "customer" }, { l: "Training name", f: (t) => <b>{t.name}</b> }, { l: "Source", k: "source" },
          { l: "Default due", f: (t) => "+" + t.dueDays + " days from allocation" }, { l: "Default", k: "def" },
          { l: "Assigned", num: 1, f: (t) => S.assign.filter((a) => a.trainingId === t.id).length },
          { l: "Completed", num: 1, f: (t) => S.assign.filter((a) => a.trainingId === t.id && a.status === "Completed").length },
          { l: "", nw: 1, f: (t) => <span onClick={(e) => e.stopPropagation()}><button className="btn sm" onClick={() => allocAll(t.id)}>Allocate to all</button> <button className="btn sm" onClick={() => realloc(t.id)}>Reallocate</button></span> },
        ]} />
      </Panel>
      <Panel title="Assignments" hint="Weekly reminders go to the resource, manager and DU leader">
        <Toolbar fkey="assign" add={false} extra={extra} />
        {as.length ? (
          <div className="tbl-wrap"><table>
            <thead><tr><th>Resource</th><th>Training</th><th>Assigned</th><th>Due</th><th>Status</th><th></th></tr></thead>
            <tbody>{as.map((a) => {
              const od = a.status !== "Completed" && daysTo(a.due) < 0;
              return (
                <tr key={a.id}>
                  <td><b>{rname(a.r)}</b><div className="muted">{a.r.customer}</div></td>
                  <td>{a.t.name}{a.refresher && <> <span className="tag">Refresher</span></>}</td>
                  <td className="nowrap">{fdate(a.assigned)}</td>
                  <td className="nowrap" style={od ? { color: "var(--red)", fontWeight: 600 } : undefined}>{fdate(a.due)}{od && <div style={{ fontSize: 12 }}>Overdue {-daysTo(a.due)}d</div>}</td>
                  <td>
                    <select value={a.status} aria-label="Status" onChange={(e) => setAssignStatus(a.id, e.target.value)}>
                      {["Not started", "In progress", "Completed"].map((s) => <option key={s}>{s}</option>)}
                    </select>
                    {a.completedOn && <div className="muted" style={{ fontSize: 12 }}>on {fdate(a.completedOn)}</div>}
                  </td>
                  <td>{a.status !== "Completed" && <button className="btn sm" onClick={() => remindTrain(a.id)}>Send reminder</button>}</td>
                </tr>
              );
            })}</tbody>
          </table></div>
        ) : <Empty>No assignments match.</Empty>}
      </Panel>
    </>
  );
}

function StepRow({ a, s, i }) {
  const [v, setV] = useState(s);
  React.useEffect(() => setV(s), [s]);
  return (
    <div className="step">
      <span className="muted" style={{ width: 20 }}>{i + 1}</span>
      <input type="text" value={v} aria-label={"Step " + (i + 1)} onChange={(e) => setV(e.target.value)} onBlur={() => stepRename(a.id, i, v)} />
      <button className="btn sm" aria-label="Move up" disabled={!i} onClick={() => stepUp(a.id, i)}>↑</button>
      <button className="btn sm danger" aria-label="Delete step" onClick={() => stepDel(a.id, i)}>✕</button>
    </div>
  );
}

export function Onboarding() {
  const S = store.S, f = fState("onb");
  const acct = f.acct || S.accounts[0].name;
  const a = S.accounts.find((x) => x.name === acct);
  const rs = S.resources.filter((r) => r.customer === acct && r.status === "Active");
  const [nv, setNv] = useState("");
  return (
    <>
      <div className="toolbar panel" style={{ marginBottom: 18 }}><AccountSelect fkey="onb" value={acct} /><span className="muted">Each customer has its own onboarding workflow</span></div>
      <div className="grid g2" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,2fr)" }}>
        <Panel title="Workflow steps" hint={a.name}>
          <div className="body">
            <div className="steps">{a.steps.map((s, i) => <StepRow key={a.id + i + s} a={a} s={s} i={i} />)}</div>
            <div className="step" style={{ marginTop: 12 }}>
              <input type="text" value={nv} onChange={(e) => setNv(e.target.value)} placeholder="New step, e.g. VPN access" />
              <button className="btn pri sm" onClick={() => { if (stepAdd(a.id, nv)) setNv(""); }}>Add step</button>
            </div>
          </div>
        </Panel>
        <Panel title="Onboarding progress" hint="Tick steps as they complete">
          {rs.length ? (
            <div className="tbl-wrap"><table>
              <thead><tr><th>Resource</th>{a.steps.map((s) => <th key={s} style={{ whiteSpace: "normal", minWidth: 90 }}>{s}</th>)}<th>Status</th></tr></thead>
              <tbody>{rs.map((r) => (
                <tr key={r.id}>
                  <td className="nowrap"><b>{rname(r)}</b><div className="muted">{fdate(r.projStart)}</div></td>
                  {a.steps.map((s) => <td key={s}><input type="checkbox" checked={!!(r.onb && r.onb[s])} aria-label={s + " for " + rname(r)} onChange={(e) => onbTick(r.id, s, e.target.checked)} /></td>)}
                  <td className="nowrap">{onbStatus(r)}</td>
                </tr>))}
              </tbody>
            </table></div>
          ) : <Empty>No active resources on this account.</Empty>}
        </Panel>
      </div>
    </>
  );
}

export function Holidays() {
  const S = store.S;
  return (
    <Panel title="Customer holiday calendar" hint="Excluded from SOW effort calculations">
      <Toolbar fkey="holidays" />
      <Table ent="holidays" rows={filterRows("holidays", S.holidays, "customer").sort((a, b) => a.date.localeCompare(b.date))} cols={[
        { l: "Customer name", k: "customer" }, { l: "Holiday name", f: (h) => <b>{h.name}</b> }, { l: "Date", nw: 1, f: (h) => fdate(h.date) },
        { l: "Day", f: (h) => parse(h.date).toLocaleDateString("en-US", { weekday: "long" }) },
      ]} />
    </Panel>
  );
}
