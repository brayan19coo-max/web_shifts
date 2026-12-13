import { $ } from '../utils/dom.js';
import { formatPrice } from '../utils/format.js';
import { XMAS } from '../config.js';
import { getPack, isPackActive, packRegularPrice, packDiscount } from '../data/packs.js';

/**
 * Portada del pack destacado (XMAS.packId): precio, descuento, contador
 * hasta que se acaba y botón "Arma tu pack". Cuando el pack se vence
 * (también con la página abierta), la portada pasa a "Ver colección".
 */
const UNITS = [
  ['días', 86400],
  ['horas', 3600],
  ['min', 60],
  ['seg', 1],
];

function renderPrice(box, pack) {
  const discount = packDiscount(pack);
  box.innerHTML = `${formatPrice(pack.price)} <s>${formatPrice(packRegularPrice(pack))}</s>${discount ? ` <b>${discount}% OFF</b>` : ''}`;
}

function endsLabel(pack) {
  // endsAt es la medianoche en que se acaba: el último día es el anterior
  const last = new Date(new Date(pack.endsAt).getTime() - 1);
  return last.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', timeZone: XMAS.timeZone });
}

/** Contador d/h/m/s; llama a onEnd cuando llega a cero. */
function startClock(clock, endsAt, onEnd) {
  clock.innerHTML = `<span>Termina en</span>${UNITS.map(([label]) => `<b><em>00</em><small>${label}</small></b>`).join('')}`;
  const cells = [...clock.querySelectorAll('em')];
  const end = new Date(endsAt).getTime();
  let timer = 0;
  const tick = () => {
    let left = Math.max(0, Math.floor((end - Date.now()) / 1000));
    if (left <= 0) {
      clearInterval(timer);
      onEnd();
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
}

export function initPackHero() {
  const hero = $('[data-pack-hero]');
  if (!hero) return;
  const pack = getPack(XMAS.packId);
  const cta = $('[data-pack-cta]', hero);

  const showCollection = () => {
    $('[data-pack-eyebrow]', hero).textContent = `✦ SHIFT’S ✦`;
    ['[data-pack-price]', '[data-pack-clock]', '[data-pack-terms]'].forEach((sel) => $(sel, hero)?.remove());
    cta.removeAttribute('data-pack-open');
    cta.href = '#tienda';
    cta.textContent = 'Ver colección ↓';
    document.querySelectorAll('[data-xmas]').forEach((link) => (link.textContent = 'Bonnie & Clyde'));
  };

  if (!isPackActive(pack)) return showCollection();

  renderPrice($('[data-pack-price]', hero), pack);
  $('[data-pack-ends]', hero).textContent = `Hasta el ${endsLabel(pack)} · Envío aparte`;
  cta.dataset.packOpen = pack.id;
  cta.textContent = 'Arma tu pack →';
  if (pack.endsAt) startClock($('[data-pack-clock]', hero), pack.endsAt, showCollection);
}
