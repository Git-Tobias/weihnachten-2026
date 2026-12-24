// ─────────────────────────────────────────────────────────────────────────────
//  KAPITEL 1: MARKUS – Rathaus-Server, MyWusch-Rollenrennen, Kastenwagen-Zahlenschloss
//  + 4 Zwischen-Rätsel (Tür-Passwort, Eis-Prüftrupp, Kasimirs Lied, Henks Brettspiel).
//  Aufbau wie story.js (notes, hotspots, dialogs, stations); story.js führt alles zusammen.
//  Ablauf: Funke → Rathaus (Tür-Passwort → m1 Kabelsalat) → Werkstatt (m2 Rollenrennen)
//          → Teich (Welcher Elf lügt? → Campingplatz) → Henk + 4 Zettel (Markt, Werkstatt, Teich,
//          Kasimirs Lied-Rätsel) → Kastenwagen (Brettspiel auf dem Klapptisch → m3 Zahlenschloss)
//  Stationen ohne gift sind Zwischen-Rätsel: Sie schalten nur etwas frei (done).
// ─────────────────────────────────────────────────────────────────────────────

export const ticker = [
  { text: 'Rathaus-Server piept im Dreivierteltakt', if: '!gift:m1' },
  { text: 'IT-Bereitschaft gesucht: Telefon klingelt, Server piept, Bürgermeister hofft', if: '!gift:m1' },
  { text: 'Rathaus-Server läuft wieder und heißt jetzt Rudolf', if: 'gift:m1' },
  'Tüftlerwerkstatt meldet Rekordverbrauch: 4000 Watt',
  { text: 'Campingplatz Tannenblick: starke Böen, Zettel bitte festhalten', if: '!gift:m3' },
  { text: 'Sensation am Campingplatz: Camper Henk gewinnt Brettspiel, Anneke beantragt Videobeweis', if: 'flag:brettOk' },
];

export const notes = {
  server: {
    title: 'Rathaus: Der Server piept',
    text: 'Bürgermeister Brösel braucht IT-Hilfe. Die Elfen haben beim Aufräumen alle Kabel im Serverraum verdreht. Hinter dem Server liegt ein Geschenk.',
  },
  protokoll: {
    title: 'Server-Protokoll',
    text: 'Größter Stromverbraucher seit dem Absturz: die Tüftlerwerkstatt. Tilda baut dort irgendetwas mit Rädern.',
  },
  tilda: {
    title: 'Tildas Bedingung',
    text: 'Tilda gibt das Stern-Päckchen nur heraus, wenn jemand auf ihrer Rolle ihren Geist im MyWusch-Rennen zur Frostwinkler Alpe schlägt.',
  },
  camping: {
    title: 'Etwas Blaues im Kastenwagen',
    text: 'Laut Tilda hat Henk vom Campingplatz Tannenblick ein blaues Päckchen in seinen Kastenwagen geladen. Der Weg führt über den Eislaufteich – der Eis-Prüftrupp weiß, wo das Eis hält.',
  },
  henk: {
    title: 'Henks Zahlenschloss',
    text: 'Das Geschenk liegt im Staufach von Henks Kastenwagen. Den 3-stelligen Code hat Henk auf 4 Zettel verteilt, eine Böe hat sie durchs Dorf geweht: Marktplatz-Laterne, Werkstatt, Eislaufteich, und einer bei einem Rentier. Keine Ziffer kommt doppelt vor.',
  },
  brett: {
    title: 'Die Partie auf dem Klapptisch',
    text: 'Über Henks Staufach steht der Klapptisch mit „Von Hütte zu Hütte“. Abgeräumt wird erst, wenn die Partie zu Ende ist. Henk ist am Zug und muss mit seinen fünf Wanderkarten genau auf der Hütte landen.',
  },
  zettel1: { title: 'Zettel von der Laterne', text: '1 2 7 – Eine Ziffer stimmt und steht an der richtigen Stelle. Eine weitere stimmt, steht aber an der falschen Stelle.' },
  zettel2: { title: 'Zettel aus der Werkstatt', text: '2 9 0 – Eine Ziffer stimmt, steht aber an der falschen Stelle.' },
  zettel3: { title: 'Zettel vom Eislaufteich', text: '0 3 8 – Keine Ziffer stimmt.' },
  zettel4: { title: 'Zettel von Kasimir (leicht angeknabbert)', text: '2 9 4 – Eine Ziffer stimmt und steht richtig. Eine weitere stimmt, steht aber falsch.' },
};

