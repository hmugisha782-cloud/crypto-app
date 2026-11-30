const store = globalThis.__KGT_CHAT__ || (globalThis.__KGT_CHAT__ = { online: {}, friends: [], statuses: [], groups: [], messages: {}, signals: {}, typing: {} });

export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();

  const act = String(req.query.action || "");
  const now = Date.now();

  if (act === "presence" && req.method === "POST") {
    const email = String(req.body?.email || "").toLowerCase().trim();
    const name = String(req.body?.name || email.split("@")[0] || "Member").trim();
    if (email) store.online[email] = { email, name, lastSeen: now };
    const online = Object.values(store.online).filter(u => now - u.lastSeen < 120000);
    const friends = store.friends.filter(f => f.from_email === email || f.to_email === email);
    return res.json({ online, friends });
  }
  if (act === "status") {
    if (req.method === "POST") {
      store.statuses.unshift({ id: now, email: req.body?.email, name: req.body?.name, text: String(req.body?.text || "").slice(0, 240), created_at: now });
      store.statuses = store.statuses.filter(s => now - s.created_at < 86400000).slice(0, 50);
      return res.json({ ok: true });
    }
    return res.json({ statuses: store.statuses.filter(s => now - s.created_at < 86400000) });
  }
  if (act === "friend-request" && req.method === "POST") {
    const { fromEmail, fromName, toEmail, toName } = req.body || {};
    const a = String(fromEmail || "").toLowerCase(), b = String(toEmail || "").toLowerCase();
    if (a && b && !store.friends.some(f => (f.from_email === a && f.to_email === b) || (f.from_email === b && f.to_email === a))) {
      store.friends.push({ id: now, from_email: a, from_name: fromName, to_email: b, to_name: toName, status: "pending" });
    }
    return res.json({ ok: true });
  }
  if (act === "friend-respond" && req.method === "POST") {
    const { id, action } = req.body || {};
    store.friends = store.friends.map(f => f.id === id ? { ...f, status: action } : f);
    return res.json({ ok: true });
  }
  if (act === "unfriend" && req.method === "POST") {
    const a = String(req.body?.emailA || "").toLowerCase(), b = String(req.body?.emailB || "").toLowerCase();
    store.friends = store.friends.filter(f => !((f.from_email === a && f.to_email === b) || (f.from_email === b && f.to_email === a)));
    return res.json({ ok: true });
  }
  if (act === "groups") {
    if (req.method === "POST") {
      const id = "grp_" + now;
      store.groups.unshift({ id, name: String(req.body?.name || "Group").slice(0, 40), creator_email: req.body?.creatorEmail, created_at: now });
      return res.json({ ok: true, id });
    }
    return res.json({ groups: store.groups.slice(0, 30) });
  }
  if (act === "messages") {
    const room = String(req.query.room || req.body?.room || "");
    if (req.method === "DELETE") { delete store.messages[room]; return res.json({ ok: true }); }
    if (req.method === "POST") {
      if (!store.messages[room]) store.messages[room] = [];
      store.messages[room].push({ id: now, senderName: req.body?.senderName, message: req.body?.message, createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) });
      if (store.messages[room].length > 150) store.messages[room] = store.messages[room].slice(-150);
      return res.json({ ok: true });
    }
    return res.json({ messages: store.messages[room] || [] });
  }
  if (act === "message" && req.method === "DELETE") {
    const id = Number(req.query.id || 0);
    for (const r of Object.keys(store.messages)) store.messages[r] = store.messages[r].filter(m => m.id !== id);
    return res.json({ ok: true });
  }
  if (act === "typing") {
    const room = String(req.query.room || req.body?.room || "");
    if (req.method === "POST") { store.typing[room + "_" + String(req.body?.email || "").toLowerCase()] = now; return res.json({ ok: true }); }
    const me = String(req.query.me || "").toLowerCase();
    const active = Object.entries(store.typing).some(([k, ts]) => k.startsWith(room + "_") && !k.endsWith("_" + me) && now - ts < 3500);
    return res.json({ typing: active });
  }
  if (act === "signal") {
    const room = String(req.query.room || req.body?.room || "");
    if (req.method === "POST") {
      if (req.body?.mode === "end") { delete store.signals[room]; return res.json({ ok: true }); }
      const prev = store.signals[room] || {};
      store.signals[room] = {
        caller_email: req.body?.callerEmail || prev.caller_email,
        caller_name: req.body?.callerName || prev.caller_name,
        mode: req.body?.mode || prev.mode,
        offer: req.body?.offer || prev.offer,
        answer: req.body?.answer || prev.answer,
        offer_ice: req.body?.offerIce || prev.offer_ice,
        answer_ice: req.body?.answerIce || prev.answer_ice,
        updated_at: now
      };
      return res.json({ ok: true });
    }
    const sig = store.signals[room];
    if (sig && now - sig.updated_at > 45000) { delete store.signals[room]; return res.json({ signal: null }); }
    return res.json({ signal: sig || null });
  }
  return res.status(404).json({ error: "Not found" });
}
