import { initSovereignGlobalSync } from "./utils/sovereignSyncEngine.js";
initSovereignGlobalSync();
import "./vercelCloudEngine.js";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

class SafeBoundary extends React.Component {
 constructor(props) {
 super(props);
 this.state = { error: null };
 }
 static getDerivedStateFromError(error) {
 return { error };
 }
 render() {
 if (this.state.error) {
 return (
 <div style={{ padding: 24, background: "#0f172a", color: "#f8fafc", minHeight: "100vh", fontFamily: "sans-serif" }}>
 <h2 style={{ color: "#38bdf8" }}>Kigali Global Tracker — Safe Recovery Mode</h2>
 <p style={{ color: "#cbd5e1" }}>Detected component notice: <strong>{String(this.state.error?.message || this.state.error)}</strong></p>
 <button
 type="button"
 onClick={() => { localStorage.removeItem("kgt-active-tab"); window.location.reload(); }}
 style={{ padding: "10px 16px", borderRadius: 8, border: "none", background: "#06b6d4", color: "#02131d", fontWeight: 700, cursor: "pointer" }}
 >
 Reset View & Reload Dashboard
 </button>
 </div>
 );
 }
 return this.props.children;
 }
}

ReactDOM.createRoot(document.getElementById("root")).render(
 <SafeBoundary>
 <App />
 </SafeBoundary>
);


if (typeof window !== "undefined") {
  const attachGlobalSend = () => {
    document.querySelectorAll("input:not([type]),input[type=text],input[type=search],input[type=number],textarea").forEach(el => {
      if (el.dataset.kgtSendDone || el.type === "hidden" || el.readOnly || el.disabled) return;
      const p = el.parentElement;
      if (!p) return;
      const hasBtn = Array.from(p.querySelectorAll("button")).some(b => /send|ask|post|submit|save|pay|create/i.test(b.textContent || ""));
      if (hasBtn) { el.dataset.kgtSendDone = "1"; return; }
      el.dataset.kgtSendDone = "1";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Send";
      btn.style.cssText = "margin-left:6px;padding:6px 12px;border-radius:8px;border:none;background:#00a884;color:#0b141a;font-weight:900;font-size:11.5px;cursor:pointer;flex-shrink:0;";
      btn.onclick = () => {
        el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", keyCode: 13, bubbles: true }));
        el.dispatchEvent(new KeyboardEvent("keypress", { key: "Enter", code: "Enter", keyCode: 13, bubbles: true }));
        el.dispatchEvent(new KeyboardEvent("keyup", { key: "Enter", code: "Enter", keyCode: 13, bubbles: true }));
        const frm = el.closest("form");
        if (frm && typeof frm.requestSubmit === "function") frm.requestSubmit();
      };
      el.insertAdjacentElement("afterend", btn);
    });
  };
  setInterval(attachGlobalSend, 900);
}

if(typeof navigator!=="undefined"&&"serviceWorker" in navigator){navigator.serviceWorker.getRegistrations().then(rs=>rs.forEach(r=>r.unregister()));}
