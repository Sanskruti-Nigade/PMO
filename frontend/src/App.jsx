import React, { useEffect, useState } from "react";
import { store, useStore, api, bump } from "./lib/store.js";
import { loadState } from "./lib/boot.js";
import { fdate, iso, TODAY, offboardPending, overdueTrain, missingEmergency } from "./lib/core.js";
import { toggleChat, closeModal, resetSample, go } from "./lib/actions.js";
import Overview from "./pages/Overview.jsx";
import { Accounts, Projects, Resources, Governance, PyramidPage } from "./pages/Portfolio.jsx";
import { Trainings, Onboarding, Holidays } from "./pages/Enablement.jsx";
import { Escalations, Raid, Demand, Initiatives } from "./pages/Risk.jsx";
import { Reminders, ServiceLines, Defaults } from "./pages/Admin.jsx";
import { EntityForm, ReleaseModal } from "./components/Modals.jsx";
import Chat from "./components/Chat.jsx";
import Login from "./components/Login.jsx";

const PAGES = [
  ["Overview", [["overview", "Executive dashboard", Overview]]],
  ["Portfolio", [["accounts", "Accounts", Accounts], ["projects", "Projects & SOWs", Projects], ["resources", "Resources", Resources], ["governance", "Account governance", Governance], ["pyramid", "Pyramid & hierarchy", PyramidPage]]],
  ["Enablement", [["trainings", "Skills & trainings", Trainings], ["onboarding", "Customer onboarding", Onboarding], ["holidays", "Holiday calendar", Holidays]]],
  ["Risk & growth", [["escalations", "Escalations", Escalations], ["raid", "RAID tracker", Raid], ["demand", "Demand & revenue loss", Demand], ["initiatives", "Initiatives", Initiatives]]],
  ["Admin", [["reminders", "Reminders & email", Reminders], ["service-lines", "Service lines", ServiceLines], ["defaults", "Global defaults", Defaults]]],
];
const ALL = Object.fromEntries(PAGES.flatMap((g) => g[1]).map(([k, l, C]) => [k, { l, C }]));
const SUBS = { overview: "Global Delivery & Managed Services", projects: "Effort excludes weekends and customer holidays", resources: "Allocations, commercials, onboarding and release", trainings: "Customer training catalog and assignments" };
function ProfileMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = React.useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const k = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", h); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, []);
  const initial = (user.name || user.email || "?").trim()[0].toUpperCase();
  const avatar = user.picture ? <img src={user.picture} alt="" referrerPolicy="no-referrer" style={{ width: 32, height: 32, borderRadius: "50%" }} /> : <span className="avatar">{initial}</span>;
  return (
    <div className="profile" ref={ref}>
      <button className="profile-btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {avatar}<span className="pname">{user.name}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ transform: open ? "rotate(180deg)" : "none" }}><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <div className="profile-menu" role="menu">
          <div className="pm-head"><b>{user.name}</b><div className="muted" title={user.email}>{user.email}</div>{user.title && <div className="muted" style={{ fontSize: 12 }}>{user.title}</div>}</div>
          <button role="menuitem" className="pm-item" onClick={onLogout}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>Logout
          </button>
        </div>
      )}
    </div>
  );
}

const readRoute = () => (ALL[location.hash.slice(1)] ? location.hash.slice(1) : "overview");

try { const t = localStorage.getItem("gdm-theme"); if (t) document.documentElement.dataset.theme = t; } catch (e) {}

export default function App() {
  useStore();
  const [ready, setReady] = useState(false), [fail, setFail] = useState(null), [menu, setMenu] = useState(false), [route, setRoute] = useState(readRoute());
  const [user, setUser] = useState(undefined); // undefined = checking, null = signed out
  const start = (u) => { store.ui.user = u; setUser(u); setReady(false); loadState().then(() => setReady(true)).catch((e) => { if (e.status !== 401) { console.error(e); setFail(e); } }); };
  useEffect(() => {
    store.ui.onUnauth = () => { setUser(null); setReady(false); store.S = null; };
    api("GET", "/api/auth/me").then((r) => start(r.user)).catch((e) => { if (e.status === 401) setUser(null); else setFail(e); });
  }, []);
  const signOut = async () => { try { await api("POST", "/api/auth/logout"); } catch (e) {} store.S = null; setReady(false); setUser(null); };
  useEffect(() => {
    const h = () => { setRoute(readRoute()); setMenu(false); const c = document.getElementById("content"); if (c) c.scrollTop = 0; };
    window.addEventListener("hashchange", h);
    const k = (e) => { if (e.key === "Escape") { if (store.ui.modal) closeModal(); else toggleChat(false); } };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("hashchange", h); window.removeEventListener("keydown", k); };
  }, []);

  if (user === null) return <Login onSignedIn={start} />;
  if (fail) return <p style={{ padding: 32, font: "16px system-ui" }}>Cannot reach the database API. Start the backend (<code>cd backend &amp;&amp; npm start</code>) and check <code>.env</code>.</p>;
  if (!ready) return <p style={{ padding: 32, font: "16px system-ui" }}>Loading…</p>;

  const { ui } = store, Page = ALL[route].C;
  const due = overdueTrain().length + offboardPending().length + missingEmergency().length;
  return (
    <>
      {ui.banner && <div role="alert" style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 99, background: "var(--red)", color: "#fff", padding: "8px 16px", fontSize: 13, textAlign: "center" }}>{ui.banner}</div>}
      <div className="app">
        <aside className={"side" + (menu ? " open" : "")}>
          <div className="brand">
            <div className="logo"><img alt="Jade Global" src="/logo.png" /></div>
            <div><b>Global Delivery Management</b><br /><small>HiTech Software and Platform</small></div>
          </div>
          <nav className="nav">
            {PAGES.map(([g, items]) => (
              <React.Fragment key={g}>
                <h4>{g}</h4>
                {items.map(([k, l]) => <button key={k} className={route === k ? "on" : ""} onClick={() => go(k)}>{l}{k === "reminders" && due ? <span className="badge">{due}</span> : null}</button>)}
              </React.Fragment>
            ))}
          </nav>
          <div className="side-foot">Data is stored in PostgreSQL. <button className="mini-link" style={{ color: "#C9D5EA" }} onClick={resetSample}>Reset sample data</button></div>
        </aside>
        <div className="main">
          <div className="top">
            <button className="btn menu-btn" aria-label="Open menu" onClick={() => setMenu((m) => !m)}>☰</button>
            <div><h1>{ALL[route].l}</h1><div className="sub">{(route === "overview" && ui.user && ui.user.title) || SUBS[route] || "HiTech Software and Platform"}</div></div>
            <div className="sp" />
            <button className="btn gold agent-btn" onClick={() => toggleChat()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg>Delivery agent</button>
            {user && <ProfileMenu user={user} onLogout={signOut} />}
          </div>
          <main className="content" id="content"><Page key={route} /></main>
        </div>
      </div>
      <Chat />
      {ui.modal && ui.modal.kind === "form" && <EntityForm key={ui.modal.ent + ui.modal.id} ent={ui.modal.ent} id={ui.modal.id} />}
      {ui.modal && ui.modal.kind === "release" && <ReleaseModal id={ui.modal.id} />}
      {ui.toast && <div className="toast" role="status">{ui.toast}</div>}
    </>
  );
}
