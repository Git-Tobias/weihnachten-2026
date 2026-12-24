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

## Etappe 2: Kapitel 1 (11.12.)
- **Menschen wirkten neben den Elfen zu schlaksig** → Kopf zu klein, Beine zu lang → Köpfe wie `#elf-head` aufgebaut (viewBox -30 -40 60 60), in der Welt aber mit 80 statt 60 skaliert; Körper `#person` mit kurzen Beinen.
- **Drehende Kabelstücke drehten sich um die falsche Mitte** → `transform-origin` bezieht sich bei SVG standardmäßig auf die viewBox → `transform-box: fill-box` + unsichtbares Rechteck in voller Kachelgröße im gedrehten `<g>`.
- **Kabelnetz-Generator konnte abstürzen** → leere Kandidatenliste wurde nicht geprüft → Prüfung am Schleifenanfang, Stresstest mit 300 Netzen.
- **Rennen lief nach dem Sieg im Hintergrund weiter** → alte Schleife wartete noch auf `wait()` → jede Runde bekommt ein eigenes Objekt (`me.over`), die Schleife prüft es nach jedem Warten.
- **Syntaxfehler fiel erst im Browser auf** → `node --check datei.js` vor dem Playwright-Test laufen lassen. **Achtung:** siehe Prüf-Tool unten, `node --check` allein reicht nicht.
- **Weg zum Rathaus öffnete sich erst beim zweiten Gespräch mit Funke** → Freischaltung direkt in `funke_first`. Merke: Jeder Story-Schritt braucht ein sichtbares „!“ oder eine Freischaltung im selben Dialog.
- **Schneemann verdeckte das Teich-Schild** → Platz in beiden Auflösungen per Screenshot prüfen, bevor etwas in der Nähe von Schildern steht.
- **Stationen ohne Geschenk führten zu „Geschenk undefined“** → `completeStation` setzte immer `gift:` → Belohnung nur, wenn `st.gift` gesetzt ist; Selbsttest prüft `gift` nur, wenn vorhanden.
- **Logikrätsel hatte zwei Lösungen** (erster Entwurf „Welcher Elf lügt?“) → jede Variante per Hand/Skript durchzählen, bis genau eine Lösung bleibt.
- **Playwright hing bei Figuren-Klick** → `page.evaluate(() => interact(id))` wartet auf das Dialogende → im Test nicht awaiten (`import(...).then(m => m.interact(id))`).

## Prüf-Tool (11.12.)
- **`node --check datei.js` meldete Syntaxfehler nicht** (Exit 0 bei `const x = ;`) → Node 22 erkennt ES-Module ohne `package.json` automatisch und prüft dann nicht richtig → als Modul prüfen: `node --input-type=module --check < datei.js` (macht `tools/check.mjs`).
- **Selbsttest lief nur im Browser** → `js/selfcheck.js` las Sprites/Hotspots direkt aus dem DOM → `selfcheck(env)` nimmt optional `{ hasSymbol, placed }`; das Tool baut beides aus `sprites.svg` und den `js/art/`-Funktionen.
- **Tippfehler in Bedingungen bleiben still** (`flg:x` ist in `check()` einfach falsch, eine nie gesetzte Flag ebenso) → Tool meldet unbekannte Bedingungen und abgefragte, aber nie gesetzte Flags/Notizen/Orte.
- **`{ if: …, do: [...] }` ohne `goto` führt die Aktionen immer aus** (`dialog.js` wertet `if` nur bei `{ if, goto }` ohne `text` aus) → Tool meldet das als Fehler.
- **Smoke-Test: `waitForFunction(...).jsonValue()` lieferte `true` statt des Spiel-Ergebnisses** → liefert den Wert der Prüf-Funktion → Ergebnis danach mit `page.evaluate(() => window.__mg)` lesen.
- **Minispiele lagen unter dem Titelbild** → Titel-Overlay liegt höher → im Smoke-Test `#title` vorher entfernen.

