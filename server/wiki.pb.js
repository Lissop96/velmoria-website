/// <reference path="../pb_data/types.d.ts" />
// Velmoria: Schlüssel für das gesperrte WIKI – nur für angemeldete Konten (Auftrag 75)
// Datei: /opt/pocketbase/pb_hooks/wiki.pb.js
// Schlüssel: /opt/pocketbase/wiki-key.b64 (nur für den Benutzer pocketbase lesbar, nie ins Git).
// Antwort = der fertige AES-Schlüssel (nicht das Passwort) – damit entschlüsselt die Webseite das WIKI im Browser.

routerAdd("GET", "/api/velmoria/wiki-key", (e) => {
  const file = $os.getenv("VELMORIA_WIKI_KEY_FILE") || "/opt/pocketbase/wiki-key.b64";
  let k = "";
  try { k = toString($os.readFile(file)).trim(); } catch (err) { k = ""; }
  if (!/^[A-Za-z0-9+/]{43}=$/.test(k)) return e.json(503, { fehler: "kein Schluessel" });
  e.response.header().set("Cache-Control", "no-store");
  return e.json(200, { key: k });
}, $apis.requireAuth("users"));
