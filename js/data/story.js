// ─────────────────────────────────────────────────────────────────────────────
//  STORY-DATEN – Kapitel, Notizbuch, klickbare Figuren/Objekte, Dialoge und Stationen.
//  Figuren: characters.js · Orte: locations.js · Rätsel: puzzles.js · Musik: music.js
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

import * as k1 from './kapitel1.js';
import * as k2 from './kapitel2.js';
import * as k3 from './kapitel3.js';
import { nebenfiguren } from './nebenfiguren.js';

// Nebenfiguren → Hotspots mit wechselnden Sprüchen (cycle) + je ein Dialog pro Spruch
const nf = Object.entries(nebenfiguren);
const nfHotspots = Object.fromEntries(nf.map(([id, n]) => [id, { label: n.label, cycle: n.sprueche.map((_, i) => `${id}_${i}`) }]));
const nfDialogs = Object.fromEntries(nf.flatMap(([id, n]) => n.sprueche.map((s, i) =>
  [`${id}_${i}`, [].concat(s).map((text) => ({ who: id, text }))])));

export const villageName = 'Frostwinkel';

// Figuren und Orte stehen in eigenen Verzeichnissen:
export { characters } from './characters.js';
export { locations } from './locations.js';

export const chapters = [
  { id: 0, title: 'Prolog: Der Absturz',   status: 'Lage: unübersichtlich' },
  { id: 1, title: 'Kapitel 1: Markus',     status: 'Lage: angespannt', person: 'markus' },
  { id: 2, title: 'Kapitel 2: Bettina',    status: 'Lage: ernst, aber lecker', person: 'bettina' },
  { id: 3, title: 'Kapitel 3: Steffen',    status: 'Lage: kritischer Treffer', person: 'steffen' },
  { id: 4, title: 'Finale: Abflug',        status: 'Lage: startklar' },
  { id: 5, title: 'Frohe Weihnachten!',    status: 'Lage: festlich' },
];


// Einträge fürs Notizbuch (Kapitel-Dateien hängen ihre unten an)
export const notes = {
  ...k1.notes,
  ...k2.notes,
  ...k3.notes,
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
    text: 'Elf Funke koordiniert vom Zelt aus. Gerüchte: Im Rathaus piept seit dem Absturz der Server. Der Weg dorthin ist frei.',
  },
};

// Lage-Ticker oben im Bildschirm. Eintrag = Text oder { text, if: Bedingung } (wird nur angezeigt, solange sie stimmt)
export const ticker = [
  { text: 'Schlitten raucht weiterhin, aber stilvoll', if: '!flag:finaleBereit' },
  'Plätzchenvorrat: stabil',
  { text: 'Festkomitee verlegt Heiligabend von 17 auf 19 Uhr, 17 Uhr ist beleidigt', if: '!flag:abgeflogen' },
  { text: 'Rentier Kasimir zuletzt am Waldrand gesichtet', if: 'chapter<4' },
  { text: 'Krisenstab empfiehlt: Ruhe bewahren, Glühwein trinken', if: '!flag:abgeflogen' },
  'Lichterkette am Marktplatz flackert planmäßig',
  'Kirchturm meldet: „War nicht meine Schuld“',
  { text: 'Dorfkino zeigt heute: nichts (Projektor verschwunden)', if: '!gift:s1' },
  'Wetter: Schnee, Schnee, gelegentlich Schnee',
  ...k1.ticker,
  ...k2.ticker,
  ...k3.ticker,
  { text: 'Schlitten 1 gestartet, Kurs Nordpol, Kirchturm weiträumig umflogen', if: 'flag:abgeflogen' },
  { text: 'Rentier Kasimir zieht allein, Fachwelt gerührt', if: 'flag:abgeflogen' },
  { text: 'Krisenstab aufgelöst, Megafon bleibt', if: 'flag:abgeflogen' },
  { text: 'Frostwinkel wünscht frohe Weihnachten', if: 'flag:abgeflogen' },
];