## Etappe 3: Kapitel 2 (11.12.)
- **„!“ über Funke fehlte nach Kapitel 1** → `attention: '!flag:metFunke'` war nach dem ersten Gespräch für immer aus → Flag `funkeRuft`: wird im Intro und am Kapitelende gesetzt, Funkes Dialog nimmt es wieder weg (`unflag:funkeRuft`). Merke: Jede Figur, die mehrfach neue Aufträge hat, braucht so ein Ruf-Flag.
- **Flag `liedOk` ungenutzt** → Kasimir hat jetzt nach dem Lied-Rätsel einen eigenen Dialog (`kasimir_happy`).
- **„!“ von Hanne überdeckte das Bäckerei-Schild** → Markierung sitzt 34 px über der Figur → Figur vor die Tür gestellt, Schild etwas nach links. Merke: Figuren nicht direkt unter Schildern platzieren, Screenshot in 1440×900 prüfen.
- **Minispiel-Töne gingen in der Musik unter** → `duck(true/false)` in `audio.js` stellt die Musik leiser, solange Gitarre oder Summen laufen.
- **Ganzen Story-Ablauf testen**: Ein Playwright-Skript kann mit einem gespeicherten Spielstand (`localStorage frostwinkel.save.v1`) direkt in ein Kapitel springen, Figuren per `import('./js/engine.js').then(m => m.interact(id))` ansprechen, Antworten per Text wählen und Minispiele lösen. So lief Kapitel 2 komplett durch (beide Auflösungen, keine Konsolenfehler).

## Etappe 4: Kapitel 3 + Finale (11.12.)
- **Tür der Turnhalle war hinter einer Tanne versteckt** → Orte werden von links nach rechts gezeichnet, die Tanne am linken Rand der Werkstatt (nächster Ort) lag über dem rechten Rand des Kinos → Turnhalle schmaler, Tanne der Werkstatt etwas nach rechts. Merke: Die letzten ~60 px eines Ortes können vom Nachbarort überdeckt werden, dort nichts Klickbares hinstellen.
- **W20-Logikrätsel: erster Entwurf hatte eine überflüssige Aussage** → per Skript alle Verteilungen durchgezählt → `tools/lib/puzzles.mjs` prüft jetzt jede Station mit `game: 'wuerfel'`: genau eine Lösung, passt zu `solution`, jede Aussage nötig (sonst Hinweis).
- **Reaktionsspiel (Badminton) im Browser-Test nicht spielbar** → Ball fliegt zufällig → Karte bekommt `data-want` (L/R/U/nichts), solange ein Ball fliegt. Der Test drückt danach die passende Taste.
- **Playwright: START-Knopf „not stable“** → Knopf wippt endlos (`nudge`-Animation) → im Test `click({ force: true })`.
- **Mehrstufige Figur ohne ODER-Bedingungen** → `attention` kennt nur UND → wie bei Funke ein Ruf-Flag (`lotteRuft`): wird gesetzt, wenn Lotte etwas Neues hat (Kapitelstart, nach s1), und erst gelöscht, wenn ihr Teil fertig ist (Platzanweisung). So bleibt das „!“ auch nach „Später“ stehen.
- **Finale ohne Engine-Änderung** → Abflug ist eine Station ohne Geschenk (`game: 'abflug'`), danach `flag:abgeflogen`: Schlitten, Weihnachtsmann und Kasimir verschwinden per `show`, ein Landeplatz-Schild erscheint. `chapter:5` („Frohe Weihnachten!“) ändert den Titel oben links.

## Etappe 5: Feinschliff + Gesamttest (11.12.)
- **Stern vom Dorfbaum saß oben links in der Ecke, und der Baum schluckte Klicks auf Schlitten, Weihnachtsmann und Pixel** → Die CSS-Animation `star-glow` setzt `transform` und überschreibt damit das `transform="translate(…)"`-Attribut des SVG-Elements: Der Stern sprang an den Nullpunkt, die Klickfläche des Baums (aus `getBBox()`) wuchs auf 1145 × 878 px. Fiel nicht auf, weil Tests Figuren per `interact()` ansprechen statt per Klick. Lösung: Position in ein äußeres `<g transform>`, Animation nur am inneren `<g class>`. Merke: **Nie ein SVG-Element mit `transform`-Attribut per CSS-transform animieren.** `tools/check.mjs` meldet das jetzt („CSS-Animation vs. SVG-Position“), `tools/smoke.mjs` meldet übergroße Klickflächen.
- **Gesamttest von Anfang bis Ende** → `node tools/gesamttest.mjs [1440x900] [--shots]` startet ein neues Spiel, folgt nur den „!“-Markierungen, wählt immer die erste Antwort und löst jedes Spiel wirklich (ca. 6 Minuten). Prüft nebenbei per `elementFromPoint`, ob eine Figur verdeckt ist. Ergebnis 11.12.: beide Auflösungen 9/9, Finale, Konsole sauber.
- **Lage-Ticker meldete nach dem Finale noch „Schlitten raucht“** → Ticker-Einträge dürfen `{ text, if }` sein, `hud.js` zeigt nur passende und setzt den Text nur bei Änderung neu (sonst springt das Laufband). Das Prüf-Tool prüft auch diese Bedingungen.
- **„!“ von Bodo verdeckte die Kino-Leuchtschrift** → neues Hotspot-Feld `markAt: [dx, dy]` verschiebt die Markierung.
- **Etiketten-Seite** → `print.html` + `js/print.js` nutzen dieselben Daten (`gifts.js`, `symbols.js`) wie die Belohnungskarte. A4 mit `@page { margin: 0 }` und `print-color-adjust: exact`, sonst fehlen beim Drucken die Farbflächen. Das Prüf-Tool zählt `print.html` als zweiten Einstieg (sonst „verwaist“).

