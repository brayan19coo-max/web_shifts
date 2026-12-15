import { $, escapeHtml } from '../utils/dom.js';
import { formatPrice } from '../utils/format.js';
import { getPack, isPackActive, packProducts, packRegularPrice, packDiscount } from '../data/packs.js';
import { isSizeSoldOut } from '../data/products.js';
import { addPack } from '../core/cart-store.js';
import { swatchInner } from './price-tag.js';
import { createModal } from './modal.js';
import { sound } from '../audio/sound-manager.js';
import { bus } from '../core/bus.js';
import { toast } from './toast.js';

/**
 * "Arma tu pack": por cada prenda del pack se elige color y talla, y el
 * pack entra al carrito como una sola línea con su precio especial.
 * Se abre con cualquier botón [data-pack-open="id-del-pack"] o con
 * bus.emit('pack:open', { id }).
 */
export function initPackBuilder() {
  const element = $('#pack-builder');
  if (!element) return;
  const content = $('[data-pack-content]', element);
  const modal = createModal(element, { owner: 'pack', closeSelector: '[data-pack-close]' });

  let pack = null;
  let products = [];
  let picks = []; // una elección por prenda: { colorIndex, size }

  const photoOf = (product, colorIndex) => {
    const set = product.gallery?.[colorIndex] || product.gallery?.[0];
    return set?.find((g) => !g.model) || set?.[0];
  };

  const partHTML = (product, i) => {
    const { colorIndex, size } = picks[i];
    const photo = photoOf(product, colorIndex);
    return `
      <div class="pack__photo">${photo ? `<img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.alt || product.name)}">` : ''}</div>
      <h3 class="pack__name">${escapeHtml(product.name)}</h3>
      <p class="qv__label">Color — <span>${escapeHtml(product.colors[colorIndex].name)}</span></p>
      <div class="qv__swatches">
        ${product.colors
          .map(
            (c, k) => `<button type="button" class="swatch swatch--lg${k === colorIndex ? ' is-active' : ''}"
              data-pack-color="${k}" aria-label="${escapeHtml(c.name)}" aria-pressed="${k === colorIndex}"
              style="--swatch:${c.hex}" data-sfx="tick">${swatchInner(c)}</button>`,
          )
          .join('')}
      </div>
      <p class="qv__label">Talla <span class="qv__hint" data-pack-hint>${size ? '' : '— elige una'}</span></p>
      <div class="qv__sizes" data-pack-sizes>
        ${product.sizes
          .map((s) =>
            isSizeSoldOut(product, s)
              ? `<button type="button" class="size is-soldout" disabled title="Agotada">${escapeHtml(s)}</button>`
              : `<button type="button" class="size${s === size ? ' is-active' : ''}" data-pack-size="${escapeHtml(s)}"
                  aria-pressed="${s === size}" data-sfx="tick" data-sfx-hover="hover">${escapeHtml(s)}</button>`,
          )
          .join('')}
      </div>`;
  };

  const renderPart = (i) => {
    $(`[data-pack-part="${i}"]`, content).innerHTML = partHTML(products[i], i);
  };

  const render = () => {
    const discount = packDiscount(pack);
    content.innerHTML = `
      <header class="pack__head">
        <h2 class="qv__name" id="pack-title">${escapeHtml(pack.name)}</h2>
        <p class="pack__price">
          <strong>${formatPrice(pack.price)}</strong>
          <s>${formatPrice(packRegularPrice(pack))}</s>
          ${discount ? `<b>${discount}% OFF</b>` : ''}
        </p>
        ${pack.tagline ? `<p class="pack__tagline">${escapeHtml(pack.tagline)}</p>` : ''}
      </header>
      <div class="pack__parts">
        ${products.map((_, i) => `<section class="pack__part" data-pack-part="${i}" aria-label="${escapeHtml(products[i].name)}"></section>`).join('<span class="pack__plus" aria-hidden="true">+</span>')}
      </div>
      <footer class="pack__foot">
        ${pack.note ? `<p class="pack__note">${escapeHtml(pack.note)}</p>` : ''}
        <button type="button" class="btn btn--accent btn--block" data-pack-add data-sfx-hover="hover">
          <span>Agregar pack al carrito</span><span class="btn__arrow">→</span>
        </button>
        <button type="button" class="pack__ask" data-ask-gift data-pack-id="${escapeHtml(pack.id)}" data-sfx="click">🎁 Pídeselo a alguien</button>
      </footer>`;
    products.forEach((_, i) => renderPart(i));
  };

  const open = ({ id }) => {
    pack = getPack(id);
    if (!isPackActive(pack)) {
      toast('Este pack ya no está disponible', 'error');
      return;
    }
    products = packProducts(pack);
    picks = products.map(() => ({ colorIndex: 0, size: null }));
    render();
    modal.open();
  };

  /** Marca las prendas sin talla; devuelve true si todo está completo. */
  const validate = () => {
    let ok = true;
    picks.forEach((pick, i) => {
      if (pick.size) return;
      ok = false;
      const part = $(`[data-pack-part="${i}"]`, content);
      const sizes = $('[data-pack-sizes]', part);
      sizes.classList.remove('is-shake');
      void sizes.offsetWidth;
      sizes.classList.add('is-shake');
      $('[data-pack-hint]', part).classList.add('is-error');
    });
    return ok;
  };

  const add = () => {
    if (!validate()) {
      sound.play('error');
      return;
    }
    addPack({
      packId: pack.id,
      parts: products.map((product, i) => ({
        id: product.id,
        size: picks[i].size,
        color: product.colors[picks[i].colorIndex].name,
      })),
    });
    sound.play('add');
    bus.emit('cart:fly', { from: $('.pack__parts', content), color: 'var(--accent)' });
    toast(`${pack.name} agregado 🎁`, 'success');
    modal.close();
  };

  element.addEventListener('click', (event) => {
    const t = event.target;
    const part = t.closest('[data-pack-part]');
    if (part) {
      const i = Number(part.dataset.packPart);
      const color = t.closest('[data-pack-color]');
      const size = t.closest('[data-pack-size]');
      const picked = color || size;
      if (!picked) return;
      if (color) picks[i].colorIndex = Number(color.dataset.packColor);
      if (size) picks[i].size = size.dataset.packSize;
      renderPart(i);
      // el foco vuelve al mismo botón (para quien navega con teclado)
      const again = color ? `[data-pack-color="${color.dataset.packColor}"]` : `[data-pack-size="${size.dataset.packSize}"]`;
      $(again, part)?.focus({ preventScroll: true });
      return;
    }
    if (t.closest('[data-pack-add]')) add();
  });

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-pack-open]');
    if (!trigger) return;
    event.preventDefault();
    open({ id: trigger.dataset.packOpen });
  });

  bus.on('pack:open', open);
}
