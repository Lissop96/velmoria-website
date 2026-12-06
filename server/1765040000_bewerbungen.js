/// <reference path="../pb_data/types.d.ts" />
// Velmoria: legt die Sammlung "bewerbungen" an
// Datei: /opt/pocketbase/pb_migrations/1765040000_bewerbungen.js

migrate((app) => {
  const users = app.findCollectionByNameOrId("users");
  const c = new Collection({
    type: "base",
    name: "bewerbungen",
    listRule: null,
    viewRule: null,
    createRule: null,
    updateRule: null,
    deleteRule: null,
    fields: [
      { type: "relation", name: "user", collectionId: users.id, maxSelect: 1, cascadeDelete: true, required: true },
      { type: "text", name: "rolle", required: true, max: 40 },
      { type: "select", name: "status", maxSelect: 1, required: true,
        values: ["eingegangen", "in_pruefung", "gespraech", "angenommen", "abgelehnt"] },
      { type: "text", name: "sprache", max: 5 },
      { type: "json", name: "antworten", maxSize: 50000 },
      { type: "bool", name: "discord_gesendet" },
      { type: "text", name: "notiz_team", max: 2000 },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
      { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
    ],
    indexes: ["CREATE INDEX idx_bewerbungen_user ON bewerbungen (user, created)"],
  });
  app.save(c);
}, (app) => {
  app.delete(app.findCollectionByNameOrId("bewerbungen"));
});