// Klickbare Figuren und Objekte in der Welt.
//   label: Name beim Darüberfahren
//   attention: Bedingung, wann ein „!“ über der Figur erscheint
//   talk: Liste; der erste Eintrag, dessen Bedingung passt, wird abgespielt
//   cycle: Liste von Dialogen, jeder Klick spielt den nächsten (Nebenfiguren)
//   show: Bedingung, wann das Objekt sichtbar ist (z. B. '!note:zettel1' = verschwindet nach dem Einsammeln)
export const hotspots = {
  santa: {
    label: 'Weihnachtsmann',
    attention: '!flag:introDone',
    show: '!flag:abgeflogen',   // nach dem Finale ist er weg
    talk: [
      { if: '!flag:introDone', dialog: 'intro' },
      { if: 'flag:finaleBereit', dialog: 'finale_retry' },
      { if: 'chapter>=4', dialog: 'finale_start' },
      { dialog: 'santa_idle' },
    ],
  },
  pixel: {
    label: 'Oberelfin Pixel',
    attention: '!flag:introDone',
    talk: [
      { if: '!flag:introDone', dialog: 'intro' },
      { if: 'flag:abgeflogen', dialog: 'pixel_ende' },
      { if: 'chapter>=4', dialog: 'pixel_finale' },
      { dialog: 'pixel_idle' },
    ],
  },
  schlitten: {
    label: 'Schlittenwrack',
    attention: 'chapter>=4',   // Finale: hier startet die Startcheckliste
    show: '!flag:finaleBereit',   // danach steht dort der reparierte (schlitten_neu, kapitel3.js)
    talk: [
      { if: 'chapter>=4', dialog: 'finale_start' },
      { dialog: 'schlitten' },
    ],
  },
  ortsschild: { label: 'Ortsschild', talk: [{ dialog: 'ortsschild' }] },
  funke: {
    label: 'Elf Funke',
    attention: 'flag:funkeRuft',   // gesetzt, wenn Funke Neuigkeiten hat (Intro, Kapitelende)
    talk: [
      { if: '!flag:metFunke', dialog: 'funke_first' },
      { if: '!gift:m1', dialog: 'funke_k1_rathaus' },
      { if: '!gift:m2', dialog: 'funke_k1_werkstatt' },
      { if: '!gift:m3', dialog: 'funke_k1_camping' },
      { if: '!unlocked:kirche', dialog: 'funke_k2_start' },
      { if: '!gift:b1', dialog: 'funke_k2_turm' },
      { if: '!gift:b2', dialog: 'funke_k2_baeckerei' },
      { if: '!gift:b3', dialog: 'funke_k2_frieda' },
      { if: '!unlocked:kino', dialog: 'funke_k3_start' },
      { if: '!gift:s1', dialog: 'funke_k3_kino' },
      { if: '!flag:sitzOk', dialog: 'funke_k3_premiere' },
      { if: '!gift:s3', dialog: 'funke_k3_udo' },
      { if: '!flag:abgeflogen', dialog: 'funke_finale' },
      { dialog: 'funke_ende' },
    ],
  },
  baum: { label: 'Dorfbaum', talk: [{ dialog: 'baum' }] },
  zelt: { label: 'Krisenstab-Zelt', talk: [{ dialog: 'zelt' }] },
  kasimir: {
    label: 'Rentier Kasimir',
    show: '!flag:finaleBereit',   // trottet im Finale zum Schlitten (dort: kasimir_start)
    attention: ['flag:metHenk', '!note:zettel4'],
    talk: [{ if: ['flag:metHenk', '!note:zettel4'], dialog: 'kasimir_zettel' }, { if: 'flag:liedOk', dialog: 'kasimir_happy' }, { dialog: 'kasimir' }],
  },
  ...k1.hotspots,
  ...k2.hotspots,
  ...k3.hotspots,
  ...nfHotspots,
};

// Stationen = ein Rätsel/Minispiel pro Geschenk (kommen in Etappe 2–4).
//   game: Modulname in js/minigames/, gift: Geschenk-ID aus gifts.js,
//   opts: Daten fürs Minispiel, done: Aktionen nach der Belohnung, after: Dialog danach
// Rätsel:    m1: { gift: 'm1', puzzle: 'server_passwort', before: 'm1_intro', done: ['unlock:werkstatt'], after: 'm1_after' },
// Minispiel: m2: { gift: 'm2', game: 'schlittenkurs', opts: { speed: 1 }, after: 'm2_after' },
// Jede Station ist mit dem Test-Modul vorbelegt, damit die Spielleiter-Seite den Ablauf testen kann.
export const stations = {
  ...k1.stations,
  ...k2.stations,
  ...k3.stations,
};

