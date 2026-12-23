// ─────────────────────────────────────────────────────────────────────────────
//  KAPITEL 2: BETTINA – Glocken-Simon im Glockenturm, Plätzchen-Memory in der Bäckerei, Couch-Krimi bei Frieda
//  + 3 Zwischen-Rätsel (Noten-Losungswort, Wechselgeld an der Kasse, Friedas Schlaflied).
//  Aufbau wie kapitel1.js; story.js führt alles zusammen.
//  Ablauf: Funke → Glockenturm (Klöppel: Noten-Losung → b1 Gitarre) → Bäckerei (Hanne: Kasse → b2 Memory)
//          → Frieda auf der Couch (Lied erkennen → b3 Folge rekonstruieren) → Kapitel 3
// ─────────────────────────────────────────────────────────────────────────────

export const ticker = [
  { text: 'Glockenturm spielt seit dem Absturz in Moll', if: '!gift:b1' },
  { text: 'Glockenturm wieder in Dur, Küster Klöppel gerührt', if: 'gift:b1' },
  { text: 'Bäckerei Zuckerguss: Warteschlange reicht bis zum Rathaus', if: '!flag:kasseOk' },
  { text: 'Umfrage im Dorf: Sind alle mit Essen und Trinken versorgt? Bäckerei meldet: jetzt ja', if: 'gift:b2' },
  'Krisenstab lagert Warnbaken in Privatwohnzimmern, Bevölkerung gelassen',
  'Neue Folge „Die Bergwacht von Frostwinkel“: Frieda Federbett schläft bereits',
];

export const notes = {
  turm: {
    title: 'Glockenturm: Die Glocke klingt schief',
    text: 'Seit der Weihnachtsmann den Kirchturm gestreift hat, klingt die Glocke schief. Küster Klöppel bittet um Hilfe.',
  },
  kloeppel: {
    title: 'Klöppels Glocke',
    text: 'Die Glocke spielt nur noch Akkorde vor und wartet, dass jemand auf der Gitarre antwortet. Oben im Turm liegt ein Päckchen mit Glocke. Die Turmtür öffnet nur, wer das Losungswort kennt. Klöppel hat es in Noten aufgeschrieben.',
  },
  baeckerei: {
    title: 'Notstand in der Bäckerei',
    text: 'Der Krisenstab hat Plätzchen für systemrelevant erklärt. Seitdem steht ganz Frostwinkel bei Bäckerin Hanne Schlange. Sie braucht jemanden an der Kasse.',
  },
  hanne: {
    title: 'Hannes Ausstechformen',
    text: 'In Hannes Teigschüssel liegt ein Päckchen mit Herz. Aber erst müssen die Plätzchen aufs Blech, und die Elfen haben alle Ausstechformen durcheinandergebracht.',
  },
  frieda: {
    title: 'Frieda Federbett schläft',
    text: 'Nachbarin Frieda schläft vor dem Fernseher auf ihrer Couch, im Freien, weil der Krisenstab ihr Wohnzimmer mit Warnbaken vollgestellt hat. Ihr Kopfkissen: ein Päckchen mit Mond. Laut Hanne summt sie im Schlaf immer dasselbe Lied. Wer es erkennt, kann sie sanft wecken.',
  },
  folge: {
    title: 'Die Bergwacht von Frostwinkel, Folge 312',
    text: 'Frieda ist mal wieder vor dem Ende eingeschlafen. Wer hat auf der Hütte den Christstollen stibitzt? Ihr wisst, was sie noch weiß. Den Rest müsst ihr selbst kombinieren.',
  },
};

