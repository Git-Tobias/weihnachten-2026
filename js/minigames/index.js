// ─────────────────────────────────────────────────────────────────────────────
//  MINISPIEL-VERZEICHNIS. Jedes Modul exportiert:
//    export async function start(host, opts) → true (geschafft) / false (abgebrochen)
//  Gemeinsame Bausteine (Rahmen, Tipps, Erleichterung nach Fehlversuchen): ./shared.js
//  Neues Minispiel: Datei anlegen + hier eintragen (siehe docs/ERWEITERN.md).
// ─────────────────────────────────────────────────────────────────────────────

export const minigames = {
  quiz: { name: 'Rätsel (Freitext oder Auswahl, mit 3 Tipps + Lösung)', file: 'quiz.js' },
  kabelsalat: { name: 'Kabelsalat: Kabel drehen, bis alles leuchtet (m1)', file: 'kabelsalat.js' },
  rollenrennen: { name: 'MyWusch-Rollenrennen: Dual-1-Back als Radrennen (m2)', file: 'rollenrennen.js' },
  zahlenschloss: { name: 'Zahlenschloss mit Hinweis-Zetteln (Rätsel mit game: \'zahlenschloss\')', file: 'zahlenschloss.js' },
  gitarre: { name: 'Glocken-Simon: Akkorde auf der Gitarre nachspielen (b1)', file: 'gitarre.js' },
  wechselgeld: { name: 'Kasse Zuckerguss: Wechselgeld herausgeben (Kapitel 2)', file: 'wechselgeld.js' },
  memory: { name: 'Plätzchen-Memory: Plätzchen zur Ausstechform (b2)', file: 'memory.js' },
  test: { name: 'Test-Station (nur Spielleitung)', file: 'test.js' },
};

export async function load(id) {
  const def = minigames[id];
  if (!def) throw new Error(`Minispiel „${id}“ ist nicht im Verzeichnis js/minigames/index.js`);
  return import(`./${def.file}`);
}
