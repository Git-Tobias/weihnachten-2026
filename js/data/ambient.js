// Umgebungsgeräusche je Ort (Tobi, Variante 2: Ortsgeräusche + leise Musik darunter, im Finale Musik wieder voll).
// Alles wird per WebAudio erzeugt (js/ambient.js), es gibt keine Audiodateien.
//   layers: Dauergeräusche   – wind { freq, gust }, murmur, hum { freq, fan }, drone { notes }, rattle { rate, freq }
//   events: einzelne Geräusche in zufälligen Abständen (every: [min, max] Sekunden)
//           clink, bell { note }, owl, beep, pop, crackle, ding, scrape, tick, sputter, flap, crunch
//   gain:   Lautstärke (1 = normal). Neuer Ort = neuer Eintrag mit der id aus locations.js.

export const musicLevel = { world: 0.45, finale: 1 }; // Musik in der Welt leise, ab Kapitel 4 (Finale) wieder voll

export const ambient = {
  absturz: {
    layers: [{ type: 'wind', gain: 0.75, freq: 450, gust: 0.5 }],
    events: [{ type: 'sputter', every: [7, 15] }, { type: 'crackle', every: [0.4, 1.6], gain: 0.5 }],
  },
  markt: {
    layers: [{ type: 'murmur', gain: 0.8 }, { type: 'wind', gain: 0.15, freq: 700 }],
    events: [{ type: 'clink', every: [3, 8] }, { type: 'bell', every: [25, 45], note: 'E5', gain: 0.4 }],
  },
  baeckerei: {
    layers: [{ type: 'hum', gain: 0.25, freq: 55, fan: 0.3 }],
    events: [{ type: 'crackle', every: [0.08, 0.45] }, { type: 'ding', every: [25, 50] }, { type: 'clink', every: [8, 16], gain: 0.6 }],
  },
  kirche: {
    layers: [{ type: 'drone', gain: 0.5, notes: ['C3', 'G3', 'C4', 'E4'] }, { type: 'wind', gain: 0.15, freq: 300 }],
    events: [{ type: 'bell', every: [14, 28], note: 'G3' }],
  },
  rathaus: {
    layers: [{ type: 'hum', gain: 0.3, freq: 100, fan: 0.5 }],
    events: [{ type: 'beep', every: [4, 11] }],
  },
  kino: {
    layers: [{ type: 'rattle', gain: 0.45, rate: 18, freq: 2200 }, { type: 'murmur', gain: 0.2 }],
    events: [{ type: 'pop', every: [0.6, 3.5] }],
  },
  werkstatt: {
    layers: [{ type: 'hum', gain: 0.3, freq: 73, fan: 0.25 }],
    events: [{ type: 'tick', every: [6, 13] }, { type: 'clink', every: [9, 18], gain: 0.5 }],
  },
  teich: {
    layers: [{ type: 'wind', gain: 0.4, freq: 900, gust: 0.4 }],
    events: [{ type: 'scrape', every: [2.5, 6] }],
  },
  camping: {
    layers: [{ type: 'wind', gain: 0.6, freq: 380, gust: 0.7 }],
    events: [{ type: 'flap', every: [2, 6] }],
  },
  wald: {
    layers: [{ type: 'wind', gain: 0.45, freq: 600, gust: 0.5 }],
    events: [{ type: 'owl', every: [12, 26] }, { type: 'crunch', every: [6, 14] }],
  },
};
