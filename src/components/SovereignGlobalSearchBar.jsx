import React, { useMemo, useState } from "react";
import LiveChatAndVideo from "./LiveChatAndVideo.jsx";
import SovereignMasterWalletBar from "./SovereignMasterWalletBar.jsx";
import SovereignP2pOrderbookHub from "./SovereignP2pOrderbookHub.jsx";
import SovereignLiveChartsHub from "./SovereignLiveChartsHub.jsx";
import InteractiveSportsAndGamesHub from "./InteractiveSportsAndGamesHub.jsx";
import SovereignCollateralLoanDesk from "./SovereignCollateralLoanDesk.jsx";
import SovereignGatsiboAgroVault from "./SovereignGatsiboAgroVault.jsx";
import SovereignMineralsAndMiningHub from "./SovereignMineralsAndMiningHub.jsx";
import SovereignQrPaymentHub from "./SovereignQrPaymentHub.jsx";
import GovTechIremboCityHub from "./GovTechIremboCityHub.jsx";
import SovereignOmniAiSuperHub from "./SovereignOmniAiSuperHub.jsx";

const CORE_ENGINES = [
  { id: "chatvideo", short: "Messenger", title: "KGT Messenger (Encrypted Chat, Groups & HD Video Call)", cat: "Messenger & Video", keys: "messenger chat video call voice note status group pay message friend online" },
  { id: "wallet", short: "Wallet", title: "Unified Sovereign Wallet (RWF, USD, USDT, BTC & Withdraw)", cat: "Finance & Bank", keys: "wallet balance deposit withdraw rwf usd usdt momo airtel bank transfer" },
  { id: "p2p", short: "P2P MoMo", title: "Rwanda & East Africa P2P Escrow (MTN MoMo & BK)", cat: "P2P Exchange", keys: "p2p momo airtel bk escrow rwf kes ugx tzs exchange" },
  { id: "trade", short: "Live Charts", title: "Live Spot & Futures Crypto / Gold Trading Charts", cat: "Trading & Charts", keys: "trade charts buy sell btc eth sol gold paxg orderbook futures" },
  { id: "sports", short: "Sports & Casino", title: "Top 150 World Football Nations & VIP Casino Arena", cat: "Sportsbook & Gaming", keys: "sports football soccer casino aviator odds premier league laliga apr rayon match" },
  { id: "loans", short: "Loans", title: "Instant Crypto & Gold-Backed RWF Loans & Collateral", cat: "Credit & Loans", keys: "loan credit borrow collateral rwf usdt interest" },
  { id: "gatsibo", short: "Gatsibo Agro", title: "Gatsibo Agro-Commodity & Livestock Investment Vault", cat: "Rwanda Agriculture", keys: "gatsibo agro agriculture coffee maize livestock rwanda" },
  { id: "minerals", short: "3Ts Minerals", title: "Rwanda 3Ts Cassiterite, Coltan & 999.9 Gold Hub", cat: "Mining & Gold", keys: "minerals mining gold coltan cassiterite rutongo rwanda" },
  { id: "qrpay", short: "QR Pay", title: "QR SoftPOS Scan-to-Pay & Instant Merchant Invoice", cat: "Payments", keys: "qr scan pay merchant pos invoice" },
  { id: "irembo", short: "Irembo GovTech", title: "GovTech Irembo, RRA EBM Tax & Smart City Services", cat: "Public Services", keys: "irembo govtech rra tax ebm passport nida" },
  { id: "ai", short: "Omni-AI", title: "KGT Sovereign Omni-AI Copilot & Market Analyst", cat: "Artificial Intelligence", keys: "ai assistant copilot ask analyst tax roi" }
];

