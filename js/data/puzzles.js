// ─────────────────────────────────────────────────────────────────────────────
//  RÄTSEL-VERZEICHNIS. Ein Rätsel wird einer Station zugeordnet: stations.m1 = { gift: 'm1', puzzle: 'id' }
//  Typen (gespielt von js/minigames/quiz.js):
//    type: 'answer'  – Freitext.  answers: [erlaubte Antworten] (Groß/Klein, Umlaute, Leerzeichen egal)
//    type: 'choice'  – Auswahl.   options: [...], correct: Index der richtigen Option
//  Immer: title, intro, hints (3 Tipps, immer deutlicher), solution (Text für den Notausgang)
//  Optional: show (große Anzeige, z. B. Emojis oder Buchstabensalat), who (Figur, die fragt)
//  Mit ?admin lässt sich jedes Rätsel unter „Rätsel testen“ ausprobieren.
// ─────────────────────────────────────────────────────────────────────────────

export const puzzles = {
  // Kapitel 1, Station m3 – gespielt von js/minigames/zahlenschloss.js
  kastenwagen_schloss: {
    title: 'Henks Staufach', game: 'zahlenschloss', who: 'henk',
    intro: 'Drei Ziffernräder. Lest die vier Zettel zusammen, dann verraten sie den Code.',
    code: '724',
    rule: 'Henk sagt: Keine Ziffer kommt doppelt vor.',
    clues: [
      { note: 'zettel1', guess: '127', text: 'Eine Ziffer stimmt und steht richtig. Eine weitere stimmt, steht aber falsch.' },
      { note: 'zettel2', guess: '290', text: 'Eine Ziffer stimmt, steht aber falsch.' },
      { note: 'zettel3', guess: '038', text: 'Keine Ziffer stimmt.' },
      { note: 'zettel4', guess: '294', text: 'Eine Ziffer stimmt und steht richtig. Eine weitere stimmt, steht aber falsch.' },
    ],
    hints: [
      'Fangt mit 0 3 8 an: Keine dieser Ziffern kommt vor. Streicht 0, 3 und 8 überall.',
      'Bei 2 9 0 stimmt genau eine Ziffer, also die 2 oder die 9. Bei 2 9 4 stimmen aber zwei. Also muss die 4 dabei sein.',
      'Die 4 steht ganz hinten (sonst stünde 2 oder 9 richtig, das widerspricht 2 9 0). Die 2 gehört in die Mitte.',
    ],
    solution: '7 2 4',
    success: 'Klick! Das Staufach springt auf.',
  },

  beispiel_lied: {
    title: 'Beispiel: Lied-Rätsel', type: 'answer', who: 'funke',
    intro: 'Welches Weihnachtslied versteckt sich hinter diesen Zeichen?',
    show: '🅾️ 🌲 · 🅾️ 🌲 · 🍃💚 ❄️',
    answers: ['o tannenbaum', 'oh tannenbaum', 'tannenbaum'],
    hints: ['Es geht um einen Baum.', 'Dieser Baum bleibt grün, auch wenn es schneit.', 'O T……baum'],
    solution: 'O Tannenbaum',
  },
  // ── Kapitel 1: Zwischen-Rätsel (schalten nur frei, kein Geschenk) ──
  server_passwort: {
    title: 'Passwort der Serverraum-Tür', type: 'answer', who: 'buergermeister',
    intro: 'Das Passwort ist ein Gebäck. Aus Sicherheitsgründen hat der Bürgermeister die Buchstaben durcheinander auf einen Zettel geschrieben. Und den Zettel an den Bildschirm geklebt.',
    show: 'C H Ä P L Z T E N',
    answers: ['plätzchen', 'plaetzchen', 'platzchen'],
    hints: ['Man backt es im Advent, gern ganz viele auf einmal.', 'Man sticht es mit Förmchen aus: Sterne, Herzen, Tannen …', 'P L Ä …'],
    solution: 'Plätzchen',
  },
  eis_weg: {
    title: 'Welcher Elf lügt?', type: 'choice', who: 'funke',
    intro: 'Drei Elfen vom Eis-Prüftrupp. Nur ein Weg über den Teich ist sicher, und genau ein Elf lügt.\nRot: „Der linke Weg ist nicht sicher.“\nGrün: „Der mittlere Weg ist nicht sicher.“\nBlau: „Rot sagt die Wahrheit.“',
    options: ['Linker Weg', 'Mittlerer Weg', 'Rechter Weg'],
    correct: 1,
    hints: ['Nehmt nacheinander an, ein Weg sei sicher, und zählt, wie viele Elfen dann lügen.',
      'Rot und Blau sagen entweder beide die Wahrheit oder lügen beide. Da nur einer lügt, sagen beide die Wahrheit.',
      'Also ist links nicht sicher, und Grün muss der Lügner sein.'],
    solution: 'Der mittlere Weg. Grün lügt.',
  },
  kasimir_lied: {
    title: 'Kasimirs Lieblingslied', type: 'answer', who: 'ute',
    intro: 'Kasimir summt ein Lied. Eule Ute übersetzt es in Bilder. Welches Weihnachtslied ist es?',
    show: '🦌 🔴👃 🌫️ 🛷 🌟',
    answers: ['rudolph', 'rudolf', 'rudolph the red nosed reindeer', 'rudolf the red nosed reindeer', 'rudolph das kleine rentier', 'rudolf das kleine rentier',
      'rudolph das rentier', 'rudolf das rentier', 'rudolph mit der roten nase', 'rudolf mit der roten nase', 'rudolf das rentier mit der roten nase', 'rudolph das rentier mit der roten nase'],
    hints: ['Es geht um ein Rentier. Nicht um Kasimir. Darüber ist Kasimir nicht froh.', 'Seine Nase leuchtet so hell, dass es bei Nebel den Schlitten anführen darf.', 'R u d o l …'],
    solution: 'Rudolph, the Red-Nosed Reindeer (Rudolph, das kleine Rentier)',
  },

  // ── Vorlagen (noch nicht in der Story) ──
  beispiel_anagramm: {
    title: 'Beispiel: Buchstabensalat', type: 'answer', who: 'pixel',
    intro: 'Ein Elf hat das Etikett vertauscht. Welches Gebäck steht hier?',
    show: 'N E C K U B L E H',
    answers: ['lebkuchen'],
    hints: ['Man isst es nur zur Weihnachtszeit.', 'Es gibt ihn auch als Mann mit Zuckerguss-Knöpfen.', 'L E B …'],
    solution: 'Lebkuchen',
  },
  beispiel_auswahl: {
    title: 'Beispiel: Welcher Elf lügt?', type: 'choice', who: 'pixel',
    intro: 'Einer der drei Elfen lügt, die anderen sagen die Wahrheit. Wer hat die Plätzchen genascht?\nA: „B war’s.“  B: „Ich war’s nicht.“  C: „A lügt.“',
    options: ['Elf A', 'Elf B', 'Elf C'],
    correct: 0,
    hints: ['Probiere nacheinander aus, wer lügt, und prüfe, ob der Rest dann passt.',
      'Wenn A lügt, war B es nicht. Was sagt dann C?', 'Nur wenn A lügt, sagen B und C beide die Wahrheit.'],
    solution: 'Elf A lügt – und hat die Plätzchen selbst genascht.',
  },
};
