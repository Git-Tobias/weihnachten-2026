// ─────────────────────────────────────────────────────────────────────────────
//  STORY-DATEN – hier stehen alle Texte, Figuren, Orte, Hinweise und Dialoge.
//  Tobi kann hier frei Texte ändern, ohne die Spiellogik anzufassen.
//
//  Dialog-Zeilen:
//    { who: 'santa', text: '…' }                     normale Zeile (who = Schlüssel aus characters)
//    { who: 'pixel', text: '…', choices: [ { text: 'Antwort', goto: 'marke' } ] }
//    { label: 'marke', who: …, text: … }             Sprungziel
//    { goto: 'marke' }   { end: true }               springen / beenden
//    { if: 'flag:xyz', goto: 'marke' }               bedingter Sprung
//    { do: ['unlock:markt', 'note:absturz', 'flag:xyz'] }   Aktionen (auch an Textzeilen erlaubt)
//
//  Bedingungen: 'flag:x'  '!flag:x'  'gift:m1'  'unlocked:markt'  'chapter>=1'
//  Aktionen:    'flag:x'  'unflag:x'  'note:id'  'unlock:ort'  'chapter:1'  'station:id'
// ─────────────────────────────────────────────────────────────────────────────

export const villageName = 'Frostwinkel';

export const characters = {
  santa: { name: 'Weihnachtsmann', portrait: 'p-santa' },
  pixel: { name: 'Oberelfin Pixel', portrait: 'p-pixel' },
  funke: { name: 'Elf Funke', portrait: 'p-funke' },
  info:  { name: '', portrait: null }, // Erzähler / Beschreibung ohne Porträt
};

export const chapters = [
  { id: 0, title: 'Prolog: Der Absturz',   status: 'Lage: unübersichtlich' },
  { id: 1, title: 'Kapitel 1: Markus',     status: 'Lage: angespannt', person: 'markus' },
  { id: 2, title: 'Kapitel 2: Bettina',    status: 'Lage: ernst, aber lecker', person: 'bettina' },
  { id: 3, title: 'Kapitel 3: Steffen',    status: 'Lage: kritischer Treffer', person: 'steffen' },
  { id: 4, title: 'Finale: Abflug',        status: 'Lage: startklar' },
];

// Orte von links nach rechts. Die Grafik dazu steht in js/art/locations.js
export const locations = [
  { id: 'absturz',   name: 'Absturzstelle' },
  { id: 'markt',     name: 'Marktplatz' },
  { id: 'baeckerei', name: 'Bäckerei Zuckerguss' },
  { id: 'kirche',    name: 'Glockenturm' },
  { id: 'rathaus',   name: 'Rathaus' },
  { id: 'kino',      name: 'Lichtspiele' },
  { id: 'werkstatt', name: 'Tüftlerwerkstatt' },
  { id: 'teich',     name: 'Eislaufteich' },
  { id: 'camping',   name: 'Campingplatz Tannenblick' },
  { id: 'wald',      name: 'Waldrand' },
];

// Einträge fürs Notizbuch
export const notes = {
  absturz: {
    title: 'Notlandung über Frostwinkel',
    text: 'Der Weihnachtsmann ist mit dem Schlitten abgestürzt. Die Elfen haben fast alle Geschenke eingesammelt – nur die 9 für Markus, Bettina und Steffen fehlen. Dorfbewohner haben sie mitgenommen.',
  },
  regel: {
    title: 'Dienstvorschrift, Seite 4',
    text: 'Jedes wiedergefundene Geschenk darf sofort ausgepackt werden. Die Geschenke-Tafel zeigt, welches Geschenk (am Symbol erkennbar) wer öffnen darf.',
  },
  krisenstab: {
    title: 'Krisenstab am Marktplatz',
    text: 'Elf Funke koordiniert vom Zelt aus. Gerüchte: Im Rathaus piept seit dem Absturz der Server. Der Weg dorthin wird gerade freigeräumt.',
  },
};

