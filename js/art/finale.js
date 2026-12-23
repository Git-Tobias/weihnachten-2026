// Grafik fürs Finale: reparierter Schlitten, Kasimir im Geschirr (stehend und im Galopp) und das winkende Dorf.
// Genutzt vom Abflug (js/minigames/abflug.js) und von der Absturzstelle (loc-west.js).

/** Geschirr in den Koordinaten von #reindeer: Bauchgurt, Brustgurt, Zugriemen, Glöckchen */
export const harness = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 -121 Q-2 -92 4 -62" stroke="#8a2238" stroke-width="10"/>
    <path d="M4 -121 Q-2 -92 4 -62" stroke="#f3c95b" stroke-width="2.5" stroke-dasharray="1 6"/>
    <path d="M2 -88 Q34 -70 57 -88" stroke="#8a2238" stroke-width="9"/><path d="M0 -88 L-72 -88" stroke="#8a2238" stroke-width="7"/></g>
  <g fill="#f7d23c" stroke="#c9a227" stroke-width="1.5"><circle cx="16" cy="-77" r="5.5"/><circle cx="31" cy="-74" r="5.5"/><circle cx="46" cy="-79" r="5.5"/><circle cx="4" cy="-123" r="6"/></g>
  <circle cx="1" cy="-88" r="5" fill="#f3c95b"/>`;

const leg = (x, y, near, cls) => `<g transform="translate(${x} ${y})"><g class="ka-leg ${cls}"><rect x="-7" y="-4" width="14" height="${near ? 66 : 60}" rx="7" fill="${near ? '#9a6643' : '#7a4e33'}"/><rect x="-8" y="${near ? 54 : 48}" width="16" height="10" rx="3" fill="#3a2a22"/></g></g>`;

/** Kasimir im Galopp: Beine schwingen um die Hüfte, Körper und Kopf kommen aus #reindeer */
export const kasimirGalopp = () => `${leg(-50, -74, false, '')}${leg(32, -74, false, 'b')}
  <use href="#reindeer" x="-100" y="-210" width="210" height="210" style="--legs:none"/>
  ${leg(-34, -78, true, 'b')}${leg(46, -78, true, '')}${harness}`;

/** Reparierter Schlitten, Mitte bei 0, Kufen bei y ≈ 28. Mit Santa winkt er und hat Pakete an Bord. */
export const sleigh = ({ santa = false } = {}) => `
  ${santa ? `<path d="M-100 -36 h22 v24 h-22z" fill="#7b5cd6"/><path d="M-80 -50 h22 v38 h-22z" fill="#f08a4b"/><path d="M-66 -30 h24 v20 h-24z" fill="#5fb3a1"/>
    <path d="M-89 -36 v24 M-69 -50 v38 M-54 -30 v20" stroke="#f7d23c" stroke-width="3"/>` : ''}
  <path d="M-96 28 q-22 0 -22 -20 M-96 28 h170 q30 0 30 -28" stroke="#c9a227" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M-62 28 v-14 M0 28 v-14 M52 28 v-16" stroke="#c9a227" stroke-width="6"/>
  <path d="M-86 18 q-8 -50 20 -64 h74 q36 0 50 -36 q14 -6 20 6 q-6 64 -28 94z" fill="#d23c3c"/>
  <path d="M-74 -8 q0 -24 18 -30 h62" stroke="#f3c95b" stroke-width="5" fill="none" stroke-linecap="round"/>
  <g transform="translate(22 -8) rotate(-10)"><rect x="-13" y="-9" width="26" height="18" rx="4" fill="#b83030"/><path d="M-9 -9 v-4 M0 -9 v-4 M9 -9 v-4 M-9 9 v4 M0 9 v4 M9 9 v4" stroke="#f3c95b" stroke-width="2.5" stroke-linecap="round"/></g>
  ${santa ? `<circle cx="-30" cy="-58" r="22" fill="#d23c3c"/><use href="#santa-head" x="-56" y="-120" width="52" height="68"/>
    <g transform="translate(-14 -62)"><g class="cr-arm"><path d="M0 0 Q16 -14 20 -32" stroke="#d23c3c" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="21" cy="-36" r="6" fill="#fff"/><circle cx="22" cy="-43" r="6" fill="#2f6b57"/></g></g>` : ''}`;

/** Winkender Arm, Schulter bei (x, y). dir: 1 = nach rechts, -1 = nach links */
const arm = (x, y, dir, color, w, len, delay) => `<g transform="translate(${x * dir} ${y}) scale(${dir} 1)"><g class="cr-arm" style="animation-delay:-${delay}s">
  <path d="M0 0 Q${len * .55} ${-len * .25} ${len * .5} ${-len * .95}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/><circle cx="${len * .5}" cy="${-len * 1.05}" r="${w * .56}" fill="#f6c9a8"/></g></g>`;

