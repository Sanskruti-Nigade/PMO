import { useSyncExternalStore } from "react";

// Workspace state (loaded from PostgreSQL through the API) plus UI state, with a tiny subscribe/bump store.
export const store = { S: null, v: 0, ui: { toast: "", modal: null, chat: false } };
const subs = new Set();
export const bump = () => { store.v++; subs.forEach((f) => f()); };
export const useStore = () => useSyncExternalStore((cb) => (subs.add(cb), () => subs.delete(cb)), () => store.v);

const API = import.meta.env.VITE_API_URL || "";
export async function api(method, url, body) {
  const r = await fetch(API + url, { method, credentials: "include", headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) {
    let msg = "";
    try { msg = (await r.json()).error || ""; } catch (e) {}
    const err = new Error(msg || `${method} ${url} -> ${r.status}`);
    err.status = r.status;
    if (r.status === 401 && store.ui.onUnauth) store.ui.onUnauth();
    throw err;
  }
  return r.json();
}

const synced = {};
let timer = null, chain = Promise.resolve();
export const setBanner = (m) => { store.ui.banner = m; bump(); };

export async function pushAll(force) {
  if (!store.S) return;
  for (const k of Object.keys(store.S)) {
    if (k === "v") continue;
    const j = JSON.stringify(store.S[k]);
    if (!force && synced[k] === j) continue;
    try { await api("PUT", "/api/state/" + k, store.S[k]); synced[k] = j; if (store.ui.banner) setBanner(""); }
    catch (e) { console.error(e); setBanner("Could not save to the database. Changes will retry on the next edit."); }
  }
}
// Call after mutating store.S: re-renders now, writes to PostgreSQL shortly after.
export function save() {
  bump();
  clearTimeout(timer);
  timer = setTimeout(() => { chain = chain.then(() => pushAll()); }, 250);
}
export const saveNow = (force) => (chain = chain.then(() => pushAll(force)));
export const fetchState = () => api("GET", "/api/state");
export const markSynced = () => Object.keys(store.S).forEach((k) => { if (k !== "v") synced[k] = JSON.stringify(store.S[k]); });

let toastTimer;
export function toast(m) {
  store.ui.toast = m; bump();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { store.ui.toast = ""; bump(); }, 3800);
}
