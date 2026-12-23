// Orte 1–5: Absturzstelle, Marktplatz, Bäckerei, Glockenturm, Rathaus
import { harness, sleigh } from './finale.js';
import { GROUND as G, smoke, pine, win, lights, bake, tape, snowCap, sign, elf, elfHs, hs, house, zettel } from './helpers.js';

export function absturz(x) {
  return `
  ${pine(x + 30, G - 10, 1.5, '#2a5f50')}${pine(x + 110, G - 30, 1.1, '#2f6b57')}
  <g transform="translate(${x + 205} ${G - 30})"><rect x="-8" y="-60" width="16" height="62" rx="4" fill="#6b4a36"/><path d="M-30 -60 l22 -30 l14 20 l12 -16 l12 26z" fill="#2a5f50"/></g>
  <ellipse cx="${x + 330}" cy="${G + 18}" rx="210" ry="34" fill="#cfc6ea"/>
  <ellipse cx="${x + 330}" cy="${G + 12}" rx="170" ry="22" fill="#b9addc"/>
  ${tape(x + 40, G - 70, x + 500, G - 70)}
  ${bake(x + 40)}${bake(x + 500)}
  ${hs('schlitten', `
    <g transform="translate(${x + 330} ${G - 6}) rotate(-12)">
      <path d="M-150 10 q-30 0 -30 -30 M-150 10 h260 q40 0 40 -40" stroke="#c9a227" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M-120 0 v-30 M-20 0 v-30 M80 0 v-36" stroke="#c9a227" stroke-width="8"/>
      <path d="M-140 -30 q-6 -80 40 -100 h120 q60 0 80 -60 q20 -10 30 8 q-14 90 -40 150z" fill="#d23c3c"/>
      <path d="M-120 -60 q0 -40 30 -50 h100" stroke="#f3c95b" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M-30 -96 l18 20 l-26 10z" fill="#9a2a2a"/>
      <rect x="40" y="-140" width="36" height="30" rx="6" fill="#4a4a5a" transform="rotate(20 58 -125)"/>
      <circle cx="-60" cy="-70" r="18" fill="#b83030"/><path d="M-70 -76 l20 12 M-70 -64 l20 -12" stroke="#f3c95b" stroke-width="4"/>
    </g>
    <g transform="translate(${x + 470} ${G - 20}) rotate(30)"><rect x="-12" y="-60" width="10" height="70" rx="4" fill="#c9a227"/></g>
    ${smoke(x + 400, G - 170, { n: 7, dark: true, size: 1.4, dur: 4.2 })}
    ${smoke(x + 250, G - 120, { n: 4, dark: true, size: .8, dur: 3 })}
    <g transform="translate(${x + 230} ${G + 6}) rotate(-8)"><rect x="-22" y="-26" width="44" height="30" rx="3" fill="#7b5cd6"/><path d="M-22 -26 l-10 -14 h30z" fill="#9478e6"/></g>
    <g transform="translate(${x + 520} ${G + 10}) rotate(12)"><rect x="-18" y="-22" width="36" height="24" rx="3" fill="#36a36a"/></g>
    <rect x="${x + 500}" y="${G - 40}" width="60" height="40" fill="transparent"/>`)}
  ${hs('santa', `<rect x="-46" y="-44" width="92" height="44" rx="6" fill="#a0663f"/><path d="M-46 -30 h92 M-46 -14 h92" stroke="#7a4a2f" stroke-width="3"/>
     <use href="#santa-sit" x="-80" y="-249" width="160" height="255"/>`, x + 135, G + 4)}
  ${hs('krater', `<path d="M-150 14 q120 -6 210 -40 q60 -24 110 -90" stroke="#b9addc" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="26 12"/>
    <path d="M-150 30 q130 -4 226 -44 q60 -26 104 -92" stroke="#b9addc" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="26 12"/>
    <g transform="translate(-40 0) rotate(-3)"><rect x="-4" y="-96" width="8" height="96" fill="#6b4a36"/>
      <rect x="-74" y="-128" width="148" height="52" rx="8" fill="#a0663f"/><rect x="-69" y="-123" width="138" height="42" rx="6" fill="none" stroke="#fff4dc" stroke-opacity=".35" stroke-width="2"/>
      <text x="0" y="-106" text-anchor="middle" font-size="13" font-weight="700" fill="#fff4dc">Hier landete der</text>
      <text x="0" y="-89" text-anchor="middle" font-size="13" font-weight="700" fill="#fff4dc">Weihnachtsmann · 2026</text>
      ${snowCap(-72, 72, -128, 6)}</g>`, x + 330, G + 4)}
  ${hs('pixel', `<use href="#elf-pixel" x="-30" y="-110" width="60" height="110"/>`, x + 440, G + 8)}
  ${elfHs('elf_schraube', x + 250, x + 180, x + 400, 'elf-box', 34)}
  ${hs('ortsschild', `
    <g transform="rotate(-8)">
      <rect x="-60" y="-150" width="8" height="150" fill="#9a9aa8"/><rect x="52" y="-150" width="8" height="150" fill="#9a9aa8"/>
      <rect x="-80" y="-200" width="160" height="70" rx="8" fill="#f7d23c" stroke="#fff" stroke-width="5"/>
      <text x="0" y="-158" text-anchor="middle" font-size="30" font-weight="700" fill="#2b2b3a">Frostwinkel</text>
      <rect x="-48" y="-146" width="96" height="14" rx="3" fill="#fff" transform="rotate(-4)"/>
      <text x="0" y="-135" text-anchor="middle" font-size="10" font-weight="600" fill="#e5484d" transform="rotate(-4)">KRISENGEBIET</text>
    </g>`, x + 540, G + 6)}
  ${hs('schlitten_neu', `<ellipse cx="0" cy="26" rx="140" ry="9" fill="#3d3550" opacity=".18"/>${sleigh()}`, x + 318, G + 2)}
  ${hs('kasimir_start', `<path d="M-52 -64 Q-90 -52 -136 -62 M-52 -58 Q-90 -44 -136 -56" stroke="#8a2238" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g transform="scale(.72)"><g class="breathe"><use href="#reindeer" x="-100" y="-210" width="210" height="210"/>${harness}</g></g>`, x + 540, G + 58)}`;
}

