import { BRAND } from '../config.js';
import { getPack, isPackActive } from '../data/packs.js';
import { getProduct } from '../data/products.js';
import { formatPrice } from '../utils/format.js';
import { shareLink, siteLink } from '../utils/share.js';
import { whenSiteIdle } from '../utils/perf.js';
import { bus } from '../core/bus.js';
import { toast } from './toast.js';

/**
 * "Pídeselo a alguien": manda el link de un pack o de una prenda (como
 * lista de deseos) por WhatsApp o por el menú de compartir del celular.
 *   - <button data-ask-gift data-pack-id="...">  → ?pack=id
 *   - <button data-ask-gift data-product-id="..."> → ?prenda=id
 * Quien abre ese link entra a la web y le aparece el pack o la prenda.
 */
function packMessage(pack) {
  const until = pack.endsAt ? ' por tiempo limitado' : '';
  return {
    title: pack.name,
    text: `Mira el ${pack.name} de ${BRAND.name} 👀 ${formatPrice(pack.price)}${until}. ¿Me lo regalas? 🎁`,
    url: siteLink({ pack: pack.id }),
  };
}

function productMessage(product) {
  return {
    title: product.name,
    text: `Mira esta ${product.name} de ${BRAND.name} 👀 ¿Me la regalas? 🎁`,
    url: siteLink({ prenda: product.id }),
  };
}

/** Si alguien llegó por un link compartido, le abre el pack o la prenda. */
function openSharedLink() {
  const params = new URLSearchParams(location.search);
  const pack = getPack(params.get('pack'));
  const product = getProduct(params.get('prenda'));
  if (!pack && !product) return;
  whenSiteIdle(() => {
    if (pack && isPackActive(pack)) bus.emit('pack:open', { id: pack.id });
    else if (product) bus.emit('quickview:open', { id: product.id, colorIndex: 0 });
    history.replaceState(null, '', siteLink());
  }, { delay: 600 });
}

export function initAskGift() {
  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-ask-gift]');
    if (!button) return;
    const pack = getPack(button.dataset.packId);
    const product = getProduct(button.dataset.productId);
    const message = pack ? packMessage(pack) : product ? productMessage(product) : null;
    if (!message) return;
    const how = await shareLink(message);
    if (how !== 'cancelled') toast('¡Listo! Ahora a esperar el regalo 🎁', 'success');
  });
  openSharedLink();
}
