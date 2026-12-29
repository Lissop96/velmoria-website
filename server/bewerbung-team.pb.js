/// <reference path="../pb_data/types.d.ts" />
// Velmoria Auftrag 77 Teil 2: Bewerbung angenommen → Team-Rolle automatisch (LuckPerms auf DEV/LIVE + Discord-Rolle).
// Datei: /opt/pocketbase/pb_hooks/bewerbung-team.pb.js
// Team-Rolle leer = Standard je Bewerbung (Helfer → supporter, Builder → builder, Content → entwickler, Designer → designer,
// Influencer* → creator, Marketing → marketing). Rolle entziehen = Status weg von "angenommen" (z. B. abgelehnt).
// Legt bei Status "angenommen" (bzw. Rolle geändert / Status weg von "angenommen") einen Auftrag in
// /opt/velmoria-ops/requests/team/<id>-<zeit>.json ab. Die Server (VelmoriaCore TeamService) übernehmen ihn.
// Nie OP, nie Konsole: die Server vergeben nur die festen Team-Gruppen.
onRecordAfterUpdateSuccess((e) => {
  const DIR = "/opt/velmoria-ops/requests/team";
  const STANDARD = { helper: "supporter", builder: "builder", content: "entwickler", designer: "designer",
    influencer: "creator", influencer_plus: "creator", influencer_major: "creator", marketing: "marketing" };
  const rec = e.record;
  const old = rec.original();
  const st = rec.getString("status"), stOld = old.getString("status");
  let rolle = rec.getString("teamrolle");
  const rolleOld = old.getString("teamrolle") || STANDARD[old.getString("rolle")] || "";
  if (st === "angenommen" && !rolle) rolle = STANDARD[rec.getString("rolle")] || "";
  let action = "";
  if (st === "angenommen" && rolle && (stOld !== "angenommen" || rolle !== rolleOld)) action = "geben";
  else if (stOld === "angenommen" && st !== "angenommen") action = "entziehen";
  if (action) {
    let name = "";
    try { name = e.app.findRecordById("users", rec.getString("user")).getString("minecraft_name") || ""; } catch (err) {}
    if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) {
      console.log("[bewerbung-team] kein gültiger Minecraft-Name bei Bewerbung", rec.id);
    } else {
      const job = { action: action, name: name, rolle: rolle, von: "Website-Admin", bewerbung: rec.id, zeit: new Date().toISOString() };
      try {
        $os.mkdirAll(DIR, 0o770);
        const tmp = DIR + "/." + rec.id + ".tmp", out = DIR + "/" + rec.id + "-" + Date.now() + ".json";
        $os.writeFile(tmp, JSON.stringify(job), 0o660);
        $os.rename(tmp, out);
        console.log("[bewerbung-team]", action, name, rolle);
      } catch (err) {
        console.log("[bewerbung-team] Auftrag schreiben fehlgeschlagen:", err);
      }
    }
  }
  e.next();
}, "bewerbungen");
