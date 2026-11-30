import React, { useMemo, useState } from "react";
import LiveChatAndVideo from "./LiveChatAndVideo.jsx";

const CORE_ENGINES = [
  { id: "chatvideo", title: "KGT Messenger (Encrypted Chat, Groups & HD Video Call)", cat: "Messenger & Video", keys: "messenger chat video call voice note status group pay message friend online" },
  { id: "wallet", title: "Unified Sovereign Wallet (RWF, USD, USDT, BTC & Withdraw)", cat: "Finance & Bank", keys: "wallet balance deposit withdraw rwf usd usdt momo airtel bank transfer" },
  { id: "trade", title: "Live Spot & Futures Crypto / Gold Trading Terminal", cat: "Trading", keys: "trade buy sell btc eth sol gold paxg chart orderbook futures" },
  { id: "p2p", title: "Rwanda & East Africa P2P Escrow (MTN MoMo & BK)", cat: "P2P Exchange", keys: "p2p momo airtel bk escrow rwf kes ugx tzs exchange" },
  { id: "sports", title: "Top 150 World Football Nations & Live Sportsbook", cat: "Sportsbook", keys: "sports football soccer odds premier league laliga apr rayon match bet" },
  { id: "casino", title: "VIP Casino, Aviator Crash & Provably Fair Games", cat: "Gaming", keys: "casino aviator crash roulette blackjack slots poker spin" },
  { id: "loans", title: "Instant Crypto & Gold-Backed RWF Loans & Savings Vault", cat: "Credit & Yield", keys: "loan credit borrow savings apy interest vault" },
  { id: "ai", title: "KGT Sovereign Omni-AI Copilot & Market Analyst", cat: "Artificial Intelligence", keys: "ai assistant copilot ask chatgpt analyst tax roi" },
  { id: "overview", title: "Global Market Overview & Live FX Benchmark", cat: "Markets", keys: "overview market cap dominance overview prices" }
];

export default function SovereignGlobalSearchBar({ hubs = [], onSelectTab, onSelectHub }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [messengerOpen, setMessengerOpen] = useState(false);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    const all = [
      ...CORE_ENGINES,
      ...(Array.isArray(hubs) ? hubs.map((h, i) => ({
        id: h.tab || "overview",
        hubId: h.id || i,
        title: h.title || h.name || "Enterprise Hub",
        cat: h.category || "Enterprise Module",
        keys: `${h.title || ""} ${h.name || ""} ${h.category || ""} ${h.desc || ""}`.toLowerCase()
      })) : [])
    ];
    if (!query) return CORE_ENGINES.slice(0, 7);
    return all.filter(item =>
      item.title.toLowerCase().includes(query) ||
      item.cat.toLowerCase().includes(query) ||
      item.keys.includes(query)
    ).slice(0, 12);
  }, [q, hubs]);

  function launch(item) {
    setOpen(false);
    setQ("");
    if (item.id === "chatvideo") {
      setMessengerOpen(true);
      return;
    }
    setMessengerOpen(false);
    if (item.hubId && typeof onSelectHub === "function") onSelectHub(item.hubId);
    if (typeof onSelectTab === "function") onSelectTab(item.id);
    window.dispatchEvent(new CustomEvent("kgt:navigate", { detail: { tab: item.id, hubId: item.hubId } }));
    const target = document.querySelector(`[data-tab="${item.id}"], #${item.id}, main`);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div style={{ position: "relative", margin: "10px 0 14px", zIndex: 50 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 12, background: "#0f172a", border: "1px solid #334155", boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}>
        <span style={{ fontSize: 11, fontWeight: 900, padding: "3px 8px", borderRadius: 6, background: "#008069", color: "#fff" }}>SEARCH</span>
        <input
          value={q}
          onFocus={() => setOpen(true)}
          onChange={e => { setQ(e.target.value); setOpen(true); }}
          onKeyDown={e => { if (e.key === "Enter" && results) launch(results); if (e.key === "Escape") setOpen(false); }}
          placeholder="Search Messenger, Video Call, Wallet, RWF, Trade, Sports, AI..."
          style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: "#f8fafc", fontSize: 13.5, fontWeight: 500 }}
        />
        {q && <button type="button" onClick={() => setQ("")} style={{ background: "#1e293b", border: "none", color: "#94a3b8", borderRadius: 6, padding: "3px 8px", fontSize: 11, cursor: "pointer" }}>Clear</button>}
        <button type="button" onClick={() => setMessengerOpen(v => !v)} style={{ padding: "5px 10px", borderRadius: 8, border: "none", background: messengerOpen ? "#ef4444" : "#00a884", color: messengerOpen ? "#fff" : "#0b141a", fontWeight: 900, fontSize: 11.5, cursor: "pointer" }}>
          {messengerOpen ? "Close Messenger" : "Open Messenger"}
        </button>
      </div>

      {open && (
        <div style={{ position: "absolute", left: 0, right: 0, top: "calc(100% + 6px)", background: "#0f172a", border: "1px solid #00a884", borderRadius: 12, boxShadow: "0 18px 40px rgba(0,0,0,0.65)", overflow: "hidden", maxHeight: 380, overflowY: "auto" }}>
          <div style={{ padding: "7px 12px", background: "#1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, color: "#94a3b8" }}>
            <span>{q.trim() ? `Showing ${results.length} instant matches` : "Quick Launch Shortcuts (Click any item to open immediately)"}</span>
            <button type="button" onClick={() => setOpen(false)} style={{ background: "none", border: "none", color: "#cbd5e1", fontWeight: 800, cursor: "pointer" }}>Close</button>
          </div>
          {results.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              onClick={() => launch(item)}
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "10px 14px", borderBottom: "1px solid #1e293b", cursor: "pointer", background: idx === 0 ? "rgba(0,168,132,0.12)" : "transparent" }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#f8fafc" }}>{item.title}</div>
                <div style={{ fontSize: 11, color: "#38bdf8", marginTop: 2 }}>{item.cat}</div>
              </div>
              <span style={{ padding: "4px 10px", borderRadius: 999, background: "#00a884", color: "#0b141a", fontWeight: 900, fontSize: 11 }}>Open</span>
            </div>
          ))}
        </div>
      )}

      {messengerOpen && (
        <div style={{ marginTop: 12 }}>
          <LiveChatAndVideo activeTab="chatvideo" />
        </div>
      )}
    </div>
  );
}
