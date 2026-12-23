// Belohnungskarte: „Bettina darf das Geschenk mit dem Stern öffnen!“
import { people, giftById } from './data/gifts.js';
import { symbolSvg } from './art/symbols.js';
import { emit } from './state.js';
import { el, openModal, closeModal } from './ui.js';

function confetti(host, color) {
  const cols = [color, '#f7d23c', '#fff', '#5ad1ff', color];
  for (let i = 0; i < 60; i++) {
    const c = el('<i class="confetti"></i>');
    const a = Math.random() * Math.PI * 2, d = 200 + Math.random() * 380;
    c.style.setProperty('--dx', `${Math.cos(a) * d}px`);
    c.style.setProperty('--dy', `${Math.sin(a) * d - 120}px`);
    c.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
    c.style.background = cols[i % cols.length];
    c.style.animationDelay = `${Math.random() * 0.15}s`;
    host.append(c);
  }
}

/** Zeigt die Karte und wartet auf „Weiter“. */
export function show(giftId) {
  const g = giftById(giftId);
  const p = people[g.person];
  return new Promise((resolve) => {
    const o = el(`<div class="overlay reward" style="--pc:${p.color};--pl:${p.light};--pd:${p.dark}">
      <div class="rays"></div><div class="confetti-host"></div>
      <div class="reward-card">
        <div class="rc-top">Geschenk gefunden!</div>
        <div class="rc-symbol">${symbolSvg(g.symbol, p.color)}</div>
        <div class="rc-title">„${g.title}“</div>
        <p class="rc-text"><b>${p.name}</b> darf das Geschenk mit ${g.mit} öffnen!</p>
        <p class="rc-hint">Sucht unter dem Baum das Geschenk mit diesem Symbol in ${/[sxzß]$/.test(p.name) ? `${p.name}’` : `${p.name}s`} Farbe.</p>
        <button class="btn btn-big">Ausgepackt – weiter geht’s!</button>
      </div></div>`);
    document.body.append(o);
    openModal('reward');
    emit('sfx', 'reward');
    requestAnimationFrame(() => { o.classList.add('in'); confetti(o.querySelector('.confetti-host'), p.color); });
    o.querySelector('button').addEventListener('click', () => {
      emit('sfx', 'click');
      o.classList.remove('in');
      setTimeout(() => { o.remove(); closeModal('reward'); resolve(); }, 350);
    });
  });
}
