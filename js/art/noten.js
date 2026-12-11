// Notenzeile mit Violinschlüssel als SVG (für Noten-Rätsel). notes: ['G4', 'A4', 'Bb4', 'E5'] (b = ♭, # = ♯)
const STEP = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6, H: 6 };
const yOf = (n) => { const m = n.match(/^([A-H])[#b]?(\d)$/); return 100 - ((+m[2] * 7 + STEP[m[1]]) - (4 * 7 + 2)) * 7.5; };

export function staffSvg(notes) {
  const w = 150 + notes.length * 80;
  const lines = [40, 55, 70, 85, 100].map((y) => `<path d="M10 ${y} H${w - 10}" stroke="#3a2766" stroke-width="2"/>`).join('');
  const clef = `<path d="M44 124 C36 126 32 116 40 113 C47 111 48 121 44 124 M44 124 C50 92 52 58 50 30 C49 16 38 20 38 34 C38 56 66 64 62 88 C59 104 34 104 32 86 C31 74 44 68 52 77"
    fill="none" stroke="#3a2766" stroke-width="5" stroke-linecap="round"/>`;
  const heads = notes.map((n, i) => {
    const x = 130 + i * 80, y = yOf(n), up = y > 70;
    const ledger = y >= 115 || y <= 25 ? `<path d="M${x - 16} ${Math.round(y / 15) * 15 - 5} h32" stroke="#3a2766" stroke-width="2"/>` : '';
    const acc = n[1] === 'b'
      ? `<path d="M${x - 26} ${y - 24} V${y + 5} C${x - 14} ${y - 2} ${x - 14} ${y - 12} ${x - 26} ${y - 6}" fill="none" stroke="#3a2766" stroke-width="3" stroke-linejoin="round"/>`
      : n[1] === '#' ? `<text x="${x - 24}" y="${y + 7}" font-size="24" text-anchor="middle" fill="#3a2766">♯</text>` : '';
    return `${ledger}${acc}<ellipse cx="${x}" cy="${y}" rx="9" ry="6.5" transform="rotate(-20 ${x} ${y})" fill="#3a2766"/>
      <path d="M${up ? x + 8 : x - 8} ${y} V${up ? y - 46 : y + 46}" stroke="#3a2766" stroke-width="2.6"/>`;
  }).join('');
  return `<svg class="staff" viewBox="0 0 ${w} 140" role="img" aria-label="Notenzeile">${lines}${clef}${heads}
    <path d="M${w - 14} 40 V100 M${w - 10} 40 V100" stroke="#3a2766" stroke-width="2.5"/></svg>`;
}