export const hotspots = {
  kloeppel: {
    label: 'Küster Klöppel',
    attention: '!gift:b1',
    talk: [
      { if: 'flag:abgeflogen', dialog: 'kloeppel_ende' },
      { if: 'gift:b1', dialog: 'kloeppel_idle' },
      { if: 'flag:turmOffen', dialog: 'kloeppel_retry' },
      { if: 'flag:metKloeppel', dialog: 'kloeppel_tuer' },
      { dialog: 'kloeppel_first' },
    ],
  },
  turmtuer: {
    label: 'Turmtür',
    talk: [
      { if: 'gift:b1', dialog: 'turm_done' },
      { if: 'flag:turmOffen', dialog: 'kloeppel_retry' },
      { if: 'flag:metKloeppel', dialog: 'kloeppel_tuer' },
      { dialog: 'turm_first' },
    ],
  },
  hanne: {
    label: 'Bäckerin Hanne',
    attention: '!gift:b2',
    talk: [
      { if: 'flag:abgeflogen', dialog: 'hanne_ende' },
      { if: 'gift:b2', dialog: 'hanne_idle' },
      { if: 'flag:kasseOk', dialog: 'hanne_retry' },
      { if: 'flag:metHanne', dialog: 'hanne_kasse' },
      { dialog: 'hanne_first' },
    ],
  },
  frieda: {
    label: 'Frieda Federbett',
    attention: ['gift:b2', '!gift:b3'],
    talk: [
      { if: 'flag:abgeflogen', dialog: 'frieda_ende' },
      { if: 'gift:b3', dialog: 'frieda_done' },
      { if: 'flag:friedaWach', dialog: 'frieda_retry' },
      { if: 'gift:b2', dialog: 'frieda_wecken' },
      { dialog: 'frieda_schlaf' },
    ],
  },
  mondkissen: {
    label: 'Päckchen mit Mond',
    show: '!gift:b3',
    talk: [{ if: 'flag:friedaWach', dialog: 'frieda_retry' }, { dialog: 'kissen' }],
  },
  schlange: {
    label: 'Warteschlange',
    show: '!flag:kasseOk',
    talk: [{ dialog: 'schlange' }],
  },
  fernseher: {
    label: 'Friedas Fernseher',
    talk: [{ if: 'gift:b3', dialog: 'tv_done' }, { dialog: 'tv' }],
  },
};

// Preise in Cent. Kundschaft: who = Figur aus characters.js (Porträt), pay = Scheine/Münzen in Cent
const BACKWAREN = {
  zimtstern: { name: 'Zimtstern', price: 40, icon: '⭐' },
  kipferl: { name: 'Vanillekipferl', price: 30, icon: '🌙' },
  brezel: { name: 'Brezel', price: 90, icon: '🥨' },
  herz: { name: 'Lebkuchenherz', price: 180, icon: '❤️' },
  stollen: { name: 'Christstollen', price: 650, icon: '🍞' },
  punsch: { name: 'Kinderpunsch', price: 220, icon: '☕' },
};

