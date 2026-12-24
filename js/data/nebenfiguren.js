// ─────────────────────────────────────────────────────────────────────────────
//  NEBENFIGUREN: Leute im Dorf, die nur Quatsch erzählen und nichts zur Story beitragen.
//  Jeder Klick spielt den nächsten Spruch (der Zähler steht im Spielstand, danach geht es von vorn los).
//    name/portrait: wie in characters.js · label: Name beim Darüberfahren
//    sprueche: Liste; ein Spruch ist ein Text oder eine Liste von Texten (mehrere Sprechblasen)
//  Platziert werden sie in js/art/ mit hs('id', …) oder elfHs('id', …) (laufender Elf).
//  Neue Nebenfigur = Eintrag hier + Platz in js/art/ (+ Porträt in sprites.svg).
// ─────────────────────────────────────────────────────────────────────────────

export const nebenfiguren = {
  elf_schraube: {
    name: 'Elf Schraube', portrait: 'p-schraube', label: 'Elf Schraube',
    sprueche: [
      'Ich trage dieses Paket seit drei Stunden im Kreis. Niemand hat gesagt, wohin. Ich habe auch nicht gefragt.',
      'Wusstet ihr, dass Rentiere im Winter blaue Augen bekommen? Klingt ausgedacht. Ist aber wahr. Im Gegensatz zu allem anderen, was ich heute erzählt habe.',
      ['Ich habe mal versucht, mich selbst als Geschenk einzupacken.', 'Es war dunkel. Es war eng. Ich empfehle es nicht.'],
      'Falls jemand fragt: Ich war das nicht mit dem Kirchturm. Ich war beim Paket.',
    ],
  },
  elf_kruemel: {
    name: 'Elf Krümel', portrait: 'p-kruemel', label: 'Elf Krümel',
    sprueche: [
      'Der Krisenstab hat mich zum Beauftragten für Stimmung ernannt. Ich messe sie mit einem Fieberthermometer. Aktuell: 37,2. Leicht festlich.',
      'Probiert unseren neuen Glühwein! Geschmacksrichtung Lebkuchen-Gurke. Ein Experiment. Bisher ohne Freiwillige.',
      'Ich zähle Schneeflocken. Ich bin bei 4.711. Nein, 4.712. Jetzt habt ihr mich rausgebracht. Also wieder von vorn: eins …',
      'Psst. Wenn man dem Dorfbaum leise etwas vorsummt, flackern die Lichter im Takt. Oder es ist ein Wackelkontakt. Eins von beiden.',
      ['Heute Abend ist Spieleabend im Krisenstab-Zelt. Brettspiel und ein Gläschen Wein.', 'Letztes Jahr hat der Streit um die Regeln bis Ostern gedauert.'],
    ],
  },
  elf_bolzen: {
    name: 'Elf Bolzen', portrait: 'p-bolzen', label: 'Elf Bolzen (Wache)',
    sprueche: [
      'Ich bewache diese Warnbake. Warum? Damit sie niemanden warnt, ohne dass ich Bescheid weiß.',
      ['Halt! Wer da?', '… Ach so, ihr. Weitergehen, hier gibt es nichts zu sehen. Außer der Bake. Die ist sehr sehenswert.'],
      'Meine Schicht endet am 6. Januar. Oder wenn das Blinklicht ausgeht. Ich hoffe auf das Blinklicht.',
      'Der Bürgermeister sagt jeden Morgen seinem Drucker Guten Tag. Der Drucker antwortet nie. Ich finde das unhöflich. Vom Drucker.',
    ],
  },
  elf_loetzinn: {
    name: 'Elf Lötzinn', portrait: 'p-loetzinn', label: 'Elf Lötzinn',
    sprueche: [
      'Tilda hat mir erklärt, was ein Kondensator ist. Seitdem nicke ich einfach bei allem.',
      'Ich habe einen Toaster gebaut, der Plätzchen toastet. Niemand wollte das. Ich auch nicht. Aber jetzt ist er da.',
      'Vorsicht, diese Schraube hat Linksgewinde. Wie ich. Ich weiß nicht, was das bei mir bedeutet, aber es fühlt sich richtig an.',
      'Wenn man das Rad schneller dreht, leuchtet die Glühbirne. Wenn man es noch schneller dreht, leuchtet Tilda. Vor Freude oder vor Wut.',
      'Ich habe Rufbereitschaft für Lötstellen. Wenn nachts etwas nicht leuchtet, ruft man mich. Meistens ist es der Mond.',
    ],
  },
  gustav: {
    name: 'Schneemann Gustav', portrait: 'p-gustav', label: 'Schneemann Gustav',
    sprueche: [
      'Ich warte auf den Frühling. Ich habe da allerdings ein ungutes Gefühl.',
      'Meine Nase ist eine Karotte, mein Hut ist ein Topf, meine Knöpfe sind Kohle. Ich bin im Grunde eine Küche.',
      'Die Eisläufer drehen seit Stunden ihre Runden. Ich drehe nichts. Ich stehe. Darin bin ich Weltklasse.',
      ['Früher war ich Weihnachtsmann-Double.', 'Dann kam heraus, dass ich nicht „Ho ho ho“ sagen kann. Nur „So so so“.'],
    ],
  },
  ute: {
    name: 'Eule Ute', portrait: 'p-ute', label: 'Eule Ute',
    sprueche: [
      'Huhu. Nein, im Ernst: Wer seid ihr?',
      'Ich bin nachtaktiv. Tagsüber bin ich passiv-aggressiv.',
      'Kasimir erzählt, er sei früher Leitrentier gewesen. Kasimir erzählt viel, wenn der Tag lang ist.',
      'Ich habe den Absturz gesehen. Schlitten von links, Kirchturm von rechts. Das hätte man kommen sehen können. Hab ich auch. Huhu.',
    ],
  },
  // Kapitel 2
  elf_klingel: {
    name: 'Elf Klingel', portrait: 'p-klingel', label: 'Elf Klingel (Glöckner-Azubi)',
    sprueche: [
      ['Hallo!', 'WAS? Ich hab Ohrenschützer auf. Wegen der Glocke. Ich höre seit drei Jahren nichts. Herrlich ruhig.'],
      'Ihr wollt zum Küster? Zum KÜSSEN? Nein danke, ich bin im Dienst.',
      'Ich habe gestern die Glocke geputzt. Von innen. Ich weiß jetzt, wie sich eine Erbse in einer Rassel fühlt.',
      ['Wie spät ist es?', 'Ach, egal. Wenn die Glocke läutet, merke ich es an den Zähnen.'],
    ],
  },
  elf_streusel: {
    name: 'Elf Streusel', portrait: 'p-streusel', label: 'Elf Streusel (wartet)',
    sprueche: [
      'Ich habe Wartemarke 347. Aufgerufen wird gerade die 12. Ich habe Zeit. Ich bin ein Elf, ich werde 400.',
      'Zwei Stunden Verspätung heute! Andere haben geschimpft. Ich durfte zwei Stunden länger anstehen.',
      'Ich stehe hier gar nicht für Plätzchen an. Ich mag einfach Schlangen. Man lernt Leute kennen.',
      ['Vor mir stand vorhin ein Schneemann.', 'Er ist dann gegangen. Also, eher geschmolzen. Neben dem Ofen.'],
      'Der Krisenstab sagt: Plätzchen sind systemrelevant. Ich sage: Krümel auch. Aber auf mich hört ja keiner.',
    ],
  },
  // Kapitel 3
  elf_popcorn: {
    name: 'Elf Popcorn', portrait: 'p-popcorn', label: 'Elf Popcorn',
    sprueche: [
      'Ich trage das Popcorn für die Premiere. Ich habe es probiert. Ich habe es öfter probiert. Wir brauchen neues Popcorn.',
      ['Wusstet ihr, dass Popcorn beim Platzen bis zu einem Meter hoch springt?', 'Ich auch. Wegen der Maschine. Ich stand zu nah dran.'],
      'Süß oder salzig? Ich sage: beides. Und dann noch mal süß. Der Krisenstab nennt das „ausgewogen“.',
      'Ich war mal Popcorn-Tester. Dann haben sie gemerkt, dass ich nie etwas zurückgebe.',
      ['Nach der Premiere machen wir in Saal 2 eine LAN-Party.', 'Ich bringe 40 Meter Kabel und drei Kilo Chips. Den Rechner hat noch keiner gefragt.'],
    ],
  },
  elf_abspann: {
    name: 'Elf Abspann', portrait: 'p-abspann', label: 'Elf Abspann (liest)',
    sprueche: [
      'Ich bleibe immer bis zum Ende des Abspanns. Manchmal kommt danach noch eine Szene. Bei diesem Film nicht. Ich warte seit drei Tagen.',
      ['Beste Nebenrolle: Schneemann Gustav als „Schneemann“.', 'Er hat sich sehr in die Rolle hineingesteigert.'],
      'Die 3D-Brille trage ich auch draußen. Dann ist Frostwinkel noch frostiger. Und ein bisschen rot-blau.',
      ['Psst. Ich kann euch das Ende von jedem Film verraten.', 'Am Ende kommt der Abspann.'],
    ],
  },
};