// Lage-Ticker oben im Bildschirm
export const ticker = [
  'Schlitten raucht weiterhin, aber stilvoll',
  'Plätzchenvorrat: stabil',
  'Rentier Kasimir zuletzt am Waldrand gesichtet',
  'Krisenstab empfiehlt: Ruhe bewahren, Glühwein trinken',
  'Lichterkette am Marktplatz flackert planmäßig',
  'Kirchturm meldet: „War nicht meine Schuld“',
  'Dorfkino zeigt heute: nichts (Projektor verschwunden)',
  'Wetter: Schnee, Schnee, gelegentlich Schnee',
];

// Klickbare Figuren und Objekte in der Welt.
//   label: Name beim Darüberfahren
//   attention: Bedingung, wann ein „!“ über der Figur erscheint
//   talk: Liste; der erste Eintrag, dessen Bedingung passt, wird abgespielt
export const hotspots = {
  santa: {
    label: 'Weihnachtsmann',
    attention: '!flag:introDone',
    talk: [{ if: '!flag:introDone', dialog: 'intro' }, { dialog: 'santa_idle' }],
  },
  pixel: {
    label: 'Oberelfin Pixel',
    attention: '!flag:introDone',
    talk: [{ if: '!flag:introDone', dialog: 'intro' }, { dialog: 'pixel_idle' }],
  },
  schlitten: { label: 'Schlittenwrack', talk: [{ dialog: 'schlitten' }] },
  ortsschild: { label: 'Ortsschild', talk: [{ dialog: 'ortsschild' }] },
  funke: {
    label: 'Elf Funke',
    attention: '!flag:metFunke',
    talk: [{ if: '!flag:metFunke', dialog: 'funke_first' }, { dialog: 'funke_idle' }],
  },
  baum: { label: 'Dorfbaum', talk: [{ dialog: 'baum' }] },
  zelt: { label: 'Krisenstab-Zelt', talk: [{ dialog: 'zelt' }] },
  kasimir: { label: 'Rentier Kasimir', talk: [{ dialog: 'kasimir' }] },
};

// Stationen = ein Rätsel/Minispiel pro Geschenk (kommen in Etappe 2–4).
//   game: Modulname in js/minigames/, gift: Geschenk-ID aus gifts.js,
//   opts: Daten fürs Minispiel, done: Aktionen nach der Belohnung, after: Dialog danach
// Beispiel: m1: { gift: 'm1', game: 'serverraum', opts: {}, done: ['unlock:werkstatt'], after: 'm1_after' },
// Jede Station ist mit dem Test-Modul vorbelegt, damit die Spielleiter-Seite den Ablauf testen kann.
export const stations = Object.fromEntries(
  ['m1', 'm2', 'm3', 'b1', 'b2', 'b3', 's1', 's2', 's3'].map((id) => [id, { gift: id, game: 'test', opts: {} }]),
);