export const stations = {
  // Zwischen-Rätsel (kein Geschenk)
  k2_noten: { puzzle: 'turm_losung', after: 'noten_after', done: ['flag:turmOffen'] },
  b1: {
    gift: 'b1', game: 'gitarre', after: 'b1_after', done: ['unlock:baeckerei', 'note:baeckerei'],
    opts: { title: 'Glocken-Simon im Glockenturm', who: 'kloeppel', target: 7, first: 3 },
  },
  k2_kasse: {
    game: 'wechselgeld', after: 'kasse_after', done: ['flag:kasseOk', 'note:hanne'],
    opts: {
      title: 'Kasse Zuckerguss: Wechselgeld', who: 'hanne', items: BACKWAREN,
      customers: [
        { who: 'elf_kruemel', order: { zimtstern: 2, brezel: 1 }, pay: [200], sum: true,
          say: 'Zwei Zimtsterne und eine Brezel, bitte. Für die Stimmungsmessung.', thanks: 'Stimmung steigt auf 37,4. Danke!' },
        { who: 'buergermeister', order: { herz: 1 }, pay: [500], sum: true,
          say: 'Ein Lebkuchenherz. Für Rudolf, meinen Server. Er hat es verdient.', thanks: 'Sehr korrekt. Ich lasse Sie per E-Mail loben.' },
        { who: 'funke', order: { kipferl: 6, punsch: 2 }, pay: [1000],
          say: 'Großbestellung Krisenstab! Sechs Vanillekipferl, zwei Kinderpunsch! Summe? Keine Ahnung, ich bin Elf, kein Taschenrechner!', thanks: 'Wiederhole: Wechselgeld korrekt! Ende der Durchsage!' },
        { who: 'tilda', order: { stollen: 1, zimtstern: 3 }, pay: [2000],
          say: 'Einen Stollen und drei Zimtsterne. Ich zahl mit dem Zwanziger, Kleingeld hab ich alles verschraubt.', thanks: 'Passt. Das Kleingeld bau ich in einen Generator ein.' },
        { who: 'pixel', order: { kipferl: 4, brezel: 1 }, pay: [500, 10],
          say: 'Vier Kipferl und eine Brezel. Ich gebe 5 Euro und 10 Cent, damit ihr glatt herausgeben könnt. Steht so im Klemmbrett.', thanks: 'Lagebericht: Wechselgeld vorbildlich.' },
      ],
    },
  },
  b2: {
    gift: 'b2', game: 'memory', after: 'b2_after', done: ['note:frieda'],
    opts: {
      title: 'Plätzchen-Memory: Wer passt in welche Form?', who: 'hanne', cols: 4,
      shapes: ['stern', 'herz', 'tanne', 'mond', 'glocke', 'lebkuchen', 'schneeflocke', 'kerze'],
      intro: 'Die Elfen haben Hannes Plätzchen und Ausstechformen gemischt. Deckt immer zwei Karten auf: Ein Paar ist ein Plätzchen und die passende Form.',
    },
  },
  k2_summen: { puzzle: 'frieda_lied', after: 'summen_after', done: ['flag:friedaWach', 'note:folge'] },
  b3: { gift: 'b3', puzzle: 'frieda_folge', after: 'b3_after', done: ['chapter:3'] },
};

