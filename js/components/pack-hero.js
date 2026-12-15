import { $ } from '../utils/dom.js';
import { formatPrice } from '../utils/format.js';
import { XMAS } from '../config.js';
import { getPack, isPackActive, packRegularPrice, packDiscount } from '../data/packs.js';
import { startClock } from '../utils/countdown.js';

/**
 * Portada del pack destacado (XMAS.packId): precio, descuento, contador
 * hasta que se acaba y botón "Arma tu pack". Cuando el pack se vence
 * (también con la página abierta), la portada pasa a "Ver colección".
 */
function renderPrice(box, pack) {
  const discount = packDiscount(pack);
  box.innerHTML = `${formatPrice(pack.price)} <s>${formatPrice(packRegularPrice(pack))}</s>${discount ? ` <b>${discount}% OFF</b>` : ''}`;
}

function endsLabel(pack) {
  // endsAt es la medianoche en que se acaba: el último día es el anterior
  const last = new Date(new Date(pack.endsAt).getTime() - 1);
  return last.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', timeZone: XMAS.timeZone });
}

export function initPackHero() {
  const hero = $('[data-pack-hero]');
  if (!hero) return;
  const pack = getPack(XMAS.packId);
  const cta = $('[data-pack-cta]', hero);

  const showCollection = () => {
    $('[data-pack-eyebrow]', hero).textContent = `✦ SHIFT’S ✦`;
    ['[data-pack-price]', '[data-pack-clock]', '[data-pack-terms]', '[data-ask-gift]'].forEach((sel) => $(sel, hero)?.remove());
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
  const ask = $('[data-ask-gift]', hero);
  if (ask) {
    ask.dataset.packId = pack.id;
    ask.hidden = false;
  }
  if (pack.endsAt) startClock($('[data-pack-clock]', hero), pack.endsAt, { onEnd: showCollection });
}
