// Minispiel „Kasse Zuckerguss“ (Zwischen-Rätsel in Kapitel 2, Bäckerei): Wechselgeld herausgeben.
// Kundschaft kauft Gebäck und zahlt. Ihr legt das Rückgeld aus der Kasse auf den Teller.
// Die ersten Kunden zeigen die Summe auf dem Bon, später muss man selbst rechnen (Kopfrechnen à la Elevate).
// Erleichterung: Tipp-Knopf (Summe → Rückgeld → Teller füllen); nach 3 Fehlern stehen alle Summen auf dem Bon.
// opts: { title, who, items: { id: { name, price (Cent), icon } }, customers: [{ who, order: { id: n }, pay: [Cent…], say, sum: true/false, thanks }] }
import { el, wait } from '../ui.js';
import { emit } from '../state.js';
import { characters } from '../data/characters.js';
import { frame, assist, shake } from './shared.js';

const COINS = [1000, 500, 200, 100, 50, 20, 10];
const euro = (c) => `${(c / 100).toFixed(2).replace('.', ',')} €`;

function moneySvg(v) {
  if (v >= 500) {
    const col = { 500: '#8fae8a', 1000: '#e08a7a', 2000: '#7aa0d9' }[v] || '#aaa';
    return `<svg class="wg-note" viewBox="0 0 120 64"><rect x="2" y="2" width="116" height="60" rx="8" fill="${col}"/><rect x="10" y="10" width="100" height="44" rx="5" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>
      <circle cx="88" cy="32" r="14" fill="#fff" opacity=".35"/><text x="38" y="42" text-anchor="middle" font-size="28" font-weight="700" fill="#fff">${v / 100}</text></svg>`;
  }
  const euroCoin = v >= 100;
  const r = { 10: 22, 20: 25, 50: 28, 100: 27, 200: 30 }[v];
  return `<svg class="wg-coin" viewBox="0 0 64 64" style="width:${r * 2.2}px">
    <circle cx="32" cy="32" r="${r}" fill="${euroCoin ? (v === 100 ? '#d9a441' : '#c9c9d6') : '#d9a441'}"/>
    ${euroCoin ? `<circle cx="32" cy="32" r="${r * 0.68}" fill="${v === 100 ? '#c9c9d6' : '#d9a441'}"/>` : `<circle cx="32" cy="32" r="${r - 4}" fill="none" stroke="#b8862c" stroke-width="2"/>`}
    <text x="32" y="${32 + r * 0.32}" text-anchor="middle" font-size="${r * 0.85}" font-weight="700" fill="#5a3a12">${euroCoin ? v / 100 : v}</text></svg>`;
}

