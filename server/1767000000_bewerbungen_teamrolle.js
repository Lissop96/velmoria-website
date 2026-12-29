/// <reference path="../pb_data/types.d.ts" />
// Velmoria Auftrag 77 Teil 2: Feld "teamrolle" in "bewerbungen" (Rolle, die bei "angenommen" automatisch vergeben wird).
// Datei: /opt/pocketbase/pb_migrations/1767000000_bewerbungen_teamrolle.js
migrate((app) => {
  const c = app.findCollectionByNameOrId("bewerbungen");
  if (!c.fields.getByName("teamrolle")) {
    c.fields.add(new SelectField({ name: "teamrolle", maxSelect: 1, required: false,
      values: ["supporter", "moderator", "builder", "entwickler", "designer", "creator", "marketing", "tester"] }));
    app.save(c);
  }
}, (app) => {
  const c = app.findCollectionByNameOrId("bewerbungen");
  if (c.fields.getByName("teamrolle")) { c.fields.removeByName("teamrolle"); app.save(c); }
});
