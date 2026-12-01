import React, { useEffect, useRef, useState } from "react";
import { store } from "../lib/store.js";
import { toggleChat } from "../lib/actions.js";
import {
  fdate, money, daysTo, renewals, needsUpdate, ragOf, active, onbStatus, rname, offboardPending, govOverdue, overdueTrain,
} from "../lib/core.js";

const CHIPS = ["What's my action plan for this week?", "Which SOWs renew in the next 60 days?", "Summarize open escalations and RAID risks", "Who hasn't finished onboarding?"];

// Rule-based answers computed from live data (no external AI service is called).
function answer(q) {
  const S = store.S;
  q = q.toLowerCase();
  const ren = renewals(), nc = S.projects.filter(needsUpdate), red = S.projects.filter((p) => ragOf(p) === "Red");
  if (/renew/.test(q)) return ren.length ? ["**Renewals in the next " + S.config.renewalWindow + " days**", ...ren.map((p) => `${p.sow} (${p.customer}) ends ${fdate(p.end)}, ${daysTo(p.end)} days, ${money(p.funding)}`)] : ["No renewals in the window."];
  if (/escalat|raid|risk/.test(q)) return ["**Open escalations**", ...S.escalations.filter((e) => e.status !== "Resolved").map((e) => `${e.account}: ${e.title} (${e.severity}, ${e.owner})`), "**Open RAID**", ...S.raid.filter((x) => x.status !== "Closed").map((x) => `${x.type}, ${x.account}: ${x.desc}`)];
  if (/onboard/.test(q)) return ["**Onboarding not complete**", ...active().filter((r) => onbStatus(r) !== "Complete").map((r) => `${rname(r)} (${r.customer}): ${onbStatus(r)}`)];
  const out = ["**Your action plan**"];
  ren.forEach((p) => out.push(`Start renewal for ${p.sow}, ends in ${daysTo(p.end)} days`));
  red.forEach((p) => out.push(`Recovery plan for ${p.sow}, currently Red`));
  nc.forEach((p) => out.push(`Chase ${p.pm} for the overdue status update on ${p.sow}`));
  offboardPending().forEach((r) => out.push(`Close customer offboarding for ${rname(r)}`));
  govOverdue().forEach(([a, k]) => out.push(`Send ${k} for ${a.name}`));
  if (overdueTrain().length) out.push(`${overdueTrain().length} trainings are overdue`);
  return out;
}
const Msg = ({ lines }) => {
  const items = [], bullets = [];
  lines.forEach((l, i) => {
    const m = l.match(/^\*\*(.+)\*\*$/);
    if (m) { if (bullets.length) { items.push(<ul key={"u" + i}>{bullets.splice(0).map((b, j) => <li key={j}>{b}</li>)}</ul>); } items.push(<p key={i}><b>{m[1]}</b></p>); } else bullets.push(l);
  });
  if (bullets.length) items.push(<ul key="end">{bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>);
  return <div className="msg a">{items}</div>;
};

export default function Chat() {
  const open = store.ui.chat;
  const [turns, setTurns] = useState([]), [text, setText] = useState("");
  const end = useRef(null);
  useEffect(() => { end.current && (end.current.scrollTop = end.current.scrollHeight); }, [turns, open]);
  const send = (q) => { q = (q ?? text).trim(); if (!q) return; setText(""); setTurns((t) => [...t, { u: q }, { a: answer(q) }]); };
  return (
    <aside className={"chat" + (open ? " open" : "")} aria-label="Delivery agent">
      <header><h3>Delivery agent</h3><span className="sp" /><button onClick={() => setTurns([])} title="New conversation">New</button><button onClick={() => toggleChat(false)} aria-label="Close">✕</button></header>
      <div className="msgs" ref={end}>
        {!turns.length && <div className="msg a"><p>Ask for your action plan, renewals, escalations or onboarding status. Answers come from the live data in the database.</p></div>}
        {turns.map((t, i) => (t.u ? <div key={i} className="msg u">{t.u}</div> : <Msg key={i} lines={t.a} />))}
      </div>
      {!turns.length && <div className="chips">{CHIPS.map((c) => <button key={c} onClick={() => send(c)}>{c}</button>)}</div>}
      <div className="composer">
        <textarea value={text} placeholder="Ask about your portfolio…" aria-label="Message" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
        <button className="btn pri" onClick={() => send()}>Send</button>
      </div>
    </aside>
  );
}