export function markt(x) {
  const tx = x + 330;
  let ornaments = '';
  [[-60, -170, '#e5484d'], [50, -230, '#5ad1ff'], [-30, -300, '#f3c95b'], [70, -110, '#f3c95b'], [-100, -90, '#5ad1ff'], [20, -380, '#e5484d']]
    .forEach(([ox, oy, c]) => { ornaments += `<circle cx="${tx + ox}" cy="${G + oy}" r="12" fill="${c}"/><circle cx="${tx + ox - 4}" cy="${G + oy - 4}" r="3" fill="#fff" opacity=".7"/>`; });
  return `
  <g>${lights(x - 10, G - 260, x + 120, G - 230, 10, 6, 11)}</g>
  ${hs('zelt', `
    <rect x="0" y="-150" width="8" height="150" fill="#9a9aa8"/><rect x="172" y="-150" width="8" height="150" fill="#9a9aa8"/>
    <rect x="16" y="-46" width="148" height="10" rx="3" fill="#a0663f"/><rect x="26" y="-36" width="8" height="36" fill="#7a4a2f"/><rect x="146" y="-36" width="8" height="36" fill="#7a4a2f"/>
    <rect x="40" y="-78" width="18" height="32" rx="4" fill="#5fb3a1"/><rect x="66" y="-60" width="30" height="14" rx="2" fill="#fff"/><rect x="100" y="-64" width="12" height="18" fill="#f7d23c" transform="rotate(8 106 -55)"/>
    <path d="M-14 -150 L90 -220 L194 -150z" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>
    <path d="M-14 -150 L20 -172 L20 -150z M56 -150 L56 -196 L90 -220 L90 -150z M124 -150 L124 -196 L160 -172 L160 -150z" fill="#e5484d"/>
    <path d="M-14 -150 q17 20 34 0 q18 20 36 0 q17 20 34 0 q17 20 34 0 q18 20 36 0 q17 20 34 0" fill="#e5484d"/>
    ${snowCap(-10, 190, -150, 0)}
    <rect x="20" y="-120" width="140" height="30" rx="6" fill="#2b2b3a"/>
    <text x="90" y="-98" text-anchor="middle" font-size="20" font-weight="700" fill="#f7d23c" letter-spacing="2">KRISENSTAB</text>`, x + 20, G)}
  ${bake(x + 220, G, .8)}
  ${hs('baum', `
    <rect x="${tx - 20}" y="${G - 60}" width="40" height="62" rx="6" fill="#6b4a36"/>
    <path d="M${tx} ${G - 470} L${tx + 80} ${G - 330} H${tx + 50} L${tx + 120} ${G - 190} H${tx + 80} L${tx + 160} ${G - 50} H${tx - 160} L${tx - 80} ${G - 190} H${tx - 120} L${tx - 50} ${G - 330} H${tx - 80}Z" fill="#2a7a5a" stroke="#2a7a5a" stroke-width="16" stroke-linejoin="round"/>
    <path d="M${tx - 70} ${G - 330} q35 14 70 0 q35 14 70 0 M${tx - 110} ${G - 190} q55 16 110 0 q55 16 110 0 M${tx - 150} ${G - 50} q75 18 150 0 q75 18 150 0" stroke="#f4f1ff" stroke-width="12" fill="none" stroke-linecap="round"/>
    ${ornaments}
    ${lights(tx - 60, G - 360, tx + 70, G - 300, 8, 8, 21)}
    ${lights(tx - 105, G - 240, tx + 110, G - 170, 12, 11, 22)}
    ${lights(tx - 140, G - 110, tx + 150, G - 40, 14, 14, 23)}
    <g transform="translate(${tx} ${G - 488})"><g class="tree-star"><polygon points="0,-34 9,-11 33,-11 14,4 21,28 0,14 -21,28 -14,4 -33,-11 -9,-11" fill="#f7d23c" stroke="#f7d23c" stroke-width="5" stroke-linejoin="round"/></g></g>
    <g transform="translate(${tx + 60} ${G - 2})"><rect x="-20" y="-30" width="40" height="30" rx="3" fill="#e5484d"/><rect x="-3" y="-30" width="6" height="30" fill="#fff"/></g>
    <g transform="translate(${tx - 70} ${G - 2})"><rect x="-16" y="-24" width="32" height="24" rx="3" fill="#5ad1ff"/><rect x="-16" y="-14" width="32" height="5" fill="#fff"/></g>`)}
  <g transform="translate(${x + 470} ${G})">
    <rect x="-4" y="-170" width="8" height="170" fill="#3d3550"/><path d="M-4 -170 q0 -20 26 -20" stroke="#3d3550" stroke-width="8" fill="none"/>
    <path d="M14 -186 h22 l-4 22 h-14z" fill="#3d3550"/><circle class="lamp-flicker" cx="25" cy="-160" r="9" fill="#ffd66b"/>
  </g>
  ${zettel('zettel1', x + 470, G - 96, 5)}
  ${hs('funke', `<use href="#elf-funke" x="-30" y="-110" width="60" height="110"/>`, x + 545, G + 10)}
  ${elfHs('elf_kruemel', x + 120, x + 40, x + 250, 'elf', 28, '--hat:#7b5cd6;--band:#f3c95b;--pom:#f3c95b')}
  ${elf(x + 400, x + 200, x + 560, 'elf-box', 52)}
  ${sign(x + 300, G + 70, 'Marktplatz')}`;
}

