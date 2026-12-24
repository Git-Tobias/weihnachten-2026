# Frostwinkel erweitern

Alles Inhaltliche steht in **Verzeichnissen** unter `js/data/`. Spiel-Logik muss man dafür nicht anfassen.
Nach jeder Änderung: **`node tools/check.mjs`** (Pflicht, ohne Browser, ~2 s). Im Spiel geht dasselbe mit `?admin` →
**Spielleitung → Selbsttest → Jetzt prüfen** (findet fehlende Dialoge, Figuren, Orte, Sprungziele, Rätsel und Noten).

| Was | Datei | Kurz |
|---|---|---|
| Figur | `js/data/characters.js` + Porträt in `assets/svg/sprites.svg` | Name, Porträt, Welt-Sprite |
| Ort | `js/data/locations.js` + Zeichenfunktion in `js/art/loc-*.js` | erscheint automatisch in Welt + Ortsleiste |
| Klickbares Objekt | `hotspots` in `js/data/story.js` + `hs('id', …)` in `js/art/` | Label, „!“-Bedingung, Dialog-Liste |
| Dialog | `dialogs` in `js/data/story.js` | Zeilen mit `who`, `text`, `choices`, `do` |
| Notizbuch-Eintrag | `notes` in `js/data/story.js` | per Aktion `note:id` |
| Rätsel | `js/data/puzzles.js` | Freitext oder Auswahl, 3 Tipps + Lösung; `contains: ['rudolf']` lässt Varianten gelten |
| Minispiel | Datei in `js/minigames/` + Eintrag in `js/minigames/index.js` | `start(host, opts) → true/false` |
| Station (= 1 Geschenk) | `stations` in der Kapitel-Datei | verbindet Geschenk mit Rätsel/Minispiel |
| Zwischen-Rätsel | Station ohne `gift` in der Kapitel-Datei | schaltet nur frei (Ort, Hinweis) |
| Lied | `js/data/music.js` | Noten als Text oder echte Datei |
| Geschenk-Etikett | `js/data/gifts.js` | Symbol, Titel, Farbe je Person |
| Kapitel | `js/data/kapitel1.js` (Vorlage) | eigene Datei mit `notes`, `hotspots`, `dialogs`, `stations`, `ticker`; in `story.js` einbinden |
| Nebenfigur (nur Quatsch) | `js/data/nebenfiguren.js` + Platz in `js/art/` | Sprüche wechseln bei jedem Klick |
| Zahlenschloss | `js/data/puzzles.js` mit `game: 'zahlenschloss'` | Code, Zettel (aus dem Notizbuch), 3 Tipps |
| Noten-Rätsel | Rätsel mit `staff: ['G4', 'A4', 'Bb4']` (+ `staffPlay: true`) | zeigt eine Notenzeile, optional zum Anhören |
| Lied erkennen | Rätsel mit `melody: 'C5:2 B4:1.5 …'` | spielt die Melodie (gesummt) beim Start + Knopf „Nochmal“ |
| Brettspiel | Station mit `game: 'brettspiel'`, `opts: { goal, cards, jumps: { von: nach }, glasses, rival, order, hints, solution }` | Karten in der richtigen Reihenfolge spielen; Prüf-Tool verlangt genau eine Lösung. Brett: 0–8, 9–16, 17–24 |
| Glocken-Simon | Station mit `game: 'gitarre'`, `opts: { target, first }` | Akkordfolge nachspielen |
| Wechselgeld | Station mit `game: 'wechselgeld'`, `opts: { items, customers }` | Preise in Cent, Kundschaft mit Porträt |
| Memory | Station mit `game: 'memory'`, `opts: { shapes }` | Paare aus Symbolen von `js/art/symbols.js` |
| W20-Logik | Station mit `game: 'wuerfel'`, `opts: { values, heroes, clues: [{ who, text, test }], solution, hints }` | jede Zahl genau einmal; Prüf-Tool zählt die Lösungen |
| Filmriss | Station mit `game: 'filmriss'`, `opts: { rounds: [{ show, options, correct }], premiere }` | Emoji-Schnipsel, 4 Titel je Runde |
| Badminton | Station mit `game: 'badminton'`, `opts: { target }` | Reaktion ←/→/↑, Schneebälle nicht schlagen |
| Finale | Station `finale` mit `game: 'abflug'`, `opts: { checklist: [{ who, text }], names }` | Startcheckliste, dann Abflug im Vollbild |

