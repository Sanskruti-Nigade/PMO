import React from "react";
import { bump } from "../lib/store.js";
import { ENT, acctNames } from "../lib/core.js";
import { openForm } from "../lib/actions.js";

// ---- list filters (kept per list, survive re-renders) ----
const F = {};
export const fState = (k) => F[k] || (F[k] = { q: "", acct: "", x: "" });
export function filterRows(key, rows, acctField) {
  const f = fState(key), q = f.q.toLowerCase();
  return rows.filter((r) => (!f.acct || r[acctField] === f.acct) && (!q || JSON.stringify(r).toLowerCase().includes(q)));
}
const setF = (key, field, v) => { fState(key)[field] = v; bump(); };

export const Pill = ({ r, label }) => <span className={"pill " + r}>{label || r}</span>;
export const Empty = ({ children }) => <div className="empty">{children}</div>;
export const stop = (e) => e.stopPropagation();

export function Panel({ title, hint, actions, children }) {
  return (
    <section className="panel">
      <header><h2>{title}</h2>{hint && <span className="hint">{hint}</span>}<span className="sp" />{actions}</header>
      {children}
    </section>
  );
}

export function Table({ cols, rows, ent }) {
  if (!rows.length) return <Empty>Nothing here yet.{ent ? ` Use “Add ${ENT[ent].title.toLowerCase()}” to create one.` : ""}</Empty>;
  return (
    <div className="tbl-wrap">
      <table>
        <thead><tr>{cols.map((c, i) => <th key={i} className={c.num ? "num" : ""}>{c.l}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={r.id || ri} className={ent ? "click" : ""} tabIndex={ent ? 0 : undefined}
              onClick={ent ? () => openForm(ent, r.id) : undefined}
              onKeyDown={ent ? (e) => { if (e.key === "Enter") openForm(ent, r.id); } : undefined}>
              {cols.map((c, i) => <td key={i} className={(c.num ? "num " : "") + (c.nw ? "nowrap" : "")}>{c.f ? c.f(r) : r[c.k]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Toolbar({ fkey, acctField = true, add = true, addLabel, extra }) {
  const f = fState(fkey);
  return (
    <div className="toolbar">
      <input type="search" placeholder="Search" value={f.q} aria-label="Search" onChange={(e) => setF(fkey, "q", e.target.value)} />
      {acctField && (
        <select value={f.acct} aria-label="Filter by account" onChange={(e) => setF(fkey, "acct", e.target.value)}>
          <option value="">All accounts</option>
          {acctNames().map((n) => <option key={n}>{n}</option>)}
        </select>
      )}
      {extra}
      <span className="sp" />
      {add && <button className="btn pri" onClick={() => openForm(fkey)}>{addLabel || "Add " + ENT[fkey].title.toLowerCase()}</button>}
    </div>
  );
}
export const FilterSelect = ({ fkey, all, options, label = "Filter" }) => (
  <select value={fState(fkey).x} aria-label={label} onChange={(e) => setF(fkey, "x", e.target.value)}>
    <option value="">{all}</option>{options.map((o) => <option key={o}>{o}</option>)}
  </select>
);
export const AccountSelect = ({ fkey, value }) => (
  <select value={value} aria-label="Account" onChange={(e) => setF(fkey, "acct", e.target.value)}>
    {acctNames().map((n) => <option key={n}>{n}</option>)}
  </select>
);

export function Ledger({ items, cols }) {
  return (
    <div className="ledger" style={cols ? { gridTemplateColumns: `repeat(${cols},minmax(0,1fr))` } : undefined}>
      {items.map(([n, l, go, cls], i) => (
        <button key={i} className={n && cls ? cls : ""} onClick={go}><span className="n">{n}</span><span className="l">{l}</span></button>
      ))}
    </div>
  );
}
export function Pyramid({ pyr }) {
  const tot = Math.max(1, pyr.reduce((s, x) => s + x[1], 0));
  return (
    <>
      <div className="pyr">{pyr.map(([b, n], i) => <div key={b} style={{ width: 30 + i * 30 + "%" }}>{b} {n} ({Math.round((n / tot) * 100)}%)</div>)}</div>
      <p className="muted" style={{ margin: "8px 0 0", fontSize: 12.5, textAlign: "center" }}>Ratio {pyr.map((x) => x[1]).join(" : ")}. Target 1 : 2 : 3</p>
    </>
  );
}
export const HBars = ({ rows, cols }) => {
  const mx = Math.max(1, ...rows.map((r) => r.v));
  return (
    <div className="body hbars">
      {rows.map((r) => (
        <div className="hbar" key={r.k} style={cols ? { gridTemplateColumns: cols } : undefined}>
          <span>{r.label || r.k}</span>
          <span className="t"><i className={r.g ? "g" : ""} style={{ width: (r.v / mx) * 100 + "%", background: r.bg }} /></span>
          <b className="num">{r.text != null ? r.text : r.v}</b>
        </div>
      ))}
    </div>
  );
};
