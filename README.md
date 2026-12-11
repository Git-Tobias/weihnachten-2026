# Frostwinkel – Notlandung an Heiligabend

Ein Browser-Spiel für Heiligabend 2026: Markus, Bettina und Steffen erspielen sich in der verschneiten Dorfwelt
Frostwinkel ihre 9 Geschenke. Reines HTML/CSS/JavaScript, ohne Build-Schritt, veröffentlicht über GitHub Pages.

## Spielen
- Online über GitHub Pages: `https://git-tobias.github.io/weihnachten-2026/`
- Spielleitung (Kapitel springen, Orte/Geschenke freischalten, Reset): URL mit `?admin` aufrufen.
- Lokal testen: im Ordner `python3 -m http.server` starten und `http://localhost:8000` öffnen
  (ES-Module funktionieren nicht per Doppelklick auf `index.html`).

## Steuerung
- Welt ziehen, Pfeiltasten / A–D oder Mausrad zum Scrollen, Ortsleiste unten zum Springen
- Figuren mit „!“ anklicken; im Dialog Leertaste/Enter = weiter, 1–4 = Antwort wählen
- N = Notizbuch, G = Geschenke-Tafel, M = Ton an/aus, Esc = schließen

## Aufbau
| Pfad | Inhalt |
|---|---|
| `js/data/story.js` | **Alle Texte**: Figuren, Kapitel, Orte, Notizbuch, Dialoge, Stationen, Lage-Ticker |
| `js/data/gifts.js` | **Geschenke**: Farbe pro Person, Symbol und Titel pro Geschenk |
| `js/main.js` | Start, Titelbildschirm |
| `js/state.js` | Spielstand (localStorage), Bedingungen und Aktionen |
| `js/engine.js` | Klick → Dialog, Stationen → Belohnung |
| `js/world.js` | Panorama, Scrollen, Hotspots, Elfen-Animation |
| `js/dialog.js` | Dialogfeld mit Porträt und Schreibmaschinen-Text |
| `js/hud.js`, `notebook.js`, `giftboard.js`, `reward.js` | Oberfläche |
| `js/audio.js` | Musik und Soundeffekte (WebAudio) |
| `js/admin.js` | Spielleiter-Seite (`?admin`) |
| `js/scenes/intro.js` | Absturz-Intro |
| `js/minigames/` | Ein Modul pro Rätsel/Minispiel (`start(host, opts) → true/false`) |
| `js/art/` | SVG-Grafik der Orte, Hintergrund, Geschenk-Symbole |
| `assets/svg/sprites.svg` | Figuren, Porträts, Icons |

## Lizenzen
- Schrift „Fredoka“: SIL Open Font License 1.1
- Musik: „O Tannenbaum“ (Volkslied, gemeinfrei), live per WebAudio erzeugt
- Alle Grafiken sind eigens für dieses Spiel gezeichnet.
