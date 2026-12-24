// ─────────────────────────────────────────────────────────────────────────────
//  KAPITEL 3: STEFFEN – W20-Logik bei der Rollenspielrunde, Film-Emojis im Kino, Badminton gegen Trainer Udo
//  + 3 Zwischen-Rätsel (Zauberspruch-Anagramm, Platzanweisung zur Premiere, Bilderrätsel an der Turnhalle)
//  + FINALE: Startcheckliste am Schlitten → Abflug-Animation.
//  Aufbau wie kapitel1.js; story.js führt alles zusammen.
//  Ablauf: Funke → Lichtspiele (Lotte) → Goblin Grubbel: Zauberspruch → Spielleiter Bodo: s1 Würfel
//          → Lotte: s2 Filmriss → Platzanweisung → Trainer Udo: Bilderrätsel → s3 Badminton → Kapitel 4 (Finale)
//          → Schlitten: Startcheckliste + Abflug
// ─────────────────────────────────────────────────────────────────────────────

export const ticker = [
  { text: 'Lichtspiele: Projektor weiterhin vermisst, Popcornvorrat stabil', if: '!gift:s1' },
  { text: 'Lichtspiele: Projektor zurück, Premiere ausverkauft', if: 'gift:s2' },
  'Saal 1 meldet Drachensichtung (Pappe, mit Lichterkette)',
  { text: 'Saal 2: LAN-Party nach der Premiere geplant, Verlängerungskabel dringend gesucht', if: 'gift:s2' },
  { text: 'Trainer Udo trainiert seit 1987 ohne Pause, Fachwelt ratlos', if: '!gift:s3' },
  { text: 'Trainer Udo geschlagen, geht erstmals seit 1987 ins Kino', if: 'gift:s3' },
  { text: 'Krisenstab erklärt Kino für systemrelevant, Krisenstab hat Karten', if: '!flag:abgeflogen' },
];

export const notes = {
  kino: {
    title: 'Lichtspiele: Der Projektor ist weg',
    text: 'Seit dem Absturz ist der Projektor der Lichtspiele verschwunden. Aus dem Kinosaal hört man Würfeln. Heute Abend ist Premiere.',
  },
  lotte: {
    title: 'Lottes Verdacht',
    text: 'In Saal 1 spielt Spielleiter Bodo mit seiner Rollenspielrunde. Lotte vermutet: Der „leuchtende Kristall“ in ihrem Abenteuer ist ihr Projektor. Als Schatz liegt dort ein Päckchen mit Kerze. Vor der Tür wacht Goblin Grubbel. Er lässt nur durch, wer den Zauberspruch kennt.',
  },
  projektor: {
    title: 'Der Kristall des ewigen Lichts',
    text: 'Der „Kristall“ aus Bodos Abenteuer war tatsächlich Lottes Projektor. Bringt ihn zurück zu Lotte in die Lichtspiele.',
  },
  udo: {
    title: 'Trainer Udo Unterhand',
    text: 'Udo trainiert nebenan in der Turnhalle, seit 1987. Sein „Pokal“ ist ein Päckchen mit Lebkuchenmann. Er gibt es nur her, wenn ihn jemand im Badminton schlägt.',
  },
  turnhalle: {
    title: 'Das Passwort der Turnhalle',
    text: 'Udo hat das Passwort der Hallentür als Bilderrätsel aufgeschrieben. Damit es keiner errät. Leider auch er nicht mehr.',
  },
  finale: {
    title: 'Alle neun Geschenke!',
    text: 'Markus, Bettina und Steffen haben ihre Geschenke. Am Schlittenwrack wartet der Weihnachtsmann. Das ganze Dorf hilft beim Reparieren.',
  },
};