const ALLE_ZETTEL = ['note:zettel1', 'note:zettel2', 'note:zettel3', 'note:zettel4'];

export const hotspots = {
  buergermeister: {
    label: 'Bürgermeister Brösel',
    attention: '!gift:m1',
    talk: [
      { if: 'flag:abgeflogen', dialog: 'buergermeister_ende' },
      { if: 'gift:m1', dialog: 'bm_idle' },
      { if: 'flag:metBM', dialog: 'bm_retry' },
      { dialog: 'bm_first' },
    ],
  },
  server: {
    label: 'Serverschrank',
    talk: [
      { if: 'gift:m1', dialog: 'server_ok' },
      { if: 'flag:metBM', dialog: 'bm_retry' },
      { dialog: 'server_first' },
    ],
  },
  tilda: {
    label: 'Tüftlerin Tilda',
    attention: '!gift:m2',
    talk: [
      { if: 'flag:abgeflogen', dialog: 'tilda_ende' },
      { if: 'gift:m2', dialog: 'tilda_idle' },
      { if: 'flag:metTilda', dialog: 'tilda_retry' },
      { dialog: 'tilda_first' },
    ],
  },
  rolle: {
    label: 'Rennrad auf der Rolle',
    talk: [
      { if: 'gift:m2', dialog: 'rolle_done' },
      { if: 'flag:metTilda', dialog: 'tilda_retry' },
      { dialog: 'rolle_first' },
    ],
  },
  henk: {
    label: 'Camper Henk',
    attention: '!flag:metHenk',
    talk: [
      { if: 'flag:abgeflogen', dialog: 'henk_ende' },
      { if: 'gift:m3', dialog: 'henk_done' },
      { if: 'flag:metHenk', dialog: 'henk_idle' },
      { dialog: 'henk_first' },
    ],
  },
  wohnmobil: {
    label: 'Henks Kastenwagen',
    attention: ['flag:metHenk', '!gift:m3', ...ALLE_ZETTEL],
    talk: [
      { if: 'gift:m3', dialog: 'wohnmobil_done' },
      { if: ['flag:metHenk', 'flag:brettOk', ...ALLE_ZETTEL], dialog: 'wohnmobil_open' },
      { if: ['flag:metBrett', ...ALLE_ZETTEL], dialog: 'brett_retry' },
      { if: ['flag:metHenk', ...ALLE_ZETTEL], dialog: 'brett_first' },
      { if: 'flag:metHenk', dialog: 'wohnmobil_wait' },
      { dialog: 'wohnmobil_first' },
    ],
  },
  eistrupp: {
    label: 'Eis-Prüftrupp',
    attention: '!flag:eisOk',
    talk: [{ if: 'flag:eisOk', dialog: 'eis_idle' }, { dialog: 'eis_first' }],
  },
  zettel1: { label: 'Zettel', show: '!note:zettel1', attention: 'flag:metHenk', talk: [{ dialog: 'zettel1' }] },
  zettel2: { label: 'Zettel', show: '!note:zettel2', attention: 'flag:metHenk', talk: [{ dialog: 'zettel2' }] },
  zettel3: { label: 'Zettel im Eis', show: '!note:zettel3', attention: 'flag:metHenk', talk: [{ dialog: 'zettel3' }] },
};

