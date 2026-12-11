// Hintergrund: Berge, Hügel mit Tannen, Boden und Vordergrund. Alles prozedural mit festem Seed.
import { rng, GROUND } from './helpers.js';

export const WORLD_W = 6000;
export const WORLD_H = 1000;

function ridge(width, base, amp, step, seed) {
  const r = rng(seed);
  let d = `M0 ${WORLD_H} L0 ${base}`;
  for (let x = 0; x <= width + step; x += step) {
    const y = base - amp * (0.35 + r() * 0.65);
    d += ` L${x + step / 2} ${y.toFixed(0)} L${x + step} ${(base - amp * 0.15 * r()).toFixed(0)}`;
  }
  return d + ` L${width + step} ${WORLD_H}z`;
}

export function mountainsSvg(width) {
  return `<svg viewBox="0 0 ${width} ${WORLD_H}" width="${width}" height="${WORLD_H}" preserveAspectRatio="xMinYMin meet">
    <path d="${ridge(width, 640, 300, 260, 7)}" fill="#5b4790" stroke="#5b4790" stroke-width="30" stroke-linejoin="round"/>
    <path d="${ridge(width, 690, 200, 200, 9)}" fill="#6d58a6" stroke="#6d58a6" stroke-width="24" stroke-linejoin="round"/>
  </svg>`;
}

export function hillsSvg(width) {
  const r = rng(13);
  let trees = '';
  for (let x = 30; x < width; x += 40 + r() * 90) {
    const s = 0.5 + r() * 0.5;
    const y = 720 + Math.sin(x / 300) * 30 + r() * 10;
    trees += `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})" d="M0 -120 L40 -40 H24 L50 10 H-50 L-24 -40 H-40Z" fill="#46407a" stroke="#46407a" stroke-width="8" stroke-linejoin="round"/>`;
  }
  let d = `M0 ${WORLD_H} L0 740`;
  for (let x = 0; x <= width; x += 100) d += ` L${x} ${(740 + Math.sin(x / 300) * 30).toFixed(0)}`;
  d += ` L${width} ${WORLD_H}z`;
  // ein paar erleuchtete Fenster in der Ferne
  let lights = '';
  for (let i = 0; i < 26; i++) {
    const x = r() * width, y = 700 + r() * 40;
    lights += `<rect class="far-light" x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="6" height="6" rx="1" style="animation-delay:${(r() * 6).toFixed(1)}s"/>`;
  }
  return `<svg viewBox="0 0 ${width} ${WORLD_H}" width="${width}" height="${WORLD_H}" preserveAspectRatio="xMinYMin meet">
    ${trees}<path d="${d}" fill="#8f7fc4"/>${lights}</svg>`;
}

export function groundBack() {
  let d = `M0 ${WORLD_H} L0 ${GROUND - 20}`;
  for (let x = 0; x <= WORLD_W; x += 150) d += ` Q${x + 75} ${GROUND - 34 + Math.sin(x) * 10} ${x + 150} ${GROUND - 20 + Math.cos(x / 2) * 6}`;
  d += ` L${WORLD_W} ${WORLD_H}z`;
  return `<path d="${d}" fill="#eae6fa"/>
    <path d="M0 ${GROUND + 40} C 1000 ${GROUND + 20}, 2000 ${GROUND + 70}, 3000 ${GROUND + 40} S 5000 ${GROUND + 20}, ${WORLD_W} ${GROUND + 50}" stroke="#dcd5f2" stroke-width="44" fill="none"/>`;
}

export function groundFront() {
  const r = rng(99);
  let d = `M0 ${WORLD_H} L0 ${WORLD_H - 40}`;
  for (let x = 0; x <= WORLD_W; x += 200) d += ` Q${x + 100} ${WORLD_H - 70 - r() * 30} ${x + 200} ${WORLD_H - 40}`;
  d += ` L${WORLD_W} ${WORLD_H}z`;
  let posts = '';
  for (let x = 60; x < WORLD_W; x += 260 + r() * 200) {
    posts += `<g transform="translate(${x.toFixed(0)} ${WORLD_H - 48})"><rect x="-5" y="-40" width="10" height="44" rx="3" fill="#8a5a3c"/><ellipse cx="0" cy="-40" rx="9" ry="5" fill="#fff"/></g>`;
  }
  return `${posts}<path d="${d}" fill="#f7f5ff"/>`;
}

/** Sternenhimmel + Mond (fix, bewegt sich nicht) */
export function skySvg() {
  const r = rng(5);
  let stars = '';
  for (let i = 0; i < 90; i++) {
    const x = r() * 1920, y = r() * 520, s = 1 + r() * 2.2;
    stars += `<circle class="star" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s.toFixed(1)}" style="animation-delay:${(r() * 5).toFixed(1)}s"/>`;
  }
  return `<svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMin slice">
    ${stars}
    <circle cx="1560" cy="170" r="120" fill="#fff" opacity=".06"/><circle cx="1560" cy="170" r="86" fill="#fff" opacity=".08"/>
    <circle cx="1560" cy="170" r="56" fill="#fff3d6"/><circle cx="1582" cy="152" r="50" fill="#3a2766" opacity=".0"/>
    <circle cx="1542" cy="160" r="9" fill="#efe2c0"/><circle cx="1574" cy="190" r="6" fill="#efe2c0"/>
  </svg>`;
}