export const hotspots = {
  lotte: {
    label: 'Lotte Leinwand (Kino)',
    attention: 'flag:lotteRuft',   // gesetzt beim Kapitelstart und nach s1, weg nach der Platzanweisung
    talk: [
      { if: 'flag:abgeflogen', dialog: 'lotte_ende' },
      { if: 'flag:sitzOk', dialog: 'lotte_idle' },
      { if: 'gift:s2', dialog: 'lotte_sitz' },
      { if: 'flag:projektorDa', dialog: 'lotte_film_retry' },
      { if: 'gift:s1', dialog: 'lotte_film' },
      { if: 'flag:metLotte', dialog: 'lotte_wait' },
      { dialog: 'lotte_first' },
    ],
  },
  saaltuer: {
    label: 'Tür zu Saal 1',
    show: '!flag:saalOffen',
    talk: [{ if: 'flag:metLotte', dialog: 'zipfel_tuer' }, { dialog: 'saaltuer' }],
  },
  zipfel: {
    label: 'Goblin Grubbel (Elf Zipfel)',
    attention: ['flag:metLotte', '!flag:saalOffen'],
    talk: [
      { if: 'flag:abgeflogen', dialog: 'zipfel_ende' },
      { if: 'flag:saalOffen', dialog: 'zipfel_idle' },
      { if: 'flag:metLotte', dialog: 'zipfel_tuer' },
      { dialog: 'zipfel_first' },
    ],
  },
  bodo: {
    label: 'Spielleiter Bodo',
    show: 'flag:saalOffen',
    attention: ['flag:saalOffen', '!gift:s1'],
    markAt: [50, 66], // sonst verdeckt das „!“ die Kino-Leuchtschrift
    talk: [
      { if: 'flag:abgeflogen', dialog: 'bodo_ende' },
      { if: 'gift:s1', dialog: 'bodo_idle' },
      { if: 'flag:metBodo', dialog: 'bodo_retry' },
      { dialog: 'bodo_first' },
    ],
  },
  udo: {
    label: 'Trainer Udo',
    attention: ['flag:sitzOk', '!gift:s3'],
    talk: [
      { if: 'flag:abgeflogen', dialog: 'udo_ende' },
      { if: 'gift:s3', dialog: 'udo_idle' },
      { if: 'flag:hallOffen', dialog: 'udo_retry' },
      { if: 'flag:metUdo', dialog: 'udo_tuer' },
      { if: 'flag:sitzOk', dialog: 'udo_first' },
      { dialog: 'udo_frueh' },
    ],
  },
  hallentuer: {
    label: 'Tür der Turnhalle',
    talk: [
      { if: 'gift:s3', dialog: 'halle_done' },
      { if: 'flag:hallOffen', dialog: 'udo_retry' },
      { if: 'flag:metUdo', dialog: 'udo_tuer' },
      { dialog: 'halle_zu' },
    ],
  },
  schlitten_neu: {   // der reparierte Schlitten, sobald Kasimir eingespannt ist
    label: 'Schlitten (repariert)',
    attention: ['flag:finaleBereit', '!flag:abgeflogen'],
    show: ['flag:finaleBereit', '!flag:abgeflogen'],
    talk: [{ dialog: 'finale_retry' }],
  },
  kasimir_start: {   // Kasimir vor dem Schlitten, sobald er sich im Finale gemeldet hat (am Waldrand ist er dann weg)
    label: 'Rentier Kasimir',
    show: ['flag:finaleBereit', '!flag:abgeflogen'],
    talk: [{ dialog: 'finale_retry' }],
  },
  krater: {
    label: 'Landeplatz',
    show: 'flag:abgeflogen',
    talk: [{ dialog: 'krater' }],
  },
};

// ── Station s1: W20-Logik. Jede Zahl genau einmal; tools/check.mjs prüft, dass die Hinweise genau eine Lösung zulassen.
const HELDEN = [
  { id: 'ritter', name: 'Ritter Rostbart', icon: '🛡️', color: '#2f7de1' },
  { id: 'zauberin', name: 'Zauberin Zimtzunder', icon: '🔮', color: '#7b5cd6' },
  { id: 'barde', name: 'Barde Tröt', icon: '🪕', color: '#e5484d' },
  { id: 'zwergin', name: 'Zwergin Krawallda', icon: '🪓', color: '#c4823f' },
  { id: 'waldlaeuferin', name: 'Waldläuferin Nadel', icon: '🏹', color: '#2fa84f' },
];

// ── Station s2: Filmriss. Jede Runde: Emoji-Schnipsel + 4 Titel, correct = Index
const FILME = [
  { show: '🌰 🌰 🌰 👸 🐴 ❄️', options: ['Drei Haselnüsse für Aschenbrödel', 'Schneewittchen', 'Die Eiskönigin', 'Der kleine Lord'], correct: 0 },
  { show: '🏠 👦 😱 🎄 🦹 🦹', options: ['Schöne Bescherung', 'Kevin – Allein zu Haus', 'Der Polarexpress', 'Ghostbusters'], correct: 1 },
  { show: '💍 🌋 🧙 🦶 🦶', options: ['Harry Potter', 'Die unendliche Geschichte', 'Der Herr der Ringe', 'Die Chroniken von Narnia'], correct: 2 },
  { show: '💚 😠 🎄 🎁 🏔️ 🐕', options: ['Shrek', 'Der Grinch', 'Die Muppets-Weihnachtsgeschichte', 'Ice Age'], correct: 1 },
  { show: '🏢 👮 🎄 💥 🦶', options: ['Mission: Impossible', 'Kevin – Allein in New York', 'Flammendes Inferno', 'Stirb langsam'], correct: 3 },
  { show: '🚂 ❄️ 🎫 🔔 🎅', options: ['Der Polarexpress', 'Mord im Orient-Express', 'Snowpiercer', 'Harry Potter'], correct: 0 },
  { show: '🚗 ⏰ ⚡ 👴 🛹', options: ['Cars', 'Täglich grüßt das Murmeltier', 'Zurück in die Zukunft', 'Interstellar'], correct: 2 },
  { show: '🦖 🏝️ 🧬 🚙 🌧️', options: ['King Kong', 'Jurassic Park', 'Avatar', 'Ice Age'], correct: 1 },
];