## Kapitel
**Regel für jedes Kapitel:** neben den 3 Geschenk-Stationen **2–3 Zwischen-Rätsel**, die nur weiterhelfen
(Ort freischalten, Hinweis/Zettel bekommen). Das sind Stationen **ohne `gift`**: Es gibt keine Belohnungskarte,
nur die Aktionen in `done` und den Dialog `after`. Beispiel aus Kapitel 1:
`k1_eis: { puzzle: 'eis_weg', after: 'eis_after', done: ['flag:eisOk', 'unlock:camping'] }`.
Gestartet wird wie jede Station mit der Aktion `station:k1_eis`. Antwort-Optionen im Dialog können mit
`if` ein- und ausgeblendet werden (z. B. `{ text: 'Ab in den Serverraum!', if: 'flag:serverTuer', do: ['station:m1'] }`).

Jedes Kapitel hat eine eigene Datei (`kapitel1.js` bis `kapitel3.js`, Kapitel 3 enthält auch das Finale), alle gleich aufgebaut. Für ein weiteres Kapitel in `story.js` oben
`import * as k4 from './kapitel4.js';` ergänzen und bei `notes`, `ticker`, `hotspots`, `stations`, `dialogs` jeweils
`...k4.notes` usw. einfügen. Stationen aus der Kapitel-Datei überschreiben die Test-Platzhalter.

Nützlich in Hotspots:
- `show: '!note:zettel1'` – Objekt ist nur sichtbar, solange die Bedingung stimmt (z. B. Zettel verschwindet nach dem Einsammeln)
- `attention: ['flag:metHenk', '!gift:m3']` – Listen = alle Bedingungen müssen stimmen
- `markAt: [50, 66]` – „!“-Markierung um x/y Pixel verschieben, falls sie etwas Wichtiges verdeckt
- `cycle: ['d1', 'd2']` – jeder Klick spielt den nächsten Dialog (macht `nebenfiguren.js` automatisch)

**Kapitelwechsel:** Die letzte Station setzt `chapter:n`, ihr `after`-Dialog setzt `flag:funkeRuft` („!“ über Funke).
Funkes `talk`-Liste in `story.js` bekommt einen Eintrag für den Kapitelstart, dessen Dialog `unflag:funkeRuft` und `unlock:ort` ausführt.

**Finale:** Nach s3 setzt `chapter:4`. Dann zeigt der Schlitten ein „!“ und startet `finale_start` → Station `finale`
(Startcheckliste + Abflug). Danach `flag:abgeflogen` + `chapter:5`: Schlitten, Weihnachtsmann und Kasimir verschwinden (`show: '!flag:abgeflogen'`),
das Landeplatz-Schild (`krater`) erscheint.

**Rekorde:** `record('serie', 9)` bzw. `record('rennen', ms, { lower: true })` aus `state.js` merkt sich den Bestwert, das Finale zeigt ihn
(`recordRow()` in `abflug.js`). In Minispielen mit `if (!opts.test)` absichern, damit „Stationen testen“ nichts verändert.

**Winkende Figuren im Finale:** Liste `DORF` in `js/art/finale.js` (Sprite, Platz, winkender Arm, Ärmelfarbe, Ruf).

**Neuer Ort:** Nach `unlock:ort` fährt die Kamera von selbst hin, sobald das Gespräch zu Ende ist. Nach 2 Minuten Stillstand hebt `js/leerlauf.js`
alle Figuren mit „!“ hervor. Beides braucht keine Daten.

**Töne in Minispielen:** `import { pluck, strum, bell, playNotes, duck } from '../audio.js'` – `duck(true)` macht die Musik leiser, `duck(false)` am Ende nicht vergessen.

## Nebenfigur
In `nebenfiguren.js`: `wim: { name: 'Elf Wim', portrait: 'p-wim', label: 'Elf Wim', sprueche: ['Satz 1', ['Satz 2a', 'Satz 2b']] }`.
Dann in `js/art/loc-*.js` platzieren: laufender Elf `${elfHs('wim', x + 100, x + 40, x + 260, 'elf', 28, '--hat:#7b5cd6')}`
oder fest `${hs('wim', '<use href="#elf" x="-30" y="-110" width="60" height="110"/>', x + 100, G)}`.

## Figur
1. In `characters.js`: `wichtel: { name: 'Wichtel Wim', portrait: 'p-wim', sprite: 'elf', about: '…' }`
2. Porträt in `sprites.svg` als `<symbol id="p-wim" viewBox="0 0 200 200">`. Am einfachsten einen vorhandenen
   Kopf wiederverwenden: `<use href="#elf-head" x="10" y="-12" width="180" height="180" style="--hat:#7b5cd6"/>`
   (Farben per `--hat`, `--band`, `--pom`). Der Weihnachtsmann-Kopf ist `#santa-head`.