export function start(host, opts = {}) {
  const items = opts.items || {};
  const customers = opts.customers || [];
  return new Promise((resolve) => {
    let stopped = false;
    const finish = (ok) => { stopped = true; resolve(ok); };
    const { card, body, foot } = frame(host, { title: opts.title || 'Kasse Zuckerguss', who: opts.who || 'hanne', onCancel: () => finish(false) });
    card.classList.add('mg-wide', 'wg');
    const help = assist(3);

    body.innerHTML = `
      <div class="wg-top">
        <div class="wg-customer"><svg class="wg-face" viewBox="0 0 200 200"><use href=""/></svg><div class="wg-bubble"></div></div>
        <div class="wg-bon"><b>Bäckerei Zuckerguss</b><div class="wg-lines"></div><div class="wg-sum"></div><div class="wg-paid"></div></div>
      </div>
      <div class="wg-mid">
        <div class="wg-till">${COINS.map((v) => `<button class="wg-money" data-v="${v}" title="${euro(v)}">${moneySvg(v)}</button>`).join('')}</div>
        <div class="wg-plate"><div class="wg-plate-items"></div><div class="wg-plate-sum"></div></div>
      </div>
      <div class="wg-actions"><span class="wg-count"></span><p class="wg-msg"></p>
        <button class="btn btn-ghost wg-clear">Teller leeren</button><button class="btn wg-give">Rückgeld geben</button></div>`;
    const $ = (s) => body.querySelector(s);
    const bubble = $('.wg-bubble'), lines = $('.wg-lines'), sumEl = $('.wg-sum'), paidEl = $('.wg-paid');
    const plate = $('.wg-plate-items'), plateSum = $('.wg-plate-sum'), msg = $('.wg-msg'), count = $('.wg-count');
    const face = $('.wg-face use');
    const tipBtn = el('<button class="btn btn-ghost">Tipp</button>');
    const legend = el(`<p class="wg-prices">${Object.values(items).map((it) => `${it.icon} ${it.name} ${euro(it.price)}`).join(' · ')}</p>`);
    foot.append(legend, tipBtn);

    let idx = 0, onPlate = [], tips = 0, fails = 0, busy = false;
    const cur = () => customers[idx];
    const total = (c) => Object.entries(c.order).reduce((s, [id, n]) => s + items[id].price * n, 0);
    const paid = (c) => c.pay.reduce((a, b) => a + b, 0);
    const change = (c) => paid(c) - total(c);

    function showCustomer() {
      const c = cur();
      onPlate = []; tips = 0; fails = 0; busy = false;
      face.setAttribute('href', `#${characters[c.who]?.portrait || 'p-funke'}`);
      $('.wg-face').classList.remove('pop'); void $('.wg-face').getBBox(); $('.wg-face').classList.add('pop');
      bubble.innerHTML = `<b>${characters[c.who]?.name || ''}</b><span></span>`;
      bubble.querySelector('span').textContent = c.say || '';
      lines.innerHTML = Object.entries(c.order).map(([id, n]) =>
        `<div><span>${n} × ${items[id].icon} ${items[id].name}</span><span>${euro(items[id].price * n)}</span></div>`).join('');
      paidEl.innerHTML = `Gegeben: ${c.pay.map((v) => `<span class="wg-paid-item">${moneySvg(v)}</span>`).join('')} <b>${euro(paid(c))}</b>`;
      count.innerHTML = customers.map((_, i) => `<i class="${i < idx ? 'done' : i === idx ? 'now' : ''}"></i>`).join('');
      msg.textContent = '';
      showSum(c.sum || help.level > 0);
      drawPlate();
    }
    function showSum(on) { sumEl.innerHTML = `<span>Summe</span><b>${on ? euro(total(cur())) : '? ? ?'}</b>`; }
    function drawPlate() {
      plate.innerHTML = '';
      onPlate.sort((a, b) => b - a).forEach((v, i) => {
        const b = el(`<button class="wg-money wg-on" title="Zurück in die Kasse">${moneySvg(v)}</button>`);
        b.onclick = () => { onPlate.splice(i, 1); emit('sfx', 'click'); drawPlate(); };
        plate.append(b);
      });
      plateSum.textContent = onPlate.length ? `Auf dem Teller: ${euro(onPlate.reduce((a, b) => a + b, 0))}` : 'Rückgeld hierher legen';
    }

    body.querySelectorAll('.wg-till .wg-money').forEach((b) => (b.onclick = () => {
      if (busy || onPlate.length >= 14) return;
      onPlate.push(+b.dataset.v); emit('sfx', 'type'); drawPlate();
    }));
    $('.wg-clear').onclick = () => { onPlate = []; emit('sfx', 'click'); drawPlate(); };
    tipBtn.onclick = () => {
      if (busy) return;
      const c = cur();
      emit('sfx', 'note');
      msg.className = 'wg-msg';
      tips++;
      if (tips === 1) { showSum(true); msg.textContent = `💡 Die Summe steht jetzt auf dem Bon: ${euro(total(c))}.`; }
      else if (tips === 2) msg.textContent = `💡 ${euro(paid(c))} − ${euro(total(c))} = ${euro(change(c))} Rückgeld.`;
      else { // Notausgang: Teller passend füllen
        let rest = change(c); onPlate = [];
        COINS.forEach((v) => { while (rest >= v) { onPlate.push(v); rest -= v; } });
        drawPlate(); msg.textContent = '💡 Der Teller ist gefüllt. Jetzt nur noch „Rückgeld geben“.';
      }
    };

    $('.wg-give').onclick = async () => {
      if (busy) return;
      const c = cur(), sum = onPlate.reduce((a, b) => a + b, 0), want = change(c);
      if (sum !== want) {
        help.fail(); fails++;
        emit('sfx', 'nope'); shake(card);
        msg.className = 'wg-msg bad';
        msg.textContent = sum < want ? `${characters[c.who]?.name || 'Kundschaft'} zählt nach: Da fehlt noch etwas.` : `${characters[c.who]?.name || 'Kundschaft'} zählt nach: Das ist zu viel! Ehrlich währt am längsten.`;
        if (fails >= 2 || help.level > 0) showSum(true);
        return;
      }
      busy = true;
      msg.className = 'wg-msg ok';
      msg.textContent = c.thanks || 'Stimmt genau. Danke!';
      emit('sfx', 'unlock');
      await wait(1400);
      if (stopped) return;
      msg.className = 'wg-msg';
      idx++;
      if (idx >= customers.length) {
        card.classList.add('solved');
        msg.textContent = 'Die Schlange ist abgearbeitet!';
        await wait(900);
        if (!stopped) finish(true);
        return;
      }
      showCustomer();
    };

    showCustomer();
  });
}