export const dialogs = {
  ...k1.dialogs,
  ...k2.dialogs,
  ...k3.dialogs,
  ...nfDialogs,
  intro: [
    { who: 'santa', text: 'Hohoho … ho … autsch. Wer hat denn da einen Kirchturm mitten in meine Flugroute gestellt?' },
    { who: 'pixel', text: 'Lagebericht, Chef! Ankunft: zwei Stunden zu spät. Schlitten: Totalschaden. Rentiere: geflüchtet. Stimmung: hervorragend. Den Umständen entsprechend.' },
    { who: 'santa', text: 'Und die Geschenke?' },
    { who: 'pixel', text: 'Gute Nachricht: Der Krisenstab hat 99,7 Prozent eingesammelt. Schlechte Nachricht: Es fehlen genau neun. Für einen Markus, eine Bettina und einen Steffen.' },
    { who: 'santa', text: 'Ausgerechnet! Die drei stehen seit Jahren ganz oben auf der Liste der Braven. Na gut … meistens.',
      choices: [
        { text: 'Wo sind die Geschenke jetzt?', goto: 'wo' },
        { text: 'Sollte es nicht schon um 17 Uhr losgehen?', goto: 'verspaetung' },
        { text: 'Wer seid ihr überhaupt?', goto: 'wer' },
        { text: 'Ist der Schlitten eigentlich versichert?', goto: 'versichert' },
      ] },
    { label: 'verspaetung', who: 'santa', text: 'Sollte es! Aber kurz hinter dem Polarkreis fiel Kasimir ein, dass er seinen Strohhalm vergessen hat. Also alles umdrehen, zurück, Halm holen. Zwei Stunden!' },
    { who: 'pixel', text: 'Darum hat das Festkomitee alles auf 19 Uhr verschoben. Nur der Kirchturm war pünktlich.' },
    { label: 'wer', who: 'pixel', text: 'Oberelfin Pixel, Leiterin des Weihnachts-Krisenstabs. Mit Klemmbrett. Das Klemmbrett ist das Wichtigste.' },
    { who: 'santa', text: 'Und ich bin der mit dem Bart. Den kennt ihr ja.' },
    { label: 'versichert', who: 'pixel', text: 'Vollkasko! Ausgenommen sind Kirchtürme, Rentierstreiks und höhere Gewalt. Also genau das hier.' },
    { label: 'wo', who: 'pixel', text: 'Die Leute aus Frostwinkel haben sie aufgesammelt. Aus Hilfsbereitschaft. Oder aus Neugier. Oder weil hier im Winter sonst nichts passiert.' },
    { who: 'santa', text: 'Dann holt ihr sie zurück! Und jedes Geschenk, das ihr findet, darf sofort ausgepackt werden. Das ist die Regel bei Notlandungen.' },
    { who: 'pixel', text: 'Steht so in der Dienstvorschrift. Seite 4, direkt unter dem Absatz über Plätzchen.', do: ['note:absturz', 'note:regel'] },
    { who: 'santa', text: 'Und sobald alle neun gefunden sind, flicken wir den Schlitten und ich fliege weiter. Hoffentlich ohne Kirchturm.' },
    { who: 'pixel', text: 'Ich habe euch ein Notizbuch angelegt, oben rechts. Die Geschenke-Tafel daneben zeigt, was noch fehlt. Geht am besten zuerst zum Marktplatz. Dort sitzt unser Krisenstab.',
      do: ['flag:introDone', 'unlock:markt', 'flag:funkeRuft'] },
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
        { text: 'Was steht auf den Klebezetteln?', goto: 'zettel' },
      ] },
    { label: 'krisenstab', who: 'funke', text: 'Ein Zelt, ein Megafon und sehr viele Klebezettel. Hauptsächlich die Klebezettel.' },
    { label: 'zettel', who: 'funke', text: '„Ruhe bewahren“, „Glühwein holen“ und „Wer hat meinen Kugelschreiber?“ Der letzte ist von mir.' },
    { label: 'rathaus', who: 'funke', text: 'Gute Nachricht: Die Kollegen haben den Weg zum Rathaus gerade freigeräumt. Bis auf 14 Warnbaken. Die bleiben. Aus Tradition.',
      do: ['flag:metFunke', 'unflag:funkeRuft', 'note:krisenstab', 'chapter:1', 'unlock:rathaus'] },
  ],
  funke_ende: [   // nach dem Abflug (die Abschiedssätze der anderen stehen in kapitel3.js)
    { who: 'funke', text: 'Achtung, Durchsage: Es gibt keine Durchsage. Zum ersten Mal heute. Das Megafon ist ganz verwirrt.' },
    { who: 'funke', text: 'Moment, doch noch eine. Achtung, Achtung: Frohe Weihnachten, Markus, Bettina und Steffen! Wiederhole: FROHE WEIHNACHTEN!' },
  ],
  baum: [
    { who: 'info', text: 'Der Dorfbaum. Drei Lichter flackern, eins brummt verdächtig. Jemand hat einen Zettel drangeklebt: „Nicht anfassen. Krisenstab.“' },
  ],
  kasimir_happy: [
    { who: 'info', text: 'Kasimir summt zufrieden vor sich hin. Seit ihr sein Lied erraten habt, hat er euch ins Herz geschlossen. Er bietet euch einen angekauten Strohhalm an.' },
  ],
  kasimir: [
    { who: 'info', text: 'Rentier Kasimir kaut gelangweilt auf einem Strohhalm. Angeblich kam der Schlitten genau deswegen zwei Stunden zu spät. Es sieht nicht so aus, als wolle es heute noch irgendwohin fliegen.' },
  ],
  zelt: [
    { who: 'info', text: 'Das Krisenstab-Zelt. Drinnen: ein Klapptisch, eine Thermoskanne Glühwein und eine Pinnwand mit der Aufschrift „LAGE“. Darunter ein gemaltes Fragezeichen.' },
  ],
};

// Intro-Sequenz (Untertitel während der Absturz-Animation)
export const introCaptions = [
  'Heiligabend, 18:42 Uhr. Zwei Stunden Verspätung.',   // vor Spielbeginn (19 Uhr), gleiche Zeit wie `ueberflug` in post.js
  'Irgendwo über einem kleinen Dorf namens Frostwinkel …',
];