3. In der Welt platzieren (in `js/art/loc-*.js`): `${hs('wim', '<use href="#elf" x="-30" y="-110" width="60" height="110"/>', x + 200, G)}`
4. In `story.js`: `hotspots.wim = { label: 'Wichtel Wim', attention: '!flag:metWim', talk: [{ dialog: 'wim_1' }] }`

## Dialog
```js
wim_1: [
  { who: 'wim', text: 'Hallo!', choices: [ { text: 'Wer bist du?', goto: 'wer' }, { text: 'Tschüss', goto: 'ende' } ] },
  { label: 'wer', who: 'wim', text: 'Ich bin Wim.', do: ['flag:metWim', 'note:wim'] },
  { label: 'ende', end: true },
]
```
**Nebenfragen (Fragerunde):** Springen alle Antworten einer Auswahl per `goto` nach vorn, ist die hinterste Sprungmarke
der Hauptweg, die anderen sind Nebenfragen (nur Textzeilen, ohne `goto`/`choices`/`end`, liegen vor dem Hauptweg).
Nach einer Nebenfrage kommt man zurück zur Auswahl. Wer gleich den Hauptweg nimmt, bekommt offene Nebenfragen bei der
nächsten Auswahl im Dialog oder am Ende („Alles klar, weiter.“) noch einmal angeboten. So lässt sich alles durchspielen.
```js
{ who: 'henk', text: 'Liegt sicher im Kastenwagen.', choices: [
  { text: 'Zu sicher?', goto: 'sicher' }, { text: 'Schöner Kastenwagen!', goto: 'bus' }, { text: 'Witzige Frage', goto: 'witz' } ] },
{ label: 'bus', who: 'henk', text: '…' },     // Nebenfrage
{ label: 'witz', who: 'henk', text: '…' },    // Nebenfrage
{ label: 'sicher', who: 'henk', text: '…' },  // Hauptweg (hinterste Marke)
```
Bedingungen: `flag:x`, `!flag:x`, `gift:m1`, `unlocked:rathaus`, `chapter>=1`.
Aktionen: `flag:x`, `unflag:x`, `note:id`, `unlock:ort`, `chapter:n`, `station:id`, `gift:id`.

## Rätsel
In `puzzles.js` eintragen und einer Station zuordnen: `stations.m1 = { gift: 'm1', puzzle: 'mein_raetsel', before: 'dialog_vorher', after: 'dialog_nachher', done: ['unlock:werkstatt'] }`.
Gestartet wird eine Station aus einem Dialog mit der Aktion `station:m1`.

## Minispiel
```js
// js/minigames/meinspiel.js
import { frame, hints, assist } from './shared.js';
export function start(host, opts) {
  return new Promise((resolve) => {
    const { body, foot } = frame(host, { title: 'Mein Spiel', who: 'funke', onCancel: () => resolve(false) });
    const help = assist(3);   // help.fail() nach jedem Fehlversuch, help.level > 0 → leichter machen
    // … Spiel bauen, bei Erfolg resolve(true)
  });
}
```
Dann in `js/minigames/index.js`: `meinspiel: { name: '…', file: 'meinspiel.js' }`.

## Lied
In `music.js` anhängen. Noten in C-Dur als `Ton+Oktave:Dauer` (z. B. `E5:1.5`), `R:2` = Pause, `|` = Taktstrich.
Die Begleitung wird automatisch gewählt. Echte Aufnahmen (CC0/gemeinfrei): Datei nach `assets/audio/` und
`{ title: '…', file: 'assets/audio/datei.mp3' }`.

## Ortsgeräusche
Echte Aufnahmen (CC0/gemeinfrei) in `assets/audio/orte/`, Quellen in `docs/QUELLEN.md`. In `js/data/ambient.js`:
- `sounds`: Name → `files` (mehrere = zufällige Varianten), `loop: true` für Dauerschleifen.
- `base`: der leise Wind-Teppich, der überall läuft.
- `ambient[ort]`: `layers` (Schleife mit `gain`, optional `lowpass` in Hz für dumpfer) und seltene `events`
  (`every: [min, max]` Sekunden, mindestens 5; `gain`, `rate`, `repeat: [Anzahl, Abstand]`, `hall: true`).
Grundsatz (Tobi): wenig ist mehr. Höchstens eine Schicht pro Ort, Einzelgeräusche alle 20–80 s, in Dialogen und Minispielen keine.
Der Regler „Orte“ steht anfangs auf 35 %. `musicLevel` regelt die Musik in der Welt und im Finale.
Das Prüf-Tool kontrolliert Orte, Geräusch-Namen, Dateien, Größe und den Eintrag in `docs/QUELLEN.md`.