export function baeckerei(x) {
  const bx = x + 50, bw = 320, bh = 260, by = G - bh;
  return `
  ${pine(x + 20, G - 20, .9)}
  <g>
    <rect x="${bx + 230}" y="${by - 110}" width="34" height="90" fill="#7a5a6a"/>${smoke(bx + 247, by - 118, { n: 6, size: 1.2 })}
    <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="10" fill="#f2b84b"/>
    <path d="M${bx - 24} ${by + 10} L${bx + bw / 2} ${by - 110} L${bx + bw + 24} ${by + 10}z" fill="#8a3f5a" stroke="#8a3f5a" stroke-width="12" stroke-linejoin="round"/>
    ${snowCap(bx - 14, bx + bw + 14, by + 8, 16)}
    ${win(bx + bw / 2 - 25, by - 60, 50, 50, { arch: true })}
    <rect x="${bx + 20}" y="${G - 150}" width="170" height="110" rx="10" fill="#ffd66b" stroke="#fff" stroke-width="6"/>
    <g><ellipse cx="${bx + 60}" cy="${G - 60}" rx="26" ry="10" fill="#fff"/><path d="M${bx + 38} ${G - 64} v-26 q22 -12 44 0 v26z" fill="#f08ab8"/><circle cx="${bx + 60}" cy="${G - 98}" r="8" fill="#e5484d"/>
      <circle cx="${bx + 120}" cy="${G - 66}" r="16" fill="#c4823f"/><circle cx="${bx + 154}" cy="${G - 66}" r="14" fill="#c4823f"/><circle cx="${bx + 137}" cy="${G - 90}" r="12" fill="#a8652a"/></g>
    <path d="M${bx + 10} ${G - 160} h190 l-10 -36 h-170z" fill="#fff"/>
    <path d="M${bx + 30} ${G - 196} l-8 36 h24 l6 -36z M${bx + 80} ${G - 196} l-4 36 h24 l2 -36z M${bx + 128} ${G - 196} l0 36 h24 l-2 -36z M${bx + 174} ${G - 196} l4 36 h22 l-8 -36z" fill="#f08ab8"/>
    <path d="M${bx + 10} ${G - 160} q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 22 0" fill="#f08ab8"/>
    <rect x="${bx + 220}" y="${G - 140}" width="70" height="140" rx="12" fill="#8a3f5a"/><circle cx="${bx + 234}" cy="${G - 70}" r="4" fill="#f3c95b"/>
    ${lights(bx, by + 30, bx + bw, by + 30, 6, 12, 31)}
    <g class="swing" style="transform-origin:${bx + bw + 40}px ${by + 40}px">
      <path d="M${bx + bw} ${by + 40} h50" stroke="#3d3550" stroke-width="6"/>
      <path d="M${bx + bw + 40} ${by + 40} v14" stroke="#3d3550" stroke-width="3"/>
      <path d="M${bx + bw + 40} ${by + 100} c-30 0 -34 -36 -12 -40 c14 -2 16 18 12 30 c-4 -12 -2 -32 12 -30 c22 4 18 40 -12 40z" fill="none" stroke="#c4823f" stroke-width="10" stroke-linejoin="round"/>
    </g>
  </g>
  ${sign(bx + 92, by + 70, 'Bäckerei Zuckerguss', { size: 20, color: '#8a3f5a' })}
  ${house(x + 430, 140, 170, { wall: '#5fb3a1', roof: '#3d3550', seed: 4, flickerWin: true })}
  ${bake(x + 466, G - 78, .42)}
  <g transform="translate(${x + 398} ${G})"><path d="M-22 0 L-14 -64 H14 L22 0" fill="none" stroke="#6b4a36" stroke-width="5"/>
    <rect x="-20" y="-62" width="40" height="44" rx="4" fill="#2b2b3a" stroke="#a0663f" stroke-width="4"/>
    <text x="0" y="-46" text-anchor="middle" font-size="8" font-weight="700" fill="#f4f1ff">ZIMTSTERNE</text>
    <text x="0" y="-33" text-anchor="middle" font-size="7" font-weight="700" fill="#f7d23c">SYSTEM-</text>
    <text x="0" y="-24" text-anchor="middle" font-size="7" font-weight="700" fill="#f7d23c">RELEVANT</text></g>
  ${hs('schlange', ['#7b5cd6', '#e5484d'].map((c, i) => `<use href="#elf" x="${-30 + i * 52}" y="-110" width="60" height="110" style="--hat:${c};--pom:#fff"/>`).join(''), x + 112, G + 6)}
  ${hs('elf_streusel', `<use href="#elf" x="-30" y="-110" width="60" height="110" style="--hat:#c4823f;--pom:#f08ab8"/>
    <g transform="translate(22 -44) rotate(-12)"><rect x="-9" y="-7" width="18" height="12" rx="2" fill="#fffbe6" stroke="#e6dcb8"/><text x="0" y="3" text-anchor="middle" font-size="7" font-weight="700" fill="#e5484d">347</text></g>`, x + 58, G + 8)}
  ${hs('hanne', '<use href="#hanne" x="-40" y="-175" width="80" height="175"/>', x + 318, G + 10)}
  ${hs('fernseher', `<g transform="translate(${x + 586} ${G + 18})">
    <rect x="-26" y="-34" width="52" height="34" rx="4" fill="#a0663f"/><path d="M-26 -18 h52" stroke="#8a5434" stroke-width="3"/>
    <rect x="-28" y="-80" width="56" height="46" rx="8" fill="#4a4a5a"/><rect class="tv-screen" x="-22" y="-74" width="38" height="34" rx="6" fill="#5ad1ff"/>
    <circle cx="22" cy="-66" r="2.5" fill="#f7d23c"/><circle cx="22" cy="-56" r="2.5" fill="#9a9aa8"/>
    <path d="M-8 -80 l-10 -16 M8 -80 l12 -18" stroke="#9a9aa8" stroke-width="2.5" stroke-linecap="round"/></g>
    <path d="M${x + 560} ${G + 10} q-20 14 -46 8 q-30 -6 -40 -40" stroke="#2b2b3a" stroke-width="2.5" fill="none"/>`)}
  ${hs('frieda', `<g transform="translate(${x + 488} ${G + 22})">
    <rect x="-66" y="-78" width="132" height="58" rx="22" fill="#8a3f5a"/>
    <rect x="-60" y="-34" width="120" height="30" rx="10" fill="#a4506e"/>
    <rect x="-72" y="-52" width="22" height="52" rx="10" fill="#7a3450"/><rect x="50" y="-52" width="22" height="52" rx="10" fill="#7a3450"/>
    <path d="M-60 0 v8 M60 0 v8" stroke="#3d3550" stroke-width="6" stroke-linecap="round"/>
    ${snowCap(-64, 64, -78, 6)}
    <use href="#frieda" x="-40" y="-158" width="80" height="160" transform="translate(6 -8) scale(.95)"/>
    <g class="zzz" font-weight="700" fill="#f4f1ff"><text x="30" y="-150" font-size="20">z</text><text x="44" y="-170" font-size="15">z</text><text x="54" y="-186" font-size="11">z</text></g></g>`)}
  ${hs('mondkissen', `<g transform="translate(${x + 444} ${G - 50}) rotate(-14)"><rect x="-18" y="-16" width="36" height="30" rx="4" fill="#3d4f8f"/>
    <rect x="-3" y="-16" width="6" height="30" fill="#f3c95b"/><path d="M4 -10 a9 9 0 1 0 8 10 a7 7 0 1 1 -8 -10z" fill="#f7d23c"/></g>`)}`;
}

