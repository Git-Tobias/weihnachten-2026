// Gemeinsame UI-Helfer: Elemente bauen, Modals verwalten, Toasts, Tooltip, Bestätigungsdialog.

export const $ = (sel, root = document) => root.querySelector(sel);

export function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export const icon = (id, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${id}"/></svg>`;

// ── Modals (alles, was die Welt blockiert: Dialog, Panels, Minispiele, Titel) ──
const open = new Set();
// veiled = ein Vollbild-Overlay (Minispiel, Titel, Panel …) verdeckt die Welt. Dann ruhen Welt-Animationen und Schnee,
// sonst müsste der Browser den Weichzeichner hinter dem Overlay in jedem Frame neu berechnen.
const VISIBLE = new Set(['dialog']);
const sync = () => {
  document.body.classList.toggle('modal-open', open.size > 0);
  document.body.classList.toggle('veiled', [...open].some((n) => !VISIBLE.has(n)));
};
export function openModal(name) { open.add(name); sync(); }
export function closeModal(name) { open.delete(name); sync(); }
export const isVeiled = () => [...open].some((n) => !VISIBLE.has(n));
export const anyModal = () => open.size > 0;
export const isOpen = (name) => open.has(name);

// ── Toasts ──
export function toast(text, { kind = 'info', ms = 3200 } = {}) {
  let stack = $('#toasts');
  if (!stack) { stack = el('<div id="toasts"></div>'); document.body.append(stack); }
  const t = el(`<div class="toast toast-${kind}"></div>`);
  t.textContent = text;
  stack.append(t);
  requestAnimationFrame(() => t.classList.add('in'));
  setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 400); }, ms);
}

// ── Tooltip, folgt der Maus ──
let tip;
export function showTip(text, x, y) {
  if (!tip) { tip = el('<div id="tip"></div>'); document.body.append(tip); }
  tip.textContent = text;
  tip.style.transform = `translate(${x + 18}px, ${y + 14}px)`;
  tip.classList.add('show');
}
export function hideTip() { tip?.classList.remove('show'); }

// ── Bestätigung im Spiel-Stil (statt confirm()) ──
export function ask(question, yes = 'Ja', no = 'Abbrechen') {
  return new Promise((resolve) => {
    const m = el(`<div class="overlay ask"><div class="card pop">
      <p></p><div class="row"><button class="btn btn-ghost" data-a="0"></button><button class="btn" data-a="1"></button></div></div></div>`);
    m.querySelector('p').textContent = question;
    m.querySelector('[data-a="1"]').textContent = yes;
    m.querySelector('[data-a="0"]').textContent = no;
    openModal('ask');
    document.body.append(m);
    m.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]');
      if (!a) return;
      m.remove();
      closeModal('ask');
      resolve(a.dataset.a === '1');
    });
  });
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
