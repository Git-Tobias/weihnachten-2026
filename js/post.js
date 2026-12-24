// Vorab-Seite „Post aus Frostwinkel“ (post.html): Brief, Countdown und wuselnde Elfen, gebaut fürs Handy.
// Texte: js/data/post.js · Startzeit: js/data/sperre.js · Grafik: js/art/postszene.js
import { sperre } from './data/sperre.js';
import { ueberflug, brief, phasen, aufgaben, planTexte, leute, alarmSprueche } from './data/post.js';
import { szene, umschlag } from './art/postszene.js';
import { GROUND } from './art/helpers.js';
import { on } from './state.js';
import { el, icon } from './ui.js';
import { startSnow } from './snow.js';
import * as audio from './audio.js';

const $ = (id) => document.getElementById(id);
const zeit = (s) => new Date(s).getTime();
const START = zeit(sperre.ab), RUMMS = zeit(ueberflug);
// ?zeit=2026-12-24T18:50 stellt die Uhr der Seite (Vorschau für Tobi und Tests); sie läuft von dort weiter
const versatz = (() => { const z = zeit(new URLSearchParams(location.search).get('zeit') || ''); return Number.isFinite(z) ? z - Date.now() : 0; })();
const jetzt = () => Date.now() + versatz;
// gleiche Grenze wie die Weiterleitung in index.html: Hier läuft das Spiel nicht
const klein = window.matchMedia('(max-width: 1100px), (max-height: 600px)');

// hängt an der Startzeit: Wird verschoben, kommt der Umschlag auch bei allen wieder, die ihn schon offen hatten
const GELESEN = `frostwinkel.post.gelesen.${sperre.ab}`;
const gelesen = () => { try { return localStorage.getItem(GELESEN) === '1'; } catch { return false; } };

// ── Szene und Elfen ──
const svg = $('szene');
const laeufer = [];
let halb = 230;

function groesse() {
  const w = svg.clientWidth || innerWidth, h = svg.clientHeight || innerHeight;
  const quer = w > h && h <= 520;               // Handy im Querformat: Text links, Dorf rechts und näher dran
  const vh = quer ? 640 : 1000, vw = vh * w / h;
  // Dorf so weit hochschieben, dass auch die vorderste Elfenreihe über der Fußleiste steht
  const oben = quer ? 360 : Math.max(0, GROUND + 88 - vh * $('fuss').offsetTop / h);
  svg.setAttribute('viewBox', `${-vw * (quer ? 0.72 : 0.5)} ${oben} ${vw} ${vh}`);
  halb = Math.min(vw * (quer ? 0.28 : 0.5), 620);
}

function bauen() {
  svg.innerHTML = szene(leute);
  svg.querySelectorAll('.laeufer').forEach((g) => {
    const [von, bis, tempo, reihe] = leute[g.dataset.wer].lauf;
    laeufer.push({ g, id: g.dataset.wer, von, bis, tempo, y: GROUND + [8, 44, 78][reihe], t: Math.random(), dir: Math.random() < 0.5 ? -1 : 1, ph: Math.random() * 6, pause: 0 });
  });
  groesse();
  window.addEventListener('resize', groesse);
  svg.addEventListener('click', (e) => { const g = e.target.closest('[data-wer]'); if (g) sagen(g); });
}

let zuletzt = performance.now();
function bild(now) {
  const dt = Math.min(0.05, (now - zuletzt) / 1000);
  zuletzt = now;
  const eile = phase === 'vorher' ? 1 : 2.4;
  for (const l of laeufer) {
    if (l.g === sprecher && phase === 'vorher') l.pause = Math.max(l.pause, 0.3); // wer redet, bleibt stehen
    if (l.pause > 0) l.pause -= dt * eile;
    else {
      l.t += (l.dir * l.tempo * eile * dt) / ((l.bis - l.von) * halb);
      if (l.t > 1 || l.t < 0) { l.dir *= -1; l.t = Math.max(0, Math.min(1, l.t)); l.pause = 0.4 + Math.random() * 1.6; }
      l.ph += dt * 10 * eile;
    }
    const x = (l.von + (l.bis - l.von) * l.t) * halb;
    const hops = l.pause > 0 ? 0 : -Math.abs(Math.sin(l.ph)) * 6;
    l.g.setAttribute('transform', `translate(${x.toFixed(1)} ${(l.y + hops).toFixed(1)}) scale(${l.dir} 1)`);
  }
  if (sprecher) blaseSetzen();
  requestAnimationFrame(bild);
}

