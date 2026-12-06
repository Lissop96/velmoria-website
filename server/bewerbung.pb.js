/// <reference path="../pb_data/types.d.ts" />
// Velmoria: Bewerbungen von velmoria.me speichern und in den Discord-Kanal schicken
// Datei: /opt/pocketbase/pb_hooks/bewerbung.pb.js
// Braucht die Umgebungsvariable DISCORD_BEWERBUNG_WEBHOOK (Webhook-Adresse des Discord-Kanals).

routerAdd("POST", "/api/velmoria/bewerbung", (e) => {
  const SPEC = {"influencer": {"name": "Influencer", "color": 10361631, "fields": [{"k": "discord", "t": "text", "req": true, "max": 40, "label": "Discord-Name"}, {"k": "alter", "t": "number", "req": true, "min": 16, "max": 99, "label": "Alter"}, {"k": "plattform", "t": "checks", "req": true, "label": "Auf welchen Plattformen bist du aktiv?", "opts": {"youtube": "YouTube", "twitch": "Twitch", "tiktok": "TikTok", "andere": "Andere"}}, {"k": "kanal", "t": "url", "req": true, "max": 300, "label": "Link zu deinem Hauptkanal"}, {"k": "follower", "t": "number", "req": true, "min": 0, "max": 100000000, "label": "Follower / Abonnenten auf diesem Kanal"}, {"k": "reichweite", "t": "text", "req": true, "max": 120, "label": "Durchschnittliche Zuschauer (Stream) oder Aufrufe (Video)"}, {"k": "haeufigkeit", "t": "select", "req": true, "label": "Wie oft planst du Velmoria-Content?", "opts": {"1video": "1 Video pro Woche", "2video": "2 oder mehr Videos pro Woche", "stream1": "Täglich ca. 1 Stunde Stream", "stream15": "Täglich 1,5 Stunden Stream oder mehr"}}, {"k": "plaene", "t": "textarea", "req": true, "min": 30, "max": 1500, "label": "Was für Velmoria-Content planst du?"}, {"k": "wunsch_code", "t": "text", "req": false, "max": 20, "label": "Wunsch-Creator-Code (optional)"}, {"k": "regeln", "t": "confirm", "req": true, "label": "Ich habe die Serverregeln gelesen und meine Angaben sind wahr."}]}, "influencer_plus": {"name": "Influencer +", "color": 8227740, "fields": [{"k": "discord", "t": "text", "req": true, "max": 40, "label": "Discord-Name"}, {"k": "alter", "t": "number", "req": true, "min": 16, "max": 99, "label": "Alter"}, {"k": "plattform", "t": "checks", "req": true, "label": "Auf welchen Plattformen bist du aktiv?", "opts": {"youtube": "YouTube", "twitch": "Twitch", "tiktok": "TikTok", "andere": "Andere"}}, {"k": "kanal", "t": "url", "req": true, "max": 300, "label": "Link zu deinem Hauptkanal"}, {"k": "follower", "t": "number", "req": true, "min": 1000, "max": 100000000, "label": "Follower / Abonnenten auf diesem Kanal"}, {"k": "reichweite", "t": "text", "req": true, "max": 120, "label": "Durchschnittliche Zuschauer (Stream) oder Aufrufe (Video)"}, {"k": "haeufigkeit", "t": "select", "req": true, "label": "Wie oft planst du Velmoria-Content?", "opts": {"1video": "1 Video pro Woche", "2video": "2 oder mehr Videos pro Woche", "stream1": "Täglich ca. 1 Stunde Stream", "stream15": "Täglich 1,5 Stunden Stream oder mehr"}}, {"k": "plaene", "t": "textarea", "req": true, "min": 30, "max": 1500, "label": "Was für Velmoria-Content planst du?"}, {"k": "wunsch_code", "t": "text", "req": false, "max": 20, "label": "Wunsch-Creator-Code (optional)"}, {"k": "regeln", "t": "confirm", "req": true, "label": "Ich habe die Serverregeln gelesen und meine Angaben sind wahr."}]}, "influencer_major": {"name": "Influencer Major", "color": 14918170, "fields": [{"k": "discord", "t": "text", "req": true, "max": 40, "label": "Discord-Name"}, {"k": "alter", "t": "number", "req": true, "min": 16, "max": 99, "label": "Alter"}, {"k": "plattform", "t": "checks", "req": true, "label": "Auf welchen Plattformen bist du aktiv?", "opts": {"youtube": "YouTube", "twitch": "Twitch", "tiktok": "TikTok", "andere": "Andere"}}, {"k": "kanal", "t": "url", "req": true, "max": 300, "label": "Link zu deinem Hauptkanal"}, {"k": "follower", "t": "number", "req": true, "min": 0, "max": 100000000, "label": "Follower / Abonnenten auf diesem Kanal"}, {"k": "reichweite", "t": "text", "req": true, "max": 120, "label": "Durchschnittliche Zuschauer (Stream) oder Aufrufe (Video)"}, {"k": "haeufigkeit", "t": "select", "req": true, "label": "Wie oft planst du Velmoria-Content?", "opts": {"1video": "1 Video pro Woche", "2video": "2 oder mehr Videos pro Woche", "stream1": "Täglich ca. 1 Stunde Stream", "stream15": "Täglich 1,5 Stunden Stream oder mehr"}}, {"k": "plaene", "t": "textarea", "req": true, "min": 30, "max": 1500, "label": "Was für Velmoria-Content planst du?"}, {"k": "wunsch_code", "t": "text", "req": false, "max": 20, "label": "Wunsch-Creator-Code (optional)"}, {"k": "statistik", "t": "url", "req": false, "max": 300, "label": "Link zu einem Statistik-Screenshot (optional)"}, {"k": "deutsch_aktiv", "t": "confirm", "req": true, "label": "Mein Minecraft-Content ist auf Deutsch und war in den letzten 30 Tagen aktiv."}, {"k": "regeln", "t": "confirm", "req": true, "label": "Ich habe die Serverregeln gelesen und meine Angaben sind wahr."}]}, "designer": {"name": "Designer / Grafiker", "color": 10361631, "fields": [{"k": "discord", "t": "text", "req": true, "max": 40, "label": "Discord-Name"}, {"k": "alter", "t": "number", "req": true, "min": 16, "max": 99, "label": "Alter"}, {"k": "sprachen", "t": "checks", "req": true, "label": "Welche Sprachen sprichst du?", "opts": {"de": "Deutsch", "en": "Englisch", "it": "Italienisch", "fr": "Französisch"}}, {"k": "zeit", "t": "select", "req": true, "label": "Wie viel Zeit hast du pro Woche?", "opts": {"lt5": "unter 5 Stunden", "5-10": "5–10 Stunden", "10-20": "10–20 Stunden", "gt20": "über 20 Stunden"}}, {"k": "schwerpunkt", "t": "select", "req": true, "label": "Dein Schwerpunkt", "opts": {"pixel": "Pixel-Art (Inhalte im Spiel)", "grafik": "Grafik (Website, Social Media, Server)", "beides": "Beides"}}, {"k": "portfolio", "t": "url", "req": true, "max": 300, "label": "Link zu deinem Portfolio oder Beispielarbeiten"}, {"k": "programme", "t": "text", "req": false, "max": 200, "label": "Welche Programme nutzt du? (z. B. Photoshop, Aseprite, Blockbench)"}, {"k": "ueber_dich", "t": "textarea", "req": true, "min": 50, "max": 1500, "label": "Erzähl uns von dir: Wer bist du und warum möchtest du zu Velmoria?"}, {"k": "erfahrung", "t": "textarea", "req": false, "max": 1500, "label": "Erfahrung auf anderen Servern oder in Projekten"}, {"k": "mikrofon", "t": "confirm", "req": true, "label": "Ich habe ein Mikrofon und Kopfhörer."}, {"k": "regeln", "t": "confirm", "req": true, "label": "Ich habe die Serverregeln gelesen und meine Angaben sind wahr."}]}, "builder": {"name": "Builder / Bauen", "color": 4098618, "fields": [{"k": "discord", "t": "text", "req": true, "max": 40, "label": "Discord-Name"}, {"k": "alter", "t": "number", "req": true, "min": 16, "max": 99, "label": "Alter"}, {"k": "sprachen", "t": "checks", "req": true, "label": "Welche Sprachen sprichst du?", "opts": {"de": "Deutsch", "en": "Englisch", "it": "Italienisch", "fr": "Französisch"}}, {"k": "zeit", "t": "select", "req": true, "label": "Wie viel Zeit hast du pro Woche?", "opts": {"lt5": "unter 5 Stunden", "5-10": "5–10 Stunden", "10-20": "10–20 Stunden", "gt20": "über 20 Stunden"}}, {"k": "baustile", "t": "checks", "req": true, "label": "Welche Baustile liegen dir?", "opts": {"mittelalter": "Mittelalter", "fantasy": "Fantasy", "terraforming": "Terraforming / Landschaft", "organics": "Organics (Bäume, Felsen …)", "interieur": "Interieur"}}, {"k": "beispiele", "t": "url", "req": true, "max": 300, "label": "Link zu Screenshots deiner Bauten (z. B. Imgur)"}, {"k": "worldedit", "t": "select", "req": true, "label": "Kenntnisse in WorldEdit / FAWE", "opts": {"keine": "Keine", "grundlagen": "Grundlagen", "fortgeschritten": "Fortgeschritten"}}, {"k": "ueber_dich", "t": "textarea", "req": true, "min": 50, "max": 1500, "label": "Erzähl uns von dir: Wer bist du und warum möchtest du zu Velmoria?"}, {"k": "erfahrung", "t": "textarea", "req": false, "max": 1500, "label": "Erfahrung auf anderen Servern oder in Projekten"}, {"k": "mikrofon", "t": "confirm", "req": true, "label": "Ich habe ein Mikrofon und Kopfhörer."}, {"k": "regeln", "t": "confirm", "req": true, "label": "Ich habe die Serverregeln gelesen und meine Angaben sind wahr."}]}, "helper": {"name": "Helfer / Supporter", "color": 4098618, "fields": [{"k": "discord", "t": "text", "req": true, "max": 40, "label": "Discord-Name"}, {"k": "alter", "t": "number", "req": true, "min": 16, "max": 99, "label": "Alter"}, {"k": "sprachen", "t": "checks", "req": true, "label": "Welche Sprachen sprichst du?", "opts": {"de": "Deutsch", "en": "Englisch", "it": "Italienisch", "fr": "Französisch"}}, {"k": "zeit", "t": "select", "req": true, "label": "Wie viel Zeit hast du pro Woche?", "opts": {"lt5": "unter 5 Stunden", "5-10": "5–10 Stunden", "10-20": "10–20 Stunden", "gt20": "über 20 Stunden"}}, {"k": "szenario", "t": "textarea", "req": true, "min": 50, "max": 1500, "label": "Ein Spieler beleidigt einen anderen im Chat. Wie gehst du vor?"}, {"k": "online_zeiten", "t": "text", "req": true, "max": 150, "label": "Wann bist du meistens online?"}, {"k": "bestraft", "t": "yesno", "req": true, "label": "Wurdest du auf Velmoria schon einmal bestraft (Mute, Kick, Bann)?"}, {"k": "ueber_dich", "t": "textarea", "req": true, "min": 50, "max": 1500, "label": "Erzähl uns von dir: Wer bist du und warum möchtest du zu Velmoria?"}, {"k": "erfahrung", "t": "textarea", "req": false, "max": 1500, "label": "Erfahrung auf anderen Servern oder in Projekten"}, {"k": "mikrofon", "t": "confirm", "req": true, "label": "Ich habe ein Mikrofon und Kopfhörer."}, {"k": "regeln", "t": "confirm", "req": true, "label": "Ich habe die Serverregeln gelesen und meine Angaben sind wahr."}]}, "marketing": {"name": "Marketing", "color": 10361631, "fields": [{"k": "discord", "t": "text", "req": true, "max": 40, "label": "Discord-Name"}, {"k": "alter", "t": "number", "req": true, "min": 16, "max": 99, "label": "Alter"}, {"k": "sprachen", "t": "checks", "req": true, "label": "Welche Sprachen sprichst du?", "opts": {"de": "Deutsch", "en": "Englisch", "it": "Italienisch", "fr": "Französisch"}}, {"k": "zeit", "t": "select", "req": true, "label": "Wie viel Zeit hast du pro Woche?", "opts": {"lt5": "unter 5 Stunden", "5-10": "5–10 Stunden", "10-20": "10–20 Stunden", "gt20": "über 20 Stunden"}}, {"k": "bereiche", "t": "checks", "req": true, "label": "Welche Aufgaben interessieren dich?", "opts": {"social": "Social Media betreuen", "video": "Videos aufnehmen und schneiden", "werbung": "Werbung planen", "community": "Community und Events"}}, {"k": "idee", "t": "textarea", "req": true, "min": 30, "max": 1500, "label": "Welche Idee hast du, um Velmoria bekannter zu machen?"}, {"k": "links", "t": "url", "req": false, "max": 300, "label": "Weitere Links (optional)"}, {"k": "ueber_dich", "t": "textarea", "req": true, "min": 50, "max": 1500, "label": "Erzähl uns von dir: Wer bist du und warum möchtest du zu Velmoria?"}, {"k": "erfahrung", "t": "textarea", "req": false, "max": 1500, "label": "Erfahrung auf anderen Servern oder in Projekten"}, {"k": "mikrofon", "t": "confirm", "req": true, "label": "Ich habe ein Mikrofon und Kopfhörer."}, {"k": "regeln", "t": "confirm", "req": true, "label": "Ich habe die Serverregeln gelesen und meine Angaben sind wahr."}]}, "content": {"name": "Content", "color": 4865930, "fields": [{"k": "discord", "t": "text", "req": true, "max": 40, "label": "Discord-Name"}, {"k": "alter", "t": "number", "req": true, "min": 16, "max": 99, "label": "Alter"}, {"k": "sprachen", "t": "checks", "req": true, "label": "Welche Sprachen sprichst du?", "opts": {"de": "Deutsch", "en": "Englisch", "it": "Italienisch", "fr": "Französisch"}}, {"k": "zeit", "t": "select", "req": true, "label": "Wie viel Zeit hast du pro Woche?", "opts": {"lt5": "unter 5 Stunden", "5-10": "5–10 Stunden", "10-20": "10–20 Stunden", "gt20": "über 20 Stunden"}}, {"k": "bereiche", "t": "checks", "req": true, "label": "Welche Bereiche interessieren dich?", "opts": {"monster": "Monster", "items": "Items", "quests": "Quests", "npcs": "NPCs", "events": "Events"}}, {"k": "plugins", "t": "textarea", "req": true, "min": 20, "max": 1500, "label": "Mit welchen Plugins und Konfigurationen hast du Erfahrung? (z. B. MythicMobs, ItemsAdder, Citizens, YAML)"}, {"k": "idee", "t": "textarea", "req": true, "min": 30, "max": 1500, "label": "Beschreibe kurz eine Quest- oder Event-Idee für Velmoria."}, {"k": "links", "t": "url", "req": false, "max": 300, "label": "Weitere Links (optional)"}, {"k": "ueber_dich", "t": "textarea", "req": true, "min": 50, "max": 1500, "label": "Erzähl uns von dir: Wer bist du und warum möchtest du zu Velmoria?"}, {"k": "erfahrung", "t": "textarea", "req": false, "max": 1500, "label": "Erfahrung auf anderen Servern oder in Projekten"}, {"k": "mikrofon", "t": "confirm", "req": true, "label": "Ich habe ein Mikrofon und Kopfhörer."}, {"k": "regeln", "t": "confirm", "req": true, "label": "Ich habe die Serverregeln gelesen und meine Angaben sind wahr."}]}};
  const ADMIN = "https://swisslife.playit.plus/_/#/collections?collection=bewerbungen&recordId=";

  const body = e.requestInfo().body || {};
  const role = SPEC[body.rolle];
  if (!role) return e.json(400, { fehler: { rolle: "option" } });
  const input = body.antworten || {};
  const user = e.auth;

  // --- prüfen
  const answers = {};
  const errors = {};
  for (const f of role.fields) {
    let v = input[f.k];
    const empty = v === undefined || v === null || v === "" || v === false || (Array.isArray(v) && v.length === 0);
    if (empty) {
      if (f.req) errors[f.k] = "required";
      continue;
    }
    if (f.t === "text" || f.t === "textarea" || f.t === "url") {
      v = String(v).trim();
      if (f.max && v.length > f.max) v = v.slice(0, f.max);
      if (f.min && v.length < f.min) { errors[f.k] = "short"; continue; }
      if (f.t === "url" && !/^https?:\/\/\S+\.\S+/.test(v)) { errors[f.k] = "url"; continue; }
    } else if (f.t === "number") {
      v = Number(v);
      if (!isFinite(v)) { errors[f.k] = "number"; continue; }
      if (f.min !== undefined && v < f.min) { errors[f.k] = "min"; continue; }
      if (f.max !== undefined && v > f.max) { errors[f.k] = "number"; continue; }
    } else if (f.t === "select") {
      if (!f.opts[v]) { errors[f.k] = "option"; continue; }
    } else if (f.t === "checks") {
      if (!Array.isArray(v) || v.some((x) => !f.opts[x])) { errors[f.k] = "option"; continue; }
    } else if (f.t === "yesno") {
      if (v !== "ja" && v !== "nein") { errors[f.k] = "option"; continue; }
    } else if (f.t === "confirm") {
      v = v === true;
      if (f.req && !v) { errors[f.k] = "required"; continue; }
    }
    answers[f.k] = v;
  }
  if (Object.keys(errors).length) return e.json(400, { fehler: errors });

  // --- Missbrauch begrenzen: gleiche Stelle höchstens alle 14 Tage, insgesamt höchstens 3 pro Tag
  const iso = (d) => d.toISOString().replace("T", " ");
  const d14 = new Date(Date.now() - 14 * 864e5), d1 = new Date(Date.now() - 864e5);
  const same = $app.findRecordsByFilter("bewerbungen", "user = {:u} && rolle = {:r} && created >= {:d}", "-created", 1, 0, { u: user.id, r: body.rolle, d: iso(d14) });
  if (same.length) return e.json(429, { grund: "recent" });
  const today = $app.findRecordsByFilter("bewerbungen", "user = {:u} && created >= {:d}", "-created", 3, 0, { u: user.id, d: iso(d1) });
  if (today.length >= 3) return e.json(429, { grund: "limit" });

  // --- speichern
  const rec = new Record($app.findCollectionByNameOrId("bewerbungen"));
  rec.set("user", user.id);
  rec.set("rolle", body.rolle);
  rec.set("status", "eingegangen");
  rec.set("sprache", String(body.sprache || "").slice(0, 5));
  rec.set("antworten", answers);
  $app.save(rec);

  // --- an Discord schicken
  const hook = $os.getenv("DISCORD_BEWERBUNG_WEBHOOK");
  if (hook) {
    const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
    const clean = (s) => String(s).replace(/@(everyone|here)/g, "@​$1");
    const fields = [
      { name: "Minecraft", value: cut(clean(user.getString("minecraft_name") || "-"), 100), inline: true },
      { name: "Sprache der Seite", value: (rec.getString("sprache") || "-").toUpperCase(), inline: true },
    ];
    let total = 0;
    for (const f of role.fields) {
      if (!(f.k in answers)) continue;
      let v = answers[f.k];
      if (f.t === "select") v = f.opts[v];
      else if (f.t === "checks") v = v.map((x) => f.opts[x]).join(", ");
      else if (f.t === "yesno") v = v === "ja" ? "Ja" : "Nein";
      else if (f.t === "confirm") v = v ? "✅" : "❌";
      v = cut(clean(v), f.t === "textarea" ? 900 : 300);
      total += v.length + f.label.length;
      if (total > 5000 || fields.length >= 24) break;
      fields.push({ name: cut(f.label, 250), value: v || "-", inline: f.t !== "textarea" && f.t !== "url" && String(v).length < 40 });
    }
    const res = $http.send({
      url: hook,
      method: "POST",
      headers: { "content-type": "application/json" },
      timeout: 15,
      body: JSON.stringify({
        username: "Velmoria Bewerbungen",
        allowed_mentions: { parse: [] },
        embeds: [{
          title: "Neue Bewerbung: " + role.name,
          url: ADMIN + rec.id,
          color: role.color,
          fields: fields,
          footer: { text: "Status ändern: PocketBase → bewerbungen" },
          timestamp: new Date().toISOString(),
        }],
      }),
    });
    rec.set("discord_gesendet", res.statusCode >= 200 && res.statusCode < 300);
    if (!rec.getBool("discord_gesendet")) console.log("[bewerbung] Discord-Fehler", res.statusCode, toString(res.body));
    $app.save(rec);
  } else {
    console.log("[bewerbung] DISCORD_BEWERBUNG_WEBHOOK fehlt – nur gespeichert");
  }
  return e.json(200, { ok: true });
}, $apis.requireAuth("users"));

routerAdd("GET", "/api/velmoria/bewerbungen", (e) => {
  const list = $app.findRecordsByFilter("bewerbungen", "user = {:u}", "-created", 20, 0, { u: e.auth.id });
  return e.json(200, { items: list.map((r) => ({ rolle: r.getString("rolle"), status: r.getString("status"), created: r.getString("created") })) });
}, $apis.requireAuth("users"));
