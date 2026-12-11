// Sammelt Ergebnisse je Prüfbereich und gibt sie kurz aus (OK / Fehler / Hinweis mit Datei und Grund).
export function createReport() {
  const sections = [];
  return {
    section(name) {
      const s = { name, items: [], info: '' };
      sections.push(s);
      return {
        err: (file, msg) => s.items.push({ level: 'FEHLER', file, msg }),
        warn: (file, msg) => s.items.push({ level: 'HINWEIS', file, msg }),
        info: (text) => { s.info = text; },
      };
    },
    print({ quiet = false } = {}) {
      let errors = 0, warnings = 0;
      const lines = [];
      for (const s of sections) {
        const e = s.items.filter((i) => i.level === 'FEHLER');
        const w = s.items.filter((i) => i.level === 'HINWEIS');
        errors += e.length; warnings += w.length;
        const mark = e.length ? '✗' : '✓';
        const counts = [e.length && `${e.length} Fehler`, w.length && `${w.length} Hinweise`].filter(Boolean).join(', ');
        lines.push(`${mark} ${s.name}${s.info ? ` (${s.info})` : ''}${counts ? ` – ${counts}` : ''}`);
        for (const i of quiet ? e : [...e, ...w]) lines.push(`    ${i.level.padEnd(7)} ${i.file ? `${i.file}: ` : ''}${i.msg}`);
      }
      lines.push('', errors ? `ERGEBNIS: ${errors} Fehler, ${warnings} Hinweise` : `ERGEBNIS: OK (${warnings} Hinweise${quiet && warnings ? ', anzeigen ohne -q' : ''})`);
      console.log(lines.join('\n'));
      return errors;
    },
  };
}