// ── Sprechblase ──
const blase = $('blase');
const zaehler = {};
let sprecher = null, blaseEnde = 0;

function sagen(g) {
  const id = g.dataset.wer, l = leute[id];
  // Turm und Baum reden auch bei Alarm nicht mit
  const liste = phase !== 'vorher' && !['turm', 'baum'].includes(id) ? alarmSprueche : l.sagt;
  zaehler[id] = (zaehler[id] ?? Math.floor(Math.random() * liste.length)) + 1;
  blase.querySelector('b').textContent = l.name;
  blase.querySelector('span').textContent = liste[zaehler[id] % liste.length];
  sprecher = g;
  blase.classList.remove('da'); void blase.offsetWidth; blase.classList.add('da');
  blaseSetzen();
  blaseEnde = performance.now() + 5500;
  audio.sfx.click();
}
function blaseSetzen() {
  const r = sprecher.getBoundingClientRect();
  const mitte = Math.max(16, Math.min(innerWidth - 16, r.left + r.width / 2));
  const b = blase.offsetWidth;
  const links = Math.max(10, Math.min(innerWidth - b - 10, mitte - b / 2));
  blase.style.left = `${links}px`;
  blase.style.top = `${Math.max($('kopf').getBoundingClientRect().bottom + blase.offsetHeight + 8, r.top - 12)}px`;
  blase.style.setProperty('--zipfel', `${Math.max(22, Math.min(b - 22, mitte - links))}px`);
}
function blaseWeg() { sprecher = null; blase.classList.remove('da'); }

/** Ab und zu sagt jemand von selbst etwas, damit man merkt, dass man antippen kann */
function plaudern() {
  if (sprecher && performance.now() > blaseEnde) blaseWeg();
  if (sprecher || document.hidden || document.querySelector('.karte-huelle') || performance.now() < blaseEnde + 6000) return;
  const da = laeufer.filter((l) => { const r = l.g.getBoundingClientRect(); return r.left > 0 && r.right < innerWidth; });
  if (da.length) sagen(da[Math.floor(Math.random() * da.length)].g);
}

// ── Uhr, Phasen, Aufgaben ──
let phase = '', stand = -1;
const zwei = (n) => String(n).padStart(2, '0');

function takt() {
  const t = jetzt(), rest = Math.max(0, Math.ceil((START - t) / 1000));
  const p = t >= START ? 'offen' : t >= RUMMS ? 'alarm' : 'vorher';
  if (p !== phase) phaseSetzen(p);
  [Math.floor(rest / 86400), Math.floor(rest / 3600) % 24, Math.floor(rest / 60) % 60, rest % 60].forEach((v, i) => {
    const f = $('zaehler').children[i], s = i ? zwei(v) : String(v);
    if (f.firstElementChild.textContent !== s) f.firstElementChild.textContent = s;
    if (i === 0) { f.hidden = v === 0; f.lastElementChild.textContent = v === 1 ? 'Tag' : 'Tage'; }
  });
  const n = aufgaben.filter((a) => t >= zeit(a.ab)).length;
  if (n !== stand) { stand = n; aufgabenSetzen(); }
  const d = new Date(t);
  uhr('.uhr-min', d.getMinutes() * 6); uhr('.uhr-std', (d.getHours() % 12) * 30 + d.getMinutes() / 2);
}
const uhr = (sel, grad) => svg.querySelector(sel).setAttribute('transform', `rotate(${grad} 177 ${GROUND - 252})`);

function phaseSetzen(p) {
  phase = p;
  const d = phasen[p];
  document.body.dataset.phase = p;
  $('sub').textContent = d.sub;
  $('text').textContent = p === 'offen' && !klein.matches ? d.textLaptop : d.text;
  $('start').textContent = phasen.offen.knopf;
  $('start').hidden = !(p === 'offen' && !klein.matches);
  blaseWeg();
}

