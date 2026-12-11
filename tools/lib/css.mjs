// CSS-Fallen in SVG: Eine CSS-Animation mit „transform“ ersetzt das transform-Attribut des Elements.
// Folge: Das Element springt an den Nullpunkt (so landete der Christbaum-Stern oben links in der Ecke,
// und die Klickfläche des Baums wuchs über Schlitten, Weihnachtsmann und Pixel). Abhilfe: Position in
// ein äußeres <g transform="…"> legen und nur ein inneres <g class="…"> animieren.
import { read, files } from './load.mjs';

export function checkCssTransforms(R) {
  const css = files('css', '.css').map((f) => read(f)).join('\n');
  const tfFrames = new Map(); // Keyframes mit transform → ihr Text
  for (const m of css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)) if (/transform/.test(m[2])) tfFrames.set(m[1], m[2].replace(/\s+/g, ''));
  const elemAnim = new Map(); // erste Klasse des letzten Selektorteils (das Element selbst) → Animation
  const animated = new Map(); // Klasse → Animation (nur wenn die Klasse im letzten Teil des Selektors steht)
  const noFrames = css.replace(/@keyframes\s+[\w-]+\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g, '');
  for (const m of noFrames.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const a = m[2].match(/animation(?:-name)?\s*:\s*([\w-]+)/);
    if (!a || !tfFrames.has(a[1])) continue;
    m[1].split(',').forEach((sel) => {
      const last = sel.trim().split(/\s+|>/).pop();
      for (const c of last.matchAll(/\.([\w-]+)/g)) animated.set(c[1], a[1]);
      const first = last.match(/^[\w-]*\.([\w-]+)/);
      if (first) elemAnim.set(first[1], a[1]);
    });
  }
  // Dasselbe in CSS: Ein Element hat dauerhaft ein CSS-transform (z. B. die umgedrehte Vorderseite
  // einer Memory-Karte, rotateY) und bekommt eine Animation mit transform → solange sie läuft, ist die
  // Drehung weg und das Element blitzt weg oder springt (Memory-Ruckler bei jedem Paar).
  for (const m of noFrames.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    const tf = m[2].match(/(?:^|[;\s])transform\s*:\s*([^;]+)/);
    if (!tf || /animation/.test(m[2]) || /^(none|scale\(1\))$/.test(tf[1].trim())) continue;
    const fn = tf[1].trim().split(/\)\s*/)[0].replace(/\s+/g, '') + ')'; // erste Funktion, z. B. rotateY(180deg)
    m[1].split(',').forEach((sel) => {
      const last = sel.trim().split(/\s+|>/).pop();
      if (last.includes(':')) return; // :hover/:active-Effekte sind kurz und harmlos
      const first = last.match(/^[\w-]*\.([\w-]+)/);
      const anim = first && elemAnim.get(first[1]);
      if (!anim || tfFrames.get(anim).includes(fn)) return; // Keyframes enthalten das Grund-transform schon
      R.err('css', `„${sel.trim()}“ hat ein festes transform (${tf[1].trim()}), bekommt aber die Animation ${anim} mit transform: Solange sie läuft, fehlt ${fn} (Ruckler, Element blitzt weg). Animation auf ein äußeres Element legen oder eigene Keyframes ohne transform.`);
    });
  }

  const sources = ['assets/svg/sprites.svg', 'index.html', ...files('js')];
  let n = 0;
  for (const f of sources) {
    for (const m of read(f).matchAll(/<[a-zA-Z]+\b[^>]*>/g)) {
      const tag = m[0];
      if (!/\stransform="/.test(tag)) continue;
      const cls = tag.match(/\sclass="([^"]*)"/);
      if (!cls) continue;
      n++;
      for (const c of cls[1].split(/\s+/)) {
        if (animated.has(c)) R.err(f, `Element mit transform-Attribut und Klasse „${c}“ (CSS-Animation ${animated.get(c)} mit transform): Die Animation überschreibt die Position. Position in ein äußeres <g transform> legen.`);
      }
    }
  }
  return n;
}
