// Sperre bis Heiligabend: Vor dem Termin aus js/data/sperre.js zeigt das Spiel nur einen Countdown.
// Durchlass für die Spielleitung: ?admin in der URL oder das Passwort (gilt danach auf diesem Gerät).
import { sperre } from './data/sperre.js';
import { ueberflug } from './data/post.js';
import { el, openModal, closeModal } from './ui.js';

const KEY = 'frostwinkel.sperre.frei';
const ab = () => new Date(sperre.ab).getTime();

/** Kleiner Text-Hash (cyrb53), damit das Passwort nicht im Klartext im Code steht. Kein Krypto-Schutz. */
export function hash(text) {
  const s = String(text).trim().toLowerCase();
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

export const isFreed = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
export const isLocked = () => sperre.aktiv && Date.now() < ab() && !isFreed();
/** Spielleitung: Durchlass auf diesem Gerät wieder wegnehmen (z. B. nach dem Testen am Familien-Laptop) */
export function relock() { try { localStorage.removeItem(KEY); } catch { /* privat */ } }
export const opensAt = () => new Date(ab());

const pad = (n) => String(n).padStart(2, '0');
function parts(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
}

/** Zeigt die Sperre, falls nötig. Löst auf, sobald der Termin erreicht ist oder das Passwort stimmt. */
export function gate({ bypass = false } = {}) {
  if (bypass || !isLocked()) return Promise.resolve();
  const t = sperre.texte;
  const o = el(`<div id="sperre" class="overlay title sperre">
    <div class="title-card">
      <div class="title-kicker">${t.kicker}</div>
      <h1>Frostwinkel</h1>
      <div class="title-sub">${t.sub}</div>
      <div class="sp-count" aria-live="off">
        ${['Tage', 'Stunden', 'Minuten', 'Sekunden'].map((u) => `<div class="sp-unit"><b>00</b><span>${u}</span></div>`).join('')}
      </div>
      <p class="sp-text">${t.text}</p>
      <div class="sp-beacons"><i></i><i></i><i></i></div>
      <button class="sp-key" type="button" title="Spielleitung">${t.knopf}</button>
      <form class="sp-form hidden" autocomplete="off">
        <input type="password" placeholder="Passwort" aria-label="Passwort">
        <button class="btn" type="submit">Öffnen</button>
        <div class="sp-msg"></div>
      </form>
    </div></div>`);
  document.body.append(o);
  document.body.classList.add('title-open');
  openModal('sperre');
  const nums = [...o.querySelectorAll('.sp-unit b')];
  const form = o.querySelector('.sp-form');
  const input = form.querySelector('input');
  const hint = o.querySelector('.sp-text');
  const msg = form.querySelector('.sp-msg');
  o.querySelector('.sp-key').onclick = () => { form.classList.remove('hidden'); input.focus(); };

  return new Promise((resolve) => {
    let timer = 0;
    const open = () => {
      clearInterval(timer);
      o.classList.add('out');
      closeModal('sperre');
      setTimeout(() => o.remove(), 500);
      resolve();
    };
    const tick = () => {
      const left = ab() - Date.now();
      parts(left).forEach((v, i) => { const s = pad(v); if (nums[i].textContent !== s) nums[i].textContent = s; });
      const text = Date.now() >= new Date(ueberflug).getTime() ? t.textAlarm : t.text;
      if (hint.textContent !== text) hint.textContent = text;
      if (left <= 0) open();
    };
    tick();
    timer = setInterval(tick, 250);
    form.onsubmit = (e) => {
      e.preventDefault();
      if (hash(input.value) === sperre.passwort) {
        try { localStorage.setItem(KEY, '1'); } catch { /* privat: gilt dann nur jetzt */ }
        open();
      } else {
        msg.textContent = t.falsch;
        form.classList.remove('wrong'); void form.offsetWidth; form.classList.add('wrong');
        input.select();
      }
    };
  });
}