## Lage-Ticker und Etiketten
- Ticker (`ticker` in `story.js` bzw. den Kapitel-Dateien): Eintrag ist ein Text oder `{ text: '…', if: 'gift:m1' }`.
  Bedingte Meldungen erscheinen nur, solange die Bedingung stimmt (z. B. „Server piept“ nur bis zum ersten Geschenk).
- Etiketten: `print.html` liest `js/data/gifts.js`. Titel/Symbol dort ändern, dann stimmen Spiel und Etiketten überein.
  Drucken: A4 hochkant, Skalierung 100 %, Hintergrundgrafiken an. Namen stehen bewusst nicht drauf (die Farbe zeigt die Person), Titel lassen sich oben abwählen.

## Sperre bis Heiligabend
`js/data/sperre.js`: `aktiv` (an/aus), `ab` (Termin in Ortszeit, ohne „Z“), `passwort` (Hash) und die Texte der Sperrseite.
Durchlass: `?admin` (nur für diesen Aufruf) oder Passwort über den 🔑 unten links (bleibt auf dem Gerät, Schlüssel
`frostwinkel.sperre.frei`, „Neu beginnen“ löscht ihn nicht). Spielleitung → „Sperre wieder an“ nimmt den Durchlass zurück.
Neues Passwort: `node tools/passwort.mjs "neues passwort"` und die Ausgabe eintragen (Groß/Klein egal).
Tests: `tools/smoke.mjs` stellt die Uhr (Countdown, falsches Passwort, Ablauf, Freigabe, `?admin`, nach dem Termin);
`tools/gesamttest.mjs` setzt die Freigabe per `addInitScript`. Das Repo ist öffentlich: Der Hash hält nur Neugierige auf, keine Profis.

## Post aus Frostwinkel (Vorab-Seite fürs Handy)
`post.html` ist die Seite zum Verschicken. Alle Texte und Zeiten stehen in `js/data/post.js`, die Szene in `js/art/postszene.js`.
- Drei Phasen nach der Uhr des Geräts: `vorher` (Vorbereitungen), `alarm` (ab `ueberflug`, 18:42 Uhr), `offen` (ab `ab` in `sperre.js`).
- `aufgaben`: aufsteigend nach `ab`; mit `teil` erscheint beim Erledigen ein Stück der Szene (`data-teil="…"`).
- `leute`: Sprüche beim Antippen, `lauf: [von, bis, Tempo, Reihe]` für laufende Elfen, sonst fester Platz (`data-wer="…"`).
- Vorschau zu jeder Uhrzeit: `post.html?zeit=2026-12-24T18:50`.
- Handys, die den Spiel-Link öffnen, landen automatisch auf `post.html` (Weiche in `index.html`, `?admin` ausgenommen).
- Neue Startzeit? `ab` in `sperre.js` ändern, dann `node tools/check.mjs`: Es meldet jeden Text, der noch die alte Zeit nennt.
- Vorschaubild für WhatsApp: `assets/post-vorschau-19uhr.jpg` (1200 × 630), enthält die Uhrzeit. Bei neuer Zeit neu aufnehmen und umbenennen, WhatsApp merkt sich sonst das alte Bild.

## Prüf-Tool (Pflicht vor jedem Push)
```
node tools/check.mjs        # Daten, Verweise, Story-Graph, Module – ohne Browser, ohne Abhängigkeiten
node tools/check.mjs -q     # nur Fehler zeigen (Hinweise zählen nur)
node tools/smoke.mjs        # Browser (Playwright): Konsole, Selbsttest mit echtem DOM, alle Minispiele, Story-Start
node tools/smoke.mjs --shots  # zusätzlich Screenshots 1920×1080 + 1440×900 nach tools/out/ (nicht eingecheckt)
node tools/stabil.mjs       # was am Abend schiefgehen kann: Neuladen, zweiter Tab, offline, kleine Fenster (ca. 40 s), Option --shots
node tools/fehlversuche.mjs # jedes Minispiel absichtlich schlecht spielen: Tipps, Erleichterungen, Lösung (ca. 1 Min.), einzeln: … b1 m2
node tools/zufall.mjs       # ganzes Spiel in zufälliger Reihenfolge mit Neuladen und echten Klicks (ca. 3 Min.), kürzer: … 2 --seed=7
node tools/gesamttest.mjs   # ganzes Spiel von vorn bis zum Abflug (ca. 6 Min.), Option 1440x900 und --shots
```
Ausgabe: je Bereich `✓`/`✗`, darunter `FEHLER datei: Grund` bzw. `HINWEIS …`; Exit-Code 1 bei Fehlern.
**Fehler müssen weg, Hinweise sind Info** (z. B. Platzhalter-Stationen, Rätsel-Vorlagen). Die GitHub Action
`.github/workflows/check.yml` führt check, smoke und stabil bei jedem Push und Pull Request aus.

