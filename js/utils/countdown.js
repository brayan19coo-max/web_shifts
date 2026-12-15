/**
 * Contador regresivo días / horas / min / seg dentro de un elemento.
 * Devuelve una función para detenerlo.
 */
const UNITS = [
  ['días', 86400],
  ['horas', 3600],
  ['min', 60],
  ['seg', 1],
];

/** Contador d/h/m/s; llama a onEnd cuando llega a cero. */
export function startClock(clock, endsAt, { label = 'Termina en', onEnd } = {}) {
  clock.innerHTML = `<span>${label}</span>${UNITS.map(([label]) => `<b><em>00</em><small>${label}</small></b>`).join('')}`;
  const cells = [...clock.querySelectorAll('em')];
  const end = new Date(endsAt).getTime();
  let timer = 0;
  const tick = () => {
    let left = Math.max(0, Math.floor((end - Date.now()) / 1000));
    if (left <= 0) {
      clearInterval(timer);
      onEnd?.();
      return;
    }
    UNITS.forEach(([, size], i) => {
      cells[i].textContent = String(Math.floor(left / size)).padStart(2, '0');
      left %= size;
    });
  };
  clock.hidden = false;
  tick();
  timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
}

