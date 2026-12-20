#!/usr/bin/env node
// Neues Passwort für die Sperre bis Heiligabend:  node tools/passwort.mjs "mein passwort"
// Gibt den Hash aus, der in js/data/sperre.js bei `passwort` eingetragen wird (Groß/Klein egal).
import { hash } from '../js/sperre.js';

const pw = process.argv.slice(2).join(' ');
if (!pw) { console.log('Aufruf: node tools/passwort.mjs "neues passwort"'); process.exit(1); }
console.log(`passwort: '${hash(pw)}',`);