export const dialogs = {
  intro: [
    { who: 'santa', text: 'Hohoho … ho … autsch. Wer hat denn da einen Kirchturm mitten in meine Flugroute gestellt?' },
    { who: 'pixel', text: 'Lagebericht, Chef! Schlitten: Totalschaden. Rentiere: geflüchtet. Stimmung: hervorragend. Den Umständen entsprechend.' },
    { who: 'santa', text: 'Und die Geschenke?' },
    { who: 'pixel', text: 'Gute Nachricht: Der Krisenstab hat 99,7 Prozent eingesammelt. Schlechte Nachricht: Es fehlen genau neun. Für einen Markus, eine Bettina und einen Steffen.' },
    { who: 'santa', text: 'Ausgerechnet! Die drei stehen seit Jahren ganz oben auf der Liste der Braven. Na gut … meistens.',
      choices: [
        { text: 'Wo sind die Geschenke jetzt?', goto: 'wo' },
        { text: 'Wer seid ihr überhaupt?', goto: 'wer' },
      ] },
    { label: 'wer', who: 'pixel', text: 'Oberelfin Pixel, Leiterin des Weihnachts-Krisenstabs. Mit Klemmbrett. Das Klemmbrett ist das Wichtigste.' },
    { who: 'santa', text: 'Und ich bin der mit dem Bart. Den kennt ihr ja.' },
    { label: 'wo', who: 'pixel', text: 'Die Leute aus Frostwinkel haben sie aufgesammelt. Aus Hilfsbereitschaft. Oder aus Neugier. Oder weil hier im Winter sonst nichts passiert.' },
    { who: 'santa', text: 'Dann holt ihr sie zurück! Und jedes Geschenk, das ihr findet, darf sofort ausgepackt werden. Das ist die Regel bei Notlandungen.' },
    { who: 'pixel', text: 'Steht so in der Dienstvorschrift. Seite 4, direkt unter dem Absatz über Plätzchen.', do: ['note:absturz', 'note:regel'] },
    { who: 'santa', text: 'Und sobald alle neun gefunden sind, flicken wir den Schlitten und ich fliege weiter. Hoffentlich ohne Kirchturm.' },
    { who: 'pixel', text: 'Ich habe euch ein Notizbuch angelegt, oben rechts. Die Geschenke-Tafel daneben zeigt, was noch fehlt. Geht am besten zuerst zum Marktplatz. Dort sitzt unser Krisenstab.',
      do: ['flag:introDone', 'unlock:markt'] },
  ],
  santa_idle: [
    { who: 'santa', text: 'Ich ruh mich hier nur kurz aus. Der Schnee ist erstaunlich bequem, wenn man einmal drinliegt.' },
  ],
  pixel_idle: [
    { who: 'pixel', text: 'Neuigkeiten gibt es im Krisenstab-Zelt am Marktplatz. Ich bleibe hier und bewache das Wrack. Und mein Klemmbrett.' },
  ],
  schlitten: [
    { who: 'info', text: 'Der Schlitten. Eine Kufe zeigt nach Norden, die andere nach Süden. Aus dem Auspuff quillt Rauch. Seit wann haben Schlitten einen Auspuff?' },
  ],
  ortsschild: [
    { who: 'info', text: '„Frostwinkel“. Darunter, mit Filzstift: „Partnergemeinde des Nordpols (vorübergehend Krisengebiet)“.' },
  ],
  funke_first: [
    { who: 'funke', text: 'Achtung, Achtung! Dies ist keine Übung! … Na gut, ein bisschen Übung ist es schon. Wir haben ja sonst nie Abstürze.' },
    { who: 'funke', text: 'Ihr seid die Geschenke-Sucher? Sehr gut. Der Krisenstab hat Hinweise gesammelt. Also: einen Hinweis.' },
    { who: 'funke', text: 'Seit dem Absturz piept es im Rathaus. Der Bürgermeister sagt, sein Server sei auch abgestürzt. Vielleicht aus Solidarität.',
      choices: [
        { text: 'Dann ab ins Rathaus!', goto: 'rathaus' },
        { text: 'Was ist ein Krisenstab?', goto: 'krisenstab' },
      ] },
    { label: 'krisenstab', who: 'funke', text: 'Ein Zelt, ein Megafon und sehr viele Klebezettel. Hauptsächlich die Klebezettel.' },
    { label: 'rathaus', who: 'funke', text: 'Moment! Der Weg zum Rathaus ist noch voller Schneewehen und Warnbaken. Die Kollegen räumen gerade. Schaut euch so lange um.',
      do: ['flag:metFunke', 'note:krisenstab', 'chapter:1'] },
  ],
  funke_idle: [
    { who: 'funke', text: 'Wir räumen, wir räumen! Sobald der Weg zum Rathaus frei ist, sage ich Bescheid. Über Megafon. Natürlich.' },
  ],
  baum: [
    { who: 'info', text: 'Der Dorfbaum. Drei Lichter flackern, eins brummt verdächtig. Jemand hat einen Zettel drangeklebt: „Nicht anfassen. Krisenstab.“' },
  ],
  kasimir: [
    { who: 'info', text: 'Rentier Kasimir kaut gelangweilt auf einem Strohhalm. Es sieht nicht so aus, als wolle es heute noch irgendwohin fliegen.' },
  ],
  zelt: [
    { who: 'info', text: 'Das Krisenstab-Zelt. Drinnen: ein Klapptisch, eine Thermoskanne Glühwein und eine Pinnwand mit der Aufschrift „LAGE“. Darunter ein gemaltes Fragezeichen.' },
  ],
};

// Intro-Sequenz (Untertitel während der Absturz-Animation)
export const introCaptions = [
  'Heiligabend, 17:42 Uhr.',
  'Irgendwo über einem kleinen Dorf namens Frostwinkel …',
];
