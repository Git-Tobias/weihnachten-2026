// Sperre bis Heiligabend: Vorher zeigt Frostwinkel nur einen Countdown statt des Spiels.
// Durchlass für die Spielleitung: ?admin in der URL oder das Passwort unten links auf der Sperrseite
// (gilt danach auf diesem Gerät, bis man in der Spielleitung „Sperre wieder an“ drückt).

export const sperre = {
  aktiv: true,                    // false = keine Sperre
  ab: '2026-12-24T19:00:00',      // ab hier offen (auch Countdown auf post.html), Ortszeit des Laptops (ohne „Z“ am Ende!)
  passwort: '581hpjisf6',         // Hash, neu erzeugen mit: node tools/passwort.mjs "neues passwort"
  texte: {
    kicker: 'Festkomitee Frostwinkel',
    sub: 'öffnet an Heiligabend um 19 Uhr',
    text: 'Neue Uhrzeit: Der Weihnachtsmann hat zwei Stunden Verspätung. Bis dahin bleibt abgesperrt. Bitte nicht hinter die Warnbaken treten.',
    textAlarm: 'Um 18:42 Uhr hat es laut gerumst. Der Krisenstab tagt. Bitte Ruhe bewahren und nicht hinter die Warnbaken treten.', // ab `ueberflug` (post.js), wie auf der Handy-Seite
    knopf: '🔑',
    falsch: 'Falsches Passwort. Die Elfin am Absperrband schüttelt den Kopf.',
  },
};
