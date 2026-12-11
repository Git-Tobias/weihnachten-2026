// ─────────────────────────────────────────────────────────────────────────────
//  ORTE-VERZEICHNIS, von links nach rechts in der Welt. Jeder Ort ist gleich breit.
//    id:   Schlüssel (für unlock:… und die Grafik in js/art/)
//    name: Anzeige in Ortsleiste und Hinweisen
//    art:  Name der Zeichenfunktion in js/art/ (Standard = id)
//  Neuer Ort: Eintrag hier + Zeichenfunktion in js/art/loc-*.js (siehe docs/ERWEITERN.md).
// ─────────────────────────────────────────────────────────────────────────────

export const locations = [
  { id: 'absturz',   name: 'Absturzstelle' },
  { id: 'markt',     name: 'Marktplatz' },
  { id: 'baeckerei', name: 'Bäckerei Zuckerguss' },
  { id: 'kirche',    name: 'Glockenturm' },
  { id: 'rathaus',   name: 'Rathaus' },
  { id: 'kino',      name: 'Lichtspiele' },
  { id: 'werkstatt', name: 'Tüftlerwerkstatt' },
  { id: 'teich',     name: 'Eislaufteich' },
  { id: 'camping',   name: 'Campingplatz Tannenblick' },
  { id: 'wald',      name: 'Waldrand' },
];