## Feedback Tobi: Ton und Ortsgeräusche (11.12.)
- **Ticker zu schnell, Tempo hing an der Textlänge** → feste 70 s für das ganze Band, mit mehr Meldungen wurde es schneller → Dauer aus `scrollWidth / (115 px/s × Höhe/1080)`, gesetzt nur, wenn sich der Text ändert.
- **Zwei Regler statt einem** → `settings.music` und `settings.sfx` (alte Spielstände mit `volume` werden als Musik übernommen). Stumm (M) schaltet den Master. Ortsgeräusche laufen über einen eigenen Bus am Effekte-Regler.
- **Ortsgeräusche ohne Dateien** → Das Netz hier erlaubt keine Downloads von Geräusch-Archiven, und das Spiel soll ohne große Dateien auskommen → alles per WebAudio aus Rausch-Puffern, Filtern und LFOs (`js/ambient.js`, Daten in `js/data/ambient.js`). Jeder Ort hat eine eigene Lautstärke, die der Scroll-Position folgt (weiche Überblendung). Pegel per AnalyserNode im Browser-Test gemessen (RMS je Ort 0,02–0,04, Spitzen unter 0,2), damit kein Ort heraussticht.
- **Musik leise unter den Geräuschen** → `setMusicLevel()` in `audio.js`; `musicLevel.world` (0,45) bis Kapitel 3, ab dem Finale `musicLevel.finale` (1).

## Feedback Tobi: Rollenrennen (11.12.)
- **Raster im Dual-1-Back sprang: Zeile mit Symbol wurde höher** → `1fr` heißt `minmax(auto, 1fr)`, das SVG mit `height: 70%` gab der Zeile eine Mindesthöhe → `grid-template-rows/columns: repeat(3, minmax(0, 1fr))` und das Symbol `position: absolute; inset: 15%`. Merke: Inhalte, die auftauchen und verschwinden, dürfen die Rastergröße nicht bestimmen.
- **Rolle in der Werkstatt sah unstimmig aus** (Rahmen ohne Unterrohr, Gabel senkrecht, Bildschirm über dem Hinterrad) → Rennrad neu gezeichnet: Rahmen-Dreiecke, Gabel mit Vorlauf, Rennlenker, Hinterrad im Rollentrainer mit Bremsrolle, Vorderrad auf dem Klotz, Bildschirm unter dem Dach, Ventilator davor. Die Fahrer im Rennen haben jetzt Rumpf, Arm und Bein auf dem Pedal.

