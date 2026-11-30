import React, { useEffect, useRef, useState } from "react";
import { getAuthUser } from "../utils/sovereignAuthStore.js";
import { getPairRoomId, encryptPrivateMsg, decryptPrivateMsg } from "../utils/sovereignE2eeCrypto.js";

const ICE = { iceServers: [{ urls: "stun:://google.com" }, { urls: "stun:://google.com" }, { urls: "turn:openrelay.metered.ca:80", username: "openrelayproject", credential: "openrelayproject" }, { urls: "turn:openrelay.metered.ca:443", username: "openrelayproject", credential: "openrelayproject" }] };

export default function LiveChatAndVideo({ activeTab }) {
  const me = getAuthUser() || { email: "guest@kgt.rw", name: "Member" };
  const myEmail = String(me.email || "guest@kgt.rw").toLowerCase();
  const myName = me.name || myEmail.split("@");
  const [sideTab, setSideTab] = useState("chats");
  const [search, setSearch] = useState("");
  const [msgSearch, setMsgSearch] = useState("");
  const [online, setOnline] = useState([]);
  const [friends, setFriends] = useState([]);
  const [groups, setGroups] = useState([]);
  const [grpName, setGrpName] = useState("");
  const [statuses, setStatuses] = useState([]);
  const [statusTxt, setStatusTxt] = useState("");
  const [peer, setPeer] = useState(null);
  const [peerTyping, setPeerTyping] = useState(false);
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [vanishSec, setVanishSec] = useState(0);
  const [pinnedMsg, setPinnedMsg] = useState("");
  const [showPay, setShowPay] = useState(false);
  const [payAmt, setPayAmt] = useState("");
  const [payCur, setPayCur] = useState("RWF");
  const [editId, setEditId] = useState(null);
  const [roomId, setRoomId] = useState("");
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [callMode, setCallMode] = useState("");
  const [callSec, setCallSec] = useState(0);
  const [incomingCall, setIncomingCall] = useState(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [recAudio, setRecAudio] = useState(false);
  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  const [unread, setUnread] = useState({});
  const lastCountRef = useRef(0);
  useEffect(() => { const onR = () => setIsMobile(window.innerWidth < 768); window.addEventListener("resize", onR); return () => window.removeEventListener("resize", onR); }, []);
  function pingMsg(sender, body) { try { const ctx = new (window.AudioContext || window.webkitAudioContext)(); const o = ctx.createOscillator(); o.frequency.value = 740; o.connect(ctx.destination); o.start(); setTimeout(() => { o.stop(); ctx.close(); }, 110); } catch {} if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden) new Notification("KGT Messenger: " + sender, { body: String(body || "New message").slice(0, 70) }); }
  const vRef = useRef(null), remRef = useRef(null), callBoxRef = useRef(null), sRef = useRef(null), pcRef = useRef(null), endRef = useRef(null), fileRef = useRef(null), mrRef = useRef(null), iceBag = useRef([]);
  async function sync() {
    try {
      const r = await fetch("/api/chat/presence", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: myEmail, name: myName }) });
      if (r.ok && (r.headers.get("content-type") || "").includes("json")) { const d = await r.json(); setOnline(d.online || []); setFriends(d.friends || []); }
    } catch {
      const o = JSON.parse(localStorage.getItem("kgt_on") || "{}"); o[myEmail] = { email: myEmail, name: myName, lastSeen: Date.now() }; localStorage.setItem("kgt_on", JSON.stringify(o)); setOnline(Object.values(o));
      setFriends(JSON.parse(localStorage.getItem("kgt_fr") || "[]").filter(x => x.from_email === myEmail || x.to_email === myEmail));
    }
    try {
      const sr = await fetch("/api/chat/status");
      if (sr.ok && (sr.headers.get("content-type") || "").includes("json")) setStatuses((await sr.json()).statuses || []);
      const gr = await fetch("/api/chat/groups");
      if (gr.ok && (gr.headers.get("content-type") || "").includes("json")) setGroups((await gr.json()).groups || []);
    } catch {}
  }
  useEffect(() => { if (activeTab !== "chatvideo") return; sync(); const t = setInterval(sync, 3500); return () => clearInterval(t); }, [activeTab, myEmail]);
  useEffect(() => { if (!callMode) { setCallSec(0); return; } const t = setInterval(() => setCallSec(s => s + 1), 1000); return () => clearInterval(t); }, [callMode]);
  async function createGroup(e) { e.preventDefault(); if (!grpName.trim()) return; const nm = grpName.trim(); setGrpName(""); try { const r = await fetch("/api/chat/groups", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: nm, creatorEmail: myEmail }) }); if (r.ok) { sync(); return; } } catch {} const g = JSON.parse(localStorage.getItem("kgt_gr") || "[]"); g.unshift({ id: "grp_" + Date.now(), name: nm }); localStorage.setItem("kgt_gr", JSON.stringify(g)); setGroups(g); }
  async function postStatus(e) { e.preventDefault(); if (!statusTxt.trim()) return; const tx = statusTxt.trim(); setStatusTxt(""); try { const r = await fetch("/api/chat/status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: myEmail, name: myName, text: tx }) }); if (r.ok) { sync(); return; } } catch {} const a = JSON.parse(localStorage.getItem("kgt_st") || "[]"); a.unshift({ id: Date.now(), email: myEmail, name: myName, text: tx }); localStorage.setItem("kgt_st", JSON.stringify(a)); setStatuses(a); }
  async function reqFriend(u) { try { const r = await fetch("/api/chat/friend-request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fromEmail: myEmail, fromName: myName, toEmail: u.email, toName: u.name }) }); if (r.ok) { sync(); return; } } catch {} const f = JSON.parse(localStorage.getItem("kgt_fr") || "[]"); f.push({ id: Date.now(), from_email: myEmail, from_name: myName, to_email: u.email, to_name: u.name, status: "pending" }); localStorage.setItem("kgt_fr", JSON.stringify(f)); sync(); }
  async function respFriend(id, act) { try { const r = await fetch("/api/chat/friend-respond", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, action: act }) }); if (r.ok) { sync(); return; } } catch {} localStorage.setItem("kgt_fr", JSON.stringify(JSON.parse(localStorage.getItem("kgt_fr") || "[]").map(x => x.id === id ? { ...x, status: act } : x))); sync(); }
  async function unfriendPeer() { if (!peer || peer.isGroup) return; try { await fetch("/api/chat/unfriend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ emailA: myEmail, emailB: peer.email }) }); } catch {} localStorage.setItem("kgt_fr", JSON.stringify(JSON.parse(localStorage.getItem("kgt_fr") || "[]").filter(x => !((x.from_email === myEmail && x.to_email === peer.email) || (x.from_email === peer.email && x.to_email === myEmail))))); setPeer(null); sync(); }
  useEffect(() => { if (!peer) return; setPinnedMsg(""); setEditId(null); if (peer.isGroup) setRoomId(peer.email); else getPairRoomId(myEmail, peer.email).then(setRoomId); }, [peer, myEmail]);
  function ringTone() { try { const ctx = new (window.AudioContext || window.webkitAudioContext)(); const osc = ctx.createOscillator(); osc.frequency.value = 520; osc.connect(ctx.destination); osc.start(); setTimeout(() => { osc.stop(); ctx.close(); }, 220); } catch {} }
  function notifyTyping() { if (!roomId) return; fetch("/api/chat/typing", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ room: roomId, email: myEmail }) }).catch(() => {}); }
  async function loadM() {
    if (!roomId || !peer) return;
    let raw = [];
    try { const r = await fetch("/api/chat/messages?room=" + encodeURIComponent(roomId)); if (r.ok && (r.headers.get("content-type") || "").includes("json")) raw = (await r.json()).messages || []; else raw = JSON.parse(localStorage.getItem("kgt_m_" + roomId) || "[]"); } catch { raw = JSON.parse(localStorage.getItem("kgt_m_" + roomId) || "[]"); }
    const keyA = peer.isGroup ? "kgt_group_shared_key" : myEmail, keyB = peer.isGroup ? "kgt_group_shared_key" : peer.email;
    const dec = await Promise.all(raw.map(async m => { const p = await decryptPrivateMsg(m.message, keyA, keyB, pin); try { return { ...m, ...JSON.parse(p) }; } catch { return { ...m, kind: "text", body: p, time: m.createdAt || "Now" }; } }));
    const clean = dec.filter(m => !m.exp || m.exp > Date.now());
    if (clean.length > lastCountRef.current && lastCountRef.current > 0) { const last = clean[clean.length - 1]; if (last && last.senderName !== myName) pingMsg(last.senderName, last.body); }
    lastCountRef.current = clean.length;
    setMsgs(clean);
    try {
      const tr = await fetch("/api/chat/typing?room=" + encodeURIComponent(roomId) + "&me=" + encodeURIComponent(myEmail));
      if (tr.ok && (tr.headers.get("content-type") || "").includes("json")) setPeerTyping(Boolean((await tr.json()).typing));
      const sr = await fetch("/api/chat/signal?room=" + encodeURIComponent(roomId));
      if (sr.ok && (sr.headers.get("content-type") || "").includes("json")) {
        const sd = (await sr.json()).signal;
        if (sd && sd.caller_email !== myEmail && sd.offer && !callMode) { setIncomingCall(sd); ringTone(); }
        else if (sd && sd.answer && pcRef.current && !pcRef.current.currentRemoteDescription) { await pcRef.current.setRemoteDescription(JSON.parse(sd.answer)); if (sd.answer_ice) for (const c of JSON.parse(sd.answer_ice)) await pcRef.current.addIceCandidate(c).catch(() => {}); }
        else if (!sd && (incomingCall || callMode)) endCallCleanup(true);
      }
    } catch {}
  }
  useEffect(() => { if (!roomId || activeTab !== "chatvideo") return; loadM(); const t = setInterval(loadM, 2000); return () => clearInterval(t); }, [roomId, pin, activeTab, callMode]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs.length]);
  async function delSingle(id) { try { await fetch("/api/chat/message/" + id, { method: "DELETE" }); } catch {} setMsgs(prev => prev.filter(x => x.id !== id)); }
  async function pushPayload(obj) {
    if (!roomId || !peer) return;
    const keyA = peer.isGroup ? "kgt_group_shared_key" : myEmail, keyB = peer.isGroup ? "kgt_group_shared_key" : peer.email;
    const payload = { ...obj, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), reply: replyTo ? replyTo.body.slice(0, 60) : "", exp: vanishSec > 0 ? Date.now() + vanishSec * 1000 : 0, edited: Boolean(editId) };
    const ct = await encryptPrivateMsg(JSON.stringify(payload), keyA, keyB, pin);
    setReplyTo(null);
    if (editId) { const eid = editId; setEditId(null); try { await fetch("/api/chat/message/" + eid, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: ct }) }); } catch {} loadM(); return; }
    try { const r = await fetch("/api/chat/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ room: roomId, senderName: myName, message: ct }) }); if (r.ok) { loadM(); return; } } catch {}
    const a = JSON.parse(localStorage.getItem("kgt_m_" + roomId) || "[]"); a.push({ id: Date.now(), senderName: myName, message: ct }); localStorage.setItem("kgt_m_" + roomId, JSON.stringify(a)); loadM();
  }
  async function sendM(e) { e.preventDefault(); if (!text.trim()) return; const v = text.trim(); setText(""); await pushPayload({ kind: "text", body: v }); }
  async function sendPay(e) { e.preventDefault(); const n = Number(payAmt); if (!n || n <= 0) return; setPayAmt(""); setShowPay(false); await pushPayload({ kind: "pay", body: "Transferred " + n.toLocaleString() + " " + payCur + " to " + peer.name, amount: n, currency: payCur }); }
  function onPickFile(e) { const f = (e.target.files || []); if (!f) return; const rd = new FileReader(); rd.onload = () => { if (f.type.startsWith("image/")) pushPayload({ kind: "image", body: f.name, data: String(rd.result) }); else pushPayload({ kind: "file", body: f.name + " (" + Math.max(1, Math.round(f.size / 1024)) + " KB)" }); }; rd.readAsDataURL(f); e.target.value = ""; }
  async function toggleVoiceNote() {
    if (recAudio) { mrRef.current?.stop(); setRecAudio(false); return; }
    try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); const mr = new MediaRecorder(st); const chunks = []; mr.ondataavailable = ev => chunks.push(ev.data); mr.onstop = () => { st.getTracks().forEach(t => t.stop()); const rd = new FileReader(); rd.onload = () => pushPayload({ kind: "audio", body: "Voice Message", data: String(rd.result) }); rd.readAsDataURL(new Blob(chunks, { type: "audio/webm" })); }; mrRef.current = mr; mr.start(); setRecAudio(true); } catch {}
  }
  function endCallCleanup(silent = false) { pcRef.current?.close(); pcRef.current = null; sRef.current?.getTracks().forEach(t => t.stop()); sRef.current = null; iceBag.current = []; setCallMode(""); setIncomingCall(null); if (!silent && roomId) fetch("/api/chat/signal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ room: roomId, mode: "end" }) }).catch(() => {}); }
  async function shareScreen() { if (!pcRef.current) return; try { const ds = await navigator.mediaDevices.getDisplayMedia({ video: true }); const sender = pcRef.current.getSenders().find(s => s.track?.kind === "video"); if (sender) await sender.replaceTrack(ds.getVideoTracks()); if (vRef.current) vRef.current.srcObject = ds; } catch {} }
  function fullScreenCall() { if (callBoxRef.current?.requestFullscreen) callBoxRef.current.requestFullscreen().catch(() => {}); }
  async function startCall(mode, answeringSig = null) {
    if (callMode && !answeringSig) { endCallCleanup(); return; }
    try {
      const m = answeringSig ? answeringSig.mode : mode;
      const s = await navigator.mediaDevices.getUserMedia({ video: m === "video", audio: true });
      sRef.current = s; iceBag.current = []; setCamOn(m === "video"); setMicOn(true); setCallMode(m); setIncomingCall(null);
      setTimeout(() => { if (vRef.current) vRef.current.srcObject = s; }, 100);
      const pc = new RTCPeerConnection(ICE); pcRef.current = pc; s.getTracks().forEach(tr => pc.addTrack(tr, s));
      pc.ontrack = ev => { if (remRef.current && ev.streams && ev.streams) remRef.current.srcObject = ev.streams; };
      pc.onicecandidate = ev => { if (ev.candidate) { iceBag.current.push(ev.candidate); const field = answeringSig ? { answerIce: JSON.stringify(iceBag.current) } : { offerIce: JSON.stringify(iceBag.current) }; fetch("/api/chat/signal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ room: roomId, ...field }) }).catch(() => {}); } };
      if (answeringSig?.offer) {
        await pc.setRemoteDescription(JSON.parse(answeringSig.offer));
        if (answeringSig.offer_ice) for (const c of JSON.parse(answeringSig.offer_ice)) await pc.addIceCandidate(c).catch(() => {});
        const ans = await pc.createAnswer(); await pc.setLocalDescription(ans);
        await fetch("/api/chat/signal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ room: roomId, answer: JSON.stringify(ans) }) }).catch(() => {});
      } else {
        const off = await pc.createOffer(); await pc.setLocalDescription(off);
        await fetch("/api/chat/signal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ room: roomId, callerEmail: myEmail, callerName: myName, mode: m, offer: JSON.stringify(off) }) }).catch(() => {});
      }
    } catch {}
  }
  async function burn() { if (!roomId) return; try { await fetch("/api/chat/messages?room=" + encodeURIComponent(roomId), { method: "DELETE" }); } catch {} localStorage.removeItem("kgt_m_" + roomId); setMsgs([]); }
  if (activeTab !== "chatvideo") return null;
  const inc = friends.filter(f => f.to_email === myEmail && f.status === "pending");
  const acc = friends.filter(f => f.status === "accepted").map(f => f.from_email === myEmail ? { email: f.to_email, name: f.to_name } : { email: f.from_email, name: f.from_name });
  const q = search.trim().toLowerCase();
  const filtAcc = acc.filter(f => !q || f.name.toLowerCase().includes(q) || f.email.toLowerCase().includes(q));
  const filtOn = online.filter(u => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  const filtMsgs = msgs.filter(m => !msgSearch.trim() || String(m.body || "").toLowerCase().includes(msgSearch.trim().toLowerCase()));
  const isPeerOnline = peer && !peer.isGroup && online.some(u => u.email === peer.email);
  const fmtSec = s => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  const av = { width: 38, height: 38, borderRadius: "50%", background: "linear-gradient(135deg,#00a884,#008069)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 900, fontSize: 15, flexShrink: 0 };

  return (
    <section style={{ marginBottom: 24, borderRadius: 14, overflow: "hidden", border: "1px solid #222e35", background: "#111b21", color: "#e9edef", boxShadow: "0 12px 32px rgba(0,0,0,0.45)" }}>
      <div style={{ padding: "8px 16px", background: "#008069", color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
        <strong style={{ fontSize: 15, letterSpacing: 0.3 }}>KGT Messenger</strong>
        <span style={{ fontSize: 11.5, opacity: 0.92 }}>Zero-Knowledge E2EE Chats, Groups, Instant Transfers, and HD Video Calls</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "minmax(265px,335px) 1fr", minHeight: 540 }}>
        <div style={{ borderRight: isMobile ? "none" : "1px solid #222e35", display: isMobile && peer ? "none" : "flex", flexDirection: "column" }}>
          <div style={{ padding: "10px 12px", background: "#202c33", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div style={av}>{String(myName).toUpperCase()}</div><strong style={{ fontSize: 13 }}>{myName}</strong></div>
            <div style={{ display: "flex", gap: 3 }}>
              {["chats", "groups", "status", "online"].map(t => <button key={t} type="button" onClick={() => setSideTab(t)} style={{ padding: "4px 7px", borderRadius: 999, border: "none", background: sideTab === t ? "#00a884" : "#2a3942", color: sideTab === t ? "#111b21" : "#e9edef", fontWeight: 800, fontSize: 10, cursor: "pointer", textTransform: "capitalize" }}>{t === "chats" ? "Chats (" + acc.length + ")" : t === "online" ? "Online (" + online.length + ")" : t === "groups" ? "Groups" : "Status"}</button>)}
              {inc.length > 0 && <button type="button" onClick={() => setSideTab("req")} style={{ padding: "4px 7px", borderRadius: 999, border: "none", background: "#f59e0b", color: "#111b21", fontWeight: 900, fontSize: 10, cursor: "pointer" }}>+{inc.length}</button>}
            </div>
          </div>
          <div style={{ padding: "8px 10px", borderBottom: "1px solid #222e35" }}><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search contacts or groups..." style={{ width: "100%", boxSizing: "border-box", padding: "8px 10px", borderRadius: 8, border: "none", background: "#202c33", color: "#e9edef", fontSize: 12 }} /></div>
          <div style={{ flex: 1, overflowY: "auto" }}>
            {sideTab === "chats" && <>{filtAcc.length === 0 && <div style={{ padding: 20, textAlign: "center", fontSize: 12.5, color: "#8696a0" }}>No active chats yet. Open Online to add contacts.</div>}{filtAcc.map(f => { const on = online.some(u => u.email === f.email); return <div key={f.email} onClick={() => { setPeer(f); lastCountRef.current = 0; setUnread(u => ({ ...u, [f.email]: 0 })); if (typeof Notification !== "undefined" && Notification.permission === "default") Notification.requestPermission().catch(() => {}); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", cursor: "pointer", background: peer?.email === f.email ? "#2a3942" : "transparent", borderBottom: "1px solid #222e35" }}><div style={av}>{String(f.name).toUpperCase()}</div><div style={{ flex: 1 }}><div style={{ display: "flex", justifyContent: "space-between" }}><strong style={{ fontSize: 13 }}>{f.name}</strong><span style={{ fontSize: 10.5, color: on ? "#00a884" : "#8696a0" }}>{on ? "Online" : "Offline"}</span></div><span style={{ fontSize: 11, color: "#8696a0" }}>End-to-end encrypted</span></div></div>; })}</>}
            {sideTab === "groups" && <div style={{ padding: 10, display: "grid", gap: 8 }}><form onSubmit={createGroup} style={{ display: "flex", gap: 6 }}><input value={grpName} onChange={e => setGrpName(e.target.value)} placeholder="New encrypted group name..." style={{ flex: 1, padding: "7px 9px", borderRadius: 8, border: "none", background: "#202c33", color: "#e9edef", fontSize: 12 }} /><button type="submit" style={{ padding: "7px 10px", borderRadius: 8, border: "none", background: "#00a884", color: "#111b21", fontWeight: 800, fontSize: 11.5, cursor: "pointer" }}>Create</button></form>{groups.map(g => <div key={g.id} onClick={() => { setPeer({ email: g.id, name: g.name, isGroup: true }); lastCountRef.current = 0; }} style={{ padding: 10, borderRadius: 8, background: peer?.email === g.id ? "#2a3942" : "#202c33", cursor: "pointer", borderLeft: "3px solid #00a884" }}><strong style={{ fontSize: 13, display: "block" }}>{g.name}</strong><span style={{ fontSize: 11, color: "#8696a0" }}>Encrypted Group Room</span></div>)}</div>}
            {sideTab === "status" && <div style={{ padding: 10, display: "grid", gap: 8 }}><form onSubmit={postStatus} style={{ display: "flex", gap: 6 }}><input value={statusTxt} onChange={e => setStatusTxt(e.target.value)} placeholder="Post a 24h status update..." style={{ flex: 1, padding: "7px 9px", borderRadius: 8, border: "none", background: "#202c33", color: "#e9edef", fontSize: 12 }} /><button type="submit" style={{ padding: "7px 10px", borderRadius: 8, border: "none", background: "#00a884", color: "#111b21", fontWeight: 800, fontSize: 11.5, cursor: "pointer" }}>Post</button></form>{statuses.map(st => <div key={st.id} style={{ padding: 8, borderRadius: 8, background: "#202c33", borderLeft: "3px solid #00a884" }}><strong style={{ fontSize: 12, color: "#00a884", display: "block" }}>{st.name}</strong><span style={{ fontSize: 12 }}>{st.text}</span></div>)}</div>}
            {sideTab === "online" && filtOn.map(u => { const isMe = u.email === myEmail; const rel = friends.find(f => (f.from_email === myEmail && f.to_email === u.email) || (f.from_email === u.email && f.to_email === myEmail)); return <div key={u.email} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 12px", borderBottom: "1px solid #222e35" }}><div style={{ display: "flex", alignItems: "center", gap: 8 }}><div style={av}>{String(u.name).toUpperCase()}</div><div><strong style={{ fontSize: 12.5, display: "block" }}>{u.name}{isMe ? " (You)" : ""}</strong><span style={{ fontSize: 10.5, color: "#00a884" }}>Online</span></div></div>{!isMe && !rel && <button type="button" onClick={() => reqFriend(u)} style={{ padding: "5px 9px", borderRadius: 7, border: "none", background: "#00a884", color: "#111b21", fontWeight: 800, fontSize: 11, cursor: "pointer" }}>Add</button>}{!isMe && rel?.status === "pending" && <span style={{ fontSize: 11, color: "#fbbf24" }}>Pending</span>}{!isMe && rel?.status === "accepted" && <button type="button" onClick={() => { setPeer(u); setSideTab("chats"); }} style={{ padding: "5px 9px", borderRadius: 7, border: "none", background: "#2a3942", color: "#00a884", fontWeight: 800, fontSize: 11, cursor: "pointer" }}>Message</button>}</div>; })}
            {(sideTab === "req" || inc.length > 0) && inc.map(r => <div key={r.id} style={{ padding: "9px 12px", background: "rgba(245,158,11,0.12)", borderBottom: "1px solid #222e35", display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontSize: 12 }}><strong>{r.from_name}</strong> invited you</span><div style={{ display: "flex", gap: 4 }}><button type="button" onClick={() => respFriend(r.id, "accepted")} style={{ padding: "4px 8px", borderRadius: 6, border: "none", background: "#00a884", color: "#111b21", fontWeight: 800, fontSize: 11, cursor: "pointer" }}>Accept</button><button type="button" onClick={() => respFriend(r.id, "declined")} style={{ padding: "4px 8px", borderRadius: 6, border: "none", background: "#ef4444", color: "#fff", fontWeight: 800, fontSize: 11, cursor: "pointer" }}>Decline</button></div></div>)}
          </div>
        </div>
        <div style={{ display: isMobile && !peer ? "none" : "flex", flexDirection: "column", background: "#0b141a" }}>
          {!peer ? <div style={{ flex: 1, display: "grid", placeItems: "center", padding: 24, textAlign: "center" }}><div style={{ maxWidth: 360 }}><h3 style={{ margin: "0 0 6px", color: "#e9edef" }}>KGT Sovereign Messenger</h3><p style={{ fontSize: 12.5, color: "#8696a0", lineHeight: 1.5 }}>Select a contact or encrypted group on the left to message, send money, share voice notes, or start an HD video call.</p></div></div> : <>
            <div style={{ padding: "10px 14px", background: "#202c33", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6, borderBottom: "1px solid #222e35" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 9 }}><div style={av}>{String(peer.name).toUpperCase()}</div><div><strong style={{ fontSize: 13.5, display: "block" }}>{peer.name}</strong><span style={{ fontSize: 11, color: peerTyping ? "#00a884" : isPeerOnline ? "#00a884" : "#8696a0", fontWeight: peerTyping ? 800 : 400 }}>{peerTyping ? "typing..." : peer.isGroup ? "encrypted group" : isPeerOnline ? "online" : "offline"}</span></div></div>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }}>
                <input value={msgSearch} onChange={e => setMsgSearch(e.target.value)} placeholder="Find..." style={{ width: 85, padding: "5px 7px", borderRadius: 6, border: "none", background: "#2a3942", color: "#e9edef", fontSize: 11 }} />
                <select value={vanishSec} onChange={e => setVanishSec(Number(e.target.value))} style={{ padding: "5px 6px", borderRadius: 6, border: "none", background: vanishSec ? "#008069" : "#2a3942", color: "#e9edef", fontSize: 10.5, fontWeight: 700 }}><option value={0}>Timer: Off</option><option value={30}>30s</option><option value={300}>5m</option><option value={86400}>24h</option></select>
                {!peer.isGroup && <button type="button" onClick={() => setShowPay(v => !v)} style={{ padding: "5px 8px", borderRadius: 6, border: "none", background: "#008069", color: "#fff", fontWeight: 800, fontSize: 10.5, cursor: "pointer" }}>Pay</button>}
                {!peer.isGroup && <button type="button" onClick={() => startCall("video")} style={{ padding: "5px 8px", borderRadius: 6, border: "none", background: callMode === "video" ? "#ef4444" : "#2a3942", color: "#e9edef", fontWeight: 800, fontSize: 10.5, cursor: "pointer" }}>{callMode === "video" ? "End" : "Video"}</button>}
                {!peer.isGroup && <button type="button" onClick={() => startCall("audio")} style={{ padding: "5px 8px", borderRadius: 6, border: "none", background: callMode === "audio" ? "#ef4444" : "#2a3942", color: "#e9edef", fontWeight: 800, fontSize: 10.5, cursor: "pointer" }}>{callMode === "audio" ? "End" : "Call"}</button>}
                <button type="button" onClick={() => setShowPin(v => !v)} style={{ padding: "5px 7px", borderRadius: 6, border: "none", background: pin ? "#00a884" : "#2a3942", color: pin ? "#111b21" : "#e9edef", fontWeight: 800, fontSize: 10.5, cursor: "pointer" }}>PIN</button>
                <button type="button" onClick={burn} style={{ padding: "5px 7px", borderRadius: 6, border: "none", background: "#2a3942", color: "#fca5a5", fontWeight: 800, fontSize: 10.5, cursor: "pointer" }}>Clear</button>
                {!peer.isGroup && <button type="button" onClick={unfriendPeer} style={{ padding: "5px 7px", borderRadius: 6, border: "none", background: "#2a3942", color: "#f87171", fontWeight: 800, fontSize: 10.5, cursor: "pointer" }}>Remove</button>}
              </div>
            </div>
            {pinnedMsg && <div style={{ padding: "6px 14px", background: "#182229", borderBottom: "1px solid #00a884", display: "flex", justifyContent: "space-between", fontSize: 11.5 }}><span style={{ color: "#00a884" }}>Pinned: {pinnedMsg}</span><button type="button" onClick={() => setPinnedMsg("")} style={{ background: "none", border: "none", color: "#8696a0", cursor: "pointer" }}>X</button></div>}
            {showPay && <form onSubmit={sendPay} style={{ padding: "8px 14px", background: "#182229", borderBottom: "1px solid #222e35", display: "flex", gap: 6, alignItems: "center" }}><input type="number" value={payAmt} onChange={e => setPayAmt(e.target.value)} placeholder="Amount..." style={{ flex: 1, padding: "6px 9px", borderRadius: 6, border: "none", background: "#2a3942", color: "#e9edef", fontSize: 12 }} /><select value={payCur} onChange={e => setPayCur(e.target.value)} style={{ padding: "6px 8px", borderRadius: 6, border: "none", background: "#2a3942", color: "#e9edef", fontSize: 12 }}><option>RWF</option><option>USD</option><option>USDT</option></select><button type="submit" style={{ padding: "6px 12px", borderRadius: 6, border: "none", background: "#00a884", color: "#111b21", fontWeight: 900, fontSize: 12, cursor: "pointer" }}>Send Money</button></form>}
            {incomingCall && <div style={{ padding: "9px 14px", background: "#005c4b", display: "flex", justifyContent: "space-between", alignItems: "center" }}><strong style={{ fontSize: 12.5 }}>Incoming {incomingCall.mode === "video" ? "Video" : "Voice"} Call from {incomingCall.caller_name}</strong><div style={{ display: "flex", gap: 6 }}><button type="button" onClick={() => startCall(incomingCall.mode, incomingCall)} style={{ padding: "5px 10px", borderRadius: 7, border: "none", background: "#00a884", color: "#111b21", fontWeight: 900, cursor: "pointer" }}>Accept</button><button type="button" onClick={() => endCallCleanup()} style={{ padding: "5px 10px", borderRadius: 7, border: "none", background: "#ef4444", color: "#fff", fontWeight: 900, cursor: "pointer" }}>Decline</button></div></div>}
            {showPin && <div style={{ padding: "7px 12px", background: "#182229" }}><input type="password" value={pin} onChange={e => setPin(e.target.value)} placeholder="Shared Secret PIN..." style={{ width: "100%", boxSizing: "border-box", padding: "6px 9px", borderRadius: 6, border: "1px solid #00a884", background: "#2a3942", color: "#e9edef", fontSize: 12 }} /></div>}
            {callMode && <div ref={callBoxRef} style={{ padding: 12, background: "#091014", borderBottom: "1px solid #00a884", display: "grid", gap: 8, textAlign: "center" }}><div style={{ fontSize: 12, color: "#00a884", fontWeight: 800 }}>HD Encrypted {callMode === "video" ? "Video" : "Voice"} Call with {peer.name} ({fmtSec(callSec)})</div>{callMode === "video" && <div style={{ position: "relative", minHeight: 220, background: "#000", borderRadius: 10, overflow: "hidden" }}><video ref={remRef} autoPlay playsInline style={{ width: "100%", maxHeight: 280, objectFit: "cover" }} /><video ref={vRef} autoPlay muted playsInline style={{ position: "absolute", right: 10, bottom: 10, width: 120, height: 90, borderRadius: 8, border: "2px solid #00a884", objectFit: "cover", background: "#111" }} /></div>}<div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}><button type="button" onClick={() => { const n = !micOn; sRef.current?.getAudioTracks().forEach(t => (t.enabled = n)); setMicOn(n); }} style={{ padding: "6px 12px", borderRadius: 999, border: "none", background: micOn ? "#2a3942" : "#ef4444", color: "#fff", fontWeight: 800, cursor: "pointer" }}>{micOn ? "Mute" : "Unmute"}</button>{callMode === "video" && <button type="button" onClick={() => { const n = !camOn; sRef.current?.getVideoTracks().forEach(t => (t.enabled = n)); setCamOn(n); }} style={{ padding: "6px 12px", borderRadius: 999, border: "none", background: camOn ? "#2a3942" : "#ef4444", color: "#fff", fontWeight: 800, cursor: "pointer" }}>{camOn ? "Cam Off" : "Cam On"}</button>}{callMode === "video" && <button type="button" onClick={shareScreen} style={{ padding: "6px 12px", borderRadius: 999, border: "none", background: "#008069", color: "#fff", fontWeight: 800, cursor: "pointer" }}>Share Screen</button>}{callMode === "video" && <button type="button" onClick={fullScreenCall} style={{ padding: "6px 12px", borderRadius: 999, border: "none", background: "#2a3942", color: "#fff", fontWeight: 800, cursor: "pointer" }}>Full Screen</button>}<button type="button" onClick={() => endCallCleanup()} style={{ padding: "6px 14px", borderRadius: 999, border: "none", background: "#ef4444", color: "#fff", fontWeight: 900, cursor: "pointer" }}>End Call</button></div></div>}
            <div style={{ flex: 1, overflowY: "auto", padding: "12px 16px", display: "grid", gap: 7, alignContent: "start", maxHeight: 340 }}>
              <div style={{ justifySelf: "center", padding: "5px 10px", borderRadius: 7, background: "#182229", color: "#ffd279", fontSize: 11, textAlign: "center" }}>Messages and calls are end-to-end encrypted. No one outside of this chat can read or listen to them.</div>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }}>
                <input value={msgSearch} onChange={e => setMsgSearch(e.target.value)} placeholder="Find..." style={{ width: 85, padding: "5px 7px", borderRadius: 6, border: "none", background: "#2a3942", color: "#e9edef", fontSize: 11 }} />
                <select value={vanishSec} onChange={e => setVanishSec(Number(e.target.value))} style={{ padding: "5px 6px", borderRadius: 6, border: "none", background: vanishSec ? "#008069" : "#2a3942", color: "#e9edef", fontSize: 10.5, fontWeight: 700 }}><option value={0}>Timer: Off</option><option value={30}>30s</option><option value={300}>5m</option><option value={86400}>24h</option></select>
                {!peer.isGroup && <button type="button" onClick={() => setShowPay(v => !v)} style={{ padding: "5px 8px", borderRadius: 6, border: "none", background: "#008069", color: "#fff", fontWeight: 800, fontSize: 10.5, cursor: "pointer" }}>Pay</button>}
                {!peer.isGroup && <button type="button" onClick={() => startCall("video")} style={{ padding: "5px 8px", borderRadius: 6, border: "none", background: callMode === "video" ? "#ef4444" : "#2a3942", color: "#e9edef", fontWeight: 800, fontSize: 10.5, cursor: "pointer" }}>{callMode === "video" ? "End" : "Video"}</button>}
                {!peer.isGroup && <button type="button" onClick={() => startCall("audio")} style={{ padding: "5px 8px", borderRadius: 6, border: "none", background: callMode === "audio" ? "#ef4444" : "#2a3942", color: "#e9edef", fontWeight: 800, fontSize: 10.5, cursor: "pointer" }}>{callMode === "audio" ? "End" : "Call"}</button>}
                <button type="button" onClick={() => setShowPin(v => !v)} style={{ padding: "5px 7px", borderRadius: 6, border: "none", background: pin ? "#00a884" : "#2a3942", color: pin ? "#111b21" : "#e9edef", fontWeight: 800, fontSize: 10.5, cursor: "pointer" }}>PIN</button>
                <button type="button" onClick={burn} style={{ padding: "5px 7px", borderRadius: 6, border: "none", background: "#2a3942", color: "#fca5a5", fontWeight: 800, fontSize: 10.5, cursor: "pointer" }}>Clear</button>
                {!peer.isGroup && <button type="button" onClick={unfriendPeer} style={{ padding: "5px 7px", borderRadius: 6, border: "none", background: "#2a3942", color: "#f87171", fontWeight: 800, fontSize: 10.5, cursor: "pointer" }}>Remove</button>}
              </div>
            </div>
            {pinnedMsg && <div style={{ padding: "6px 14px", background: "#182229", borderBottom: "1px solid #00a884", display: "flex", justifyContent: "space-between", fontSize: 11.5 }}><span style={{ color: "#00a884" }}>Pinned: {pinnedMsg}</span><button type="button" onClick={() => setPinnedMsg("")} style={{ background: "none", border: "none", color: "#8696a0", cursor: "pointer" }}>X</button></div>}
            {showPay && <form onSubmit={sendPay} style={{ padding: "8px 14px", background: "#182229", borderBottom: "1px solid #222e35", display: "flex", gap: 6, alignItems: "center" }}><input type="number" value={payAmt} onChange={e => setPayAmt(e.target.value)} placeholder="Amount..." style={{ flex: 1, padding: "6px 9px", borderRadius: 6, border: "none", background: "#2a3942", color: "#e9edef", fontSize: 12 }} /><select value={payCur} onChange={e => setPayCur(e.target.value)} style={{ padding: "6px 8px", borderRadius: 6, border: "none", background: "#2a3942", color: "#e9edef", fontSize: 12 }}><option>RWF</option><option>USD</option><option>USDT</option></select><button type="submit" style={{ padding: "6px 12px", borderRadius: 6, border: "none", background: "#00a884", color: "#111b21", fontWeight: 900, fontSize: 12, cursor: "pointer" }}>Send Money</button></form>}
            {incomingCall && <div style={{ padding: "9px 14px", background: "#005c4b", display: "flex", justifyContent: "space-between", alignItems: "center" }}><strong style={{ fontSize: 12.5 }}>Incoming {incomingCall.mode === "video" ? "Video" : "Voice"} Call from {incomingCall.caller_name}</strong><div style={{ display: "flex", gap: 6 }}><button type="button" onClick={() => startCall(incomingCall.mode, incomingCall)} style={{ padding: "5px 10px", borderRadius: 7, border: "none", background: "#00a884", color: "#111b21", fontWeight: 900, cursor: "pointer" }}>Accept</button><button type="button" onClick={() => endCallCleanup()} style={{ padding: "5px 10px", borderRadius: 7, border: "none", background: "#ef4444", color: "#fff", fontWeight: 900, cursor: "pointer" }}>Decline</button></div></div>}
            {showPin && <div style={{ padding: "7px 12px", background: "#182229" }}><input type="password" value={pin} onChange={e => setPin(e.target.value)} placeholder="Shared Secret PIN..." style={{ width: "100%", boxSizing: "border-box", padding: "6px 9px", borderRadius: 6, border: "1px solid #00a884", background: "#2a3942", color: "#e9edef", fontSize: 12 }} /></div>}
            {callMode && <div ref={callBoxRef} style={{ padding: 12, background: "#091014", borderBottom: "1px solid #00a884", display: "grid", gap: 8, textAlign: "center" }}><div style={{ fontSize: 12, color: "#00a884", fontWeight: 800 }}>HD Encrypted {callMode === "video" ? "Video" : "Voice"} Call with {peer.name} ({fmtSec(callSec)})</div>{callMode === "video" && <div style={{ position: "relative", minHeight: 220, background: "#000", borderRadius: 10, overflow: "hidden" }}><video ref={remRef} autoPlay playsInline style={{ width: "100%", maxHeight: 280, objectFit: "cover" }} /><video ref={vRef} autoPlay muted playsInline style={{ position: "absolute", right: 10, bottom: 10, width: 120, height: 90, borderRadius: 8, border: "2px solid #00a884", objectFit: "cover", background: "#111" }} /></div>}<div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}><button type="button" onClick={() => { const n = !micOn; sRef.current?.getAudioTracks().forEach(t => (t.enabled = n)); setMicOn(n); }} style={{ padding: "6px 12px", borderRadius: 999, border: "none", background: micOn ? "#2a3942" : "#ef4444", color: "#fff", fontWeight: 800, cursor: "pointer" }}>{micOn ? "Mute" : "Unmute"}</button>{callMode === "video" && <button type="button" onClick={() => { const n = !camOn; sRef.current?.getVideoTracks().forEach(t => (t.enabled = n)); setCamOn(n); }} style={{ padding: "6px 12px", borderRadius: 999, border: "none", background: camOn ? "#2a3942" : "#ef4444", color: "#fff", fontWeight: 800, cursor: "pointer" }}>{camOn ? "Cam Off" : "Cam On"}</button>}{callMode === "video" && <button type="button" onClick={shareScreen} style={{ padding: "6px 12px", borderRadius: 999, border: "none", background: "#008069", color: "#fff", fontWeight: 800, cursor: "pointer" }}>Share Screen</button>}{callMode === "video" && <button type="button" onClick={fullScreenCall} style={{ padding: "6px 12px", borderRadius: 999, border: "none", background: "#2a3942", color: "#fff", fontWeight: 800, cursor: "pointer" }}>Full Screen</button>}<button type="button" onClick={() => endCallCleanup()} style={{ padding: "6px 14px", borderRadius: 999, border: "none", background: "#ef4444", color: "#fff", fontWeight: 900, cursor: "pointer" }}>End Call</button></div></div>}
            <div style={{ flex: 1, overflowY: "auto", padding: "12px 16px", display: "grid", gap: 7, alignContent: "start", maxHeight: 340 }}>
              <div style={{ justifySelf: "center", padding: "5px 10px", borderRadius: 7, background: "#182229", color: "#ffd279", fontSize: 11, textAlign: "center" }}>Messages and calls are end-to-end encrypted. No one outside of this chat can read or listen to them.</div>
              {filtMsgs.map(m => { const mine = m.senderName === myName; return <div key={m.id} onDoubleClick={() => setReplyTo(m)} style={{ justifySelf: mine ? "end" : "start", maxWidth: "75%", padding: "6px 10px", borderRadius: 8, background: m.kind === "pay" ? "#065f46" : mine ? "#005c4b" : "#202c33", border: m.kind === "pay" ? "1px solid #34d399" : "none", cursor: "pointer" }}>{peer.isGroup && !mine && <div style={{ fontSize: 10.5, color: "#00a884", fontWeight: 800, marginBottom: 2 }}>{m.senderName}</div>}{m.reply && <div style={{ padding: "3px 6px", marginBottom: 4, borderLeft: "3px solid #00a884", background: "rgba(0,0,0,0.2)", fontSize: 11 }}>Reply: {m.reply}</div>}{m.kind === "image" && m.data ? <img src={m.data} alt={m.body} style={{ maxWidth: "100%", maxHeight: 190, borderRadius: 6 }} /> : m.kind === "audio" && m.data ? <audio controls src={m.data} style={{ height: 30, maxWidth: 210 }} /> : <div style={{ fontSize: 13, wordBreak: "break-word", fontWeight: m.kind === "pay" ? 800 : 400 }}>{m.body}</div>}<div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 6, fontSize: 10, color: "#8696a0" }}>{m.edited && <span>edited</span>}<span>{m.time || ""}</span>{mine && <span style={{ color: "#53bdeb", fontWeight: 900 }}>✓✓</span>}<button type="button" onClick={e => { e.stopPropagation(); setPinnedMsg(String(m.body || "").slice(0, 65)); }} style={{ background: "none", border: "none", color: "#93c5fd", fontSize: 9.5, cursor: "pointer", padding: 0 }}>Pin</button>{mine && m.kind === "text" && m.id && <button type="button" onClick={e => { e.stopPropagation(); setEditId(m.id); setText(m.body); }} style={{ background: "none", border: "none", color: "#fde047", fontSize: 9.5, cursor: "pointer", padding: 0 }}>Edit</button>}{mine && m.id && <button type="button" onClick={e => { e.stopPropagation(); delSingle(m.id); }} style={{ background: "none", border: "none", color: "#fca5a5", fontSize: 9.5, cursor: "pointer", padding: 0 }}>Del</button>}</div></div>; })}
              <div ref={endRef} />
            </div>
            {(replyTo || editId) && <div style={{ padding: "5px 12px", background: "#182229", display: "flex", justifyContent: "space-between", fontSize: 11.5 }}><span style={{ color: "#00a884" }}>{editId ? "Editing message..." : "Replying: " + replyTo.body.slice(0, 50)}</span><button type="button" onClick={() => { setReplyTo(null); setEditId(null); }} style={{ background: "none", border: "none", color: "#8696a0", cursor: "pointer" }}>X</button></div>}
            <form onSubmit={sendM} style={{ padding: "9px 12px", background: "#202c33", display: "flex", gap: 6 }}>
              <button type="button" onClick={() => fileRef.current?.click()} style={{ padding: "6px 9px", borderRadius: 7, border: "none", background: "#2a3942", color: "#e9edef", fontWeight: 800, fontSize: 11.5, cursor: "pointer" }}>Attach</button>
              <input ref={fileRef} type="file" onChange={onPickFile} style={{ display: "none" }} />
              <input value={text} onChange={e => { setText(e.target.value); notifyTyping(); }} placeholder={editId ? "Update message..." : "Type a message"} style={{ flex: 1, padding: "9px 12px", borderRadius: 9, border: "none", background: "#2a3942", color: "#e9edef", fontSize: 13 }} />
              {text.trim() ? <button type="submit" style={{ padding: "8px 14px", borderRadius: 9, border: "none", background: "#00a884", color: "#111b21", fontWeight: 900, fontSize: 12, cursor: "pointer" }}>{editId ? "Save" : "Send"}</button> : <button type="button" onClick={toggleVoiceNote} style={{ padding: "8px 12px", borderRadius: 9, border: "none", background: recAudio ? "#ef4444" : "#00a884", color: "#111b21", fontWeight: 900, fontSize: 12, cursor: "pointer" }}>{recAudio ? "Stop" : "Voice"}</button>}
            </form>
          </>}
        </div>
      </div>
    </section>
  );
}
