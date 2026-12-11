// ─────────────────────────────────────────────────────────────────────────────
//  PLAYLIST – gemeinfreie Weihnachtslieder, live per WebAudio gespielt.
//  Neues Lied: Eintrag anhängen. Noten als Text: "Ton+Oktave:Dauer", R = Pause,
//  "|" ist nur ein optischer Taktstrich. Alle Lieder in C-Dur notieren
//  (die Begleitakkorde werden automatisch passend gewählt).
//    meter:  Schläge pro Takt     pickup: Auftakt in Schlägen
//    bpm:    Schläge pro Minute   lead:   Melodie-Klang (bells, musicbox, flute, marimba, pluck)
//    pad:    Begleitung (warm, strings, none)   jingle: Schellen im Takt (true/false)
//    transpose: Halbtöne höher/tiefer
//  Echte Aufnahmen: Datei in assets/audio/ legen und als { title, file: 'assets/audio/x.mp3' } eintragen.
// ─────────────────────────────────────────────────────────────────────────────

export const playlist = [
  {
    title: 'O Tannenbaum', meter: 3, pickup: 1, bpm: 84, lead: 'bells', pad: 'warm',
    notes: `G4:1 |
      C5:.75 C5:.25 C5:1.5 D5:.5 | E5:.75 E5:.25 E5:1.5 E5:.5 | D5:.5 E5:.5 F5:1 B4:1 | D5:1 C5:2 |
      G5:.5 G5:.5 E5:.5 A5:1.5 | G5:.5 G5:.5 F5:.5 F5:1.5 | F5:.5 F5:.5 D5:.5 G5:1.5 | F5:.5 F5:.5 E5:.5 E5:1 G4:.5 |
      C5:.75 C5:.25 C5:1.5 D5:.5 | E5:.75 E5:.25 E5:1.5 E5:.5 | D5:.5 E5:.5 F5:1 B4:1 | D5:1 C5:2 | R:3`,
  },
  {
    title: 'Stille Nacht', meter: 6, pickup: 0, bpm: 132, lead: 'flute', pad: 'strings', transpose: 5,
    notes: `G4:3 A4:1 G4:2 | E4:6 | G4:3 A4:1 G4:2 | E4:6 | D5:4 D5:2 | B4:6 | C5:4 C5:2 | G4:6 |
      A4:4 A4:2 | C5:3 B4:1 A4:2 | G4:3 A4:1 G4:2 | E4:6 | A4:4 A4:2 | C5:3 B4:1 A4:2 | G4:3 A4:1 G4:2 | E4:6 |
      D5:4 D5:2 | F5:3 D5:1 B4:2 | C5:6 | E5:6 | C5:3 G4:1 E4:2 | G4:3 F4:1 D4:2 | C4:6 | R:6`,
  },
  {
    title: 'Jingle Bells', meter: 4, pickup: 0, bpm: 138, lead: 'marimba', pad: 'warm', jingle: true,
    notes: `G4:1 E5:1 D5:1 C5:1 | G4:3 G4:.5 G4:.5 | G4:1 E5:1 D5:1 C5:1 | A4:4 | A4:1 F5:1 E5:1 D5:1 | B4:4 | G5:1 G5:1 F5:1 D5:1 | E5:4 |
      G4:1 E5:1 D5:1 C5:1 | G4:4 | G4:1 E5:1 D5:1 C5:1 | A4:3 A4:1 | A4:1 F5:1 E5:1 D5:1 | G5:1 G5:1 G5:1 G5:1 | A5:1 G5:1 F5:1 D5:1 | C5:2 G5:2 |
      E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 | F5:1 F5:1 F5:1.5 F5:.5 | F5:1 E5:1 E5:1 E5:.5 E5:.5 | E5:1 D5:1 D5:1 E5:1 | D5:2 G5:2 |
      E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 | F5:1 F5:1 F5:1.5 F5:.5 | F5:1 E5:1 E5:1 E5:.5 E5:.5 | G5:1 G5:1 F5:1 D5:1 | C5:4 | R:4`,
  },
  {
    title: 'Morgen kommt der Weihnachtsmann', meter: 4, pickup: 0, bpm: 104, lead: 'musicbox', pad: 'warm',
    notes: `C5:1 C5:1 G5:1 G5:1 | A5:1 A5:1 G5:2 | F5:1 F5:1 E5:1 E5:1 | D5:1 D5:1 C5:2 |
      G5:1 G5:1 F5:1 F5:1 | E5:1 E5:1 D5:2 | G5:1 G5:1 F5:1 F5:1 | E5:1 E5:1 D5:2 |
      C5:1 C5:1 G5:1 G5:1 | A5:1 A5:1 G5:2 | F5:1 F5:1 E5:1 E5:1 | D5:1 D5:1 C5:2 | R:4`,
  },
  {
    title: 'Deck the Halls', meter: 4, pickup: 0, bpm: 120, lead: 'pluck', pad: 'warm', jingle: true,
    notes: `G5:1.5 F5:.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 | C5:1 B4:1 C5:2 |
      G5:1.5 F5:.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 | C5:1 B4:1 C5:2 |
      D5:1.5 E5:.5 F5:1 D5:1 | E5:1.5 F5:.5 G5:1 D5:1 | E5:.5 F5:.5 G5:1 A5:.5 B5:.5 C6:1 | B5:1 A5:1 G5:2 |
      G5:1.5 F5:.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 | E5:1 D5:1 C5:2 | R:4`,
  },
  {
    title: 'We Wish You a Merry Christmas', meter: 3, pickup: 1, bpm: 160, lead: 'bells', pad: 'warm', jingle: true,
    notes: `G4:1 | C5:1 C5:.5 D5:.5 C5:.5 B4:.5 | A4:1 A4:1 A4:1 | D5:1 D5:.5 E5:.5 D5:.5 C5:.5 | B4:1 G4:1 G4:1 |
      E5:1 E5:.5 F5:.5 E5:.5 D5:.5 | C5:1 A4:1 G4:.5 G4:.5 | A4:1 D5:1 B4:1 | C5:2 G4:1 |
      C5:1 C5:1 C5:1 | B4:2 B4:1 | C5:1 B4:1 A4:1 | G4:2 D5:1 | E5:1 D5:1 C5:1 | G5:1 G4:1 G4:.5 G4:.5 | A4:1 D5:1 B4:1 | C5:3 | R:3`,
  },
  {
    title: 'Joy to the World', meter: 4, pickup: 0, bpm: 96, lead: 'flute', pad: 'strings',
    notes: `C6:2 B5:1.5 A5:.5 | G5:3 F5:1 | E5:2 D5:2 | C5:3 G5:1 | A5:3 A5:1 | B5:3 B5:1 | C6:4 |
      C6:1 C6:1 B5:1 A5:1 | G5:1 G5:1.5 F5:.5 E5:1 | C6:1 C6:1 B5:1 A5:1 | G5:1 G5:1.5 F5:.5 E5:1 |
      E5:1 E5:1 E5:1 E5:.5 F5:.5 | G5:3 F5:.5 E5:.5 | D5:1 D5:1 D5:1 D5:.5 E5:.5 | F5:3 E5:.5 D5:.5 |
      C5:1 C6:2 A5:1 | G5:1.5 F5:.5 E5:1 F5:1 | E5:2 D5:2 | C5:4 | R:4`,
  },
];