| Bereich | prüft |
|---|---|
| Syntax | jede Datei in `js/` und `tools/` als ES-Modul |
| Imports & Minispiel-Schnittstelle | Pfade (relativ, mit `.js`), importierte Namen werden exportiert, verwaiste Dateien; jedes Minispiel in `minigames/index.js` hat `export function start(host, opts)` → Promise, nutzt `frame()` mit `onCancel` |
| Dateien & SVG-Verweise | `href/src/url()/fetch()`/Playlist-Dateien existieren; jedes `href="#id"` / `url(#id)` hat ein Ziel |
| Selbsttest | derselbe Code wie unter `?admin` (`js/selfcheck.js`), Grafik-Infos aus `sprites.svg` und `js/art/` |
| Verweise, Flags, tote & doppelte Einträge | jede abgefragte Flag/Notiz/Geschenk/Ort wird irgendwo gesetzt; unbekannte Bedingungen (wären immer falsch); unbenutzte Dialoge, Notizen, Figuren, Minispiele; Stationen ohne `station:`-Start; doppelte Schlüssel (auch beim Zusammenführen der Kapitel in `story.js`); Dialog-Fallen (`if` ohne `goto`, unerreichbare Zeilen, doppelte Sprungmarken) |
| CSS-Animation vs. SVG-Position | kein SVG-Element hat `transform="…"` **und** eine Klasse, deren CSS-Animation `transform` ändert (die Animation würde die Position überschreiben) |
| Vorab-Seite (post.html) | Uhrzeiten in Brief, Intro und Sperre passen zusammen, Aufgaben aufsteigend, alle Figuren und Szenenteile gezeichnet, Texte verraten nichts (smoke: vier Handygrößen, Alarm, ab Spielstart, Weiterleitung) |
| Rätsel-Logik | Zahlenschloss: Zettel passen zum Code und lassen **genau einen** Code zu; W20 und Brettspiel eindeutig; Buchstabensalat = Buchstaben der Antwort; Lösungstext enthält eine erlaubte Antwort; `correct` gültig; Wechselgeld geht mit der Kasse auf; Filmriss ohne doppelte Antworten |
| Story-Durchlauf (Graph) | spielt vom Start alle Klick- und Antwort-Kombinationen durch (mit `check`/`apply` aus `state.js`): Geschenke und Finale erreichbar? **Sackgassen** (mit Klickweg)? Dialoge, die nie drankommen? Zustände ohne „!“? |

**Leistung:** Daueranimationen in der Welt gehören in einen Ort (`<g class="loc">`, also in die Zeichenfunktion in `js/art/`). Orte außerhalb des Bildes bekommen `.idle`, sind unsichtbar und pausieren. Zeichnung darum höchstens 150 Einheiten über den Ortsrand ragen lassen; hinter Vollbild-Overlays ruht die ganze Welt (`body.veiled`).

Neue Prüfungen: kleine Funktion in `tools/lib/*.mjs`, in `tools/check.mjs` mit `run('Name', …)` einhängen.
Was auch im Spiel helfen soll, gehört in `js/selfcheck.js` (läuft dann unter `?admin` und im Tool).

## Prüfablauf vor jedem Push (für jede Etappe)
1. **`node tools/check.mjs`** → `ERGEBNIS: OK` (ersetzt `node --check`, Selbsttest-Klick und Story-Durchlauf von Hand).
2. **`node tools/smoke.mjs --shots`** → OK; Screenshots in `tools/out/` der neuen Stationen ansehen (1920×1080 + 1440×900).
   Danach **`node tools/stabil.mjs`** → OK.
3. Nur bei neuer Optik/Interaktion: gezielter Playwright-Durchlauf der neuen Station
   (`import('./js/engine.js').then(m => m.runStation('m1'))`, nicht awaiten).
4. **Code-Review** des neuen Codes auf Bugs und doppelten Code.
5. Gefundene Fehler mit Ursache und Lösung in `docs/LERNLOG.md`, neue Ideen in `docs/BACKLOG.md`.
6. Nach dem Push: GitHub Action „Prüfung“ grün?
7. Vor größeren Veröffentlichungen: **`node tools/gesamttest.mjs`** in beiden Auflösungen (spielt alles einmal durch).