function aufgabenSetzen() {
  svg.querySelectorAll('[data-teil]').forEach((g) => g.classList.toggle('da', aufgaben.slice(0, stand).some((a) => a.teil === g.dataset.teil)));
  const dran = aufgaben[stand];
  $('plan-titel').textContent = dran ? `${planTexte.gerade}: ${dran.jetzt}` : planTexte.alarm;
  $('plan-zahl').textContent = planTexte.zaehler(stand, aufgaben.length);
  $('plan-balken').style.width = `${(stand / aufgaben.length) * 100}%`;
  groesse(); // die Fußleiste kann ein- oder zweizeilig sein
}

// ── Karten: Umschlag, Brief, Aufgabenliste ──
function karte(html, { zu = true } = {}) {
  document.querySelector('.karte-huelle')?.remove();
  blaseWeg();
  const k = el(`<div class="karte-huelle"><div class="karte" role="dialog" aria-modal="true">${html}</div></div>`);
  k.addEventListener('click', (e) => { if (e.target.closest('[data-zu]') || (zu && e.target === k)) k.remove(); });
  document.body.append(k);
  return k;
}

function umschlagZeigen() {
  const k = karte(`<button class="umschlag" type="button">${umschlag(brief)}<span class="btn btn-big">${brief.knopf}</span></button>`, { zu: false });
  k.classList.add('post');
  k.querySelector('.umschlag').onclick = (e) => {
    e.currentTarget.onclick = null;
    audio.start();
    audio.sfx.unlock();
    k.classList.add('auf');
    setTimeout(() => briefZeigen(true), 650);
  };
}

function briefZeigen(erstesMal = false) {
  try { localStorage.setItem(GELESEN, '1'); } catch { /* privat: dann kommt der Umschlag eben wieder */ }
  karte(`<article class="brief">
    <div class="brief-kopf">${brief.absender}</div>
    <p>${brief.anrede}</p>${brief.absaetze.map((a) => `<p>${a}</p>`).join('')}
    <div class="brief-termin">${brief.tag} ${brief.terminAlt ? `<s>${brief.terminAlt}</s> ` : ''}${brief.termin}</div>
    <p>${brief.mitbringen}</p><p class="brief-gruss">${brief.gruss}</p><p class="brief-ps">${brief.ps}</p>
    <button class="btn" type="button" data-zu>${erstesMal ? brief.weiter : brief.zurueck}</button></article>`);
}

function planZeigen() {
  const offen = aufgaben.length - stand - 1;
  karte(`<article class="brief liste">
    <div class="brief-kopf">${planTexte.titel}</div>
    <ul>${aufgaben.slice(0, stand).map((a) => `<li class="fertig">${a.fertig}</li>`).join('')}
    ${aufgaben[stand] ? `<li class="dran">${planTexte.gerade}: ${aufgaben[stand].jetzt}</li>` : ''}</ul>
    <p class="brief-ps">${offen > 0 ? planTexte.geheim(offen) : stand === aufgaben.length ? planTexte.alarm : ''}</p>
    <button class="btn" type="button" data-zu>${brief.zurueck}</button></article>`);
}

// ── Ton: erst nach dem ersten Tippen, und nie weiter, wenn das Handy in der Tasche steckt ──
let ctx = null;
on('audiostart', (a) => { ctx = a.ctx; tonZeigen(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) ctx?.suspend(); });
function tonZeigen() {
  const an = !!ctx && !audio.settings.muted;
  $('ton').innerHTML = icon(an ? 'vol' : 'mute');
  $('ton').setAttribute('aria-label', an ? 'Musik aus' : 'Musik an');
}
$('ton').onclick = () => {
  if (ctx) audio.toggleMute();
  else { if (audio.settings.muted) audio.toggleMute(); audio.start(); }
  tonZeigen();
};

async function los() {
  const r = await fetch('assets/svg/sprites.svg');
  if (!r.ok) throw new Error(`sprites.svg: HTTP ${r.status}`);
  $('sprites').innerHTML = await r.text();
  bauen();
  tonZeigen();
  takt();
  setInterval(takt, 250);
  setInterval(plaudern, 1000);
  klein.addEventListener('change', () => phaseSetzen(phase));
  startSnow($('snow'), klein.matches ? 90 : 200);
  $('plan').onclick = planZeigen;
  $('brief').onclick = () => briefZeigen();
  requestAnimationFrame(bild);
  document.body.classList.add('ready');
  if (!gelesen() && phase === 'vorher') umschlagZeigen();
}
los().catch((err) => { console.error(err); window.ladeFehler?.(); });
