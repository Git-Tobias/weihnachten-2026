// ─────────────────────────────────────────────────────────────────────────────
//  POST AUS FROSTWINKEL – Texte der Vorab-Seite post.html (fürs Handy, zum Verschicken vor Heiligabend).
//  Spielt VOR dem Absturz: nichts über Rätsel, Lösungen, Geschenke oder die Notlandung verraten.
//  Startzeit des Spiels: `ab` in sperre.js. Der Rest hängt an der Uhr des Geräts (Ortszeit, ohne „Z“).
//  Vorschau zu einer anderen Uhrzeit: post.html?zeit=2026-12-24T18:50
// ─────────────────────────────────────────────────────────────────────────────

// Ab hier ist im Dorf etwas passiert. Muss zur Uhrzeit im Intro passen (introCaptions in story.js).
export const ueberflug = '2026-12-24T18:42:00';

export const brief = {
  absender: 'Festkomitee Frostwinkel',
  an: ['Markus, Bettina', 'und Steffen'],
  stempel: 'NEUE UHRZEIT',
  knopf: 'Eilbrief öffnen',
  anrede: 'Liebe Familie,',
  absaetze: [
    'kleine Planänderung! Ein Rentier hat zu Hause etwas vergessen, und der Weihnachtsmann musste noch mal umkehren. Er fliegt erst um 18:42 statt um 16:42 Uhr über unser Dorf. Laut Flugplan weiterhin ohne Zwischenfälle.',
    'Darum fangen auch wir zwei Stunden später an:',
  ],
  tag: '24. Dezember,',
  terminAlt: '17 Uhr',   // wird durchgestrichen; leer lassen, wenn nichts verschoben ist
  termin: '19 Uhr',
  mitbringen: 'Bitte mitbringen: warme Socken, Kekse und drei ausgeruhte Köpfe. Zum Ausruhen habt ihr jetzt zwei Stunden mehr.',
  gruss: 'Euer Festkomitee',
  ps: 'PS: Der Krisenstab wurde nur vorsorglich gegründet. Eine Verspätung ist noch keine Krise.',
  weiter: 'Ins Dorf schauen',
  zurueck: 'Zurück ins Dorf',
};

// Kopfzeile je Phase. offen: `text` fürs Handy, `textLaptop` + Knopf auf großen Bildschirmen.
export const phasen = {
  vorher: { sub: 'Heiligabend, 19 Uhr', text: 'Neue Uhrzeit: 19 statt 17 Uhr! Der Weihnachtsmann hat Verspätung. Tippt die Elfen ruhig an.' },
  alarm: { sub: 'Bitte Ruhe bewahren', text: 'Um 18:42 Uhr hat es laut gerumst. Der Krisenstab tagt. Näheres um 19 Uhr am Laptop.' },
  offen: {
    sub: 'Es geht los!',
    text: 'Frostwinkel braucht euch. Alle drei. Sofort. Legt das Handy weg und kommt an den Laptop.',
    textLaptop: 'Frostwinkel braucht euch. Alle drei. Sofort.',
    knopf: 'Spiel starten',
  },
};

// Aufgabenliste. ab = ab wann erledigt, jetzt = Text, solange die Aufgabe dran ist, fertig = Text danach.
// teil = Stück der Szene (js/art/postszene.js), das mit dem Erledigen erscheint.
export const aufgaben = [
  { ab: '2026-12-23T07:00', jetzt: 'Schnee bestellen', fertig: 'Schnee bestellt. Geliefert wurde das Dreifache.' },
  { ab: '2026-12-23T09:00', jetzt: 'Schneemann aufstellen', fertig: 'Schneemann aufgestellt. Er steht. Mehr war nicht verlangt.', teil: 'schneemann' },
  { ab: '2026-12-23T13:00', jetzt: 'Lichterketten entwirren', fertig: 'Lichterketten entwirrt. Drei Elfen mussten mit entwirrt werden.', teil: 'lichter' },
  { ab: '2026-12-23T16:00', jetzt: 'Dorfbaum schmücken', fertig: 'Dorfbaum geschmückt. Eine Kugel fehlt. Keiner war es.', teil: 'schmuck' },
  { ab: '2026-12-23T19:00', jetzt: 'Plätzchen backen', fertig: 'Plätzchen gebacken.' },
  { ab: '2026-12-23T21:00', jetzt: 'Plätzchen noch mal backen', fertig: 'Plätzchen noch mal gebacken. Elf Krümel hat jetzt Küchenverbot.' },
  { ab: '2026-12-24T09:00', jetzt: 'Glühwein probieren', fertig: 'Glühwein probiert. Sicherheitshalber mehrfach.' },
  { ab: '2026-12-24T11:00', jetzt: 'Stern auf den Baum setzen', fertig: 'Stern sitzt auf dem Baum. Leicht schief, das ist Absicht.', teil: 'stern' },
  { ab: '2026-12-24T13:00', jetzt: 'Wimpel aufhängen', fertig: 'Wimpel aufgehängt.', teil: 'wimpel' },
  { ab: '2026-12-24T15:00', jetzt: 'Warnbaken aufstellen', fertig: 'Warnbaken aufgestellt. Rein vorsorglich.', teil: 'baken' },
  { ab: '2026-12-24T16:30', jetzt: 'Kirchturm abstauben', fertig: 'Kirchturm abgestaubt, damit man ihn von oben gut sieht.' },
  { ab: '2026-12-24T17:00', jetzt: 'Pünktlich um 17 Uhr fertig sein', fertig: 'Um 17 Uhr waren alle fertig. Außer dem Weihnachtsmann.' },
  { ab: '2026-12-24T18:15', jetzt: 'Plätzchen bewachen', fertig: 'Plätzchen bewacht. Es sind fast noch alle da.' },
  { ab: ueberflug, jetzt: 'Nach oben schauen und winken', fertig: 'Gewunken. Dann hat es gerumst.' },
];
export const planTexte = {
  titel: 'Aufgaben des Festkomitees',
  gerade: 'Gerade dran',
  zaehler: (n, von) => `${n} von ${von} erledigt`,
  geheim: (n) => (n === 1 ? 'Eine Aufgabe ist noch geheim. Schaut später wieder rein.' : `${n} Aufgaben sind noch geheim. Schaut später wieder rein.`),
  alarm: 'Festkomitee aufgelöst. Es übernimmt der Krisenstab.',
};