export const dialogs = {
  // ── Funke weist den Weg (Hotspot funke in story.js) ──
  funke_k2_start: [
    { who: 'funke', text: 'Achtung, Durchsage! Der Glockenturm meldet: „War nicht meine Schuld.“ Außerdem klingt er schief. Seit der Weihnachtsmann ihn gestreift hat.' },
    { who: 'funke', text: 'Küster Klöppel bittet um Hilfe. Er sagt, er braucht jemanden mit Gefühl für Musik. Und mit Fingern.',
      choices: [
        { text: 'Bettina spielt Gitarre!', goto: 'gitarre' },
        { text: 'Wir schauen es uns an.', goto: 'weg' },
        { text: 'Kann man eine Glocke überhaupt stimmen?', goto: 'stimmen' },
        { text: 'Hast du heute schon etwas getrunken, Funke?', goto: 'getrunken' },
      ] },
    { label: 'gitarre', who: 'funke', text: 'Gitarre? Perfekt! Ich hätte nur Megafon im Angebot. Das klingt in Kirchen nicht so gut.' },
    { label: 'stimmen', who: 'funke', text: 'Laut Dienstvorschrift ja. Seite 12: mit Geduld, Gefühl und einem sehr großen Schraubenschlüssel.' },
    { label: 'getrunken', who: 'funke', text: 'Glühwein zählt doch, oder? … Kinderpunsch! Ich meinte natürlich Kinderpunsch. Dienstlich.' },
    { label: 'weg', who: 'funke', text: 'Der Weg zum Glockenturm ist frei! Bitte nicht unter der Glocke stehen bleiben. Aus Gründen.',
      do: ['unflag:funkeRuft', 'unlock:kirche', 'note:turm'] },
  ],
  funke_k2_turm: [
    { who: 'funke', text: 'Lage am Glockenturm: unverändert schief. Küster Klöppel wartet. Die Glocke auch.' },
  ],
  funke_k2_baeckerei: [
    { who: 'funke', text: 'Notstand in der Bäckerei Zuckerguss! Plätzchen sind systemrelevant! Wiederhole: systemrelevant! Ich hätte gern Zimtsterne.' },
  ],
  funke_k2_frieda: [
    { who: 'funke', text: 'Neben der Bäckerei schläft Frau Federbett auf der Couch. Im Freien. Wir haben ihr Wohnzimmer gebraucht. Für Baken. Sie hat es sportlich genommen.' },
  ],

  // ── Station b1: Glockenturm ──
  turm_first: [
    { who: 'info', text: 'Die Turmtür ist verschlossen. Ein Zettel daran: „Losungswort beim Küster. Nicht klingeln, die Glocke ist empfindlich.“' },
  ],
  kloeppel_first: [
    { who: 'kloeppel', text: 'Ah, Besuch! Vorsicht, nicht so laut. Die Glocke ist seit dem Absturz … sagen wir: verstimmt. In beiden Bedeutungen.' },
    { who: 'kloeppel', text: 'Hört mal.', do: ['flag:metKloeppel'] },
    { who: 'info', text: 'DONG. Dann ein schiefer Akkord. Dann noch einer. Dann Stille, als würde die Glocke auf eine Antwort warten.',
      choices: [
        { text: 'Sie spielt Akkorde vor?', goto: 'akkorde' },
        { text: 'Klingt nach Herbst.', goto: 'herbst' },
        { text: 'Vielleicht hat sie einfach Hunger?', goto: 'hunger' },
        { text: 'Haben Sie heute schon etwas gegessen?', goto: 'gegessen' },
        { text: 'Kann Markus die Glocke nicht einfach neu starten?', goto: 'neustart' },
      ] },
    { label: 'herbst', who: 'kloeppel', text: 'Klingt nach Moll. Unsere Glocke hat einen Dickkopf.' },
    { label: 'hunger', who: 'kloeppel', text: 'Eine Glocke? Hunger? … Gestern hat sich ein Spatz in ihr versteckt. Er singt jetzt mit. Falsch.' },
    { label: 'gegessen', who: 'kloeppel', text: 'Ein Stück Christstollen. Vorgestern. Aber danke, dass jemand fragt! Das fragt sonst nur meine Frau.' },
    { label: 'neustart', who: 'kloeppel', text: 'Aus- und wieder einschalten? Den Knopf suche ich seit Jahren. Wir haben sogar gewürfelt, ob sie wieder klingt. Es kam eine Eins. Steffen weiß, was das heißt.' },
    { label: 'akkorde', who: 'kloeppel', text: 'Früher hat meine Frau abends mit der Gitarre geantwortet. Glocke spielt vor, Gitarre spielt nach. Dann war die Glocke zufrieden und hat wieder rein geklungen.' },
    { who: 'kloeppel', text: 'Meine Frau ist zu Weihnachten bei ihrer Schwester. Und ich kann nur Blockflöte. Die Glocke findet Blockflöte beleidigend.' },
    { who: 'kloeppel', text: 'Ach, und oben im Glockenstuhl hängt seit dem Absturz ein Päckchen. Mit einer Glocke drauf. Die Glocke ist darauf übrigens eifersüchtig.', do: ['note:kloeppel'],
      choices: [
        { text: 'Bettina spielt Gitarre!', goto: 'bettina' },
        { text: 'Wir überlegen noch.', goto: 'spaeter' },
      ] },
    { label: 'bettina', who: 'kloeppel', text: 'Wirklich? Ein Weihnachtswunder! Die Gitarre liegt oben im Turm. Nur: Die Tür öffnet nur, wer das Losungswort kennt.' },
    { goto: 'tuer' },
    { label: 'spaeter', who: 'kloeppel', text: 'Ich warte hier. Die Glocke wartet oben. Wir sind beide geübt im Warten.' },
    { end: true },
    { label: 'tuer', who: 'kloeppel', text: 'Ich habe das Losungswort in Noten aufgeschrieben. Damit es keiner lesen kann. Leider auch ich nicht mehr.',
      choices: [
        { text: 'Zeigen Sie mal her.', do: ['station:k2_noten'] },
        { text: 'Später.' },
      ] },
  ],
  kloeppel_tuer: [
    { who: 'kloeppel', text: 'Das Losungswort steht in meinen Noten. Jede Note ist ein Buchstabe. Ganz einfach. Theoretisch.',
      choices: [
        { text: 'Noten zeigen!', do: ['station:k2_noten'] },
        { text: 'Noch nicht.' },
      ] },
  ],
  noten_after: [
    { who: 'kloeppel', text: 'G, A, B, E: GABE! Natürlich. Die Tür ist offen. Die Gitarre hängt gleich neben dem Glockenseil.' },
    { who: 'kloeppel', text: 'Die Glocke spielt vor, ihr spielt nach. Und bitte: mit Gefühl.', do: ['station:b1'] },
  ],
  kloeppel_retry: [
    { who: 'kloeppel', text: 'Die Glocke wartet auf ihre Antwort. Bereit?',
      choices: [
        { text: 'Gitarre her!', do: ['station:b1'] },
        { text: 'Erst Finger aufwärmen.' },
      ] },
  ],
  b1_after: [
    { who: 'info', text: 'DONG. Diesmal klar und warm. Über ganz Frostwinkel. Sogar die Lichterkette am Marktplatz flackert einen Moment lang im Takt.' },
    { who: 'kloeppel', text: 'Hört ihr das? Rein wie früher! Den Schlussakkord hat die Glocke extra lange gehalten. Ich glaube, sie wollte gar nicht aufhören.' },
    { who: 'kloeppel', text: 'Übrigens: Hanne von der Bäckerei hat Notstand. Seit der Krisenstab Plätzchen für systemrelevant erklärt hat, steht das halbe Dorf bei ihr an. Der Weg ist jetzt frei.' },
  ],
  kloeppel_idle: [
    { who: 'kloeppel', text: 'Die Glocke ist zufrieden. Sie hat mich vorhin sogar gegrüßt. Mit einem Dur-Akkord.' },
  ],
  turm_done: [
    { who: 'info', text: 'Die Turmtür steht offen. Von oben hört man leises Summen. Die Glocke übt.' },
  ],

  // ── Station b2: Bäckerei ──
  hanne_first: [
    { who: 'hanne', text: 'Hallo, ihr Lieben! Bitte hinten anstellen. Ach so, ihr wollt gar nichts kaufen? Dann bitte trotzdem hinten anstellen. Spaß!' },
    { who: 'hanne', text: 'Seit der Krisenstab Plätzchen für systemrelevant erklärt hat, will jeder Notvorrat. Ich backe, ich verkaufe, ich kassiere. Gleichzeitig. Mit zwei Händen.',
      do: ['flag:metHanne'],
      choices: [
        { text: 'Können wir helfen?', goto: 'hilfe' },
        { text: 'Haben Sie ein Päckchen gesehen?', goto: 'paeckchen' },
        { text: 'Gibt es Probierstücke?', goto: 'probieren' },
        { text: 'Sind hier eigentlich alle mit Essen und Trinken versorgt?', goto: 'versorgt' },
        { text: 'Liegt da ein Buch im Mehl?', goto: 'lesen' },
      ] },
    { label: 'paeckchen', who: 'hanne', text: 'Eins mit Herz? Liegt in meiner Teigschüssel. Ist vom Himmel gefallen, mitten in den Lebkuchenteig. Ich hab es nicht übers Herz gebracht, es rauszuholen.' },
    { label: 'probieren', who: 'hanne', text: 'Für Helfer immer! Für den Krisenstab nur gegen Formular. Formular B-12, Abschnitt Zimtsterne.' },
    { label: 'versorgt', who: 'hanne', text: 'Ihr fragt eine Bäckerin, ob alle versorgt sind? … Das hat mich noch nie jemand gefragt. Ich hole mir gleich einen Kakao. Danke!' },
    { label: 'lesen', who: 'hanne', text: 'Ja. Und eins auf dem Ofen und eins unter der Kasse. Ich habe fünf Bücher gleichzeitig angefangen. Frieda nebenan sogar sieben. Sie schläft bei allen auf Seite 12 ein.' },
    { label: 'hilfe', who: 'hanne', text: 'Ihr seid Engel! Übernehmt bitte die Kasse. Ich muss nach hinten, sonst brennen die Zimtsterne an.' },
    { who: 'hanne', text: 'Rückgeld bitte genau. Die Elfen zählen nach. Die zählen alles nach. Sogar Schneeflocken.',
      choices: [
        { text: 'Ab an die Kasse!', do: ['station:k2_kasse'] },
        { text: 'Gleich, wir sortieren noch unser Kleingeld.' },
      ] },
  ],
  hanne_kasse: [
    { who: 'hanne', text: 'Die Schlange wird nicht kürzer. Die Kasse wartet!',
      choices: [
        { text: 'Wir übernehmen!', do: ['station:k2_kasse'] },
        { text: 'Noch nicht.' },
      ] },
  ],
  kasse_after: [
    { who: 'hanne', text: 'Die Schlange ist weg! Und die Kasse stimmt auf den Cent. Ihr dürft jederzeit bei mir anfangen.' },
    { who: 'hanne', text: 'Jetzt noch ein Problem: Die Elfen haben meine Plätzchen und die Ausstechformen gemischt. Ich weiß nicht mehr, welches Plätzchen in welche Form gehört.' },
    { who: 'hanne', text: 'Wenn alles sortiert ist, hole ich euch das Päckchen aus der Teigschüssel.',
      choices: [
        { text: 'Wir sortieren!', do: ['station:b2'] },
        { text: 'Kurze Pause.' },
      ] },
  ],
  hanne_retry: [
    { who: 'hanne', text: 'Plätzchen und Formen liegen bereit. Wollt ihr sortieren?',
      choices: [
        { text: 'Ja!', do: ['station:b2'] },
        { text: 'Gleich.' },
      ] },
  ],
  b2_after: [
    { who: 'hanne', text: 'Herrlich! Jedes Plätzchen in seiner Form. Und hier, das Päckchen, ein bisschen Teig klebt noch dran. Riecht aber gut.' },
    { who: 'hanne', text: '„Die Geheimzutat“ steht drauf? Die verrate ich euch: Zeit. Für die Leute, für die man kocht. Und Zimt. Aber hauptsächlich Zeit.' },
    { who: 'hanne', text: 'Ach, und meine Nachbarin Frieda schläft da drüben auf der Couch. Ihr Kopfkissen ist ein Päckchen mit Mond. Sie summt im Schlaf immer dasselbe Lied.' },
    { who: 'hanne', text: 'Wer es erkennt und mitsummt, kann sie sanft wecken. Bitte sanft. Sonst schläft sie sofort wieder ein. Aus Trotz.' },
  ],
  hanne_idle: [
    { who: 'hanne', text: 'Probiert einen Zimtstern! Wer für andere backt, bekommt immer den ersten. Das ist meine Regel.' },
  ],

  // ── Station b3: Frieda Federbett ──
  frieda_schlaf: [
    { who: 'info', text: 'Eine Dame mit Lockenwicklern schläft auf einer Couch. Im Schnee. Vor einem laufenden Fernseher. Sie schnarcht leise und sehr zufrieden.' },
    { who: 'info', text: 'Unter ihrem Kopf: ein Päckchen mit Mond. Wecken? Lieber erst mal bei der Bäckerei nebenan fragen.' },
  ],
  frieda_wecken: [
    { who: 'frieda', text: 'Mmmh … hmm hmm hmmm … hmm …' },
    { who: 'info', text: 'Frieda summt im Schlaf. Immer dieselbe Melodie. Erkennt ihr das Lied?',
      choices: [
        { text: 'Hinhören und mitsummen', do: ['station:k2_summen'] },
        { text: 'Lieber schlafen lassen.' },
      ] },
  ],
  summen_after: [
    { who: 'frieda', text: '… Freue dich, Welt … Oh! Hallo! Ich habe gar nicht geschlafen. Ich habe nur die Augen ausgeruht. Gründlich.' },
    { who: 'frieda', text: 'Die Couch steht draußen, weil der Krisenstab mein Wohnzimmer mit Warnbaken vollgestellt hat. Aber hier draußen ist die Luft besser. Und man schläft so schön.' },
    { who: 'frieda', text: 'Mein Kissen? Das Päckchen mit Mond? Hmm. Ich mache euch einen Vorschlag.' },
    { who: 'frieda', text: 'Ich gucke „Die Bergwacht von Frostwinkel“. Staffel 14. Ich bin bei jeder Folge eingeschlafen, kurz bevor herauskommt, wer es war. Bei jeder. Seit Staffel 3.' },
    { who: 'frieda', text: 'Heute: Wer hat auf der Hütte den Christstollen stibitzt? Ich erzähle euch, was ich noch weiß. Sagt ihr mir, wer es war, bekommt ihr mein Kissen.',
      choices: [
        { text: 'Wir ermitteln!', do: ['station:b3'] },
        { text: 'Gleich.' },
      ] },
  ],
  frieda_retry: [
    { who: 'frieda', text: 'Und? Wer hat den Stollen? Ich bin so gespannt. Und so müde.',
      choices: [
        { text: 'Wir ermitteln!', do: ['station:b3'] },
        { text: 'Gleich.' },
      ] },
  ],
  b3_after: [
    { who: 'frieda', text: 'Bruno! Der Hütten-Bernhardiner! Natürlich, der hatte die ganze Folge Puderzucker an der Schnauze. Das hab ich wohl verschlafen.' },
    { who: 'frieda', text: 'Hier, das Kissen. Ich meine, das Päckchen. „Die nächste Folge“ steht drauf. Wie schön. Die gucke ich jetzt. Also, den Anfang.' },
    { who: 'info', text: 'Frieda kuschelt sich in ihre Decke. Nach elf Sekunden schnarcht sie wieder.' },
    { who: 'pixel', text: 'Lagebericht: Kapitel Bettina abgeschlossen. Glocke repariert, Kasse gerettet, Krimi gelöst. Sechs von neun Geschenken gefunden.' },
    { who: 'pixel', text: 'Der Krisenstab sammelt gerade die Hinweise für Steffen. Erste Meldung: Im Dorfkino ist der Projektor verschwunden. Und der Kinosaal würfelt.', do: ['flag:funkeRuft'] },
  ],
  frieda_done: [
    { who: 'frieda', text: 'Zzz … nur noch fünf Minuten … zzz … Staffel 15 …' },
  ],
  kissen: [
    { who: 'info', text: 'Ein Päckchen mit einem Mond darauf. Frieda benutzt es als Kissen und hält es im Schlaf erstaunlich fest.' },
  ],
  schlange: [
    { who: 'info', text: 'Die Warteschlange vor der Bäckerei. Ein Elf hat einen Klappstuhl dabei. Ein anderer hat ein Zelt aufgebaut. Hier ist man vorbereitet.' },
  ],
  tv: [
    { who: 'info', text: 'Im Fernseher läuft „Die Bergwacht von Frostwinkel“. Ein Bernhardiner schaut verdächtig unschuldig in die Kamera.' },
  ],
  tv_done: [
    { who: 'info', text: 'Im Fernseher läuft schon wieder der Vorspann. Frieda schläft. Beides fühlt sich sehr vertraut an.' },
  ],
};
