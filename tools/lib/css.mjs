// CSS-Fallen in SVG: Eine CSS-Animation mit „transform“ ersetzt das transform-Attribut des Elements.
// Folge: Das Element springt an den Nullpunkt (so landete der Christbaum-Stern oben links in der Ecke,
// und die Klickfläche des Baums wuchs über Schlitten, Weihnachtsmann und Pixel). Abhilfe: Position in
// ein äußeres <g transform="…"> legen und nur ein inneres <g class="…"> animieren.
import { read, files } from './load.mjs';

export function checkCssTransforms(R) {
  const css = files('css', '.css').map((f) => read(f)).join('\n');
  const tfFrames = new Set();
  for (const m of css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)) if (/transform/.test(m[2])) tfFrames.add(m[1]);
  const animated = new Map(); // Klasse → Animation (nur wenn die Klasse im letzten Teil des Selektors steht)
  const noFrames = css.replace(/@keyframes\s+[\w-]+\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g, '');
  for (const m of noFrames.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const a = m[2].match(/animation(?:-name)?\s*:\s*([\w-]+)/);
    if (!a || !tfFrames.has(a[1])) continue;
    m[1].split(',').forEach((sel) => {
      const last = sel.trim().split(/\s+|>/).pop();
      for (const c of last.matchAll(/\.([\w-]+)/g)) animated.set(c[1], a[1]);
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
