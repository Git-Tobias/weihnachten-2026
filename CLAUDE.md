# Hinweise für Claude

- Vor jeder Arbeit lesen: `docs/LERNLOG.md` (bekannte Fehler + Lösungen), `docs/BACKLOG.md`, `docs/ERWEITERN.md`.
- Inhalte nur über die Verzeichnisse in `js/data/` erweitern; Logik-Module klein halten.
- Nach jedem gelösten Problem einen Eintrag in `docs/LERNLOG.md`, neue Ideen in `docs/BACKLOG.md`.
- Vor dem Push: `node tools/check.mjs` und `node tools/smoke.mjs --shots` (beide `ERGEBNIS: OK`), dann die Prüfroutine aus `docs/LERNLOG.md`.
- Tool-Ausgabe ist kurz gehalten: Fehler zeigen Datei und Grund, Sackgassen den Klickweg. Erst das Tool fragen, dann Code lesen.
- Alle Texte auf Deutsch. Veröffentlicht wird `main` über GitHub Pages.
