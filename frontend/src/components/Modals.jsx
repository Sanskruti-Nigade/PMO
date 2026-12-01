import React, { useState } from "react";
import { store, save, toast } from "../lib/store.js";
import { ENT, calcEffort, computed, fdate, iso, TODAY, uid, rname, parse } from "../lib/core.js";
import { closeModal, deleteRecord, openRelease, offboardDone, releaseResource } from "../lib/actions.js";

function Scrim({ children, onClose }) {
  return <div className="scrim" onMouseDown={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>{children}</div>;
}

function Field({ fd, rec, change, bad }) {
  const id = "f-" + fd.k, val = rec[fd.k] == null ? "" : rec[fd.k];
  const label = <label htmlFor={id}>{fd.label}{fd.req && <> <span className="req">*</span></>}</label>;
  if (fd.type === "check") return <div className="field wide"><label className="chk"><input type="checkbox" checked={!!val} onChange={(e) => change(fd, e.target.checked)} /> {fd.label}</label></div>;
  let input;
  if (fd.type === "computed") input = <div className="ro" id={id}>{computed(fd.calc, rec)}</div>;
  else if (fd.ro) input = <div className="ro">{(fd.type === "date" ? fdate(val) : val) || "—"}</div>;
  else if (fd.type === "select") {
    let o = typeof fd.opts === "function" ? fd.opts(rec) : fd.opts;
    o = o.map((x) => (Array.isArray(x) ? x : [x, x]));
    if (val && !o.some((x) => x[0] === val)) o = [[val, val], ...o];
    input = (
      <select id={id} value={val} onChange={(e) => change(fd, e.target.value)}>
        {fd.req && !val && <option value="">Select…</option>}
        {o.map(([v, l]) => <option key={v} value={v}>{l || "—"}</option>)}
      </select>
    );
  } else if (fd.type === "textarea") input = <textarea id={id} value={val} onChange={(e) => change(fd, e.target.value)} />;
  else input = <input id={id} type={fd.type === "number" ? "number" : fd.type === "date" ? "date" : fd.type === "email" ? "email" : fd.type === "url" ? "url" : "text"} step={fd.type === "number" ? "any" : undefined} value={val} onChange={(e) => change(fd, e.target.value)} />;
  return <div className={"field " + (fd.wide ? "wide " : "") + (bad ? "err" : "")}>{label}{input}{fd.help && <span className="help">{fd.help}</span>}</div>;
}

export function EntityForm({ ent, id }) {
  const E = ENT[ent], S = store.S;
  const [rec, setRec] = useState(() => {
    const ex = id ? S[ent].find((x) => x.id === id) : null;
    const r = ex ? { ...ex } : {};
    if (!ex) E.fields.forEach((fd) => { if (fd.def != null) r[fd.k] = typeof fd.def === "function" ? fd.def() : fd.def; });
    return r;
  });
  const [err, setErr] = useState(""), [bad, setBad] = useState([]);
  const isNew = !id;

  const change = (fd, raw) => {
    const v = fd.type === "number" ? (raw === "" ? "" : Number(raw)) : raw;
    setRec((r) => {
      const n = { ...r, [fd.k]: v };
      if (ent === "resources") {
        if (fd.k === "customer") {
          const ps = S.projects.filter((p) => p.customer === v);
          n.projectId = ps[0] ? ps[0].id : "";
          const a = S.accounts.find((x) => x.name === v);
          if (a) n.customerManager = a.custManager;
        }
        if (fd.k === "empType" && v === "CTC" && !n.jadeTA) n.jadeTA = S.config.defaultTA;
        if (fd.k === "projectId") { const p = S.projects.find((x) => x.id === v); if (p && !n.projEnd) n.projEnd = p.end; }
      }
      return n;
    });
  };

  const submit = (e) => {
    e && e.preventDefault();
    const miss = E.fields.filter((fd) => fd.req && (rec[fd.k] === "" || rec[fd.k] == null));
    setBad(miss.map((m) => m.k));
    if (miss.length) return setErr("Fill in: " + miss.map((m) => m.label).join(", ") + ".");
    const v = E.validate && E.validate(rec);
    if (v) return setErr(v);
    const r = { ...rec };
    if (E.beforeSave) E.beforeSave(r, isNew);
    let msg = "";
    if (isNew) { r.id = uid(ent.slice(0, 2).toUpperCase()); S[ent].push(r); if (E.afterCreate) msg = E.afterCreate(r) || ""; }
    else { const i = S[ent].findIndex((x) => x.id === id); S[ent][i] = { ...S[ent][i], ...r }; if (E.afterUpdate) msg = E.afterUpdate(S[ent][i]) || ""; }
    store.ui.modal = null; save();
    toast((isNew ? (ent === "resources" ? "Allocated" : "Added") : "Saved") + (msg ? ". " + msg[0].toUpperCase() + msg.slice(1) + "." : "."));
  };

  const groups = {};
  E.fields.forEach((fd) => { (groups[fd.group || ""] = groups[fd.group || ""] || []).push(fd); });
  const res = ent === "resources" && id ? S.resources.find((x) => x.id === id) : null;
  let calcBox = null;
  if (ent === "projects") {
    const e = calcEffort(rec);
    calcBox = <div className="calc">{e.days ? <><b>{e.days} working days</b> between {fdate(rec.start)} and {fdate(rec.end)}, excluding weekends and <b>{e.hol}</b> {rec.customer || ""} holidays. {e.days} × {Number(rec.hpd) || S.config.hoursPerDay} h = <b>{e.hours.toLocaleString()} hours</b>.</> : "Pick the customer and SOW dates to calculate total effort."}</div>;
  }
  const trainings = res && (
    <div className="fgroup"><h5>Trainings</h5>
      {S.assign.filter((a) => a.resourceId === id).map((a) => { const t = S.trainings.find((x) => x.id === a.trainingId); return <div key={a.id} style={{ display: "flex", gap: 10, fontSize: 13, padding: "3px 0" }}><span style={{ flex: 1 }}>{t ? t.name : ""}</span><span className="muted">due {fdate(a.due)}</span><b>{a.status}</b></div>; })}
      {!S.assign.some((a) => a.resourceId === id) && <span className="muted">No trainings assigned.</span>}
    </div>
  );
  const title = isNew ? (ent === "resources" ? "Allocate resource" : "Add " + E.title.toLowerCase()) : E.title + (ent === "resources" ? ": " + rname(rec) : "");
  return (
    <Scrim onClose={closeModal}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="mt">
        <header><h3 id="mt">{title}</h3><span className="sp" /><button className="btn sm" onClick={closeModal}>Close</button></header>
        <form className="mbody" onSubmit={submit} noValidate>
          {res && res.status === "Inactive" && res.offboarded !== "Yes" && <div className="calc" style={{ background: "var(--red-bg)" }}>Released {fdate(res.releaseDate)} ({res.releaseReason}). Customer offboarding is pending; the DU leader gets a reminder until it's marked complete.</div>}
          {calcBox}
          {Object.entries(groups).map(([g, fs]) => (
            <div className="fgroup" key={g}>{g && <h5>{g}</h5>}
              <div className="fields">{fs.map((fd) => <Field key={fd.k} fd={fd} rec={rec} change={change} bad={bad.includes(fd.k)} />)}</div>
            </div>
          ))}
          {trainings}
          {isNew && ent === "resources" && <div className="calc">On save: the customer's default trainings are assigned with due dates, the onboarding checklist is created, and an email asks for the emergency contact if it's empty.</div>}
          <div className="formerr" role="alert">{err}</div>
        </form>
        <footer>
          {!isNew && <button className="btn danger" onClick={() => deleteRecord(ent, id)}>Delete</button>}
          {res && res.status === "Active" && <button className="btn danger" onClick={() => openRelease(id)}>Release resource</button>}
          {res && res.status === "Inactive" && res.offboarded !== "Yes" && <button className="btn" onClick={() => offboardDone(id)}>Mark offboarding complete</button>}
          <span className="sp" />
          <button className="btn" onClick={closeModal}>Cancel</button>
          <button className="btn pri" onClick={submit}>{isNew && ent === "resources" ? "Allocate" : "Save"}</button>
        </footer>
      </div>
    </Scrim>
  );
}

export function ReleaseModal({ id }) {
  const r = store.S.resources.find((x) => x.id === id);
  const [reason, setReason] = useState(""), [date, setDate] = useState(iso(TODAY)), [notes, setNotes] = useState(""), [err, setErr] = useState("");
  const go = () => { if (!reason || !date) return setErr("Release reason and release date are required."); releaseResource(id, reason, date, notes.trim()); };
  return (
    <Scrim>
      <div className="modal narrow" role="dialog" aria-modal="true" aria-labelledby="dt">
        <header><h3 id="dt">Release {rname(r)}</h3></header>
        <div className="mbody">
          <div className="fields" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <div className="field"><label htmlFor="d-reason">Release reason <span className="req">*</span></label>
              <select id="d-reason" value={reason} autoFocus onChange={(e) => setReason(e.target.value)}><option value="">Select…</option>{["Performance", "Project ended", "Ramp-down", "Resignation", "Customer request", "Internal movement", "Other"].map((o) => <option key={o}>{o}</option>)}</select></div>
            <div className="field"><label htmlFor="d-date">Release date <span className="req">*</span></label><input id="d-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div className="field wide"><label htmlFor="d-notes">Notes</label><textarea id="d-notes" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          </div>
          <p className="calc" style={{ margin: "12px 0 0" }}>{r.empType === "FTE" ? `An email goes to the ${r.serviceLine} leaders and the Delivery Operations team.` : `An email goes to the Jade TA manager, ${r.jadeTA || store.S.config.defaultTA}.`} Offboarding reminders continue until customer offboarding is marked complete.</p>
          <div className="formerr" role="alert">{err}</div>
        </div>
        <footer><span className="sp" /><button className="btn" onClick={closeModal}>Cancel</button><button className="btn danger" onClick={go}>Release resource</button></footer>
      </div>
    </Scrim>
  );
}
