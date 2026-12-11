# Lernlog: Fehler und Lösungen

Jeder Eintrag: **Problem → Ursache → Lösung**. Vor neuen Etappen lesen, nach jedem gelösten Problem ergänzen.

## Etappe 1 (11.12.)
- **Figur ließ sich manchmal nicht anklicken** → Klick traf die Lücke zwischen „!“-Markierung und Figur → `world.js` legt hinter jeden Hotspot eine unsichtbare Trefferfläche (BBox + 10).
- **Klick nach Ziehen landete am falschen Objekt** → Pointer-Capture leitet das Ziel um → Ziel beim Loslassen mit `document.elementFromPoint` neu bestimmen.
- **Welt-SVG hatte falsche Breite** → `width:auto` bei Inline-SVG unzuverlässig → Breite/Höhe beim Resize aus der viewBox berechnen.
- **Sprites unsichtbar/Verläufe kaputt** → SVG in `display:none` rendert in Chrome keine Gradients → Sprite-Container mit 0×0 und `overflow:hidden` statt `hidden`.
- **Konsole: 404 auf music.mp3** → HEAD-Anfrage auf eine nicht vorhandene Datei → Dateien nur laden, wenn sie in der Playlist stehen.
- **Ziehen schoss zu weit** → Trägheit aus großen Mausschritten → Geschwindigkeit auf ±30 px/Frame begrenzt.
- **Ortsleiste hinkte hinterher** → Prüfung nur alle 60 Frames → alle 10 Frames.
- **GitHub Pages lässt sich nicht per API einschalten** (Proxy blockiert) → Tobi schaltet Pages selbst ein (Settings → Pages → main / root).

## Nach Feedback (11.12.)
- **Bart ging nicht ins Gesicht über, Ohren/Hände schwebten** → Figuren aus losen Einzelteilen ohne Überlappung → Köpfe als wiederverwendbare Symbole (`#santa-head`, `#elf-head`); Bart als ein Haar-Hintergrund, über den das Gesicht gelegt wird; Ohren/Arme setzen *im* Kopf/Körper an.
- **CSS-Variablen in `<use>` wirkten nicht** → Präsentationsattribute (`fill="var(…)"`) unterstützen kein `var()` → `style="fill:var(--hat,#d94b3d)"` verwenden.
- **Musik zu eintönig** → ein Lied in Dauerschleife → Playlist mit 7 gemeinfreien Liedern, zufällige Reihenfolge, jede Runde mit anderem Klang, automatische Begleitakkorde, Knopf „Nächstes Lied“.

## Prüfroutine vor jedem Push
1. Lokal `python3 -m http.server`, mit Playwright bei 1920×1080 und 1440×900 durchklicken (Intro → Dialoge → Panels).
2. `?admin` → Selbsttest muss „Alles in Ordnung“ (Hinweise zu Platzhaltern sind ok) zeigen.
3. Konsole frei von Fehlern.