// [Sprite, x, y, winkender Arm (1 rechts, -1 links, 0 keiner), Ärmelfarbe, Ruf, Hutfarbe für #elf]
const DORF = [
  ['elf', 90, 1010, 1, null, '', '#7b5cd6'], ['elf', 1838, 1004, -1, null, '', '#e5484d'],
  ['kloeppel', 210, 1040, 1, '#3d3550'], ['hanne', 372, 1052, 1, '#f08ab8', 'Zimtsterne nicht vergessen!'],
  ['elf-funke', 505, 1034, -1, null, 'FREIE BAHN!'], ['buergermeister', 640, 1050, 1, '#3d4f8f'], ['frieda', 782, 1044, 0, null, 'Zzz …'],
  ['elf-pixel', 905, 1036, 1], ['tilda', 1035, 1052, -1, '#e5484d'], ['henk', 1190, 1050, 1, '#2f9e8f', 'Tot ziens!'],
  ['elf-klingel', 1318, 1034, 1], ['lotte', 1440, 1052, -1, '#e5484d'], ['bodo', 1566, 1050, 1, '#5b3fa0'], ['udo', 1700, 1052, -1, '#2f5bb0', 'Schmetterball!'],
];

/** Alle Dorfbewohner im Vordergrund der Abflug-Szene (viewBox 1920×1080). Frieda schläft natürlich. */
export function crowd() {
  return `<g class="crowd">${DORF.map(([id, x, y, side, color, say, hat], i) => {
    const elf = id.startsWith('elf'), box = elf ? [-30, -110, 60, 110] : id === 'frieda' ? [-40, -150, 80, 160] : [-40, -175, 80, 175];
    const s = elf ? 1.15 : 1.1;
    const style = `${side ? `--arm-${side > 0 ? 'r' : 'l'}:none;` : ''}${hat ? `--hat:${hat}` : ''}`;
    const top = box[1] * s - (elf ? 18 : 34);
    return `<g transform="translate(${x} ${y})"><g ${side ? `class="cr-hop" style="animation-delay:-${(i * .37 % 1.1).toFixed(2)}s"` : ''}><g transform="scale(${s})">
      <use href="#${id}" x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" style="${style}"/>
      ${side ? arm(elf ? 12 : 16, elf ? -52 : -86, side, color || '#2e9160', elf ? 9 : 12, elf ? 34 : 50, (i * .23 % .7).toFixed(2)) : ''}</g></g>
      ${say ? `<g class="cr-say" style="animation-delay:${(0.5 + (i % 5) * .75).toFixed(2)}s"><rect x="${-say.length * 6.4 - 16}" y="${top - 34}" width="${say.length * 12.8 + 32}" height="44" rx="18" fill="#fff"/><path d="M-9 ${top + 8} h18 l-9 14z" fill="#fff"/><text y="${top - 5}" text-anchor="middle" font-size="23" font-weight="700" fill="#3a2766">${say}</text></g>` : ''}</g>`;
  }).join('')}</g>`;
}