export const stations = {
  m1: {
    gift: 'm1', game: 'kabelsalat', after: 'm1_after', done: ['unlock:werkstatt', 'note:protokoll'],
    opts: {
      title: 'Kabelsalat im Serverraum', who: 'buergermeister', cols: 6, rows: 4,
      intro: 'Dreht die Kabelstücke mit einem Klick, bis vom Stromkasten links alle Geräte leuchten. Rechtsklick dreht zurück.',
      hints: [
        'Fangt bei den Geräten an: Sie haben nur einen Anschluss, und der zeigt nie aus dem Rand hinaus. Ein Viertel der Teile ist jetzt festgeschraubt (grüner Haken).',
        'Gerade Stücke am Rand müssen am Rand entlanglaufen. Jetzt ist die Hälfte festgeschraubt.',
        'Drei Viertel sind festgeschraubt. Den Rest schafft ihr!',
      ],
      solution: 'Alle Teile werden richtig gedreht.',
    },
  },
  m2: { gift: 'm2', game: 'rollenrennen', after: 'm2_after', done: ['unlock:teich', 'note:camping'], opts: {} },
  // Zwischen-Rätsel (kein Geschenk)
  k1_tuer: { puzzle: 'server_passwort', after: 'tuer_after', done: ['flag:serverTuer'] },
  k1_eis: { puzzle: 'eis_weg', after: 'eis_after', done: ['flag:eisOk', 'unlock:camping', 'unlock:wald'] },
  k1_lied: { puzzle: 'kasimir_lied', after: 'lied_after', done: ['flag:liedOk'] },
  k1_brett: {
    game: 'brettspiel', after: 'brett_after', done: ['flag:brettOk'],
    // tools/check.mjs prüft: genau eine Reihenfolge der Karten führt ans Ziel, und sie ist die eingetragene
    opts: {
      title: 'Von Hütte zu Hütte', who: 'henk',
      intro: 'Henk (orange) steht noch am Kastenwagen, Anneke (lila) schon fast am Ziel. Spielt alle fünf Wanderkarten nacheinander aus. Mit der letzten müsst ihr genau auf der Hütte landen.',
      goal: 24, cards: [2, 3, 4, 5, 6],
      jumps: { 11: 18, 13: 20, 6: 3, 19: 14 },   // nach oben = Seilbahn, zurück = Bach
      glasses: [8, 17], rival: 23,
      order: [6, 2, 5, 3, 4],
      hints: [
        'Zählt alle Karten zusammen: Das macht 20. Bis zur Hütte sind es aber 24 Felder. Vier Felder müsst ihr also geschenkt bekommen.',
        'Eine Seilbahn bringt 7 Felder, das sind 3 zu viel. Ein Bach spült genau 3 Felder zurück. Manchmal muss man mit Absicht baden gehen.',
        'Spielt zuerst die 6 und lasst euch nass machen. Danach nehmt ihr die Seilbahn auf Feld 13.',
      ],
      solution: 'Erst die 6 (Bach, zurück auf 3), dann 2, 5 und 3 (Seilbahn von 13 auf 20), zuletzt die 4.',
    },
  },
  m3: { gift: 'm3', puzzle: 'kastenwagen_schloss', after: 'm3_after', done: ['chapter:2'] },
};