export function kirche(x) {
  const nx = x + 60, nw = 270, nh = 220, ny = G - nh;
  const tx = x + 340, tw = 120, th = 470, ty = G - th;
  return `
  ${pine(x + 30, G - 6, 1.1, '#2a5f50')}
  <rect x="${nx}" y="${ny}" width="${nw}" height="${nh}" rx="8" fill="#e9e1f5"/>
  <path d="M${nx - 20} ${ny + 8} L${nx + nw / 2} ${ny - 100} L${nx + nw + 10} ${ny + 8}z" fill="#3d4f8f" stroke="#3d4f8f" stroke-width="10" stroke-linejoin="round"/>
  ${snowCap(nx - 10, nx + nw, ny + 6, 14)}
  ${win(nx + 30, ny + 50, 46, 90, { arch: true })}${win(nx + 110, ny + 50, 46, 90, { arch: true, flicker: true })}${win(nx + 190, ny + 50, 46, 90, { arch: true })}
  <rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="8" fill="#ded3ef"/>
  <circle cx="${tx + tw / 2}" cy="${ty + 70}" r="34" fill="#fff" stroke="#3d4f8f" stroke-width="6"/>
  <path d="M${tx + tw / 2} ${ty + 70} v-24 M${tx + tw / 2} ${ty + 70} l16 8" stroke="#2b2b3a" stroke-width="5" stroke-linecap="round"/>
  <path d="M${tx + 22} ${ty + 230} V${ty + 160} a38 38 0 0 1 76 0 V${ty + 230}z" fill="#3d3550"/>
  <g class="bell" style="transform-origin:${tx + tw / 2}px ${ty + 150}px"><path d="M${tx + 60} ${ty + 150} c-20 0 -24 22 -24 40 l-8 14 h64 l-8 -14 c0 -18 -4 -40 -24 -40z" fill="#f3c95b"/><circle cx="${tx + 60}" cy="${ty + 212}" r="7" fill="#c9a227"/></g>
  ${hs('turmtuer', `<rect x="${tx + 36}" y="${G - 110}" width="48" height="110" rx="20" fill="#7a4a2f"/><circle cx="${tx + 74}" cy="${G - 52}" r="4" fill="#f3c95b"/>
    <rect x="${tx + 44}" y="${G - 86}" width="32" height="22" rx="3" fill="#fffbe6" transform="rotate(-6 ${tx + 60} ${G - 75})"/>`)}
  <g transform="rotate(7 ${tx + tw / 2} ${ty})">
    <path d="M${tx - 14} ${ty + 6} L${tx + tw / 2} ${ty - 200} L${tx + tw + 14} ${ty + 6}z" fill="#3d4f8f" stroke="#3d4f8f" stroke-width="10" stroke-linejoin="round"/>
    <path d="M${tx + 70} ${ty - 120} l22 30 -30 6z" fill="#2b2b3a"/>
    <path d="M${tx + tw / 2} ${ty - 200} v-40 M${tx + tw / 2 - 14} ${ty - 226} h28" stroke="#c9a227" stroke-width="6" stroke-linecap="round"/>
    <path d="M${tx - 14} ${ty + 6} L${tx + tw / 2} ${ty - 200}" stroke="#f4f1ff" stroke-width="10" stroke-linecap="round"/>
  </g>
  <path d="M${tx + tw - 10} ${ty + 30} l30 10 -10 30 -26 -8z" fill="#5fb3a1" opacity=".9"/>
  <path d="M${tx + tw + 4} ${ty + 34} l6 30" stroke="#2b2b3a" stroke-width="2"/>
  ${pine(x + 530, G - 4, 1.2)}${pine(x + 590, G + 6, .8, '#2a5f50')}
  ${elfHs('elf_klingel', x + 180, x + 80, x + 300, 'elf-klingel', 24)}
  ${hs('kloeppel', '<use href="#kloeppel" x="-40" y="-175" width="80" height="175"/>', x + 500, G + 10)}
  ${sign(x + 200, G + 70, 'Glockenturm')}`;
}

