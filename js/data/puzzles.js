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
