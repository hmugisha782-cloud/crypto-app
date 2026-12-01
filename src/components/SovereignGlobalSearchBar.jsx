import React, { Component, useMemo, useState } from "react";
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

class StudioGuard extends Component {
  constructor(p) { super(p); this.state = { err: "" }; }
  static getDerivedStateFromError(e) { return { err: String(e?.message || "Module busy") }; }
  render() {
    if (this.state.err) return <div style={{ padding: 16, color: "#fca5a5", fontSize: 13 }}>Reloading module view ({this.state.err})...</div>;
    return this.props.children;
  }
}

const DEF_THEME = { bg: "#0b141a", card: "#111b21", text: "#e9edef", sub: "#8696a0", border: "#222e35", accent: "#00a884" };
const DEF_PANEL = { background: "#111b21", border: "1px solid #222e35", borderRadius: 12, padding: 14, color: "#e9edef" };
const DEF_PRICES = { bitcoin: { usd: 65000, usd_24h_change: 1.5 }, ethereum: { usd: 1850, usd_24h_change: -0.5 }, solana: { usd: 75, usd_24h_change: 2.1 }, tether: { usd: 1, usd_24h_change: 0 } };
const DEF_FX = { RWF: 1480, USD: 1, KES: 129, UGX: 3680, TZS: 2650, EUR: 0.92, GBP: 0.79 };
const CORE_ENGINES = [
  { id: "chatvideo", short: "Messenger", title: "KGT Messenger (Encrypted Chat, Groups & HD Video Call)", cat: "Messenger & Video", keys: "messenger chat video call voice note status group pay message friend online" },
  { id: "allcards", short: "All Cards", title: "Unified All-In-One Live Market & Telemetry Cards Center", cat: "Live Cards", keys: "cards market telemetry green red live" },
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
  const [activeStudio, setActiveStudio] = useState("chatvideo");
  const [wallet, setWallet] = useState(() => {
    try { return JSON.parse(localStorage.getItem("kgt_wallet_v1") || "") || { RWF: 250000, USD: 500, USDT: 500, BTC: 0.01 }; }
    catch { return { RWF: 250000, USD: 500, USDT: 500, BTC: 0.01 }; }
  });
  const sharedProps = { theme: DEF_THEME, panel: DEF_PANEL, wallet, setWallet, prices: DEF_PRICES, fxRates: DEF_FX, currency: "RWF" };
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
    return all.filter(item => item.title.toLowerCase().includes(query) || item.cat.toLowerCase().includes(query) || item.keys.includes(query)).slice(0, 14);
  }, [q, hubs]);

  function launch(item) {
    setOpen(false);
    setQ("");
    if (item.id === "allcards") { const el = document.getElementById("kgt-all-cards-center"); if (el) el.scrollIntoView({ behavior: "smooth" }); return; }
    setActiveStudio(item.id);
    if (item.hubId && typeof onSelectHub === "function") onSelectHub(item.hubId);
    if (typeof onSelectTab === "function") onSelectTab(item.id);
  }

  return (
    <div style={{ position: "relative", margin: "10px 0 16px", zIndex: 50 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderRadius: 12, background: "#0f172a", border: "1px solid #334155", boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}>
        <span style={{ fontSize: 11, fontWeight: 900, padding: "4px 8px", borderRadius: 6, background: "#008069", color: "#fff", flexShrink: 0 }}>SEARCH</span>
        <input
          value={q}
          onFocus={() => setOpen(true)}
          onChange={e => { setQ(e.target.value); setOpen(true); }}
          onKeyDown={e => { if (e.key === "Enter" && results) launch(results); if (e.key === "Escape") setOpen(false); }}
          placeholder="Search Messenger, Wallet, P2P, Charts, Sports, Loans, Gatsibo, Minerals, QR, AI..."
          style={{ flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none", color: "#f8fafc", fontSize: 13.5 }}
        />
        {q && <button type="button" onClick={() => setQ("")} style={{ background: "#1e293b", border: "none", color: "#94a3b8", borderRadius: 6, padding: "4px 8px", fontSize: 11, cursor: "pointer" }}>Clear</button>}
        {activeStudio && <button type="button" onClick={() => setActiveStudio("")} style={{ padding: "5px 10px", borderRadius: 8, border: "none", background: "#ef4444", color: "#fff", fontWeight: 900, fontSize: 11, cursor: "pointer", flexShrink: 0 }}>Hide</button>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(118px, 1fr))", gap: 6, marginTop: 8 }}>
        {CORE_ENGINES.map(c => (
          <button
            key={c.id}
            type="button"
            onClick={() => { if (c.id === "allcards") { const el = document.getElementById("kgt-all-cards-center"); if (el) el.scrollIntoView({ behavior: "smooth" }); return; } setActiveStudio(prev => (prev === c.id ? "" : c.id)); }}
            style={{
              padding: "8px 10px",
              borderRadius: 10,
              border: activeStudio === c.id ? "1px solid #00a884" : "1px solid #334155",
              background: activeStudio === c.id ? "#00a884" : "#1e293b",
              color: activeStudio === c.id ? "#0b141a" : "#f1f5f9",
              fontWeight: 800,
              fontSize: 12,
              cursor: "pointer",
              textAlign: "center"
            }}
          >
            {c.short}
          </button>
        ))}
      </div>

      {open && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 48, background: "#0f172a", border: "1px solid #00a884", borderRadius: 12, boxShadow: "0 18px 40px rgba(0,0,0,0.7)", overflow: "hidden", maxHeight: 360, overflowY: "auto", zIndex: 60 }}>
          <div style={{ padding: "8px 12px", background: "#1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11.5, color: "#94a3b8" }}>
            <span>{q.trim() ? `Matches (${results.length})` : "Tap any studio below to open immediately"}</span>
            <button type="button" onClick={() => setOpen(false)} style={{ background: "none", border: "none", color: "#cbd5e1", fontWeight: 800, cursor: "pointer" }}>Close</button>
          </div>
          {results.map((item, idx) => (
            <div key={`${item.id}-${idx}`} onClick={() => launch(item)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "11px 14px", borderBottom: "1px solid #1e293b", cursor: "pointer", background: idx === 0 ? "rgba(0,168,132,0.12)" : "transparent" }}>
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
        <div key={activeStudio} style={{ marginTop: 12, borderRadius: 14, border: "1px solid #00a884", background: "#0b141a", padding: 10, overflowX: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 6px 10px", borderBottom: "1px solid #1e293b", marginBottom: 10 }}>
            <strong style={{ color: "#00a884", fontSize: 13 }}>{CORE_ENGINES.find(x => x.id === activeStudio)?.title || "Active Studio"}</strong>
            <button type="button" onClick={() => setActiveStudio("")} style={{ padding: "5px 10px", borderRadius: 7, border: "none", background: "#ef4444", color: "#fff", fontWeight: 800, fontSize: 11, cursor: "pointer" }}>Close</button>
          </div>
          <StudioGuard>
            {activeStudio === "chatvideo" && <LiveChatAndVideo activeTab="chatvideo" />}
            {activeStudio === "wallet" && <SovereignMasterWalletBar {...sharedProps} />}
            {activeStudio === "p2p" && <SovereignP2pOrderbookHub {...sharedProps} />}
            {activeStudio === "trade" && <SovereignLiveChartsHub {...sharedProps} />}
            {activeStudio === "sports" && <InteractiveSportsAndGamesHub {...sharedProps} />}
            {activeStudio === "loans" && <SovereignCollateralLoanDesk {...sharedProps} />}
            {activeStudio === "gatsibo" && <SovereignGatsiboAgroVault {...sharedProps} />}
            {activeStudio === "minerals" && <SovereignMineralsAndMiningHub {...sharedProps} />}
            {activeStudio === "qrpay" && <SovereignQrPaymentHub {...sharedProps} />}
            {activeStudio === "irembo" && <GovTechIremboCityHub {...sharedProps} />}
            {activeStudio === "ai" && <SovereignOmniAiSuperHub {...sharedProps} />}
          </StudioGuard>
        </div>
      )}
    </div>
  );
}