export function rathaus(x) {
  const bx = x + 70, bw = 420, bh = 300, by = G - bh;
  let servers = '';
  for (let i = 0; i < 6; i++) {
    servers += `<circle class="led${i % 3 === 0 ? ' led-red' : ''}" cx="${bx + 288 + (i % 3) * 12}" cy="${by + 72 + Math.floor(i / 3) * 14}" r="3.5" style="animation-delay:${(i * .37).toFixed(2)}s"/>`;
  }
  return `
  <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="10" fill="#7a8fd9"/>
  <path d="M${bx - 20} ${by + 10} h${bw + 40} l-30 -60 h-${bw - 20}z" fill="#3d3550" stroke="#3d3550" stroke-width="8" stroke-linejoin="round"/>
  ${snowCap(bx - 10, bx + bw + 10, by - 48, 12)}
  <path d="M${bx + bw / 2 - 80} ${by - 48} L${bx + bw / 2} ${by - 150} L${bx + bw / 2 + 80} ${by - 48}z" fill="#9aaae6" stroke="#9aaae6" stroke-width="8" stroke-linejoin="round"/>
  <circle cx="${bx + bw / 2}" cy="${by - 82}" r="26" fill="#fff" stroke="#3d3550" stroke-width="5"/>
  <path d="M${bx + bw / 2} ${by - 82} v-16 M${bx + bw / 2} ${by - 82} h12" stroke="#2b2b3a" stroke-width="4" stroke-linecap="round"/>
  <path d="M${bx + bw / 2} ${by - 150} v-60" stroke="#3d3550" stroke-width="5"/><path class="flag" d="M${bx + bw / 2 + 2} ${by - 210} q20 -8 40 0 q20 8 40 0 v28 q-20 8 -40 0 q-20 -8 -40 0z" fill="#e5484d"/>
  <g transform="translate(${bx + 60} ${by - 70}) rotate(-30)"><path d="M-30 0 a30 30 0 0 0 60 0z" fill="#e8e8f0"/><path d="M0 0 v-22" stroke="#9a9aa8" stroke-width="4"/><circle cx="0" cy="-24" r="5" fill="#9a9aa8"/></g>
  <path d="M${bx + bw - 50} ${by - 48} v-80" stroke="#9a9aa8" stroke-width="4"/><circle class="led led-red" cx="${bx + bw - 50}" cy="${by - 130}" r="6"/>
  ${win(bx + 30, by + 50, 54, 70)}${win(bx + 110, by + 50, 54, 70, { flicker: true })}
  ${hs('server', `<rect x="${bx + 270}" y="${by + 50}" width="54" height="70" rx="6" fill="#1d2440" stroke="#fff" stroke-width="5"/>${servers}`)}
  ${win(bx + 340, by + 50, 54, 70)}
  ${win(bx + 30, by + 170, 54, 70)}${win(bx + 340, by + 170, 54, 70)}
  <path d="M${bx + 150} ${G} v-110 a60 60 0 0 1 120 0 v110z" fill="#3d3550"/>
  <path d="M${bx + 120} ${G - 20} h180 v20 h-180z M${bx + 135} ${G - 36} h150 v16 h-150z" fill="#d6d0e8"/>
  <path d="M${bx + 150} ${G - 110} h120" stroke="#f3c95b" stroke-width="0"/>
  ${lights(bx, by + 20, bx + bw, by + 20, 6, 14, 41)}
  ${sign(bx + bw / 2, by + 30, 'RATHAUS', { size: 22, color: '#3d3550' })}
  ${bake(x + 40, G, .7)}
  ${hs('elf_bolzen', '<use href="#elf" x="-30" y="-110" width="60" height="110" style="--hat:#f7d23c;--band:#e5484d;--pom:#e5484d"/>', x + 92, G + 10)}
  ${hs('buergermeister', '<use href="#buergermeister" x="-40" y="-175" width="80" height="175"/>', x + 395, G + 8)}`;
}