export const stations = {
  // Zwischen-Rätsel (kein Geschenk)
  k3_zauber: { puzzle: 'saal_zauber', after: 'zauber_after', done: ['flag:saalOffen'] },
  s1: {
    gift: 's1', game: 'wuerfel', after: 's1_after', done: ['flag:lotteRuft', 'note:projektor'],
    opts: {
      title: 'Der kritische Treffer', who: 'bodo',
      intro: 'Fünf Helden haben gleichzeitig ihren W20 geworfen. Danach sind alle Würfel unter die Kinositze gerollt. Gefallen sind 1, 6, 11, 15 und 20, jede Zahl genau einmal. Wer hatte die natürliche 20?',
      values: [1, 6, 11, 15, 20],
      heroes: HELDEN,
      clues: [
        { who: 'zwergin', text: '„Ritter Rostbart und ich haben zusammen genau 21 gewürfelt.“', test: (w) => w.ritter + w.zwergin === 21 },
        { who: 'zauberin', text: '„Zwischen meinem Wurf und dem der Zwergin lagen genau 5 Augen.“', test: (w) => Math.abs(w.zauberin - w.zwergin) === 5 },
        { who: 'waldlaeuferin', text: '„Ich hatte mehr als die Zwergin.“', test: (w) => w.waldlaeuferin > w.zwergin },
        { who: 'barde', text: '„Ich hatte mehr als der Ritter. Wie immer.“', test: (w) => w.barde > w.ritter },
        { who: 'ritter', text: '„Ich weiß gar nichts mehr. Ich habe nur gejubelt.“' },
      ],
      solution: { ritter: 15, zauberin: 1, barde: 20, zwergin: 6, waldlaeuferin: 11 },
      hints: [
        'Zusammen 21 geht nur mit 1 + 20 oder 6 + 15. Ritter und Zwergin haben also eins dieser Paare.',
        'Hätte der Ritter die 20, könnte der Barde nicht mehr haben. Hätte die Zwergin die 20, könnte die Waldläuferin nicht mehr haben. Also bleiben 6 und 15.',
        'Hätte die Zwergin die 15, bräuchte die Zauberin die 20, und für die Waldläuferin bliebe nichts Höheres. Also: Zwergin 6, Ritter 15.',
      ],
      solutionText: 'Ritter 15 · Zauberin 1 · Barde 20 · Zwergin 6 · Waldläuferin 11',
    },
  },
  s2: {
    gift: 's2', game: 'filmriss', after: 's2_after',
    opts: {
      title: 'Filmriss in den Lichtspielen', who: 'lotte', rounds: FILME,
      intro: 'Die Elfen haben alle Filmrollen zerschnitten und falsch zusammengeklebt. Auf jedem Schnipsel sind nur noch ein paar Bilder zu erkennen. Welcher Film ist das?',
      premiere: 'Die Bergwacht von Frostwinkel – Der Kinofilm',
    },
  },
  k3_sitz: { puzzle: 'premiere_plaetze', after: 'sitz_after', done: ['flag:sitzOk', 'unflag:lotteRuft', 'note:udo'] },
  k3_rebus: { puzzle: 'udo_rebus', after: 'rebus_after', done: ['flag:hallOffen'] },
  s3: {
    gift: 's3', game: 'badminton', after: 's3_after', done: ['chapter:4', 'note:finale'],
    opts: { title: 'Badminton gegen Trainer Udo', who: 'udo', target: 11 },
  },
  // Finale (kein Geschenk): Startcheckliste + Abflug-Animation
  finale: {
    game: 'abflug', after: 'finale_after', done: ['flag:abgeflogen', 'chapter:5'],
    opts: {
      title: 'Startcheckliste Schlitten', who: 'pixel',
      names: 'Markus, Bettina und Steffen',
      checklist: [
        { who: 'tilda', text: 'Kufen geschweißt, alle Schrauben nachgezogen' },
        { who: 'henk', text: 'Kompass aus dem Kastenwagen eingebaut' },
        { who: 'buergermeister', text: 'Navi aus- und wieder eingeschaltet' },
        { who: 'kloeppel', text: 'Schlittenglocke neu gestimmt (in Dur)' },
        { who: 'hanne', text: 'Proviant an Bord: 400 Zimtsterne' },
        { who: 'frieda', text: 'Kissen für die Rückbank eingepackt' },
        { who: 'bodo', text: 'Glückswürfel an den Rückspiegel gehängt' },
        { who: 'udo', text: 'Rentier Kasimir aufgewärmt und gedehnt' },
      ],
    },
  },
};

