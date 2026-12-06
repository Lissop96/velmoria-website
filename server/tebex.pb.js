/// <reference path="../pb_data/types.d.ts" />
// Velmoria: Tebex-Webhook -> Rang im PocketBase-Konto speichern
// Datei: /opt/pocketbase/pb_hooks/tebex.pb.js
// Braucht die Umgebungsvariable TEBEX_WEBHOOK_SECRET (Webhook-Schlüssel aus Tebex).

routerAdd("POST", "/api/tebex/webhook", (e) => {
  const RANKS = { "7859644": 1, "7859645": 2, "7859646": 3, "7859647": 4 };
  const NAMES = ["", "Knappe", "Ritter", "Baron", "Herzog"];
  const KING = { "7859651": 1, "7859653": 3, "7859654": 6, "7859655": 12 };

  const secret = $os.getenv("TEBEX_WEBHOOK_SECRET");
  if (!secret) return e.json(500, { error: "secret missing" });

  const raw = toString(e.request.body);
  const sig = e.request.header.get("X-Signature") || "";
  const expected = $security.hs256($security.sha256(raw), secret);
  if (!$security.equal(sig, expected)) return e.json(403, { error: "invalid signature" });

  let data;
  try { data = JSON.parse(raw); } catch (_) { return e.json(400, { error: "invalid json" }); }

  // Tebex prüft die Adresse beim Einrichten
  if (data.type === "validation.webhook") return e.json(200, { id: data.id });

  const subject = data.subject || {};
  const payment = subject.initial_payment || subject;          // Abo-Ereignisse enthalten die Zahlung als initial_payment
  const products = payment.products || [];
  const buyer = (payment.customer && payment.customer.username && payment.customer.username.username) || "";

  function findUser(name) {
    if (!name) return null;
    try { return $app.findFirstRecordByFilter("users", "minecraft_name = {:n}", { n: name }); } catch (_) { return null; }
  }
  function kingUntil(rec) {
    const s = rec.getString("king_until");
    const d = s ? new Date(s.replace(" ", "T")) : null;
    return d && !isNaN(d) ? d : null;
  }

  const changed = {};
  for (const p of products) {
    const id = String(p.id);
    const name = (p.username && p.username.username) || buyer;
    const rec = findUser(name);
    if (!rec) { console.log("[tebex] kein Konto für", name, "Paket", id, data.type); continue; }
    const cur = NAMES.indexOf(rec.getString("rank"));

    if (data.type === "payment.completed") {
      if (RANKS[id] && RANKS[id] > cur) rec.set("rank", NAMES[RANKS[id]]);
      if (KING[id]) {
        let until = p.expires_at ? new Date(p.expires_at) : null;
        if (!until || isNaN(until)) { until = new Date(); until.setMonth(until.getMonth() + KING[id]); }
        const old = kingUntil(rec);
        if (!old || until > old) rec.set("king_until", until.toISOString());
      }
    } else if (data.type === "recurring-payment.started" || data.type === "recurring-payment.renewed") {
      if (KING[id] && subject.next_payment_at) {
        const until = new Date(subject.next_payment_at);
        until.setDate(until.getDate() + 1);                    // 1 Tag Puffer für die Verlängerung
        if (!isNaN(until)) rec.set("king_until", until.toISOString());
      }
    } else if (data.type === "recurring-payment.ended") {
      if (KING[id]) rec.set("king_until", new Date().toISOString());
    } else if (data.type === "payment.refunded" || data.type === "payment.dispute.opened") {
      if (RANKS[id] && cur === RANKS[id]) rec.set("rank", "");
      if (KING[id]) rec.set("king_until", new Date().toISOString());
    } else {
      continue;
    }
    $app.save(rec);
    changed[name] = true;
  }
  console.log("[tebex]", data.type, Object.keys(changed).join(", ") || "-");
  return e.json(200, { ok: true });
});
