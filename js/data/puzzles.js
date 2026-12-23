// ─────────────────────────────────────────────────────────────────────────────
//  RÄTSEL-VERZEICHNIS. Ein Rätsel wird einer Station zugeordnet: stations.m1 = { gift: 'm1', puzzle: 'id' }
//  Typen (gespielt von js/minigames/quiz.js):
//    type: 'answer'  – Freitext.  answers: [erlaubte Antworten] (Groß/Klein, Umlaute, Leerzeichen egal)
//    type: 'choice'  – Auswahl.   options: [...], correct: Index der richtigen Option
//  Immer: title, intro, hints (3 Tipps, immer deutlicher), solution (Text für den Notausgang)
//  Optional: show (große Anzeige, z. B. Emojis oder Buchstabensalat), who (Figur, die fragt),
//            contains: [Teilwörter] – Freitext zählt auch, wenn eins davon darin vorkommt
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
    intro: 'Drei Elfen vom Eis-Prüftrupp. Nur ein Weg über den Teich ist sicher, und genau ein Elf lügt.\nRot: „Der linke Weg ist nicht sicher.“\nGrün: „Der mittlere Weg ist nicht sicher.“\nBlau: „Rot sagt die Wahrheit.“\nWelcher Weg ist sicher?',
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
    contains: ['rudolf', 'rudolph'],   // jede Antwort mit „Rudolf“ zählt (z. B. „Rudolph mit der roten Nase“)
    hints: ['Es geht um ein Rentier. Nicht um Kasimir. Darüber ist Kasimir nicht froh.', 'Seine Nase leuchtet so hell, dass es bei Nebel den Schlitten anführen darf.', 'R u d o l …'],
    solution: 'Rudolph, the Red-Nosed Reindeer (Rudolph, das kleine Rentier)',
  },

  // ── Kapitel 2 (Bettina) ──
  turm_losung: {
    title: 'Klöppels Losungswort', type: 'answer', who: 'kloeppel', staff: ['G4', 'A4', 'Bb4', 'E5'], staffPlay: true, sound: 'bell', bpm: 70,
    intro: 'Das Losungswort für die Turmtür, in Noten aufgeschrieben. Jede Note ist ein Buchstabe. Achtung: Klöppel schreibt die Noten so, wie man sie in Deutschland nennt.',
    answers: ['gabe'],
    hints: ['Im Violinschlüssel liegt auf der zweiten Linie von unten das G. Von dort zählt ihr weiter: Zwischenraum, Linie, Zwischenraum …',
      'Die erste Note ist G, die zweite A. Vor der dritten steht ein ♭: Aus dem H wird in Deutschland dann ein B.',
      'G, A, B, … Das Wort bedeutet so viel wie Geschenk.'],
    solution: 'GABE (G – A – B – E)',
  },
  frieda_lied: {
    title: 'Friedas Schlaflied', type: 'choice', who: 'frieda', playLabel: 'Nochmal hinhören', bpm: 84,
    intro: 'Frieda summt im Schlaf. Welches Lied ist das? Wer es erkennt und mitsummt, weckt sie sanft.',
    melody: 'C5:2 B4:1.5 A4:.5 G4:3 F4:1 E4:2 D4:2 C4:3 G4:1 A4:3 A4:1 B4:3 B4:1 C5:4',
    options: ['Freue dich, Welt', 'Tochter Zion, freue dich', 'Freu dich, Erd und Sternenzelt', 'O du fröhliche'],
    correct: 0,
    hints: ['Die Melodie läuft am Anfang einfach die Tonleiter hinunter, Ton für Ton.',
      'Auf Englisch ist es eins der bekanntesten Weihnachtslieder: „Joy to the …“',
      'Die ganze Welt soll sich freuen. Es läuft auch ab und zu in der Musik von Frostwinkel.'],
    solution: '„Freue dich, Welt“ (Joy to the World)',
  },
  frieda_folge: {
    title: 'Die Bergwacht von Frostwinkel, Folge 312', type: 'choice', who: 'frieda',
    intro: 'Auf der Berghütte ist der Christstollen verschwunden. Personen: Hüttenwirt Hubert, Skilehrerin Sabine, Förster Fritz, Bergführerin Bea und Bruno, der Hütten-Bernhardiner. Frieda weiß noch:\n'
      + '1. Der Stollen verschwand, als die Kuckucksuhr neunmal schlug.\n'
      + '2. Um neun stand Hubert am Herd und hat Kaiserschmarrn gewendet. Man hörte die Pfanne die ganze Zeit.\n'
      + '3. Um neun war entweder Sabine oder Fritz auf der Nachtpiste. Die andere Person war in der Hütte.\n'
      + '4. Wer von den beiden in der Hütte war, saß den ganzen Abend mit Bea am Kamin. Die zwei haben sich keine Sekunde aus den Augen gelassen.\n'
      + 'Wer hat den Stollen stibitzt?',
    options: ['Skilehrerin Sabine', 'Bernhardiner Bruno', 'Hüttenwirt Hubert', 'Bergführerin Bea', 'Förster Fritz'],
    correct: 1,
    hints: ['Geht jede Figur durch: Wo war sie, als die Uhr neunmal schlug?',
      'Hubert stand am Herd. Von Sabine und Fritz war einer auf der Piste, der andere saß mit Bea am Kamin. Beide am Kamin passen gegenseitig aufeinander auf.',
      'Alle vier Menschen haben ein Alibi. Wer bleibt übrig?'],
    solution: 'Bruno, der Hütten-Bernhardiner. Alle Menschen hatten ein Alibi.',
  },

  // ── Kapitel 3 (Steffen) ──
  saal_zauber: {
    title: 'Grubbels Zauberspruch', type: 'answer', who: 'zipfel',
    intro: 'Der Spielleiter hat den Zauberspruch für die Saaltür aufgeschrieben. Grubbel hat den Zettel leider geschüttelt, und jetzt stehen die Buchstaben durcheinander. Welcher Zauber ist es?',
    show: 'L E B R U F A L E',
    answers: ['feuerball'],
    hints: ['In Rollenspielen ist das der Lieblingszauber aller Magier. Er macht BUMM.',
      'Das Wort hat zwei Teile: etwas sehr Heißes und etwas Rundes zum Spielen.',
      'F E U E R …'],
    solution: 'Feuerball',
  },
  premiere_plaetze: {
    title: 'Platzanweisung zur Premiere', type: 'choice', who: 'lotte',
    intro: 'Reihe 1 hat fünf Plätze, von links nach rechts Platz 1 bis 5. Gäste: Frieda, Bürgermeister Brösel, Henk, Hanne und Tilda. Lottes Notizen:\n'
      + '1. Frieda will an den Rand. Da kann sie sich zum Schlafen an die Wand lehnen.\n'
      + '2. Der Bürgermeister sitzt in der Mitte. Wegen der Würde des Amtes.\n'
      + '3. Henk will direkt neben Frieda sitzen. Er erzählt so gern von Zandvoort, und Frieda widerspricht nie.\n'
      + '4. Tilda sitzt nicht neben dem Bürgermeister. Sonst erklärt sie ihm wieder den Projektor.\n'
      + '5. Hanne sitzt rechts vom Bürgermeister, also auf einem Platz mit höherer Nummer.\n'
      + 'Wer sitzt ganz rechts auf Platz 5?',
    options: ['Hanne', 'Frieda', 'Tilda', 'Bürgermeister Brösel', 'Henk'],
    correct: 2,
    hints: ['Der Bürgermeister sitzt auf Platz 3. Damit fallen für Tilda die Plätze 2 und 4 weg.',
      'Tilda und Frieda sitzen also beide am Rand, auf Platz 1 und 5. Henk sitzt direkt neben Frieda.',
      'Säße Frieda auf Platz 5, müsste Henk auf Platz 4. Dann bliebe für Hanne rechts vom Bürgermeister kein Platz mehr.'],
    solution: 'Tilda. Reihenfolge: Frieda, Henk, Bürgermeister, Hanne, Tilda.',
  },
  udo_rebus: {
    title: 'Udos Bilderrätsel', type: 'answer', who: 'udo',
    intro: 'Das Passwort der Turnhalle als Bilderrätsel. Erst wird jedes Bild zu einem Wort, dann wird gerechnet.',
    show: '🦋 − LING + ⚽',
    answers: ['schmetterball'],
    hints: ['Das erste Bild ist ein bunter Falter. Wie heißt er auf Deutsch?',
      'Schmetterling ohne „ling“ ergibt den ersten Teil. Das zweite Bild ist rund und rollt.',
      'SCHMETTER + BALL: ein harter Schlag von oben, Udos Lieblingsschlag.'],
    solution: 'Schmetterball',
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
    intro: 'Genau einer der drei Elfen lügt, die anderen sagen die Wahrheit. Es geht um genaschte Plätzchen. Wer lügt?\nA: „B war’s.“  B: „Ich war’s nicht.“  C: „A lügt.“',
    options: ['Elf A', 'Elf B', 'Elf C'],
    correct: 0,
    hints: ['Probiere nacheinander aus, wer lügt, und prüfe, ob der Rest dann passt.',
      'Wenn A lügt, war B es nicht. Was sagt dann C?', 'Nur wenn A lügt, sagen B und C beide die Wahrheit.'],
    solution: 'Elf A lügt. (B war es also nicht.)',
  },
};
