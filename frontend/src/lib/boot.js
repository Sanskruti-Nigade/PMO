import { store, fetchState, markSynced, saveNow, toast } from "./store.js";
import { seed } from "./core.js";

export async function loadState() {
  const r = await fetchState();
  if (r.seeded) { store.S = r.state; markSynced(); return; }
  store.S = seed();
  await saveNow(true);
}
export async function resetData() {
  store.S = seed();
  await saveNow(true);
  toast("Sample data restored.");
}