export default function SovereignGlobalSearchBar({ hubs = [], onSelectTab, onSelectHub }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [activeStudio, setActiveStudio] = useState("");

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
    if (!query) return CORE_ENGINES;
    return all.filter(item =>
      item.title.toLowerCase().includes(query) ||
      item.cat.toLowerCase().includes(query) ||
      item.keys.includes(query)
    ).slice(0, 14);
  }, [q, hubs]);

  function launch(item) {
    setOpen(false);
    setQ("");
    setActiveStudio(item.id);
    if (item.hubId && typeof onSelectHub === "function") onSelectHub(item.hubId);
    if (typeof onSelectTab === "function") onSelectTab(item.id);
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
          placeholder="Search anything (Messenger, Wallet, P2P, Charts, Sports, Loans, Gatsibo, Minerals, QR, AI)..."
          style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: "#f8fafc", fontSize: 13.5, fontWeight: 500 }}
        />
        {q && <button type="button" onClick={() => setQ("")} style={{ background: "#1e293b", border: "none", color: "#94a3b8", borderRadius: 6, padding: "3px 8px", fontSize: 11, cursor: "pointer" }}>Clear</button>}
        {activeStudio && (
          <button type="button" onClick={() => setActiveStudio("")} style={{ padding: "5px 10px", borderRadius: 8, border: "none", background: "#ef4444", color: "#fff", fontWeight: 900, fontSize: 11.5, cursor: "pointer" }}>
            Close Panel
          </button>
        )}
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
        {CORE_ENGINES.map(c => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActiveStudio(prev => (prev === c.id ? "" : c.id))}
            style={{
              padding: "5px 10px",
              borderRadius: 999,
              border: activeStudio === c.id ? "1px solid #00a884" : "1px solid #334155",
              background: activeStudio === c.id ? "#00a884" : "#1e293b",
              color: activeStudio === c.id ? "#0b141a" : "#e2e8f0",
              fontWeight: 800,
              fontSize: 11.5,
              cursor: "pointer"
            }}
          >
            {c.short}
          </button>
        ))}
      </div>

      {open && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 48, background: "#0f172a", border: "1px solid #00a884", borderRadius: 12, boxShadow: "0 18px 40px rgba(0,0,0,0.65)", overflow: "hidden", maxHeight: 380, overflowY: "auto", zIndex: 60 }}>
          <div style={{ padding: "7px 12px", background: "#1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, color: "#94a3b8" }}>
            <span>{q.trim() ? `Showing ${results.length} instant matches` : "All Core Studios (Click any item to open immediately)"}</span>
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

      {activeStudio && (
        <div style={{ marginTop: 12, borderRadius: 14, border: "1px solid #00a884", background: "#0b141a", padding: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 8px 10px", borderBottom: "1px solid #1e293b", marginBottom: 10 }}>
            <strong style={{ color: "#00a884", fontSize: 13 }}>{CORE_ENGINES.find(x => x.id === activeStudio)?.title || "Active Studio"}</strong>
            <button type="button" onClick={() => setActiveStudio("")} style={{ padding: "4px 10px", borderRadius: 7, border: "none", background: "#ef4444", color: "#fff", fontWeight: 800, fontSize: 11, cursor: "pointer" }}>Close</button>
          </div>
          {activeStudio === "chatvideo" && <LiveChatAndVideo activeTab="chatvideo" />}
          {activeStudio === "wallet" && <SovereignMasterWalletBar />}
          {activeStudio === "p2p" && <SovereignP2pOrderbookHub />}
          {activeStudio === "trade" && <SovereignLiveChartsHub />}
          {activeStudio === "sports" && <InteractiveSportsAndGamesHub />}
          {activeStudio === "loans" && <SovereignCollateralLoanDesk />}
          {activeStudio === "gatsibo" && <SovereignGatsiboAgroVault />}
          {activeStudio === "minerals" && <SovereignMineralsAndMiningHub />}
          {activeStudio === "qrpay" && <SovereignQrPaymentHub />}
          {activeStudio === "irembo" && <GovTechIremboCityHub />}
          {activeStudio === "ai" && <SovereignOmniAiSuperHub />}
        </div>
      )}
    </div>
  );
}
