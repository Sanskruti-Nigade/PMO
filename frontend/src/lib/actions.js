import { store, bump, save, toast } from "./store.js";
import {
  ENT, iso, TODAY, fdate, money, daysTo, daysSince, mail, rname, proj, uid,
  deactivate, allocateToAll, reallocate, offboardPending, missingEmergency, renewals, needsUpdate, govOverdue,
} from "./core.js";
import { resetData } from "./boot.js";

const S = () => store.S;

export const openForm = (ent, id) => { store.ui.modal = { kind: "form", ent, id }; bump(); };
export const openRelease = (id) => { store.ui.modal = { kind: "release", id }; bump(); };
export const closeModal = () => { store.ui.modal = null; bump(); };
export const toggleChat = (open) => { store.ui.chat = open == null ? !store.ui.chat : open; bump(); };

export function deleteRecord(ent, id) {
  if (!confirm("Delete this " + ENT[ent].title.toLowerCase() + "?")) return;
  S()[ent] = S()[ent].filter((x) => x.id !== id);
  if (ent === "resources") S().assign = S().assign.filter((x) => x.resourceId !== id);
  if (ENT[ent].afterDelete) ENT[ent].afterDelete();
  store.ui.modal = null; save(); toast("Deleted.");
}
export function releaseResource(id, reason, date, notes) {
  const r = S().resources.find((x) => x.id === id);
  deactivate(r, reason, date, notes);
  store.ui.modal = null; save();
  toast(rname(r) + " released. Notification sent to " + (r.empType === "FTE" ? "service line and Delivery Operations" : "the Jade TA manager") + ".");
}
export function offboardDone(id) {
  const r = S().resources.find((x) => x.id === id);
  r.offboarded = "Yes"; store.ui.modal = null; save();
  toast("Customer offboarding marked complete for " + rname(r) + ".");
}
export function remindRenewal(id) {
  const p = proj(id);
  mail(S().config.duLeader + ", " + p.em, "SOW renewal due: " + p.sow, `${p.sow} ends ${fdate(p.end)}. Start the renewal with ${p.customer}.`);
  save(); toast("Renewal reminder sent.");
}
export function postUpdate(id) {
  const p = proj(id);
  const note = prompt("Status update for " + p.sow, p.statusNote || "");
  if (note != null) { p.statusNote = note; p.lastUpdate = iso(TODAY); save(); toast("Status update recorded."); }
}
export function escalateNc(id) {
  const p = proj(id), s = S();
  mail(p.pm + ", " + p.em + ", cc " + s.config.duLeader, "Escalation: status update overdue for " + p.sow, `The weekly status for ${p.sow} is ${daysSince(p.lastUpdate)} days old. Update it today.`);
  s.escalations.unshift({ id: uid("E"), account: p.customer, title: "Status update non-compliance: " + p.sow, severity: "Medium", raisedBy: s.config.duLeader, date: iso(TODAY), owner: p.em, status: "Open", actions: "Escalated to PM and EM" });
  save(); toast("Escalated to " + p.pm + " and " + p.em + ".");
}
export function govSent(id, k) {
  const ac = S().accounts.find((x) => x.id === id);
  ac[k] = iso(TODAY); save(); toast(k.toUpperCase() + " marked done for " + ac.name + ".");
}
export function csatSend(id) {
  const ac = S().accounts.find((x) => x.id === id);
  const sk = S().stakeholders.find((s) => s.account === ac.name);
  mail(sk ? sk.email : ac.custManager, "How are we doing? Jade Global CSAT survey", `Hi ${sk ? sk.name.split(" ")[0] : ""}, please rate our delivery for ${ac.name} on a 1–5 scale and share any feedback.`);
  save(); toast("CSAT survey dispatched to " + (sk ? sk.name : ac.custManager) + ".");
}
export function allocAll(id) {
  const t = S().trainings.find((x) => x.id === id), n = allocateToAll(t);
  save(); toast(n ? `${t.name} allocated to ${n} more resources.` : "Everyone on this account already has it.");
}
export function realloc(id) {
  const t = S().trainings.find((x) => x.id === id), n = reallocate(t);
  save(); toast(n ? `Refresher assigned to ${n} resources.` : "Nobody needs a refresher right now.");
}
export function remindTrain(id) {
  const as = S().assign.find((x) => x.id === id), r = S().resources.find((x) => x.id === as.resourceId), t = S().trainings.find((x) => x.id === as.trainingId);
  mail(r.jadeEmail + ", cc " + r.supervisor + ", " + S().config.duLeader, "Training reminder: " + t.name, `Hi ${r.first}, ${t.name} is due ${fdate(as.due)}. Reply with your status.`);
  save(); toast("Reminder sent to " + rname(r) + ".");
}
export function setAssignStatus(id, v) {
  const as = S().assign.find((x) => x.id === id);
  as.status = v; as.completedOn = v === "Completed" ? iso(TODAY) : ""; save(); toast("Training status updated.");
}
export function onbTick(rid, step, on) {
  const r = S().resources.find((x) => x.id === rid);
  r.onb = r.onb || {}; r.onb[step] = on; save();
}
export const stepAdd = (id, v) => { v = v.trim(); if (!v) return false; S().accounts.find((x) => x.id === id).steps.push(v); save(); return true; };
export const stepDel = (id, i) => { S().accounts.find((x) => x.id === id).steps.splice(i, 1); save(); };
export const stepUp = (id, i) => { const s = S().accounts.find((x) => x.id === id).steps; [s[i - 1], s[i]] = [s[i], s[i - 1]]; save(); };
export function stepRename(id, i, v) {
  const ac = S().accounts.find((x) => x.id === id), old = ac.steps[i]; v = v.trim();
  if (!v || v === old) return;
  ac.steps[i] = v;
  S().resources.filter((r) => r.customer === ac.name && r.onb).forEach((r) => { r.onb[v] = r.onb[old]; delete r.onb[old]; });
  save();
}
export function replyEm(id, v) {
  v = v.trim(); if (!v) return;
  const r = S().resources.find((x) => x.id === id);
  r.emergencyContact = v; mail(r.jadeEmail, "Re: Please share your emergency contact", v, "in"); save();
  toast("Emergency contact saved for " + rname(r) + ".");
}
export function replyTr(id, v) {
  const as = S().assign.find((x) => x.id === id);
  as.status = v; if (v === "Completed") as.completedOn = iso(TODAY);
  const r = S().resources.find((x) => x.id === as.resourceId);
  mail(r.jadeEmail, "Re: Weekly training status", v, "in"); save(); toast("Training status updated from reply.");
}
export function saveConfig(vals) {
  const c = S().config;
  ["hoursPerDay", "renewalWindow", "complianceDays"].forEach((k) => (c[k] = Number(vals[k]) || c[k]));
  ["defaultTA", "taEmail", "duLeader", "gdHead", "deliveryOps", "portfolios"].forEach((k) => (c[k] = String(vals[k]).trim()));
  save(); toast("Defaults saved.");
}
export function toggleTheme() {
  const r = document.documentElement;
  const dark = r.dataset.theme ? r.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  r.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("gdm-theme", r.dataset.theme); } catch (e) {}
}
export function resetSample() {
  if (confirm("Reset all data in the database to the sample set?")) resetData();
}
export function runCycle() {
  const s = S(); let n = 0;
  offboardPending().forEach((r) => { mail(s.config.duLeader, "Customer offboarding pending: " + rname(r), `${rname(r)} was released from ${r.customer} on ${fdate(r.releaseDate)}. Customer offboarding is not complete.`); n++; });
  missingEmergency().forEach((r) => { mail(r.jadeEmail, "Reminder: please share your emergency contact", `Hi ${r.first}, reply with your emergency contact name and phone number.`); n++; });
  const byR = {};
  s.assign.filter((a) => a.status !== "Completed").forEach((a) => { const r = s.resources.find((x) => x.id === a.resourceId); if (r && r.status === "Active") (byR[r.id] = byR[r.id] || []).push(a); });
  Object.entries(byR).forEach(([rid, as]) => {
    const r = s.resources.find((x) => x.id === rid);
    mail(r.jadeEmail + ", cc " + r.supervisor + ", " + s.config.duLeader, "Weekly training status",
      `Hi ${r.first}, these trainings are open:\n${as.map((a) => { const t = s.trainings.find((x) => x.id === a.trainingId); return "- " + (t ? t.name : "") + " (due " + fdate(a.due) + ")"; }).join("\n")}\nReply with Completed / In progress for each.`);
    n++;
  });
  renewals().forEach((p) => { mail(s.config.duLeader, "SOW renewal due: " + p.sow, `${p.sow} (${p.customer}) ends on ${fdate(p.end)}, in ${daysTo(p.end)} days. Funding ${money(p.funding)}.`); n++; });
  s.projects.filter(needsUpdate).forEach((p) => { mail(p.pm + ", " + p.em, "Status update overdue: " + p.sow, `No status update for ${daysSince(p.lastUpdate)} days. Please update by end of day.`); n++; });
  govOverdue().forEach(([a, k]) => { mail(s.config.duLeader, k + " overdue for " + a.name, `${k} for ${a.name} was last done ${a[k.toLowerCase()] ? fdate(a[k.toLowerCase()]) : "never"}.`); n++; });
  save(); toast(n + " reminder emails sent.");
}
export const go = (k) => { location.hash = "#" + k; };
