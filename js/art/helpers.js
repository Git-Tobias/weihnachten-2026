// Kleine SVG-Bausteine für die Dorfwelt. Alle liefern SVG-Strings.

export const GROUND = 820;

// deterministischer Zufall, damit die Welt bei jedem Laden gleich aussieht
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export const smoke = (x, y, { n = 5, dark = false, size = 1, dur = 3.6 } = {}) =>
  `<g class="smoke${dark ? ' smoke-dark' : ''}" transform="translate(${x} ${y}) scale(${size})">${Array.from({ length: n }, (_, i) =>
    `<circle r="${12 + (i % 3) * 4}" style="animation-delay:${((i * dur) / n).toFixed(2)}s;animation-duration:${dur}s"/>`).join('')}</g>`;

export function pine(x, y, s = 1, c = '#2f6b57', snow = true) {
  const caps = snow
    ? `<path d="M0 -196 L22 -160 q-10 6 -22 -2 q-10 8 -22 2z M-40 -110 q20 10 40 -2 q20 12 40 2 l-10 -16 h-60z M-60 -40 q30 12 60 -2 q30 14 60 2 l-8 -14 h-104z" fill="#f4f1ff"/>`
    : '';
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-9" y="-26" width="18" height="28" rx="4" fill="#6b4a36"/>
    <path d="M0 -196 L54 -110 H30 L74 -24 H-74 L-30 -110 H-54Z" fill="${c}" stroke="${c}" stroke-width="12" stroke-linejoin="round"/>
    ${caps}</g>`;
}

/** Fenster mit warmem Licht. flicker = Licht flackert unregelmäßig */
export function win(x, y, w = 40, h = 50, { flicker = false, arch = false, frame = '#fff' } = {}) {
  const shape = arch
    ? `<path d="M${x} ${y + h} V${y + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V${y + h}z"`
    : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"`;
  return `<g class="win${flicker ? ' win-flicker' : ''}">${shape} fill="#ffd66b" stroke="${frame}" stroke-width="5"/>
    <path d="M${x + w / 2} ${y + 4} V${y + h - 2} M${x + 2} ${y + h * 0.55} H${x + w - 2}" stroke="${frame}" stroke-width="4"/></g>`;
}

/** Lichterkette als Bogen von (x1,y1) nach (x2,y2) mit Durchhang. */
export function lights(x1, y1, x2, y2, sag = 30, n = 10, seed = 3) {
  const r = rng(seed);
  const cols = ['#ff5a5a', '#ffd23c', '#5ad1ff', '#7dff8a', '#ff8ae0'];
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag * 2;
  let bulbs = '';
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const bx = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const by = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2;
    const flaky = r() < 0.18 ? ' flaky' : '';
    const dead = r() < 0.06 ? ' dead' : '';
    bulbs += `<circle class="bulb${flaky}${dead}" cx="${bx.toFixed(1)}" cy="${(by + 6).toFixed(1)}" r="6" fill="${cols[i % cols.length]}" style="animation-delay:${(r() * 3).toFixed(2)}s"/>`;
  }
  return `<g class="lights"><path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" stroke="#2b2b3a" stroke-width="2.5" fill="none"/>${bulbs}</g>`;
}

export const bake = (x, y = GROUND, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><use href="#bake" x="-20" y="-110" width="40" height="110"/><circle class="beacon" cx="0" cy="-102" r="9"/></g>`;

/** Absperrband zwischen zwei Punkten */
export const tape = (x1, y1, x2, y2) =>
  `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + 14} ${x2} ${y2}" stroke="#f7d23c" stroke-width="8" fill="none"/>
   <path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + 14} ${x2} ${y2}" stroke="#2b2b3a" stroke-width="8" fill="none" stroke-dasharray="14 14"/>`;

/** Schneehaube auf einem Dach: Bogen von x1 nach x2 auf Höhe y */
export const snowCap = (x1, x2, y, t = 16) => {
  const w = x2 - x1;
  let d = `M${x1 - 6} ${y + 4} Q${x1} ${y - t} ${x1 + w * 0.2} ${y - t * 0.6}`;
  d += ` T${x1 + w * 0.5} ${y - t * 0.8} T${x1 + w * 0.8} ${y - t * 0.6} Q${x2} ${y - t} ${x2 + 6} ${y + 4}`;
  d += ` q-8 10 -16 2 q-10 12 -20 0 q-8 8 -16 0 L${x1 + 20} ${y + 6} q-10 12 -20 2 q-6 8 -12 0z`;
  return `<path d="${d}" fill="#f4f1ff"/>`;
};