export const dialogs = {
  // ── Funke weist den Weg (Hotspot funke in story.js) ──
  funke_k3_start: [
    { who: 'funke', text: 'Achtung, Eilmeldung aus den Lichtspielen! Der Projektor ist verschwunden. Und aus dem Kinosaal hört man seit Stunden Würfel klappern. Und Leute, die „Ich greife an!“ rufen.' },
    { who: 'funke', text: 'Kinobetreiberin Lotte Leinwand ist ratlos. Heute Abend ist Premiere, und sie hat nichts zu zeigen. Außer Popcorn.',
      choices: [
        { text: 'Steffen kennt sich mit Kino aus!', goto: 'kino' },
        { text: 'Würfeln? Klingt nach Dungeons & Dragons.', goto: 'dnd' },
        { text: 'Was läuft denn heute?', goto: 'film' },
        { text: 'Gibt es im Kino genug Strom für eine LAN-Party?', goto: 'lan' },
      ] },
    { label: 'dnd', who: 'funke', text: 'Dungeons und was? Ich kenne Drachen nur aus der Dienstvorschrift. Seite 9: Nicht füttern.' },
    { label: 'film', who: 'funke', text: 'Laut Plakat: „?“. Ein Kunstfilm, vermute ich. Oder ein Druckfehler. Oder beides.' },
    { label: 'lan', who: 'funke', text: 'LAN-Party? Laut Dienstvorschrift Seite 30 nur mit Verlängerungskabel und Erlaubnis von Tilda. Tilda sagt: nur, wenn sie mitspielen darf.' },
    { label: 'kino', who: 'funke', text: 'Der Weg zu den Lichtspielen ist frei! Kino ist ab sofort systemrelevant. Hat der Krisenstab gerade beschlossen. Einstimmig. Ich war allein.',
      do: ['unflag:funkeRuft', 'unlock:kino', 'note:kino', 'flag:lotteRuft'] },
  ],
  funke_k3_kino: [
    { who: 'funke', text: 'Lage Lichtspiele: Projektor weiterhin vermisst. Würfelgeräusche nehmen zu. Ein Goblin wurde gesichtet. Er ist klein und grün und sieht aus wie Kollege Zipfel.' },
  ],
  funke_k3_premiere: [
    { who: 'funke', text: 'Die Premiere wackelt! Lotte braucht Hilfe. Ich hätte gern Popcorn. Ohne besonderen Grund.' },
  ],
  funke_k3_udo: [
    { who: 'funke', text: 'Neben dem Kino trainiert Trainer Udo. Seit 1987. Er hat nie aufgehört. Niemand hat sich getraut, es ihm zu sagen.' },
  ],
  funke_finale: [
    { who: 'funke', text: 'Durchsage! Alle neun Geschenke gefunden! Wiederhole: ALLE NEUN! Der Weihnachtsmann wartet am Schlittenwrack. Ich habe vor Freude mein Megafon verschluckt. Fast.' },
  ],

  // ── Lotte Leinwand ──
  lotte_first: [
    { who: 'lotte', text: 'Willkommen in den Lichtspielen Frostwinkel! Ich bin Lotte Leinwand. Kasse, Einlass, Popcorn, Vorführung. Alles ich. Und heute: Krise.' },
    { who: 'lotte', text: 'Heute Abend ist Premiere, das ganze Dorf hat Karten. Aber seit dem Absturz ist mein Projektor weg. Und in Saal 1 sitzt eine Rollenspielrunde und würfelt.',
      choices: [
        { text: 'Eine Rollenspielrunde?', goto: 'runde' },
        { text: 'Wo ist der Projektor?', goto: 'projektor' },
        { text: 'Gibt es Rabatt für Leute vom Kino?', goto: 'rabatt' },
        { text: 'Gibt es im Kino auch eine Couch für Bettina?', goto: 'couch' },
      ] },
    { label: 'runde', who: 'lotte', text: 'Spielleiter Bodo Würfelbart und seine Gruppe. Die spielen jeden Dienstag im Saal, weil es da so schön dunkel ist. Diesmal haben sie einfach nicht mehr aufgehört. Heute ist Donnerstag.' },
    { label: 'rabatt', who: 'lotte', text: 'Du arbeitest auch im Kino? Dann weißt du ja: Rabatt gibt es nicht. Aber Popcorn vom Boden. Frisch gefallen.' },
    { label: 'couch', who: 'lotte', text: 'Reihe 5, Mitte, mit Decke. Von dort hat noch nie jemand den Abspann gesehen. Markus darf daneben sitzen. Das Rennrad muss leider ins Foyer.' },
    { label: 'projektor', who: 'lotte', text: 'Ich habe einen Verdacht. Vorhin rief da drin jemand: „Ich hebe den leuchtenden Kristall auf!“ Mein Projektor leuchtet. Ich ziehe Schlüsse.' },
    { who: 'lotte', text: 'Außerdem liegt in ihrem Abenteuer angeblich ein Päckchen mit Kerze. Als Schatz. Ganz am Ende, hinter dem Drachen.' },
    { who: 'lotte', text: 'Leider steht vor der Tür ein Goblin. Also, Elf Zipfel mit Pappmaske. Er lässt nur rein, wer den Zauberspruch kennt.',
      do: ['flag:metLotte', 'unflag:lotteRuft', 'note:lotte'] },
  ],
  lotte_wait: [
    { if: 'flag:saalOffen', goto: 'offen' },
    { who: 'lotte', text: 'Der Goblin steht noch vor der Tür. Er nimmt seine Rolle sehr ernst. Gestern hat er mich nach meinem Gesinnungs-Ausweis gefragt.' },
    { end: true },
    { label: 'offen', who: 'lotte', text: 'Ihr seid durch? Dann sucht den Kristall! Und bitte: Fasst ihn nur oben an. Unten ist die Linse.' },
  ],
  lotte_film: [
    { who: 'lotte', text: 'Mein Projektor! Ihr habt ihn gefunden! Er riecht ein bisschen nach Drache, aber er läuft.', do: ['flag:projektorDa'] },
    { who: 'lotte', text: 'Nur: Die Elfen haben beim Aufräumen alle Filmrollen durcheinandergebracht. Dann zerschnitten. Dann wieder zusammengeklebt. Falsch. Aus Ordnungsliebe.' },
    { who: 'lotte', text: 'Auf jedem Schnipsel sind nur noch ein paar Bilder zu erkennen. Wenn ihr mir sagt, welcher Film welcher ist, finde ich die Rolle für die Premiere.',
      choices: [
        { text: 'Filme erkennen!', do: ['station:s2'] },
        { text: 'Gleich, erst Popcorn.' },
      ] },
  ],
  lotte_film_retry: [
    { who: 'lotte', text: 'Die Schnipsel liegen bereit. Popcorn auch. Ich habe mir selbst schon zwei Tüten verkauft.',
      choices: [
        { text: 'Filme erkennen!', do: ['station:s2'] },
        { text: 'Gleich.' },
      ] },
  ],
  s2_after: [
    { who: 'lotte', text: 'Da ist sie: die Premiere! „Die Bergwacht von Frostwinkel – Der Kinofilm“. Frieda wird so glücklich sein. Mindestens zehn Minuten lang. Dann schläft sie.' },
    { who: 'lotte', text: 'Und das Päckchen mit der Zuckerstange steckte in der Popcornmaschine. Es duftet jetzt nach Karamell. Das ist kein Fehler, das ist ein Extra.' },
    { who: 'lotte', text: 'Jetzt fehlt nur noch die Platzanweisung. Die Gäste stehen schon draußen, und jeder hat Sonderwünsche. Ich habe alles notiert.',
      choices: [
        { text: 'Wir weisen die Plätze an!', do: ['station:k3_sitz'] },
        { text: 'Kurze Popcornpause.' },
      ] },
  ],
  lotte_sitz: [
    { who: 'lotte', text: 'Die Gäste warten. Hanne hat schon Plätzchen ausgepackt, und der Bürgermeister hält eine Rede. An niemanden.',
      choices: [
        { text: 'Plätze anweisen!', do: ['station:k3_sitz'] },
        { text: 'Gleich.' },
      ] },
  ],
  sitz_after: [
    { who: 'lotte', text: 'Perfekt! Frieda am Rand, Henk daneben, der Bürgermeister in der Mitte, Hanne und Tilda rechts. Alle zufrieden. Frieda schläft schon.' },
    { who: 'lotte', text: 'Nur ein Platz bleibt leer. Der von Trainer Udo. Der trainiert nebenan in der Turnhalle. Immer. Er hat sogar seine Hochzeit in Turnschuhen gefeiert.' },
    { who: 'lotte', text: 'Er hat ein Päckchen mit Lebkuchenmann. Er nennt es seinen Pokal. Er gibt es nur her, wenn ihn jemand im Badminton schlägt. Das hat seit 1987 niemand geschafft.' },
  ],
  lotte_idle: [
    { who: 'lotte', text: 'Kurze Filmpause! Frieda liegt wieder auf ihrer Couch, Hanne schaut nach den Zimtsternen, der Bürgermeister nach Rudolf. Bisher: zwei Lacher und ein Schnarcher. Ein voller Erfolg.' },
  ],

  // ── Station k3_zauber: Goblin Grubbel ──
  saaltuer: [
    { who: 'info', text: 'Die Tür zu Saal 1. Dahinter: Würfelklackern, Gemurmel, und jemand ruft „Kritischer Treffer!“. Davor: ein sehr entschlossener Goblin.' },
  ],
  zipfel_first: [
    { who: 'zipfel', text: 'Grrr! Ich bin Grubbel, der Goblin! Hier kommt keiner rein. Fragt die Kinofrau. Grrr. Bitte.' },
  ],
  zipfel_tuer: [
    { who: 'zipfel', text: 'HALT! Ich bin Grubbel, der Goblin, Wächter des Verlieses von Saal 1!' },
    { who: 'zipfel', text: 'Eigentlich bin ich Elf Zipfel. Aber in der Rolle bin ich Grubbel. Ich nehme meine Rolle sehr ernst. Grrr.' },
    { who: 'zipfel', text: 'Nur wer den Zauberspruch kennt, darf durch. Der Spielleiter hat ihn mir aufgeschrieben. Ich habe den Zettel leider geschüttelt.',
      choices: [
        { text: 'Zeig mal her, Grubbel.', do: ['station:k3_zauber'] },
        { text: 'Später, Grubbel.' },
      ] },
  ],
  zauber_after: [
    { who: 'zipfel', text: 'FEUERBALL! Aaah! Ich bin getroffen! Ich bin … besiegt!' },
    { who: 'zipfel', text: '(flüstert) Das war richtig. Geht rein. Ich muss jetzt eine Runde aussetzen. Goblins haben es schwer.' },
    { who: 'info', text: 'Die Tür zu Saal 1 schwingt auf. Warmes Licht, Würfelklackern. Im Türrahmen steht ein Mann mit Zauberhut aus Pappe.' },
  ],
  zipfel_idle: [
    { who: 'zipfel', text: 'Grubbel ist besiegt. Ich warte auf die nächste Kampagne. Da will ich einen Drachen spielen. Ich übe schon das Fauchen. Fffff.' },
  ],

  // ── Station s1: Spielleiter Bodo ──
  bodo_first: [
    { who: 'bodo', text: 'Ah, neue Abenteurer! Willkommen im Verlies von Saal 1! Ich bin Bodo Würfelbart, Spielleiter. Setzt euch, die Würfel liegen bereit.' },
    { who: 'bodo', text: 'Unsere Kampagne „Die Helden von Frostwinkel“ läuft seit vier Jahren. Heute ist das große Finale. Die Helden stehen vor dem Drachen Glutzahn. Hinter ihm liegt der Schatz.',
      choices: [
        { text: 'Was ist der Schatz?', goto: 'schatz' },
        { text: 'Und der leuchtende Kristall?', goto: 'kristall' },
        { text: 'Darf man bei euch auch einen Barden spielen?', goto: 'barde' },
      ] },
    { label: 'schatz', who: 'bodo', text: 'Ein Päckchen mit einer Kerze darauf. Fiel mitten in den Saal, als der Weihnachtsmann über uns hinweggeschrammt ist. Wir haben es sofort ins Abenteuer eingebaut. Spielleiter-Instinkt.' },
    { label: 'barde', who: 'bodo', text: 'Natürlich! Barden werden völlig unterschätzt. Merkt euch das. Heute noch.' },
    { label: 'kristall', who: 'bodo', text: 'Der Kristall des ewigen Lichts! Lag plötzlich im Gang. Er leuchtet, surrt und zeigt manchmal Werbung für Eiskonfekt. Sehr magisch.' },
    { label: 'weiter', who: 'bodo', text: 'Das Problem: der letzte Angriff. Fünf Helden haben gleichzeitig gewürfelt, und genau einer hatte eine natürliche 20. Ein kritischer Treffer!' },
    { who: 'bodo', text: 'Vor lauter Jubel sind alle Würfel unter die Kinositze gerollt. Jetzt weiß keiner mehr, wer was hatte. Die Spieler erinnern sich nur noch bruchstückhaft.' },
    { who: 'bodo', text: 'Wer den kritischen Treffer hatte, besiegt den Drachen und gewinnt den Schatz. Helft ihr uns, die Würfe zu rekonstruieren?', do: ['flag:metBodo'],
      choices: [
        { text: 'Steffen, hol deine Würfel raus!', do: ['station:s1'] },
        { text: 'Erst Charakterbögen holen.' },
      ] },
  ],
  bodo_retry: [
    { who: 'bodo', text: 'Die Helden warten. Der Drache wartet auch. Er ist aus Pappe, er hat Zeit.',
      choices: [
        { text: 'Würfe rekonstruieren!', do: ['station:s1'] },
        { text: 'Gleich.' },
      ] },
  ],
  s1_after: [
    { who: 'bodo', text: 'Der Barde! Ausgerechnet Barde Tröt mit einer natürlichen 20! Er hat den Drachen mit einem Weihnachtslied in den Schlaf gesungen. Die Runde tobt!' },
    { who: 'bodo', text: 'Und der Schatz gehört euch. „Der kritische Treffer“ steht drauf. Wenn das kein Zeichen ist.' },
    { who: 'bodo', text: 'Ach, und der Kristall des ewigen Lichts … Der Barde meint, der gehört eigentlich dem Kino. Bringt ihn bitte Lotte zurück. Die Kampagne ist ja jetzt vorbei.' },
    { who: 'bodo', text: 'Nächsten Dienstag fangen wir eine neue an. Ihr seid herzlich eingeladen. Steffen, du siehst aus wie jemand, der schon mal einen Drachen besiegt hat.' },
  ],
  bodo_idle: [
    { who: 'bodo', text: 'Ich plane die nächste Kampagne: „Die Backstube des Grauens“. Hanne spielt den Endgegner. Sie weiß es noch nicht.' },
  ],

  // ── Station s3: Trainer Udo ──
  udo_frueh: [
    { who: 'udo', text: 'Eins, zwei, eins, zwei! Keine Zeit, ich trainiere! Seit 1987! Kommt später wieder, dann trainiere ich immer noch.' },
  ],
  halle_zu: [
    { who: 'info', text: 'Die Tür der Turnhalle. Ein Schild: „Training. Immer.“ Darunter klebt ein Zettel mit Bildern. Udo weiß bestimmt Bescheid.' },
  ],
  udo_first: [
    { who: 'udo', text: 'Halt! Erst aufwärmen! Arme kreisen! … Ah, Besuch. Udo Unterhand, Badminton-Vereinsmeister von Frostwinkel, 1987. Seitdem ungeschlagen.' },
    { who: 'udo', text: 'Kino? Premiere? Keine Zeit. Wer rastet, der rostet. Wer Popcorn isst, der … isst Popcorn.',
      choices: [
        { text: 'Steffen spielt Badminton!', goto: 'steffen' },
        { text: 'Wir fordern Sie heraus!', goto: 'spiel' },
        { text: 'Ist der Trainingsanzug noch von 1987?', goto: 'anzug' },
      ] },
    { label: 'steffen', who: 'udo', text: 'Ein Badmintonspieler? Hier? Endlich! Seit 1987 warte ich auf einen würdigen Gegner. Zwischendurch auch mal auf den Bus.' },
    { label: 'anzug', who: 'udo', text: 'Original! Er war mal hellblau. Und mal kleiner. Wir haben uns beide verändert.' },
    { label: 'spiel', who: 'udo', text: 'Mutig! Wenn ihr gewinnt, gehört mein Pokal euch. Ein Päckchen mit Lebkuchenmann. Fiel vom Himmel, direkt ins Netz. Ein Zeichen!' },
    { who: 'udo', text: 'Aber erst müsst ihr in die Halle. Das Türschloss will ein Passwort. Ich habe es als Bilderrätsel aufgeschrieben. Damit es keiner errät. Leider auch ich nicht mehr.',
      do: ['flag:metUdo', 'note:turnhalle'],
      choices: [
        { text: 'Bilderrätsel ansehen', do: ['station:k3_rebus'] },
        { text: 'Später.' },
      ] },
  ],
  udo_tuer: [
    { who: 'udo', text: 'Das Bilderrätsel klebt an der Hallentür. Na los! Köpfchen ist auch ein Muskel!',
      choices: [
        { text: 'Bilderrätsel ansehen', do: ['station:k3_rebus'] },
        { text: 'Noch nicht.' },
      ] },
  ],
  rebus_after: [
    { who: 'udo', text: 'SCHMETTERBALL! Natürlich! Mein Lieblingswort. Direkt nach „Satzball“.' },
    { who: 'udo', text: 'Die Regeln: Ich schlage, ihr schlagt zurück. Links oder rechts, je nachdem, wo der Ball hinfliegt. Hohe Bälle dürft ihr schmettern.' },
    { who: 'udo', text: 'Und Vorsicht: Die Elfen auf der Tribüne werfen gern Schneebälle. Die bitte NICHT zurückschlagen. Wir spielen bis 11. Ich bin ja nicht mehr der Jüngste.',
      choices: [
        { text: 'Aufschlag!', do: ['station:s3'] },
        { text: 'Erst dehnen.' },
      ] },
  ],
  udo_retry: [
    { who: 'udo', text: 'Netz gespannt, Schläger bereit. Noch ein Match?',
      choices: [
        { text: 'Aufschlag!', do: ['station:s3'] },
        { text: 'Gleich.' },
      ] },
  ],
  s3_after: [
    { who: 'udo', text: 'Unglaublich! Geschlagen! Nach 39 Jahren! Ich bin … ich bin … glücklich? Ja. Ich glaube, so fühlt sich Glück an.' },
    { who: 'udo', text: 'Der Pokal gehört euch. „Der Schmetterball“, wie passend. Steffen, das war eines Vereinsmeisters würdig. Donnerstags ist Training. Kommt vorbei!' },
    { who: 'udo', text: 'Und jetzt gehe ich ins Kino. Zum ersten Mal seit 1987. Ich laufe mich nur noch kurz warm.' },
    { who: 'pixel', text: 'Lagebericht, Lagebericht! Alle neun Geschenke gefunden! Markus drei, Bettina drei, Steffen drei. Ich habe zweimal nachgezählt. Perfekt!' },
    { who: 'pixel', text: 'Der Weihnachtsmann wartet am Schlittenwrack. Tilda hat ihr Werkzeug dabei, und das ganze Dorf packt mit an. Kommt zur Absturzstelle!' },
  ],
  udo_idle: [
    { who: 'udo', text: 'Ich gehe jetzt ins Kino! Gleich. Nach dem Auslaufen. Und dem Dehnen. Und noch einer Runde Seilspringen.' },
  ],
  halle_done: [
    { who: 'info', text: 'Aus der Turnhalle hört man ein leises Plopp, Plopp. Udo trainiert noch. Natürlich.' },
  ],

  // ── FINALE am Schlitten (Hotspots santa/schlitten in story.js) ──
  finale_start: [
    { who: 'santa', text: 'Da seid ihr ja! Alle neun Geschenke gefunden? Hohoho! Ich wusste es. Die Liste der Braven irrt sich nie.' },
    { who: 'pixel', text: 'Lagebericht Schlitten: Tilda hat die Kufen geschweißt, Henk hat seinen Kompass gespendet, Klöppel hat die Glocke gestimmt. Und Hanne hat Proviant für drei Wochen eingepackt.' },
    { who: 'santa', text: 'Und der Bürgermeister hat das Navi neu gestartet. Aus und wieder ein. Hätte ich auch gekonnt. Aber er war so stolz.' },
    { who: 'santa', text: 'Bleibt nur ein Problem: Meine Rentiere sind immer noch auf der Flucht.' },
    { who: 'info', text: 'Ein Rascheln am Waldrand. Rentier Kasimir trottet heran, spuckt seinen Strohhalm aus und schlüpft ins Geschirr. Es passt. Sogar die Glöckchen.' },
    { who: 'santa', text: 'Kasimir? Du willst ziehen? Ganz allein? Und ohne Strohhalm? Na, wenn das kein Weihnachtswunder ist.', do: ['flag:finaleBereit'] },
    { who: 'pixel', text: 'Ohne Startcheckliste kein Start. Steht so in der Dienstvorschrift. Seite 1, ganz oben.',
      choices: [
        { text: 'Checkliste abarbeiten!', do: ['station:finale'] },
        { text: 'Noch kurz durchs Dorf.' },
      ] },
  ],
  finale_retry: [
    { who: 'santa', text: 'Kasimir scharrt schon mit den Hufen. Bereit für den Start?',
      choices: [
        { text: 'Checkliste abarbeiten!', do: ['station:finale'] },
        { text: 'Gleich.' },
      ] },
  ],
  finale_after: [
    { who: 'pixel', text: 'Lagebericht: Weihnachtsmann gestartet. Kurs Nordpol, mit Umweg über alle braven Kinder. Kirchturm diesmal weiträumig umflogen.' },
    { who: 'pixel', text: 'Der Krisenstab ist hiermit aufgelöst. Also, fast. Funke will das Zelt behalten. Und das Megafon. Und die Baken.' },
    { who: 'pixel', text: 'Danke, Markus, Bettina und Steffen. Frohe Weihnachten! Bummelt gern noch durch Frostwinkel. Hier haben euch alle ins Herz geschlossen.' },
  ],
  pixel_finale: [
    { who: 'pixel', text: 'Alle neun Geschenke sind gefunden! Der Chef wartet am Schlitten. Ich habe die Startcheckliste schon dreimal laminiert.' },
  ],
  pixel_ende: [
    { who: 'pixel', text: 'Lagebericht: Frieden. Plätzchen. Schnee. Zum ersten Mal steht nichts auf meinem Klemmbrett. Ich male jetzt Sterne drauf.' },
  ],
  krater: [
    { who: 'info', text: 'Ein Krater im Schnee, daneben Kufenspuren, die in den Himmel führen. Auf dem neuen Schild: „Hier landete der Weihnachtsmann. Heiligabend 2026. Der Kirchturm war unschuldig.“' },
  ],

  // ── Nach dem Abflug: alle haben noch einen Satz übrig ──
  buergermeister_ende: [
    { who: 'buergermeister', text: 'Der Krisenstab ist offiziell aufgelöst! Die Warnbaken bleiben trotzdem stehen. Die sind jetzt Kunst.' },
  ],
  tilda_ende: [
    { who: 'tilda', text: 'Ich hatte einen Leistungsmesser am Schlitten. Kasimir hat beim Start 412 Watt getreten. Ohne Rolle, ohne Windschatten. Respekt.' },
  ],
  henk_ende: [
    { who: 'henk', text: 'Mooi, mooi! Der Wind steht perfekt. Für Schlitten und für Surfbretter. Im Frühling fahren Anneke und ich nach Zandvoort. Wer kommt mit?' },
  ],
  kloeppel_ende: [
    { who: 'kloeppel', text: 'Die Glocke summt seit dem Abflug „Jingle Bells“ vor sich hin. Ich lasse sie. Ist ja Weihnachten.' },
  ],
  hanne_ende: [
    { who: 'hanne', text: 'Die Schlange vor der Bäckerei ist weg. Ich vermisse sie ein bisschen. Nehmt ein Plätzchen. Nehmt zwei. Heute zählt keiner.' },
  ],
  frieda_ende: [
    { who: 'frieda', text: 'Ich bin wach! Hellwach! Ich habe den ganzen Abflug gesehen. Also, bis zum Countdown. Wie ging er aus?' },
  ],
  lotte_ende: [
    { who: 'lotte', text: 'Nächste Woche zeige ich den Abflug auf großer Leinwand. In Zeitlupe. Eintritt frei, Popcorn leider nicht.' },
  ],
  zipfel_ende: [
    { who: 'zipfel', text: 'Grubbel ist aufgestiegen! Ich bin jetzt ein Drache. Rawr. Der Karton ist noch derselbe.' },
  ],
  bodo_ende: [
    { who: 'bodo', text: 'Neue Kampagne: „Der Flug des Schlittens“. Kasimir bekommt einen eigenen Charakterbogen. Stärke 20, Geduld 3.' },
  ],
  udo_ende: [
    { who: 'udo', text: 'Ich trainiere schon für die Revanche. Nächstes Jahr, gleiche Halle, gleiche Zeit. Bringt Handtücher mit.' },
  ],
};