// Wer etwas sagt, wenn man ihn antippt. Läufer (lauf) wuseln: Bereich in halben Bildbreiten (-1 … 1), Tempo, Reihe
// (0 = hinten, 2 = vorn). Ohne lauf: steht fest in der Szene. Nur Nebenfiguren, damit im Spiel niemand doppelt „Hallo“ sagt.
export const leute = {
  schraube: {
    name: 'Elf Schraube', figur: 'elf-box', lauf: [-1.1, 0.7, 46, 1],
    sagt: ['Ich trage dieses Paket von links nach rechts. Zwei Stunden mehr heißt: noch vierzigmal zurück.', 'Vorsicht, zerbrechlich! Oder leer. Ich habe nicht nachgesehen.', 'Hinten links fehlt noch was. Ich weiß nur nicht, was. Und wo hinten ist.'],
  },
  kruemel: {
    name: 'Elf Krümel', figur: 'elf', stil: '--hat:#7b5cd6;--band:#f3c95b;--pom:#f3c95b', lauf: [-0.5, 1.1, 62, 2],
    sagt: ['Welche Plätzchen? Ich habe keine Plätzchen gesehen. Das sind Bartkrümel.', 'Seid ihr alle versorgt? Genug getrunken? Genug gegessen? Ich frage nur, falls etwas übrig ist.', 'Zwei Stunden Verspätung! So lange sollen die Plätzchen halten? Ich verspreche nichts.'],
  },
  streusel: {
    name: 'Elf Streusel', figur: 'elf', stil: '--hat:#c4823f;--pom:#f08ab8', lauf: [-0.9, 0.2, 34, 2],
    sagt: ['Verspätung heißt: zwei Stunden länger warten. Mein schönstes Weihnachten.', 'Wir haben Decken bereitgelegt. Einschlafen ist erlaubt. Schnarchen wird protokolliert.', 'Drei Gäste, drei Stühle. Ich habe zweimal nachgezählt und einmal probegesessen.'],
  },
  popcorn: {
    name: 'Elf Popcorn', figur: 'elf-popcorn', lauf: [0.1, 1.1, 40, 0],
    sagt: ['Ich bin für die Verpflegung zuständig. Und für den Verpflegungsschwund.', 'Falls es am 24. spannend wird: Ich habe Popcorn. Hatte. Ich hatte Popcorn.'],
  },
  klingel: {
    name: 'Elf Klingel', figur: 'elf-klingel', lauf: [-1.1, -0.1, 52, 0],
    sagt: ['Was? 19 Uhr? Ich hatte siebzehn Uhren verstanden. Die hängen schon alle. Jetzt fehlen zwei.', 'Den Kirchturm kann man gar nicht übersehen. Sage ich seit Jahren.'],
  },
  loetzinn: {
    name: 'Elf Lötzinn', wo: 'leiter',
    sagt: ['Wenn die Lichterkette flackert, war ich das. Wenn sie leuchtet, war es Zufall.', 'Von hier oben sieht man alles. Vor allem, dass die Leiter wackelt.'],
  },
  gustav: {
    name: 'Schneemann Gustav', wo: 'schneemann',
    sagt: ['Ich habe mich nicht freiwillig gemeldet. Ich wurde hingestellt.', 'Zwei Stunden länger herumstehen? Für mich ändert sich nichts.'],
  },
  turm: {
    name: 'Kirchturm', wo: 'turm',
    sagt: ['Der Kirchturm sagt nichts. Er steht da. Noch gerader als sonst.'],
  },
  baum: {
    name: 'Dorfbaum', wo: 'baum',
    sagt: ['Am Baum hängt ein Zettel: „Nicht schütteln. Festkomitee.“'],
  },
};
// Ab dem Rumms sagen alle nur noch das hier
export const alarmSprueche = [
  'Alles unter Kontrolle! Ich renne nur, weil mir kalt ist.', 'Rauch? Welcher Rauch? Das ist Nebel. Dunkler, warmer Nebel.',
  'Kein Grund zur Sorge. Das Megafon ist schon unterwegs.', 'Der Krisenstab tagt! Er sucht noch den Glühwein.', 'Wir brauchen Verstärkung. Am besten drei Leute. Mit Laptop.',
];
