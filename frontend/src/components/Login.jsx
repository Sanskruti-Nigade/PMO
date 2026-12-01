import React, { useEffect, useRef, useState } from "react";
import { api } from "../lib/store.js";

// Google sign-in. The server verifies the token and checks the email against the employee master.
export default function Login({ onSignedIn }) {
  const btn = useRef(null);
  const [err, setErr] = useState(""), [cfgErr, setCfgErr] = useState(""), [mode, setMode] = useState(""), [email, setEmail] = useState("");
  const emailLogin = async (e) => { e.preventDefault(); setErr(""); try { onSignedIn((await api("POST", "/api/auth/email", { email })).user); } catch (x) { setErr(x.message); } };

  useEffect(() => {
    let dead = false;
    (async () => {
      let clientId;
      try { const c = await api("GET", "/api/auth/config"); clientId = c.clientId; setMode(c.mode); if (c.mode === "email") return; }
      catch (e) { return setCfgErr(e.message); }
      await new Promise((ok, no) => {
        if (window.google && window.google.accounts) return ok();
        const s = document.createElement("script");
        s.src = "https://accounts.google.com/gsi/client"; s.async = true; s.onload = ok; s.onerror = () => no(new Error("Could not load Google sign-in. Check your internet connection."));
        document.head.appendChild(s);
      }).catch((e) => setCfgErr(e.message));
      if (dead || !window.google) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (resp) => {
          setErr("");
          try { const r = await api("POST", "/api/auth/google", { credential: resp.credential }); onSignedIn(r.user); }
          catch (e) { setErr(e.message); }
        },
      });
      if (btn.current) window.google.accounts.id.renderButton(btn.current, { theme: "outline", size: "large", text: "signin_with", width: 280 });
    })();
    return () => { dead = true; };
  }, []);

  return (
    <div className="login-bg">
      <div className="login-brand">
        <img alt="Jade Global" src="/logo.png" />
        <h1>Global Delivery Management</h1>
        <p>Delivery, governance and growth in one place</p>
      </div>
      <div className="login-card">
        <h2>Welcome Back !</h2>
        <p className="muted">Sign in to continue</p>
        {mode === "email" ? (
          <form onSubmit={emailLogin}>
            <div className="field" style={{ textAlign: "left" }}><label htmlFor="em">Work email</label><input id="em" type="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@jadeglobal.com" /></div>
            <button className="btn pri" style={{ marginTop: 12, width: "100%" }}>Continue</button>
          </form>
        ) : <div ref={btn} style={{ display: "flex", justifyContent: "center", minHeight: 44, margin: "18px 0 6px" }} />}
        {err && <p className="formerr" role="alert" style={{ marginTop: 14 }}>{err}</p>}
        {cfgErr && <p className="formerr" role="alert" style={{ marginTop: 14 }}>{cfgErr}</p>}
        <div className="login-sep"><span>{mode === "email" ? "Employee email check" : "Secure login with Google"}</span></div>
      </div>
    </div>
  );
}
