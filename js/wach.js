// Bildschirm wach halten und Eingabe-Feinheiten: Beim Auspacken liegt der Laptop minutenlang unberührt da.
let lock = null;

async function stayAwake() {
  if (lock || document.hidden || !navigator.wakeLock) return;
  try {
    lock = await navigator.wakeLock.request('screen');
    lock.addEventListener('release', () => { lock = null; });
  } catch { /* Akku-Sparmodus o. Ä.: dann eben nicht */ }
}

export function init() {
  window.addEventListener('pointerdown', stayAwake);
  document.addEventListener('visibilitychange', stayAwake);
  // Mit der Maus geklickte Knöpfe und Regler geben den Fokus wieder ab. Sonst löst die Leertaste im Dialog oder
  // Minispiel den zuletzt geklickten Knopf aus, und die Pfeiltasten verstellen die Lautstärke statt die Welt zu bewegen.
  window.addEventListener('pointerup', () => setTimeout(() => {
    const a = document.activeElement;
    if (a && (a.tagName === 'BUTTON' || a.type === 'range')) a.blur();
  }));
}
