// Ortsgeräusche (Tobi, 11.12.): echte Aufnahmen (CC0/gemeinfrei, Quellen in docs/QUELLEN.md),
// überall nur ein sanfter Wind-Teppich, dazu je Ort höchstens eine leise Schicht und seltene Einzelgeräusche.
// Eigener Regler „Orte“ im HUD (leise voreingestellt). Abspielen: js/ambient.js.
//
//   sounds:  Name → Datei(en) in assets/audio/orte/. Mehrere Dateien = Varianten, es wird zufällig gewählt.
//   base:    der Teppich, der überall läuft (Lautstärke unabhängig vom Ort).
//   ambient: je Ort (id aus locations.js)
//     layers: Dauerschleifen { sound, gain, lowpass? (Hz, macht dumpfer) } – blenden beim Scrollen weich über
//     events: seltene Einzelgeräusche { sound, every: [min, max] Sekunden, gain, rate? (Tonhöhe/Tempo),
//             repeat?: [Anzahl, Abstand in s] (z. B. Schritte), hall?: true (z. B. Glocke) }

export const musicLevel = { world: 0.75, finale: 1 }; // Musik in der Welt etwas leiser, ab Kapitel 4 (Finale) voll

const vars = (name, n) => Array.from({ length: n }, (_, i) => `${name}-${i}.mp3`);
export const sounds = {
  wind: { files: ['wind.mp3'], loop: true },
  feuer: { files: ['feuer.mp3'], loop: true },
  stimmen: { files: ['stimmen.mp3'], loop: true },
  schnee: { files: vars('schnee', 5) },
  glocke: { files: vars('glocke', 2) },
  glas: { files: vars('glas', 3) },
  metall: { files: vars('metall', 3) },
  holz: { files: vars('holz', 3) },
};

export const base = { sound: 'wind', gain: 0.45, lowpass: 1600 };

const schritte = (every, gain = 0.35) => ({ sound: 'schnee', every, gain, repeat: [4, 0.55] });

export const ambient = {
  absturz: {
    layers: [{ sound: 'feuer', gain: 0.25, lowpass: 1800 }], // das Wrack glimmt noch
    events: [{ sound: 'metall', every: [35, 70], gain: 0.25, rate: 0.6 }],
  },
  markt: {
    layers: [{ sound: 'stimmen', gain: 0.3, lowpass: 2500 }],
    events: [{ sound: 'glas', every: [18, 40], gain: 0.3 }, schritte([25, 50])],
  },
  baeckerei: {
    layers: [{ sound: 'feuer', gain: 0.3, lowpass: 1400 }], // der Ofen, gedämpft durch die Tür
    events: [{ sound: 'glas', every: [25, 50], gain: 0.25 }],
  },
  kirche: {
    events: [{ sound: 'glocke', every: [40, 80], gain: 0.35, rate: 0.55, hall: true }],
  },
  rathaus: {
    events: [schritte([30, 60], 0.3)],
  },
  kino: {
    layers: [{ sound: 'stimmen', gain: 0.18, lowpass: 1200 }], // Publikum hinter der Tür
  },
  werkstatt: {
    events: [{ sound: 'metall', every: [20, 45], gain: 0.3, repeat: [2, 0.4] }],
  },
  teich: {
    events: [schritte([30, 60], 0.3)],
  },
  camping: {
    events: [{ sound: 'holz', every: [30, 60], gain: 0.3, repeat: [2, 0.6] }],
  },
  wald: {
    layers: [{ sound: 'wind', gain: 0.25, lowpass: 900 }], // tiefes Rauschen in den Tannen
    events: [schritte([20, 45])],
  },
};
