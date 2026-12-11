// ─────────────────────────────────────────────────────────────────────────────
//  MINISPIEL-VERZEICHNIS. Jedes Modul exportiert:
//    export async function start(host, opts) → true (geschafft) / false (abgebrochen)
//  Gemeinsame Bausteine (Rahmen, Tipps, Erleichterung nach Fehlversuchen): ./shared.js
//  Neues Minispiel: Datei anlegen + hier eintragen (siehe docs/ERWEITERN.md).
// ─────────────────────────────────────────────────────────────────────────────

export const minigames = {
  quiz: { name: 'Rätsel (Freitext oder Auswahl, mit 3 Tipps + Lösung)', file: 'quiz.js' },
  test: { name: 'Test-Station (nur Spielleitung)', file: 'test.js' },
};

export async function load(id) {
  const def = minigames[id];
  if (!def) throw new Error(`Minispiel „${id}“ ist nicht im Verzeichnis js/minigames/index.js`);
  return import(`./${def.file}`);
}
