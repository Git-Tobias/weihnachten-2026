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
