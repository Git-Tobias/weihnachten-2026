# Frostwinkel – Notlandung an Heiligabend

Ein Browser-Spiel für Heiligabend 2026: Markus, Bettina und Steffen erspielen sich in der verschneiten Dorfwelt
Frostwinkel ihre 9 Geschenke. Reines HTML/CSS/JavaScript, ohne Build-Schritt, veröffentlicht über GitHub Pages.

## Spielen
- Online über GitHub Pages: `https://git-tobias.github.io/weihnachten-2026/`
- Spielleitung (Kapitel springen, Orte/Geschenke freischalten, Stationen testen, Reset): URL mit `?admin` aufrufen.
- **Vorab fürs Handy:** `post.html` („Post aus Frostwinkel“) zeigt Einladungsbrief, Countdown und wuselnde Elfen, zum Verschicken vor dem Spiel. Texte: `js/data/post.js`.
- **Sperre bis Heiligabend:** Vor dem 24.12., 19 Uhr (Uhrzeit des Laptops) zeigt das Spiel nur einen Countdown. Zum Testen: `?admin` in der URL oder unten links auf den 🔑 und das Passwort eingeben (gilt danach auf diesem Gerät; in der Spielleitung „Sperre wieder an“). Termin und Passwort-Hash: `js/data/sperre.js`, neues Passwort: `node tools/passwort.mjs "…"`.
  „Stationen testen“ spielt Rätsel/Minispiele ohne Belohnung; „Rätsel-Vorlagen“ sind Beispiele, die noch nicht in der Story vorkommen.
- Etiketten drucken: `https://git-tobias.github.io/weihnachten-2026/print.html` (auch über die Spielleitung).
- Lokal testen: im Ordner `python3 -m http.server` starten und `http://localhost:8000` öffnen
  (ES-Module funktionieren nicht per Doppelklick auf `index.html`).

## Steuerung
- Welt ziehen, Pfeiltasten / A–D oder Mausrad zum Scrollen, Ortsleiste unten zum Springen
- Figuren mit „!“ anklicken; im Dialog Leertaste/Enter = weiter, 1–4 = Antwort wählen
- N = Notizbuch, G = Geschenke-Tafel, M = Ton an/aus, Esc = schließen

## Aufbau
| Pfad | Inhalt |
|---|---|
| `js/data/story.js` | **Texte**: Kapitel, Notizbuch, Hotspots, Dialoge, Stationen, Lage-Ticker (führt die Kapitel-Dateien zusammen) |
| `js/data/kapitel1.js` | Kapitel 1 (Markus): Rathaus-Server, MyWusch-Rennen, Kastenwagen-Schloss |
| `js/data/kapitel2.js` | Kapitel 2 (Bettina): Glocken-Simon, Plätzchen-Memory, Couch-Krimi |
| `js/data/kapitel3.js` | Kapitel 3 (Steffen): W20-Logik, Filmriss im Kino, Badminton gegen Udo + Finale (Startcheckliste, Abflug) |
| `js/data/nebenfiguren.js` | Dorfbewohner und Elfen, die nur Quatsch erzählen |
| `js/data/characters.js`, `locations.js`, `puzzles.js`, `music.js` | Verzeichnisse für Figuren, Orte, Rätsel, Playlist |
| `docs/` | `ERWEITERN.md` (Anleitung), `LERNLOG.md` (Fehler + Lösungen), `BACKLOG.md` (Ideen) |
| `js/data/gifts.js` | **Geschenke**: Farbe pro Person, Symbol und Titel pro Geschenk |
| `js/main.js` | Start, Titelbildschirm |
| `js/state.js` | Spielstand (localStorage), Bedingungen und Aktionen |
| `js/engine.js` | Klick → Dialog, Stationen → Belohnung |
| `js/world.js` | Panorama, Scrollen, Hotspots, Elfen-Animation |
| `js/dialog.js` | Dialogfeld mit Porträt und Schreibmaschinen-Text |
| `js/hud.js`, `notebook.js`, `giftboard.js`, `reward.js` | Oberfläche |
| `js/audio.js` | Musik und Soundeffekte (WebAudio), Regler Musik, Effekte und Orte |
| `js/ambient.js`, `js/data/ambient.js` | Ortsgeräusche je Ort (Aufnahmen in `assets/audio/orte/`), weich überblendet |
| `js/admin.js` | Spielleiter-Seite (`?admin`) |
| `js/wach.js` | Bildschirm wach halten, Fokus nach Mausklicks abgeben |
| `post.html`, `js/post.js`, `js/art/postszene.js` | Vorab-Seite fürs Handy (Texte und Zeiten: `js/data/post.js`) |
| `js/sperre.js` | Countdown-Sperre bis Heiligabend (Daten: `js/data/sperre.js`) |
| `print.html`, `js/print.js`, `css/print.css` | Etiketten-Seite: 9 Geschenk-Etiketten auf A4 (gleiche Daten wie die Belohnungskarten) |
| `tools/` | Prüf-Tool `check.mjs`, Browser-Test `smoke.mjs`, Stabilitätstest `stabil.mjs`, Gesamttest `gesamttest.mjs` |
| `js/scenes/intro.js` | Absturz-Intro (Finale-Animation: `js/minigames/abflug.js`) |
| `js/minigames/` | Verzeichnis `index.js`, gemeinsame Bausteine `shared.js`, Rätsel `quiz.js` und je ein Modul pro Minispiel |
| `js/selfcheck.js` | Selbsttest der Daten (Spielleitung) |
| `js/art/` | SVG-Grafik der Orte, Hintergrund, Geschenk-Symbole |
| `assets/svg/sprites.svg` | Figuren, Porträts, Icons |

## Lizenzen
- Schrift „Fredoka“: SIL Open Font License 1.1
- Musik: gemeinfreie Weihnachtslieder (u. a. O Tannenbaum, Stille Nacht, Jingle Bells), live per WebAudio erzeugt
- Ortsgeräusche: Aufnahmen unter CC0 bzw. gemeinfrei (Wind, Kaminfeuer, Stimmengewirr, Kenney „Impact Sounds“), Details in `docs/QUELLEN.md`
- Alle Grafiken sind eigens für dieses Spiel gezeichnet.
