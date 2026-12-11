// ─────────────────────────────────────────────────────────────────────────────
//  FIGUREN-VERZEICHNIS. Jede Figur, die in Dialogen spricht, steht hier.
//    name:     Anzeige im Dialog (leer = Erzähler ohne Namensschild)
//    portrait: SVG-Symbol in assets/svg/sprites.svg (viewBox 0 0 200 200) oder null
//    sprite:   SVG-Symbol für die Welt (Füße bei 0,0), optional
//    about:    Kurzbeschreibung für Autor:innen (wird im Spiel nicht angezeigt)
//  Neue Figur: Eintrag hier + Porträt-Symbol in sprites.svg (siehe docs/ERWEITERN.md).
// ─────────────────────────────────────────────────────────────────────────────

export const characters = {
  santa: { name: 'Weihnachtsmann', portrait: 'p-santa', sprite: 'santa-sit',
    about: 'Abgestürzt, leicht lädiert (Pflaster), gutmütig, macht Witze über den Kirchturm.' },
  pixel: { name: 'Oberelfin Pixel', portrait: 'p-pixel', sprite: 'elf-pixel',
    about: 'Leiterin des Weihnachts-Krisenstabs. Klemmbrett, Brille, Zöpfe. Spricht in Lageberichten.' },
  funke: { name: 'Elf Funke', portrait: 'p-funke', sprite: 'elf-funke',
    about: 'Megafon und Warnweste, Marktplatz. Übertreibt gern, Durchsagen-Stil.' },
  kasimir: { name: 'Rentier Kasimir', portrait: null, sprite: 'reindeer',
    about: 'Entlaufenes Rentier am Waldrand. Kaut Stroh, hat keine Lust zu fliegen.' },
  info: { name: '', portrait: null, about: 'Erzähler / Beschreibung von Objekten.' },
};
