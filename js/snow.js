// Schneefall auf einem Canvas über der Welt (ohne Mausereignisse).
// Gezeichnet wird in CSS-Pixeln (dpr 1): Flocken dürfen weich sein, und ein 2x-Bildschirm muss nicht die vierfache Fläche löschen.
// Solange ein Overlay die Welt verdeckt (body.veiled), ruht der Schnee.
export function startSnow(canvas, count = 220) {
  const ctx = canvas.getContext('2d');
  let w, h, dpr;
  const flakes = [];
  const resize = () => {
    dpr = 1;
    w = canvas.width = window.innerWidth * dpr;
    h = canvas.height = window.innerHeight * dpr;
  };
  resize();
  window.addEventListener('resize', resize);
  for (let i = 0; i < count; i++) {
    const z = Math.random();
    flakes.push({ x: Math.random() * w, y: Math.random() * h, r: (0.8 + z * 2.6) * dpr, sp: (20 + z * 60) * dpr, ph: Math.random() * 6, a: 0.4 + z * 0.6 });
  }
  let last = performance.now(), wind = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (document.body.classList.contains('veiled')) { requestAnimationFrame(frame); return; }
    wind = Math.sin(now / 4000) * 14 * dpr;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    for (const f of flakes) {
      f.ph += dt;
      f.y += f.sp * dt;
      f.x += (wind + Math.sin(f.ph * 1.3) * 12 * dpr) * dt * (f.r / 2);
      if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
      if (f.x > w + 5) f.x = -5; else if (f.x < -5) f.x = w + 5;
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