## Feedback Tobi: Dialoge und Raster (11.12.)
- **Man konnte nicht alle Antworten anhören** → Auswahl war „entweder/oder“: Die vordere Antwort fiel in den Hauptweg durch, die hintere übersprang sie → `dialog.js` erkennt Fragerunden (`questionRound`): Nebenfragen führen zurück zur Auswahl, offene Nebenfragen wandern zur nächsten Auswahl bzw. ans Dialogende („Alles klar, weiter.“). Zwei Dialoge (Kasimir, Bodo) hatten ein `goto` am Ende der Nebenfrage und wurden dafür umgebaut. 13 neue witzige Nebenfragen.
- **Henks Pössl-Rätsel („fängt mit P an, hinten zwei S“) passte nicht** → ersetzt durch einen Satz über das Leben im Kastenwagen (Socken in der Schublade). Merke: Insider anspielen, nicht als Rätsel verstecken.
- **Raster im Rollenrennen sah nach App aus** → als verschneite Holzfassade mit 9 Fenstern gestaltet, ein Symbol = Fenster geht warm an (Farben aus der Welt: Holz #6b4a36/#a0663f, Fensterlicht #ffd66b).

## Feedback Tobi: Insider und Notizbuch (11.12.)
- **X zum Schließen scrollte im Notizbuch mit** → das ganze `.panel` war der Scroll-Container, das X saß darin → `.panel` ist jetzt `overflow: hidden` + Flex-Spalte, nur `.nb-list`/`.board-grid` scrollen. Merke: Bedienelemente nie in denselben Container wie langen Inhalt legen, der scrollt.
- **Neue Insider** (Bereitschaftsdienst, LAN-Partys, „Seid ihr versorgt?“, viele Bücher gleichzeitig, Brettspiele mit Wein) als Nebenfragen, Nebenfiguren-Sprüche und Ticker-Zeilen eingebaut, nicht als Pflicht-Rätsel. Übersicht, wo welcher Insider vorkommt: `docs/INSIDER.md` (bei neuen Insidern dort eintragen).
- Bei 5 Antworten bricht die Auswahl in zwei Reihen um (Hanne) → geprüft, sieht ordentlich aus; mehr als 5 Antworten pro Auswahl vermeiden.

- **Glocken-Simon (b1): nichts zu hören, nichts klickbar** → über die Spielleitung (▶ b1) vom Titelbild aus gestartet: Das Titelbild (z-index 70) lag über dem Minispiel (55), „Los geht’s“ war nicht erreichbar, also auch kein Ton. Der Smoke-Test hatte das Titelbild vorher per Skript entfernt und konnte es nicht sehen → Spielleitung räumt jetzt die Bühne (`admin:stage`: Titelbild zu, Intro überspringen, Ton an). `tools/smoke.mjs` startet eine Station vom Titelbild aus und prüft bei jedem Minispiel per `elementFromPoint`, ob „Später“ und die Knöpfe obenauf liegen. Merke: Tests sollen den Weg gehen, den ein Mensch klickt, nicht Hindernisse wegskripten.
- **Memory: Paar blitzte kurz weg** → `.mm-card.done .mm-front` bekam die Animation `pop` (scale), die das feste `transform: rotateY(180deg)` der Vorderseite ersetzte: Vorderseite zeigte kurz ihre Rückseite (unsichtbar) → Hüpfer jetzt an `.mm-card` mit eigenen Keyframes. `tools/lib/css.mjs` meldet diese Falle jetzt auch für reines CSS (festes transform + Animation mit transform am selben Element).

## Feedback Tobi: Ortsgeräusche nervig (11.12.)
- **Erzeugte Geräusche (Rauschen, Piepen, Eule per Oszillator) klangen künstlich und liefen zu dicht** → ersetzt durch echte Aufnahmen (CC0/gemeinfrei, `docs/QUELLEN.md`): Wind, Kaminfeuer, Stimmengewirr aus der App Blanket (Lizenz je Datei in deren `SOUNDS_LICENSING.md`), Einzelgeräusche aus Kenneys „Impact Sounds“ (CC0). freesound.org und kenney.nl sind hier nicht erreichbar, GitHub-Spiegel schon. Moodist verworfen: keine Lizenzangabe je Datei (teils Pixabay-Lizenz).
- **Weniger ist mehr** → überall nur Wind leise (`base`), je Ort höchstens eine Schicht, Einzelgeräusche alle 20–80 s und nie in Dialogen/Minispielen. Das Prüf-Tool verlangt `every` ≥ 5 s.
- **Eigener Regler „Orte“** (`settings.amb`, 35 %), Musik in der Welt von 45 % auf 75 % angehoben. Gemessen: RMS je Ort 0,004–0,009 bei Standard (vorher 0,016–0,04).
- **Nahtlose Schleifen aus MP3** → MP3 hat am Anfang/Ende Stille-Polster, das knackt beim Loopen → `seamless()` in `js/ambient.js` schneidet die Stille ab und blendet die letzte Sekunde in den Anfang über. MP3 statt Ogg, weil Safari Ogg nicht überall dekodiert.

## Gesamtprüfung mit frischem Blick (12.12.)
- **Rennrad am Kastenwagen schwebte und überdeckte das Teich-Schild** → Rad ohne Sattel/Lenker, Räder 20 px über dem Boden, Gruppe ragte über den Ortsrand → neues Rennrad als Baustein `roadBike()` in `js/art/loc-east.js` (Rahmen-Dreiecke, Rennlenker, Kette, Helm am Lenker), steht mit Schatten vor dem Wagen; am Heck ein leerer Fahrradträger, damit Henks „das Rennrad fährt hinten mit“ stimmt. Merke: Fahrzeuge und Figuren auf die Bodenlinie stellen (etwas tiefer = weiter vorn) und den Ortsrand frei lassen.
- **Kasimir stand im Finale gleichzeitig am Waldrand und vor dem Schlitten** → Dialog sagte „trottet heran“, die Welt zeigte ihn weiter im Wald (mit „hat keine Lust zu fliegen“) → Waldrand-Kasimir `show: '!flag:finaleBereit'`, neuer Hotspot `kasimir_start` vor dem Schlitten. Merke: Wenn ein Dialog eine Figur umziehen lässt, muss die Welt mitziehen (`show` an beiden Orten).
- **Kleine Widersprüche im Text**: Server heißt „Rudolf wegen der roten Lampe“, das Objekt zeigte eine grüne → angeglichen. Tilda sagt „der Wohnwagen steht schief“ → steht jetzt schief. Merke: Bei Story-Prüfung jede Behauptung über die Grafik einmal im Bild nachsehen.
- **Minispiel-Feinheiten**: Zahlenschloss nahm nach dem Öffnen noch Ziffern an (Tastatur) · Glocken-Simon ließ die Knöpfe nach einem Fehler klickbar wirken · Wechselgeld zeigte Tipps rot, wenn vorher ein Fehler war · Filmriss begann bei der 2. Fehlermeldung · Rätsel-Vorlage „Welcher Elf lügt?“ fragte nach dem Täter, der nicht eindeutig war → alles behoben. Freitext-Rätsel können jetzt `contains: ['rudolf']` haben: Jede Antwort mit dem Wort zählt („Rudolph mit der roten Nase“).
- **Prüf-Tool kennt jetzt mehr Rätsel-Fehler** (`tools/lib/puzzles.mjs`): Buchstabensalat muss genau die Buchstaben einer Antwort haben, Lösungstext muss eine erlaubte Antwort enthalten, `correct` muss auf eine Option zeigen, Wechselgeld geht mit der Kasse auf (Preise in 10-Cent-Schritten, höchstens 14 Münzen), Filmriss ohne doppelte Antworten.
- **Leistung: Welt ruckelte (im Test ~30 Bilder/s bei 2× Pixeldichte)** → Ursachen: 318 CSS-Animationen liefen in allen zehn Orten, auch weit außerhalb des Bildes; hinter Minispielen rechnete der Weichzeichner (`backdrop-filter`) jedes Frame neu, weil Welt und Schnee weiterliefen; der Schnee-Canvas hatte bei 2× Pixeldichte die vierfache Fläche. Lösung: `world.js` setzt `.loc.idle` für Orte außerhalb des Bildes (Animationen pausieren, Läufer/Eisläufer werden nicht bewegt), `ui.js` setzt `body.veiled`, solange ein Vollbild-Overlay offen ist (Welt + Schnee ruhen, Dialoge zählen nicht), Schnee in CSS-Pixeln. Ergebnis (Playwright, 1920×1080, 2×): Welt 30 → 60 Bilder/s, lange Frames 116 → unter 15 in 5 s, Rechenzeit hinter Minispielen 165 → 36 ms/s. `tools/smoke.mjs` prüft beides. Merke: Neue Daueranimationen in der Welt immer in einen `.loc`-Ort legen, dann pausieren sie automatisch.

## Sperre bis Heiligabend (20.12.)
- **Tobi: Spiel soll vor dem 24.12. nicht nutzbar sein, außer zum Testen** → `js/sperre.js` zeigt vor `ab` (Ortszeit) eine Sperrseite mit Countdown statt des Titelbilds; `boot()` wartet auf `gate()`. Durchlass mit `?admin` oder Passwort (Hash in `js/data/sperre.js`, Freigabe als eigener localStorage-Schlüssel, damit „Neu beginnen“ ihn nicht löscht).
- **Tests wären ab jetzt an der Sperre hängengeblieben** (`gesamttest.mjs` lädt ohne `?admin` und löscht localStorage) → Freigabe per `page.addInitScript`, das läuft bei jedem Laden vor dem Spiel. Die Sperre selbst testet `smoke.mjs` mit `page.clock` (Uhr auf vor/nach dem Termin stellen, Countdown ablaufen lassen). Merke: Datumsabhängiges immer mit gestellter Uhr testen, nie mit dem echten Datum.
- **Eigene Rechenprobe im Test war falsch** (4 Tage − 1:02:03 = 3 T 22:57:57, nicht 22:58:57) → Erwartungswerte im Test nachrechnen, bevor man dem Code misstraut.

## Komplettprüfung vor Heiligabend (23.12.)
- **Echte Sackgasse: Neuladen, während die Belohnungskarte offen ist** (also genau beim Auspacken; Akku leer, F5, Tab zu) → das Geschenk war gespeichert, Freischaltung und Folge-Dialog (`done`, `after`) aber noch nicht. Nach m1 blieb die Werkstatt für immer zu → `completeStation` merkt sich die Station in `state.pending`, „Weiterspielen“ holt mit `engine.resume()` Karte, Freischaltung und Dialog nach. Merke: Alles, was mehrere Schritte hat, braucht einen gespeicherten Zwischenstand.
- **Halb geführte Gespräche wurden gespeichert** → `do`-Aktionen schreiben sofort; nach dem Neuladen war z. B. das „!“ weg, der neue Ort aber noch zu → `holdSave()`/`releaseSave()` in `state.js`: Während eines Dialogs wird nicht gespeichert, danach alles auf einmal. Neu geladen heißt dann: Figur einfach noch einmal ansprechen.
- **Leertaste blätterte hinter dem offenen Notizbuch den Dialog weiter; Notizbuch und Tafel lagen unter dem Dialog** → Dialog-Tasten prüfen `isVeiled()`, `#notebook, #giftboard` haben `z-index: 52`. Gehaltene Tasten (`e.repeat`) zählen nicht mehr.
- **Nach einem Mausklick löste die Leertaste den zuletzt geklickten Knopf aus, Pfeiltasten verstellten den Lautstärkeregler** → der Fokus bleibt nach dem Klick auf dem Element → `js/wach.js` nimmt ihn nach Mausklicks weg (Tastaturbedienung bleibt).
- **„Neu beginnen“ oder Spielleitung mitten im Gespräch: zwei Dialoge schrieben in dasselbe Feld** → `dialog.cancel()` beendet den laufenden sauber.
- **Beschädigter Spielstand verhinderte den Start, zweiter Tab überschrieb den ersten** → `clean()` ersetzt falsche Felder durch Startwerte; `storage`-Ereignis übernimmt Änderungen aus dem anderen Tab (z. B. Spielleitung neben dem Spiel).
- **Fehlte eine Spieldatei, stand für immer „Frostwinkel lädt …“ da** → `ladeFehler` in `index.html` (ohne Modul, greift auch bei Importfehlern) zeigt Meldung und Knopf „Noch mal laden“. Minispiel-Module werden 1,5 s nach dem Start alle geladen: Danach läuft das Spiel ohne Internet weiter.
- **Wischen mit dem Touchpad am Weltrand konnte „Zurück“ im Browser auslösen** → `overscroll-behavior: none`. **Bildschirm ging beim Auspacken aus** → Wake Lock in `js/wach.js`.
- **Quatsch-Elfen fingen Klicks auf Lotte, Zipfel und Bodo ab** → `hotspotAt()` in `world.js`: Liegt eine `cycle`-Figur obenauf, gewinnt die Figur dahinter mit „!“.
- **Auf flachen Fenstern (Laptop mit 125 % Skalierung, ca. 1536×730) ragten Karten über den Rand** → kompaktes Layout ab `max-height: 780px`, `.mg-card` höchstens 94vh und scrollbar. Merke: Nicht nur 1920×1080 und 1440×900 prüfen, sondern auch die Fensterhöhe mit Browserleiste.
- **Texte**: Der Absturz ist am selben Abend (17:42), zwei Stellen sagten „heute Nacht“, Henk sagte „gestern“ → angeglichen. „Markuss Farbe“ → „Markus’ Farbe“ (Genitiv nach s). Bei zwei Fünfer-Auswahlen stand die richtige Antwort allein in der zweiten Reihe und fiel auf → Reihenfolge geändert, 5 Antworten stehen jetzt 3 + 2.
- **Leistung**: Gemessen per CDP (`TaskDuration` je Bild), denn Bilder/s schwanken hier ohne Grafikkarte stark. Teuerster Einzelposten ist der Schnee → vier Ebenen mit je einem Pfad statt 220 Zeichenaufrufen. Orte außerhalb des Bildes sind jetzt ganz unsichtbar (`visibility: hidden`), Kamera schreibt nur bei Bewegung, Musikleiste ohne Weichzeichner. Ergebnis: rund 10 % weniger Rechenzeit je Bild, am Teich deutlich mehr Bilder/s. Bildvergleich mit und ohne `.idle` an 27 Scrollpositionen je Auflösung: nichts ploppt auf.
- **Neu: `tools/stabil.mjs`** prüft all das (Neuladen, Notizbuch im Gespräch, zweiter Tab, kaputter Spielstand, fehlende Datei, offline, drei Fenstergrößen). Mit dem alten Code schlugen alle sechs Szenen fehl. Merke: Eine Animation beim Öffnen kann beim Messen „zu breit“ melden → im Test Animationen erst beenden (`getAnimations()` → `finish()`).

## Fünf Erweiterungen (23.12.)
- **Kamerafahrt zum neuen Ort** (`world.js`): `unlock:` merkt sich den Ort, die Fahrt beginnt erst, wenn 0,4 s lang kein Gespräch oder Fenster offen ist (nach dem Dialog startet oft gleich ein Rätsel). Der Schleier hebt sich erst bei der Ankunft (`.loc.fresh`). Die Fahrt sperrt bewusst nichts: Ziehen, Mausrad, Pfeiltasten und Ortsleiste brechen sie ab. Merke: Automatische Bewegungen nie über ein Modal absichern, sonst hängt bei einem Fehler das ganze Spiel.
- **Kamerafahrt dauerte bei wenig Bildern pro Sekunde viel zu lang** → `dt` in der Weltschleife ist auf 0,05 s gedeckelt → die Fahrt rechnet mit echter Zeit (Deckel 0,25 s).
- **Playwright: `waitForFunction(() => import(…).then(…))` war sofort fertig** → ein Promise gilt als „wahr“ → auf etwas im DOM warten (hier `.loc.fresh`), keine Promises in `waitForFunction`.
- **Leerlauf-Hinweis** (`js/leerlauf.js`): zählt nur, solange die Welt frei zu sehen ist, und beginnt bei jedem `change` neu. Beim Auspacken läuft die Uhr also nicht. Im Test den Sekundentakt per `addInitScript` beschleunigen statt `page.clock.runFor(120000)` (rechnet jedes Bild nach, dauert über eine Minute).
- **Winkende Figuren hatten drei Arme** (Vorüberlegung) → Arme in `#person` und `#elf` und Kasimirs Beine sind einzeln ausblendbar: `style="--arm-r:none"` am `<use>`. CSS-Variablen wirken durch verschachtelte `<use>` hindurch, auch bei `display:var(--arm-r,inline)`.
- **Untertitel lag im Abflug auf den Dorfbewohnern** → im Finale oben statt unten. Bei 16:10 schneidet `slice` links und rechts je 96 Einheiten ab: Wichtiges zwischen x = 100 und 1820 halten.
- **Brettspiel-Rätsel**: Aufbau per Skript gesucht (genau eine Reihenfolge führt ans Ziel, Bach und Seilbahn sind beide nötig). `tools/check.mjs` zählt bei jeder Änderung nach.
- **Rekorde** stehen in `state.records` und werden nur im echten Spiel geschrieben, nicht bei „Stationen testen“ (`opts.test`).

## Startzeit 17 Uhr und Post aus Frostwinkel (23.12.)
- **Spielstart 17 Uhr, Intro sagte „17:42 Uhr“** → die Familie hätte einen Absturz gespielt, der erst noch kommt → Absturz auf 16:42 Uhr. `tools/lib/post.mjs` vergleicht jetzt alle Uhrzeiten. Merke: Echte Startzeit und Story-Uhrzeit zusammen ändern.
- **Sperrseite sprach vor dem Absturz schon von Schlittenteilen** → verriet die Pointe → Text spielt jetzt vor dem Absturz (Festkomitee statt Krisenstab).
- **Spiel-Link am Handy zeigte nur „Browserfenster größer machen“** → Weiche in `index.html` auf `post.html` (nur Touch-Geräte, `?admin` nicht).
- **Fußleiste verdeckte am Handy die vordere Elfenreihe** → Höhe der Leiste ist fest in Pixeln, die Szene skaliert → Ausschnitt der Szene aus der Lage der Leiste berechnen (`groesse()` in `js/post.js`).
- **Lange Aufgabenliste: „Zurück ins Dorf“ lag unter dem Bildschirmrand, Scrollen ging nicht** → `max-height: 100%` begrenzt nichts, wenn die Grid-Zeile mit dem Inhalt mitwächst → `grid-template: minmax(0, 1fr) / minmax(0, 1fr)`.

## Gezielter Test einen Tag vorher (23.12.)
- **Klick auf Elf Funke, das allererste „!“, meldete „Bäckerei Zuckerguss: noch abgesperrt“** → Der Schleier gesperrter Orte ragt 40 Einheiten in den Nachbarort und lag über Funkes rechter Hälfte → `hotspotAt()` in `world.js` entscheidet nach der Position, in welchem Ort man klickt, nicht nach dem obersten Element.
- **Klick auf Pixel öffnete meist das Ortsschild** (nur 22 % der Figur trafen) → Die unsichtbare Trefferfläche des Schilds (Figur + 10 px, als Rechteck) lag über ihr → Gezeichnetes geht vor, Trefferflächen (`.hit`) zählen erst danach.
- **Klick auf das gelbe „!“ selbst tat nichts** (`pointer-events: none`) → zählt jetzt zur Figur, mit etwas Rand, weil es hüpft.
- Merke: Alle drei fielen nicht auf, weil Tests Figuren per `interact()` ansprachen und der Gesamttest Verdecktes nur als Hinweis meldete („Mittelpunkt trifft …“). Hinweise ernst nehmen. `tools/stabil.mjs` prüft jetzt ein Klick-Raster über Funke und Pixel.
- **Textwidersprüche**: Henk wollte erst „im Frühling“, dann „morgen“ und zugleich „noch ein paar Tage“ bleiben · Abflug „kurz vor Mitternacht“, obwohl um 17 Uhr gestartet wird · Sperrseite sprach nach 16:42 Uhr noch von Vorbereitungen, die Handy-Seite schon vom Rumms · Rennrad-Halterung innen und Fahrradträger außen · Krisenstab gab nach seiner Auflösung noch Meldungen im Ticker heraus · „Habt ihr“ und „Haben Sie“ gemischt beim Bürgermeister · Eis-Prüftrupp fragte nach dem Lügner, die Antworten sind Wege → alles angeglichen.
- **Neu: `tools/zufall.mjs`** (zufällige Reihenfolge, Antworten, „Später“, Neuladen, echte Mausklicks) und **`tools/fehlversuche.mjs`** (jedes Spiel absichtlich schlecht, alle Tipps und Erleichterungen).

## Start auf 19 Uhr verschoben (24.12.)
- **Wer den Brief schon gelesen hatte, hätte die neue Uhrzeit leicht übersehen** (der Umschlag kommt nur einmal) → der Merker „gelesen“ hängt jetzt an der Startzeit aus `sperre.js`: Nach jeder Verschiebung kommt der Umschlag wieder.
- **Handy-Tests hatten feste Uhrzeiten** → `um(Sekunden)` in `tools/lib/post.mjs` rechnet ab der Startzeit. Verschieben heißt jetzt: `ab`, `ueberflug` und die Texte ändern, `check.mjs` meldet, was vergessen wurde.
- **Beim Lesen aller Dialoge am Stück gefunden**: Kasimir summte „seit Stunden“, obwohl er erst seit 18:42 Uhr da ist · Lotte sagte „Die Premiere läuft“, während alle Gäste draußen im Dorf stehen → Filmpause. Merke: Wer im Dialog woanders ist, darf nicht gleichzeitig in der Welt stehen.
- **`fehlversuche.mjs` brach bei `k1_brett` manchmal mit Timeout ab, obwohl das Spiel gewonnen war** → im 8-fachen Zeitraffer steht die Erfolgskarte nur ca. 240 ms da, der Test hat sie verpasst → auf das Ergebnis (`window.__ok`) warten statt auf `.solved`.
- **`zufall.mjs` meldete selten „Von Hütte zu Hütte endet nach der Lösung nicht“** → unter Last (3 Bilder/s ohne Grafikkarte) kam der Klick auf „Lösung ausspielen“ nie an, und der Test hat das verschluckt → Klick mit `force` und Wiederholung. Merke: Vor einer Fehlersuche im Spiel prüfen, ob der Klick des Tests überhaupt ankam.

## Prüfroutine vor jedem Push
0. **`node tools/check.mjs`, `node tools/smoke.mjs --shots` und `node tools/stabil.mjs`** müssen `ERGEBNIS: OK` zeigen (Details: `docs/ERWEITERN.md` → Prüf-Tool).
1. Lokal `python3 -m http.server`, mit Playwright bei 1920×1080 und 1440×900 durchklicken (Intro → Dialoge → Panels).
2. `?admin` → Selbsttest muss „Alles in Ordnung“ (Hinweise zu Platzhaltern sind ok) zeigen.
3. Konsole frei von Fehlern.
3a. Nach Änderungen an Story, Dialogen oder Minispielen: `node tools/zufall.mjs` und `node tools/fehlversuche.mjs`.
4. Neue Stationen einzeln starten (Spielleitung ▶ oder `runStation('m1')`), Screenshots in 1920×1080 und 1440×900.
5. Kurzes Review des neuen Codes auf Bugs und doppelten Code. Gefundene Fehler hier eintragen.
