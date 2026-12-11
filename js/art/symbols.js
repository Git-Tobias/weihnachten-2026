// Geschenk-Symbole als SVG (viewBox 0 0 100 100). Werden im Spiel und auf print.html genutzt.

function starPoints(cx, cy, r1, r2, n = 5) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1;
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

const shapes = {
  stern: (c) => `<polygon points="${starPoints(50, 54, 42, 18)}" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>`,
  mond: (c) => `<path d="M58 10 A40 40 0 1 0 90 66 A32 32 0 1 1 58 10Z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="74" cy="26" r="4" fill="${c}"/><circle cx="86" cy="42" r="3" fill="${c}"/>`,
  glocke: (c) => `<circle cx="50" cy="12" r="7" fill="none" stroke="${c}" stroke-width="6"/>
    <path d="M50 18 C30 18 24 36 24 52 V62 L13 76 H87 L76 62 V52 C76 36 70 18 50 18Z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="50" cy="86" r="8" fill="${c}"/>`,
  herz: (c) => `<path d="M50 88 C18 64 8 46 8 32 A21 21 0 0 1 50 24 A21 21 0 0 1 92 32 C92 46 82 64 50 88Z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`,
  tanne: (c) => `<path d="M50 6 L76 40 H62 L84 70 H16 L38 40 H24Z" fill="${c}" stroke="${c}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="42" y="72" width="16" height="20" rx="3" fill="${c}"/>`,
  schneeflocke: (c) => {
    let s = '';
    for (let i = 0; i < 6; i++) {
      s += `<g transform="rotate(${i * 60} 50 50)"><line x1="50" y1="50" x2="50" y2="8"/><polyline points="38,20 50,30 62,20" fill="none"/><polyline points="42,10 50,16 58,10" fill="none"/></g>`;
    }
    return `<g stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${s}</g><circle cx="50" cy="50" r="9" fill="${c}"/>`;
  },
  kerze: (c) => `<path d="M50 6 C60 20 62 28 50 36 C38 28 40 20 50 6Z" fill="${c}"/>
    <rect x="34" y="40" width="32" height="50" rx="6" fill="${c}"/>
    <path d="M40 40 v12 a4 4 0 0 0 8 0 v-12" fill="${c}" stroke="${c}" stroke-width="2"/>
    <rect x="24" y="86" width="52" height="8" rx="4" fill="${c}"/>`,
  zuckerstange: (c) => `<path d="M42 92 V36 A18 18 0 0 1 78 36 V46" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round"/>
    <path d="M42 92 V36 A18 18 0 0 1 78 36 V46" fill="none" stroke="#fff" stroke-width="16" stroke-dasharray="6 12" opacity=".75"/>`,
  lebkuchen: (c) => `<g stroke="${c}" stroke-width="16" stroke-linecap="round"><line x1="22" y1="48" x2="78" y2="48"/><line x1="43" y1="70" x2="32" y2="90"/><line x1="57" y1="70" x2="68" y2="90"/></g>
    <ellipse cx="50" cy="58" rx="18" ry="20" fill="${c}"/><circle cx="50" cy="22" r="15" fill="${c}"/>
    <g fill="#fff" opacity=".85"><circle cx="45" cy="20" r="2.5"/><circle cx="55" cy="20" r="2.5"/><circle cx="50" cy="52" r="3"/><circle cx="50" cy="63" r="3"/></g>`,
};

export const symbolNames = {
  stern: 'Stern', mond: 'Mond', glocke: 'Glocke', herz: 'Herz', tanne: 'Tanne',
  schneeflocke: 'Schneeflocke', kerze: 'Kerze', zuckerstange: 'Zuckerstange', lebkuchen: 'Lebkuchenmann',
};

/** Liefert ein komplettes <svg> für das Symbol in der gewünschten Farbe. */
export function symbolSvg(key, color = '#333', cls = '') {
  const f = shapes[key];
  if (!f) return '';
  return `<svg class="gift-symbol ${cls}" viewBox="0 0 100 100" aria-hidden="true">${f(color)}</svg>`;
}
