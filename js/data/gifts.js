// Zentrale Zuordnung: Person → Farbe, Geschenk → Symbol + Titel.
// Dieselben Daten nutzen die Belohnungskarten im Spiel und die Etiketten-Seite (print.html).
// Titel und Symbole dürfen frei geändert werden. Gültige Symbole: siehe js/art/symbols.js

export const people = {
  markus:  { name: 'Markus',  color: '#2f7de1', light: '#dce9fb', dark: '#1b4f96' },
  bettina: { name: 'Bettina', color: '#e5484d', light: '#fbdfe0', dark: '#9c2328' },
  steffen: { name: 'Steffen', color: '#2fa84f', light: '#d9f2df', dark: '#1b6a31' },
};

// Reihenfolge = Reihenfolge im Spiel (Kapitel 1: Markus, 2: Bettina, 3: Steffen)
// "mit" ist der Text nach „… darf das Geschenk mit …“ (Dativ!)
export const gifts = [
  { id: 'm1', person: 'markus',  symbol: 'schneeflocke', mit: 'der Schneeflocke',   title: 'Der Neustart' },
  { id: 'm2', person: 'markus',  symbol: 'stern',        mit: 'dem Stern',          title: 'Der Rückenwind' },
  { id: 'm3', person: 'markus',  symbol: 'tanne',        mit: 'der Tanne',          title: 'Der Gipfelsturm' },
  { id: 'b1', person: 'bettina', symbol: 'glocke',       mit: 'der Glocke',         title: 'Der Schlussakkord' },
  { id: 'b2', person: 'bettina', symbol: 'herz',         mit: 'dem Herz',           title: 'Die Geheimzutat' },
  { id: 'b3', person: 'bettina', symbol: 'mond',         mit: 'dem Mond',           title: 'Die nächste Folge' },
  { id: 's1', person: 'steffen', symbol: 'kerze',        mit: 'der Kerze',          title: 'Der kritische Treffer' },
  { id: 's2', person: 'steffen', symbol: 'zuckerstange', mit: 'der Zuckerstange',   title: 'Die Premiere' },
  { id: 's3', person: 'steffen', symbol: 'lebkuchen',    mit: 'dem Lebkuchenmann',  title: 'Der Schmetterball' },
];

export const giftById = (id) => gifts.find((g) => g.id === id);
