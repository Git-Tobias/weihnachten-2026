// Syntax, Imports/Exporte, verwaiste Dateien, Minispiel-Schnittstelle, Datei- und SVG-Verweise.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';
import { ROOT, read, files } from './load.mjs';

const PAGES = ['index.html', 'print.html', 'post.html']; // alle Seiten, die der Browser direkt öffnet

const resolve = (from, spec) => normalize(join(dirname(from), spec)).replaceAll('\\', '/');

function exportsOf(src) {
  const names = new Set();
  for (const m of src.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|let|var|class)\s+([\w$]+)/g)) names.add(m[1]);
  for (const m of src.matchAll(/export\s*\{([^}]*)\}/g)) m[1].split(',').forEach((p) => { const n = p.trim().split(/\s+as\s+/).pop(); if (n) names.add(n); });
  if (/export\s+default\b/.test(src)) names.add('default');
  return names;
}

function importsOf(src) {
  const out = [];
  for (const m of src.matchAll(/(?:^|\n)\s*(import|export)\s+([^'"`;]*?)\s+from\s+'([^']+)'/g)) {
    const [, kw, what, spec] = m;
    const names = [];
    if (kw === 'import') {
      const named = what.match(/\{([^}]*)\}/);
      if (named) named[1].split(',').forEach((p) => { const n = p.trim().split(/\s+as\s+/)[0]; if (n) names.push(n); });
      const def = what.replace(/\{[^}]*\}/, '').replace(/\*\s+as\s+\w+/, '').replace(/,/g, '').trim();
      if (def) names.push('default');
    } else if (what.startsWith('{')) what.replace(/[{}]/g, '').split(',').forEach((p) => { const n = p.trim().split(/\s+as\s+/)[0]; if (n) names.push(n); });
    out.push({ spec, names });
  }
  for (const m of src.matchAll(/(?:^|[^.\w])import\s*\(\s*'([^']+)'\s*\)/g)) out.push({ spec: m[1], names: [], dynamic: true });
  return out;
}

export function checkSyntax(R) {
  const list = [...files('js'), ...files('tools', '.mjs')];
  for (const f of list) {
    // Achtung: `node --check datei.js` meldet bei ES-Modulen ohne package.json KEINE Fehler (Exit 0).
    // Daher den Inhalt ausdrücklich als Modul prüfen.
    const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: read(f), encoding: 'utf8' });
    if (r.status !== 0) {
      const msg = (r.stderr || '').split('\n').find((l) => /Error/.test(l)) || 'Syntaxfehler';
      const line = (r.stderr || '').match(/\[stdin\]:(\d+)/)?.[1];
      R.err(line ? `${f}:${line}` : f, msg.trim());
    }
  }
  R.info(`${list.length} Dateien`);
}

export function checkImports(g, R) {
  const all = files('js');
  const graph = {};
  for (const f of all) {
    const src = read(f);
    graph[f] = [];
    for (const { spec, names, dynamic } of importsOf(src)) {
      if (!spec.startsWith('.')) { R.err(f, `Import „${spec}“: nur relative Pfade (./ oder ../) funktionieren ohne Build`); continue; }
      if (!spec.endsWith('.js')) { R.err(f, `Import „${spec}“: Dateiendung .js fehlt (Browser brauchen sie)`); continue; }
      const target = resolve(f, spec);
      if (!existsSync(join(ROOT, target))) { R.err(f, `Import „${spec}“: Datei ${target} fehlt`); continue; }
      graph[f].push(target);
      if (dynamic) continue;
      const ex = exportsOf(read(target));
      names.forEach((n) => { if (!ex.has(n)) R.err(f, `importiert „${n}“ aus ${target}, das dort nicht exportiert wird`); });
    }
  }
  // Minispiele werden über js/minigames/index.js nachgeladen
  Object.entries(g.minigames).forEach(([id, m]) => {
    const p = `js/minigames/${m.file}`;
    if (!existsSync(join(ROOT, p))) { R.err('js/minigames/index.js', `Minispiel ${id}: Datei ${p} fehlt`); return; }
    graph['js/minigames/index.js'].push(p);
    checkGameModule(id, p, R);
  });
  // Verwaiste Dateien: von den Einstiegen (PAGES) aus nie geladen
  const pages = PAGES.filter((p) => existsSync(join(ROOT, p)));
  const entry = pages.flatMap((p) => [...read(p).matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => {
    if (!existsSync(join(ROOT, m[1]))) R.err(p, `Skript ${m[1]} fehlt`);
    return m[1];
  }));
  const seen = new Set(), stack = entry.filter((e) => graph[e]);
  while (stack.length) { const f = stack.pop(); if (seen.has(f)) continue; seen.add(f); stack.push(...(graph[f] || [])); }
  all.filter((f) => !seen.has(f)).forEach((f) => R.warn(f, 'wird nirgends geladen (verwaist?)'));
  R.info(`${all.length} Module`);
}

/** Einheitliche Schnittstelle: export function start(host, opts) → Promise<boolean>. */
function checkGameModule(id, p, R) {
  const src = read(p);
  const m = src.match(/export\s+(async\s+)?function\s+start\s*\(([^)]*)\)/);
  if (!m) { R.err(p, `Minispiel ${id}: export function start(host, opts) fehlt`); return; }
  if (m[2].split(',').filter((x) => x.trim()).length !== 2) R.err(p, `Minispiel ${id}: start braucht genau zwei Parameter (host, opts)`);
  if (!m[1] && !/new Promise/.test(src)) R.err(p, `Minispiel ${id}: start muss ein Promise liefern (async oder new Promise)`);
  if (!/resolve\((?!\s*false\s*\))|return true/.test(src)) R.err(p, `Minispiel ${id}: liefert nie true (Sieg)`);
  if (id !== 'test' && !/frame\(/.test(src)) R.warn(p, `Minispiel ${id}: nutzt nicht frame() aus shared.js (einheitlicher Rahmen + „Später“-Knopf)`);
  if (id !== 'test' && /frame\(/.test(src) && !/onCancel/.test(src)) R.err(p, `Minispiel ${id}: frame() ohne onCancel – „Später“ beendet das Spiel nicht`);
}

/** Dateien (href/src/url/fetch/file) und SVG-Verweise (#id) müssen existieren. */
export function checkAssets(g, R) {
  const refs = [];
  const add = (file, path) => { if (!/^(https?:|data:|#|\$)/.test(path)) refs.push({ file, path }); };
  const html = PAGES.filter((p) => existsSync(join(ROOT, p)));
  html.forEach((f) => { for (const m of read(f).matchAll(/(?:href|src)="([^"]+)"/g)) add(f, m[1]); });
  files('css', '.css').forEach((f) => { for (const m of read(f).matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) add(f, resolve(f, m[1])); });
  files('js').forEach((f) => { for (const m of read(f).matchAll(/fetch\('([^']+)'\)/g)) add(f, m[1]); });
  g.playlist.filter((s) => s.file).forEach((s) => add('js/data/music.js', s.file));
  refs.forEach(({ file, path }) => { if (!existsSync(join(ROOT, path.split('?')[0]))) R.err(file, `Datei ${path} fehlt`); });

  const sources = ['assets/svg/sprites.svg', 'index.html', ...files('js')];
  const ids = new Set(g.svgIds);
  sources.forEach((f) => { for (const m of read(f).matchAll(/\bid="([\w-]+)"/g)) ids.add(m[1]); });
  let n = 0;
  sources.forEach((f) => {
    const t = read(f);
    for (const m of t.matchAll(/(?:href="#|url\(#)([\w-]+)(?![\w$-])/g)) {
      n++;
      if (!ids.has(m[1])) R.err(`${f}:${t.slice(0, m.index).split('\n').length}`, `SVG-Verweis #${m[1]} zeigt ins Leere`);
    }
  });
  R.info(`${refs.length} Dateien, ${n} SVG-Verweise`);
}
