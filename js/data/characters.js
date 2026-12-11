// ─────────────────────────────────────────────────────────────────────────────
//  FIGUREN-VERZEICHNIS. Jede Figur, die in Dialogen spricht, steht hier.
//    name:     Anzeige im Dialog (leer = Erzähler ohne Namensschild)
//    portrait: SVG-Symbol in assets/svg/sprites.svg (viewBox 0 0 200 200) oder null
//    sprite:   SVG-Symbol für die Welt (Füße bei 0,0), optional
//    about:    Kurzbeschreibung für Autor:innen (wird im Spiel nicht angezeigt)
//  Neue Figur: Eintrag hier + Porträt-Symbol in sprites.svg (siehe docs/ERWEITERN.md).
// ─────────────────────────────────────────────────────────────────────────────

import { nebenfiguren } from './nebenfiguren.js';

export const characters = {
  santa: { name: 'Weihnachtsmann', portrait: 'p-santa', sprite: 'santa-sit',
    about: 'Abgestürzt, leicht lädiert (Pflaster), gutmütig, macht Witze über den Kirchturm.' },
  pixel: { name: 'Oberelfin Pixel', portrait: 'p-pixel', sprite: 'elf-pixel',
    about: 'Leiterin des Weihnachts-Krisenstabs. Klemmbrett, Brille, Zöpfe. Spricht in Lageberichten.' },
  funke: { name: 'Elf Funke', portrait: 'p-funke', sprite: 'elf-funke',
    about: 'Megafon und Warnweste, Marktplatz. Übertreibt gern, Durchsagen-Stil.' },
  kasimir: { name: 'Rentier Kasimir', portrait: null, sprite: 'reindeer',
    about: 'Entlaufenes Rentier am Waldrand. Kaut Stroh, hat keine Lust zu fliegen.' },
  // Kapitel 1 (Markus)
  buergermeister: { name: 'Bürgermeister Brösel', portrait: 'p-bm', sprite: 'buergermeister',
    about: 'Rathaus. Amtskette, Schnauzbart, Halbglatze. Technisch hilflos, sehr höflich, piept innerlich.' },
  tilda: { name: 'Tüftlerin Tilda', portrait: 'p-tilda', sprite: 'tilda',
    about: 'Tüftlerwerkstatt. Latzhose, Schutzbrille, Schraubenschlüssel. Baut Notstrom-Rolle mit App „MyWusch“, Bestzeit-Halterin.' },
  henk: { name: 'Camper Henk', portrait: 'p-henk', sprite: 'henk',
    about: 'Campingplatz. Holländer mit oranjer Mütze, Ex-Windsurfer (Zandvoort). Früher Wohnwagen, jetzt Kastenwagen.' },
  // Kapitel 2 (Bettina)
  kloeppel: { name: 'Küster Klöppel', portrait: 'p-kloeppel', sprite: 'kloeppel',
    about: 'Glockenturm. Schiebermütze, buschige weiße Augenbrauen, roter Schal, Schlüsselbund. Kann nur Blockflöte, die Glocke findet das beleidigend.' },
  hanne: { name: 'Bäckerin Hanne', portrait: 'p-hanne', sprite: 'hanne',
    about: 'Bäckerei Zuckerguss. Bäckermütze, Mehl auf der Wange, rosa Schürze. Backt für das ganze Dorf, Geheimzutat: Zeit.' },
  frieda: { name: 'Frieda Federbett', portrait: 'p-frieda', sprite: 'frieda',
    about: 'Nachbarin der Bäckerei. Lockenwickler, Wolldecke, Couch im Schnee vor dem Fernseher. Schläft bei jeder Folge ein.' },
  // Kapitel 3 (Steffen)
  lotte: { name: 'Lotte Leinwand', portrait: 'p-lotte', sprite: 'lotte',
    about: 'Lichtspiele. Schwarzer Bob, Headset, rote Platzanweiser-Weste mit Fliege, Popcorneimer. Macht Kasse, Einlass und Vorführung allein.' },
  bodo: { name: 'Spielleiter Bodo', portrait: 'p-bodo', sprite: 'bodo',
    about: 'Bodo Würfelbart, leitet seit vier Jahren die Rollenspielrunde in Saal 1. Zauberhut aus Pappe, Brille, langer Bart mit Perle, W20-Amulett.' },
  udo: { name: 'Trainer Udo', portrait: 'p-udo', sprite: 'udo',
    about: 'Udo Unterhand, Badminton-Vereinsmeister von 1987, seitdem ungeschlagen. Blauer Trainingsanzug, Stirnband, Schnauzer, Pfeife. Trainiert immer.' },
  zipfel: { name: 'Grubbel (Elf Zipfel)', portrait: 'p-zipfel', sprite: 'elf-goblin',
    about: 'Elf Zipfel spielt in der Rollenspielrunde den Goblin Grubbel und bewacht mit Pappmaske die Saaltür. Nimmt seine Rolle sehr ernst.' },
  info: { name: '', portrait: null, about: 'Erzähler / Beschreibung von Objekten.' },
  // Nebenfiguren (nebenfiguren.js) werden automatisch ergänzt
  ...Object.fromEntries(Object.entries(nebenfiguren).map(([id, n]) => [id, { name: n.name, portrait: n.portrait, about: 'Nebenfigur' }])),
};
