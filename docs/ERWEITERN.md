# Frostwinkel erweitern

Alles Inhaltliche steht in **Verzeichnissen** unter `js/data/`. Spiel-Logik muss man dafür nicht anfassen.
Nach jeder Änderung: Spiel mit `?admin` öffnen → **Spielleitung → Selbsttest → Jetzt prüfen**.
Der Selbsttest findet fehlende Dialoge, Figuren, Orte, Sprungziele, Rätsel und Noten.

| Was | Datei | Kurz |
|---|---|---|
| Figur | `js/data/characters.js` + Porträt in `assets/svg/sprites.svg` | Name, Porträt, Welt-Sprite |
| Ort | `js/data/locations.js` + Zeichenfunktion in `js/art/loc-*.js` | erscheint automatisch in Welt + Ortsleiste |
| Klickbares Objekt | `hotspots` in `js/data/story.js` + `hs('id', …)` in `js/art/` | Label, „!“-Bedingung, Dialog-Liste |
| Dialog | `dialogs` in `js/data/story.js` | Zeilen mit `who`, `text`, `choices`, `do` |
| Notizbuch-Eintrag | `notes` in `js/data/story.js` | per Aktion `note:id` |
| Rätsel | `js/data/puzzles.js` | Freitext oder Auswahl, 3 Tipps + Lösung |
| Minispiel | Datei in `js/minigames/` + Eintrag in `js/minigames/index.js` | `start(host, opts) → true/false` |
| Station (= 1 Geschenk) | `stations` in `js/data/story.js` | verbindet Geschenk mit Rätsel/Minispiel |
| Lied | `js/data/music.js` | Noten als Text oder echte Datei |
| Geschenk-Etikett | `js/data/gifts.js` | Symbol, Titel, Farbe je Person |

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