export const dialogs = {
  // ── Funke weist den Weg (Hotspot funke in story.js) ──
  funke_k1_rathaus: [
    { who: 'funke', text: 'Durchsage! Der Weg zum Rathaus ist frei! Der Bürgermeister wartet. Und der Server piept. Beide ungeduldig.', do: ['unlock:rathaus'] },
  ],
  funke_k1_werkstatt: [
    { who: 'funke', text: 'Neue Lage: Die Tüftlerwerkstatt hinter dem Kino zieht Strom wie verrückt. Hingehen, nachsehen, Bericht erstatten!' },
  ],
  funke_k1_camping: [
    { who: 'funke', text: 'Achtung, Böenwarnung am Campingplatz Tannenblick! Herumfliegende Zettel bitte einsammeln. Wiederhole: Zettel einsammeln!' },
  ],

  // ── Station 1: Rathaus ──
  server_first: [
    { who: 'info', text: 'Ein Serverschrank. Er piept. Laut. Vielleicht sollte man zuerst mit dem Bürgermeister sprechen.' },
  ],
  bm_first: [
    { who: 'buergermeister', text: 'Endlich! Hilfe! Seit dem Absturz piept mein Server. Ich habe alles versucht. Ich habe ihn sogar höflich gefragt.',
      choices: [
        { text: 'Haben Sie es mit Aus- und wieder Einschalten versucht?', goto: 'aus' },
        { text: 'Was ist denn passiert?', goto: 'was' },
        { text: 'Haben Sie ein Backup?', goto: 'backup' },
        { text: 'Markus hat sowieso Bereitschaftsdienst.', goto: 'bereitschaft' },
      ] },
    { label: 'aus', who: 'buergermeister', text: 'Natürlich! Ausgeschaltet habe ich ihn sofort. Nur das Einschalten klappt seitdem nicht mehr.' },
    { label: 'backup', who: 'buergermeister', text: 'Selbstverständlich! Auf einer Diskette. Die steckt im Server. Der piept.' },
    { label: 'bereitschaft', who: 'buergermeister', text: 'Bereitschaftsdienst? An Heiligabend? Dann sind Sie ja quasi zuständig! Ich trage Sie gleich ins Dienstbuch ein. Mit Bleistift. Der Computer piept ja.' },
    { label: 'was', who: 'buergermeister', text: 'Die Elfen haben beim Geschenke-Einsammeln auch im Serverraum aufgeräumt. Jetzt hängt jedes Kabel irgendwie verdreht.' },
    { who: 'buergermeister', text: 'Und hinter dem Server liegt ein Päckchen mit einer Schneeflocke drauf. Da komme ich nicht ran, solange der Kasten so brummt.', do: ['flag:metBM', 'note:server'] },
    { who: 'buergermeister', text: 'Ist hier zufällig jemand aus der IT? Aus einem Krankenhaus vielleicht? Die sind ja Kummer gewohnt.',
      choices: [
        { text: 'Markus, das ist dein Einsatz!', goto: 'tuer' },
        { text: 'Gleich, wir schauen uns erst um.', goto: 'spaeter' },
      ] },
    { label: 'tuer', who: 'buergermeister', text: 'Wunderbar! Nur: Die Serverraum-Tür hat ein Passwort. Ich habe es mir notiert. Irgendwie durcheinander.',
      choices: [
        { text: 'Zeigen Sie mal her.', do: ['station:k1_tuer'] },
        { text: 'Später.', goto: 'spaeter' },
      ] },
    { end: true },
    { label: 'spaeter', who: 'buergermeister', text: 'Ich warte hier. Und piepe innerlich mit.' },
  ],
  bm_retry: [
    { who: 'buergermeister', text: 'Der Server piept immer noch. Ich auch, innerlich. Wollen Sie es nochmal versuchen?',
      choices: [
        { text: 'Ab in den Serverraum!', if: 'flag:serverTuer', do: ['station:m1'] },
        { text: 'Das Tür-Passwort knacken!', if: '!flag:serverTuer', do: ['station:k1_tuer'] },
        { text: 'Noch nicht.' },
      ] },
  ],
  tuer_after: [
    { who: 'buergermeister', text: 'Plätzchen! Natürlich. Mit Ä. Das hat bisher noch kein Hacker erraten. Bitte, der Serverraum gehört Ihnen.', do: ['station:m1'] },
  ],
  m1_after: [
    { who: 'buergermeister', text: 'Er läuft wieder! Und er piept nicht mehr! Ich könnte Sie umarmen. Mache ich aber nicht. Datenschutz.' },
    { who: 'buergermeister', text: 'Laut Protokoll zieht seit dem Absturz die Tüftlerwerkstatt am meisten Strom. Tilda baut da an irgendwas mit Rädern.' },
    { who: 'buergermeister', text: 'Ich lasse den Weg zur Werkstatt sofort freiräumen. Per E-Mail. Die geht ja jetzt wieder.' },
  ],
  bm_idle: [
    { who: 'buergermeister', text: 'Der Server läuft. Ich habe ihm einen Namen gegeben: Rudolf. Wegen der roten Lampe.' },
  ],
  server_ok: [
    { who: 'info', text: 'Der Server summt zufrieden. Eine rote Lampe blinkt im Takt von Jingle Bells. Darum heißt er jetzt Rudolf.' },
  ],

  // ── Station 2: Tüftlerwerkstatt ──
  rolle_first: [
    { who: 'info', text: 'Ein Rennrad auf einer Rolle, daneben ein Bildschirm mit einer Bergstrecke. Auf dem Lenker klebt ein Zettel: „Nur nach Rücksprache mit Tilda!“' },
  ],
  tilda_first: [
    { who: 'tilda', text: 'Vorsicht, Kabel! Ach, ihr seid das. Der Bürgermeister hat gemailt: Ihr habt seinen Server repariert. Respekt.' },
    { who: 'tilda', text: 'Ich baue Notstrom für den Schlitten: ein Rennrad auf der Rolle mit Generator. Wer strampelt, macht Strom. Und mit der App MyWusch fährt man dabei virtuell die Frostwinkler Alpe hoch.',
      choices: [
        { text: 'MyWusch? Nie gehört.', goto: 'app' },
        { text: 'Hast du zufällig ein Geschenk gefunden?', goto: 'geschenk' },
        { text: 'Wie viel Watt schafft der Generator?', goto: 'watt' },
        { text: 'Läuft MyWusch auch auf Steffens Gaming-PC?', goto: 'gaming' },
      ] },
    { label: 'app', who: 'tilda', text: 'Wie die Rennrad-Apps, die ihr kennt. Nur mit mehr Schnee. Ich halte die Bestzeit, und mein Geist fährt jedes Rennen mit.' },
    { label: 'watt', who: 'tilda', text: 'Genug für eine Lichterkette. Oder zwei Toaster. Aber nicht gleichzeitig, sonst fliegt die Sicherung. Und ich gleich mit.' },
    { label: 'gaming', who: 'tilda', text: 'Auf dem Gaming-PC? Klar. Aber dann muss die Maus strampeln. Meine hat nach zwei Kilometern gekündigt.' },
    { label: 'geschenk', who: 'tilda', text: 'Ein Päckchen mit Stern ist mir durchs Dach gefallen. Und in meiner Werkstatt gilt: Wer etwas will, muss meinen Geist schlagen.' },
    { who: 'tilda', text: 'Aber nur Beine reichen nicht. MyWusch trainiert auch den Kopf: Ihr müsst euch merken, wo und welches Symbol eben aufgeleuchtet hat. Wer fährt?',
      do: ['flag:metTilda', 'note:tilda'],
      choices: [
        { text: 'Markus natürlich! Ab auf die Rolle.', do: ['station:m2'] },
        { text: 'Erst mal Beine lockern.', goto: 'spaeter' },
      ] },
    { end: true },
    { label: 'spaeter', who: 'tilda', text: 'Ich bin hier. Die Rolle auch. Und mein Geist sowieso.' },
  ],
  tilda_retry: [
    { who: 'tilda', text: 'Bereit für die Alpe? Mein Geist hat schon die Handschuhe an.',
      choices: [
        { text: 'Los geht’s!', do: ['station:m2'] },
        { text: 'Noch nicht.' },
      ] },
  ],
  m2_after: [
    { who: 'tilda', text: 'Ihr wart schneller als mein Geist! Und der Generator hat dabei Strom für den halben Schlitten gemacht. Rückenwind deluxe.' },
    { who: 'tilda', text: 'Kleiner Tipp: Henk vom Campingplatz hat vorhin etwas Blaues in seinen Kastenwagen geschleppt. Der Weg führt über den Eislaufteich.' },
    { who: 'tilda', text: 'Fragt aber vorher den Eis-Prüftrupp, wo das Eis hält. Die drei wissen es. Meistens.' },
  ],
  tilda_idle: [
    { who: 'tilda', text: 'Die Rolle läuft, der Generator summt. Grüßt Henk von mir. Und sagt ihm, sein alter Wohnwagen steht immer noch schief.' },
  ],
  rolle_done: [
    { who: 'info', text: 'Auf dem Bildschirm steht: „Neue Bestzeit: Team Markus“. Tilda hat ein Foto davon an die Wand gepinnt.' },
  ],

  // ── Station 3: Campingplatz ──
  wohnmobil_first: [
    { who: 'info', text: 'Ein Kastenwagen mit Hochdach und blauem Streifen. Am Heck ein leerer Fahrradträger, das rote Rennrad lehnt daneben, Helm am Lenker. Drinnen brennt Licht. Wem der wohl gehört?' },
  ],
  henk_first: [
    { who: 'henk', text: 'Goedendag! Ihr kommt wegen dem Päckchen, ja? Mit Tanne drauf? Liegt sicher in meinem Kastenwagen. Ganz sicher. Zu sicher.',
      choices: [
        { text: 'Zu sicher?', goto: 'sicher' },
        { text: 'Schöner Kastenwagen!', goto: 'bus' },
      ] },
    { label: 'bus', who: 'henk', text: 'Danke! Früher hatten wir einen Wohnwagen, der steht da drüben. Jetzt den Kastenwagen: passt auf jeden Wanderparkplatz, und das Rennrad fährt hinten mit.' },
    { who: 'henk', text: 'Innen ist alles drin: Bett, Küche, Standheizung. Und eine Schublade, in der morgens immer die Socken liegen. Keiner weiß, warum.' },
    { label: 'sicher', who: 'henk', text: 'Ich habe das Päckchen ins Staufach gelegt, mit Zahlenschloss. Den Code habe ich mir nicht gemerkt, sondern raffiniert auf vier Zettel verteilt.' },
    { who: 'henk', text: 'Dann kam eine Böe. So eine schöne Böe! Wie früher beim Windsurfen in Zandvoort. Und weg waren die Zettel. Über das ganze Dorf.',
      choices: [
        { text: 'Windsurfen in Holland? Markus auch!', goto: 'surf' },
        { text: 'Wo sind die Zettel jetzt?', goto: 'suchen' },
        { text: 'Hast du die Zettel nicht festgeklebt?', goto: 'kleber' },
        { text: 'Was machst du abends im Kastenwagen?', goto: 'abends' },
      ] },
    { label: 'surf', who: 'henk', text: 'Echt? Dann weißt du ja: Der Wind ist nie da, wenn man ihn braucht. Und immer da, wenn man Zettel hat.' },
    { label: 'kleber', who: 'henk', text: 'Doch! Mit Klebeband. Holländischem Klebeband. Das hält bis Windstärke null. Also nie.' },
    { label: 'abends', who: 'henk', text: 'Brettspiele und ein Glas Wein. Meine Frau gewinnt immer. Ich glaube, sie schummelt. Ich kann es nur nicht beweisen.' },
    { label: 'suchen', who: 'henk', text: 'Einer klebt an der Laterne am Marktplatz, einer ist in die Werkstatt geflogen, einer ist auf dem Eislaufteich festgefroren. Und den vierten hat, glaube ich, ein Rentier gefressen.' },
    { who: 'henk', text: 'Eins weiß ich noch: Keine Ziffer kommt doppelt vor. Wenn ihr alle vier Zettel habt, kommt zum Kastenwagen.', do: ['flag:metHenk', 'note:henk'] },
  ],
  henk_idle: [
    { who: 'henk', text: 'Habt ihr alle vier Zettel? Dann ab zum Kastenwagen! Ich halte so lange den Wind fest.' },
  ],
  zettel1: [
    { who: 'info', text: 'An der Laterne klebt ein Zettel: „1 2 7 – Eine Ziffer stimmt und steht richtig. Eine weitere stimmt, steht aber falsch.“ Eingesteckt!', do: ['note:zettel1'] },
  ],
  zettel2: [
    { who: 'info', text: 'An der Werkstattwand hängt ein Zettel zwischen Schraubenschlüsseln: „2 9 0 – Eine Ziffer stimmt, steht aber falsch.“ Eingesteckt!', do: ['note:zettel2'] },
  ],
  zettel3: [
    { who: 'info', text: 'Ein Zettel, im Eis festgefroren. Mit etwas Pusten löst er sich: „0 3 8 – Keine Ziffer stimmt.“ Eingesteckt!', do: ['note:zettel3'] },
  ],
  kasimir_zettel: [
    { who: 'info', text: 'Kasimir kaut gar nicht auf einem Strohhalm. Er kaut auf einem Zettel!',
      choices: [
        { text: 'Zettel gegen ein Plätzchen tauschen', goto: 'keks' },
        { text: 'Ihm gut zureden', goto: 'reden' },
        { text: 'Ihm ein Lied vorsingen', goto: 'singen' },
      ] },
    { label: 'keks', who: 'info', text: 'Kasimir schnuppert am Plätzchen. Dann schaut er weg. Beleidigt? Hungrig? Beides?' },
    { label: 'singen', who: 'info', text: 'Kasimir hält sich die Ohren zu. Mit beiden Hufen. Das sieht schwieriger aus, als ihr denkt.' },
    { label: 'reden', who: 'info', text: 'Kasimir schaut euch an, als hättet ihr ihn gebeten, an Heiligabend zu arbeiten.' },
    { label: 'ute', who: 'ute', text: 'Huhu. Ich übersetze: Kasimir gibt den Zettel nur her, wenn ihr errät, welches Lied er gerade summt. Er summt es seit der Landung. Ich kann nicht mehr.',
      choices: [
        { text: 'Wir raten mit!', do: ['station:k1_lied'] },
        { text: 'Später.' },
      ] },
  ],
  lied_after: [
    { who: 'ute', text: 'Richtig. Ein Lied über ein berühmteres Rentier. Kasimir ist gerührt und ein bisschen neidisch.' },
    { who: 'info', text: 'Kasimir spuckt den Zettel aus. Er ist etwas feucht, aber lesbar: „2 9 4 – Eine Ziffer stimmt und steht richtig. Eine weitere stimmt, steht aber falsch.“ Eingesteckt!', do: ['note:zettel4'] },
  ],
  eis_first: [
    { who: 'info', text: 'Drei Elfen mit Messlatten und Warnwesten stehen am Teich. „Eis-Prüftrupp“ steht auf ihren Mützen.' },
    { who: 'funke', text: '(über Megafon, vom Ufer gegenüber) Achtung! Der Prüftrupp hat drei Wege gemessen. Nur einer ist sicher. Und einer der drei flunkert gern!',
      choices: [
        { text: 'Wir hören uns die drei an.', do: ['station:k1_eis'] },
        { text: 'Lieber später.' },
      ] },
  ],
  eis_after: [
    { who: 'info', text: 'Ihr nehmt den mittleren Weg. Das Eis knackt einmal, aber nur aus Höflichkeit. Der Weg zum Campingplatz ist frei!' },
    { who: 'funke', text: 'Grün, wir sprechen uns noch! Flunkern im Dienst kostet ein Plätzchen.' },
  ],
  eis_idle: [
    { who: 'info', text: 'Der Eis-Prüftrupp misst weiter. Elf Grün hat inzwischen ein Schild um: „Ich lüge nie.“ Ob das stimmt?' },
  ],
  wohnmobil_wait: [
    { who: 'info', text: 'Das Staufach hat ein Zahlenschloss mit drei Rädern. Ohne alle vier Zettel wird das nichts. Im Notizbuch steht, welche ihr schon habt.' },
  ],
  wohnmobil_open: [
    { who: 'henk', text: 'Der Tisch ist hochgeklappt, das Staufach ist frei. Legt die Zettel nebeneinander. Ich hab’s ja gesagt: raffiniert verschlüsselt.', do: ['station:m3'] },
  ],
  brett_first: [
    { who: 'henk', text: 'Alle vier Zettel? Fantastisch! Nur … das Staufach ist unter dem Klapptisch. Und auf dem Klapptisch steht unsere Partie „Von Hütte zu Hütte“. Meine Frau Anneke holt gerade Glühwein. Ich bin am Zug.',
      choices: [
        { text: 'Können wir das Spiel nicht einfach abräumen?', goto: 'weg' },
        { text: 'Steht da ein Weinglas auf dem Brett?', goto: 'wein' },
        { text: 'Markus und Bettina haben Erfahrung mit Spieleabenden!', goto: 'zug' },
      ] },
    { label: 'weg', who: 'henk', text: 'Abräumen? Mitten in der Partie? Dann redet Anneke bis Ostern nur noch Niederländisch mit mir. Und zwar die schnellen Wörter.' },
    { label: 'wein', who: 'henk', text: 'Zwei sogar. Eins von ihr, eins von mir. Wer eins umkippt, hat verloren. Hausregel. Der Teppich ist übrigens neu. Aus Gründen.' },
    { label: 'zug', who: 'henk', text: 'Dann schaut mal: Anneke steht ein Feld vor der Hütte. Wenn ich jetzt nicht ankomme, gewinnt sie. Zum zwölften Mal. Diesen Urlaub.', do: ['flag:metBrett', 'note:brett'],
      choices: [
        { text: 'Ab an den Spieltisch!', do: ['station:k1_brett'] },
        { text: 'Später.' },
      ] },
  ],
  brett_retry: [
    { who: 'henk', text: 'Anneke steht immer noch in der Glühwein-Schlange. Schnell, bevor sie zurückkommt und mir über die Schulter guckt!',
      choices: [
        { text: 'Ab an den Spieltisch!', do: ['station:k1_brett'] },
        { text: 'Gleich.' },
      ] },
  ],
  brett_after: [
    { who: 'henk', text: 'Genau auf die Hütte! Ich habe gewonnen! Macht schnell ein Foto vom Brett. Das glaubt mir Anneke sonst nie.' },
    { who: 'henk', text: 'So. Tisch hoch, Staufach frei. Jetzt legt eure vier Zettel nebeneinander. Raffiniert verschlüsselt, ihr werdet sehen.', do: ['station:m3'] },
  ],
  m3_after: [
    { who: 'henk', text: 'Klick! Ha, ich wusste, dass mein System funktioniert. Irgendwann.' },
    { who: 'henk', text: 'Gipfelsturm steht drauf? Passt. Wer im Kastenwagen reist, will auf jeden Berg. Im Frühling fahren wir wieder los: wandern, radeln, Wind.' },
    { who: 'pixel', text: 'Lagebericht: Kapitel Markus abgeschlossen. Drei von drei Geschenken gefunden. Der Krisenstab ist beeindruckt. Und ein bisschen neidisch.' },
    { who: 'pixel', text: 'Der Krisenstab sortiert gerade die Hinweise für Bettina. Elf Funke am Marktplatz hat schon Neuigkeiten. Er platzt fast.', do: ['flag:funkeRuft'] },
  ],
  henk_done: [
    { who: 'henk', text: 'Ich bleibe noch ein paar Tage. Der Platz ist schön, der Wind ist gut, und keiner fragt nach Zetteln.' },
  ],
  wohnmobil_done: [
    { who: 'info', text: 'Henks Kastenwagen. Innen: eine kleine Holzküche, der hochgeklappte Spieltisch und eine Wanderkarte mit sehr vielen Kreuzchen.' },
  ],
};
