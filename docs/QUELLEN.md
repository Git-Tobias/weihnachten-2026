# Quellen und Lizenzen der Aufnahmen

Alle Ortsgeräusche liegen in `assets/audio/orte/` (MP3, mono). Sie sind gemeinfrei (CC0 / Public Domain).
Eine Namensnennung ist nicht nötig, wir nennen die Urheber trotzdem gern.
Bearbeitung für das Spiel: Lautheit angeglichen, auf mono gerechnet, als MP3 gespeichert. Das Feuer wurde auf 16 s gekürzt.
Die nahtlose Schleife entsteht erst beim Abspielen (`js/ambient.js`, Überblendung von Ende und Anfang).

| Datei | Was | Urheber | Lizenz | Herkunft |
| --- | --- | --- | --- | --- |
| `wind.mp3` | Wind (Teppich überall, im Wald zusätzlich tief) | felix.blume, bearbeitet von Porrumentzio | CC0 1.0 | freesound.org/people/felix.blume/sounds/217506 über die App Blanket (github.com/rafaelmardojai/blanket, `SOUNDS_LICENSING.md`) |
| `feuer.mp3` | Kaminfeuer (Ofen der Bäckerei, glimmendes Wrack) | ezwa | Public Domain | soundbible.com/1543-Fireplace.html über Blanket |
| `stimmen.mp3` | Stimmengewirr (Markt, Kino) | stephan | Public Domain | soundbible.com/1664-Restaurant-Ambiance.html über Blanket |
| `schnee-0…4.mp3` | Schritte im Schnee | Kenney (kenney.nl), Paket „Impact Sounds“ 1.0 | CC0 1.0 | kenney.nl/assets/impact-sounds (`footstep_snow_*`) |
| `glocke-0…1.mp3` | Glocke (Glockenturm, langsamer abgespielt + Hall) | Kenney, „Impact Sounds“ | CC0 1.0 | `impactBell_heavy_*` |
| `glas-0…2.mp3` | Gläser/Tassen (Markt, Bäckerei) | Kenney, „Impact Sounds“ | CC0 1.0 | `impactGlass_light_*` |
| `metall-0…2.mp3` | Werkzeug (Werkstatt), Blech am Wrack | Kenney, „Impact Sounds“ | CC0 1.0 | `impactMetal_light_*` |
| `holz-0…2.mp3` | Holz (Henk am Campingplatz) | Kenney, „Impact Sounds“ | CC0 1.0 | `impactWood_light_*` |

Neue Aufnahme: Datei nach `assets/audio/orte/`, Eintrag in `sounds` in `js/data/ambient.js` und hier eine Zeile
mit Quelle und Lizenz. `node tools/check.mjs` meldet Dateien ohne Eintrag in dieser Liste.
Nur CC0 oder gemeinfrei verwenden (keine „Pixabay-Lizenz“, kein CC BY-SA), dann gibt es keine Pflichten.