/** Hängendes Holzschild mit Text */
export function sign(x, y, text, { w = null, color = '#8a5a3c', text_c = '#fff4dc', size = 26 } = {}) {
  const width = w || Math.max(120, text.length * size * 0.56 + 40);
  return `<g transform="translate(${x} ${y})">
    <rect x="${-width / 2}" y="-22" width="${width}" height="44" rx="12" fill="${color}"/>
    <rect x="${-width / 2 + 5}" y="-17" width="${width - 10}" height="34" rx="9" fill="none" stroke="${text_c}" stroke-opacity=".35" stroke-width="2"/>
    <text x="0" y="9" text-anchor="middle" font-size="${size}" font-weight="600" fill="${text_c}">${text}</text></g>`;
}

/** Elf-Platzhalter: wird von world.js animiert (data-elf = Bewegungsbereich) */
export const elf = (x, min, max, kind = 'elf', speed = 40) =>
  `<g class="walker" data-x="${x}" data-min="${min}" data-max="${max}" data-speed="${speed}"><use href="#${kind}" x="-30" y="-110" width="60" height="110"/></g>`;

/** Klickbarer Bereich (Figur/Objekt). Inhalt + Hotspot-ID */
export const hs = (id, inner, x = 0, y = 0) =>
  `<g class="hs" data-hs="${id}" transform="translate(${x} ${y})">${inner}</g>`;

/** Kleines Haus. Gibt SVG zurück. x = linke Kante, Unterkante = GROUND */
export function house(x, w, h, { wall = '#e86f5a', roof = '#5a3f7a', roofH = 90, chimney = true, flickerWin = false, door = '#7a4a2f', seed = 1 } = {}) {
  const y = GROUND - h;
  const r = rng(seed);
  const cx = x + w * (0.65 + r() * 0.1);
  return `<g class="house">
    ${chimney ? `<rect x="${cx}" y="${y - roofH + 10}" width="26" height="${roofH * 0.7}" fill="#7a5a6a"/>${smoke(cx + 13, y - roofH + 2, { n: 5 })}<rect x="${cx - 4}" y="${y - roofH + 4}" width="34" height="12" rx="4" fill="#f4f1ff"/>` : ''}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${wall}"/>
    <path d="M${x - 20} ${y + 8} L${x + w / 2} ${y - roofH} L${x + w + 20} ${y + 8}z" fill="${roof}" stroke="${roof}" stroke-width="10" stroke-linejoin="round"/>
    ${snowCap(x - 10, x + w + 10, y + 6, 14)}
    <path d="M${x - 20} ${y + 8} L${x + w / 2} ${y - roofH}" stroke="#f4f1ff" stroke-width="14" stroke-linecap="round"/>
    <path d="M${x + w / 2} ${y - roofH} L${x + w + 20} ${y + 8}" stroke="#f4f1ff" stroke-width="10" stroke-linecap="round"/>
    ${win(x + w * 0.15, y + h * 0.25, w * 0.22, h * 0.3, { flicker: flickerWin })}
    <rect x="${x + w * 0.58}" y="${GROUND - h * 0.48}" width="${w * 0.24}" height="${h * 0.48}" rx="10" fill="${door}"/>
    <circle cx="${x + w * 0.62}" cy="${GROUND - h * 0.22}" r="3.5" fill="#f3c95b"/>
  </g>`;
}

/** Hinweis-Zettel mit Reißzwecke (klickbar). Verschwindet per `show`-Bedingung in story.js. */
export const zettel = (id, x, y, rot = -6) => hs(id, `<g transform="rotate(${rot})">
  <rect x="-18" y="-22" width="36" height="42" rx="3" fill="#fffbe6" stroke="#e6dcb8" stroke-width="2"/>
  <path d="M-10 -9 h20 M-10 -1 h15 M-10 7 h18" stroke="#9a9aa8" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="0" cy="-19" r="4.5" fill="#e5484d"/></g>`, x, y);

/** Laufender Elf, den man anklicken kann (Nebenfigur). style z. B. '--hat:#7b5cd6' */
export const elfHs = (id, x, min, max, kind = 'elf', speed = 30, style = '') =>
  `<g class="walker" data-x="${x}" data-min="${min}" data-max="${max}" data-speed="${speed}">${hs(id, `<use href="#${kind}" x="-30" y="-110" width="60" height="110" style="${style}"/>`)}</g>`;
