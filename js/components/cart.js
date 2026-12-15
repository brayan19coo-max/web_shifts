import { $, escapeHtml, lockScroll, trapFocus } from '../utils/dom.js';
import { formatPrice } from '../utils/format.js';
import { BRAND } from '../config.js';
import { cartStore, changeQty, removeItem, clearCart, getLines, unitPrice } from '../core/cart-store.js';
import { checkoutStore, orderSummary, resetGift } from '../core/checkout-store.js';
import { productVisual } from './product-art.js';
import { sound } from '../audio/sound-manager.js';
import { bus } from '../core/bus.js';
import { toast } from './toast.js';

/** Carrito lateral: líneas, cantidades, envío gratis y checkout. */
export function initCart() {
  const drawer = $('#cart');
  const list = $('[data-cart-lines]', drawer);
  const subtotal = $('[data-cart-subtotal]', drawer);
  const shipping = $('[data-cart-shipping]', drawer);
  const checkout = $('[data-cart-checkout]', drawer);
  const title = $('[data-cart-title]', drawer);
  const discountRow = $('[data-cart-discount-row]', drawer);
  const totalRow = $('[data-cart-total-row]', drawer);
  let returnFocus = null;

  const render = (items = cartStore.get().items) => {
    const lines = getLines(items);
    const totals = orderSummary(items);
    title.textContent = `Carrito (${totals.count})`;
    subtotal.textContent = formatPrice(totals.subtotal);
    // con cupón: se ve el descuento y el total final
    discountRow.hidden = totalRow.hidden = !totals.discount;
    if (totals.discount) {
      $('[data-cart-discount-label]', drawer).textContent = `Descuento ${totals.coupon.code} (${totals.coupon.percent} %)`;
      $('[data-cart-discount]', drawer).textContent = `−${formatPrice(totals.discount)}`;
      $('[data-cart-total]', drawer).textContent = formatPrice(totals.total);
    }
    checkout.disabled = lines.length === 0;

    if (BRAND.freeShippingFrom > 0) {
      const missing = BRAND.freeShippingFrom - totals.subtotal;
      const progress = Math.min(1, totals.subtotal / BRAND.freeShippingFrom);
      shipping.hidden = false;
      shipping.innerHTML = `
        <p>${missing > 0 ? `Te faltan <strong>${formatPrice(missing)}</strong> para envío gratis` : '¡Tienes <strong>envío gratis</strong>! 🎉'}</p>
        <div class="shipping__bar"><span style="transform:scaleX(${progress})"></span></div>`;
    } else {
      shipping.hidden = true;
    }

    if (!lines.length) {
      list.innerHTML = `
        <li class="cart__empty">
          <p>Tu carrito está vacío.</p>
          <a href="#tienda" class="btn btn--ghost" data-cart-close data-sfx="click">Ir a la tienda</a>
        </li>`;
      return;
    }

    list.innerHTML = lines
      .map((line) => `
        <li class="line${line.pack ? ' line--pack' : ''}" data-key="${escapeHtml(line.key)}">
          <div class="line__media">${lineMedia(line)}</div>
          <div class="line__info">
            <p class="line__name">${escapeHtml(lineName(line))}</p>
            ${lineMeta(line)}
            <div class="qty qty--sm">
              <button type="button" data-line-qty="-1" aria-label="Menos">−</button>
              <span>${line.qty}</span>
              <button type="button" data-line-qty="1" aria-label="Más">+</button>
            </div>
          </div>
          <div class="line__side">
            <p class="line__price">${formatPrice(unitPrice(line) * line.qty)}</p>
            <button type="button" class="line__remove" data-line-remove>Quitar</button>
          </div>
        </li>`)
      .join('');
  };

  const open = () => {
    if (drawer.classList.contains('is-open')) return;
    returnFocus = document.activeElement;
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    lockScroll('cart', true);
    sound.play('open');
    $('[data-cart-close]', drawer).focus({ preventScroll: true });
  };

  const close = () => {
    if (!drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    lockScroll('cart', false);
    sound.play('close');
    setTimeout(() => (drawer.hidden = true), 450);
    returnFocus?.focus?.({ preventScroll: true });
  };

  drawer.addEventListener('click', (event) => {
    const t = event.target;
    if (t === drawer || t.closest('[data-cart-close]')) return close();

    const line = t.closest('[data-key]');
    if (!line) return;
    const qty = t.closest('[data-line-qty]');
    if (qty) {
      const delta = Number(qty.dataset.lineQty);
      changeQty(line.dataset.key, delta);
      sound.play(delta > 0 ? 'tick' : 'remove');
    }
    if (t.closest('[data-line-remove]')) {
      line.classList.add('is-removing');
      sound.play('remove');
      setTimeout(() => removeItem(line.dataset.key), 250);
    }
  });

  checkout.addEventListener('click', () => {
    const lines = getLines();
    if (!lines.length) return;
    if (BRAND.whatsapp) {
      const text = [
        `Hola ${BRAND.name}, quiero hacer este pedido:`,
        ...lines.map(orderText),
        ...totalsText(orderSummary()),
        ...giftText(checkoutStore.get()),
        '',
        // el cliente los llena en WhatsApp antes de enviar
        'Mis datos para el envío:',
        'Nombre: ',
        'Ciudad: ',
        'Dirección: ',
      ].join('\n');
      window.open(`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    }

    sound.play('success');
    toast(BRAND.whatsapp ? 'Te llevamos a WhatsApp para confirmar ✨' : 'Pedido de prueba realizado ✨', 'success', 3500);
    celebrate();
    bus.emit('cart:checkout');
    clearCart();
    resetGift();
    close();
  });

  document.addEventListener('keydown', (event) => {
    if (!drawer.classList.contains('is-open')) return;
    if (event.key === 'Escape') close();
    if (event.key === 'Tab') trapFocus(event, drawer);
  });

  bus.on('cart:open', open);
  bus.on('cart:close', close);
  bus.on('cart:fly', flyToCart);

  render();
  cartStore.subscribe((state) => render(state.items));
  checkoutStore.subscribe(() => render()); // el cupón cambia el total
}

// ---------- Cómo se ve y se escribe cada línea (prenda o pack) ----------

const colorIndexOf = (product, color) => Math.max(0, product.colors.findIndex((c) => c.name === color));
const lineName = (line) => (line.pack ? line.pack.name : line.product.name);

function lineMedia(line) {
  if (!line.pack) return productVisual(line.product, colorIndexOf(line.product, line.color));
  return line.parts.map((part) => `<span>${productVisual(part.product, colorIndexOf(part.product, part.color))}</span>`).join('');
}

function lineMeta(line) {
  if (!line.pack) return `<p class="line__meta">${escapeHtml(line.color)} · Talla ${escapeHtml(line.size)}</p>`;
  return `<ul class="line__parts">${line.parts
    .map((part) => `<li>${escapeHtml(part.product.name)} · ${escapeHtml(part.color)} · ${escapeHtml(part.size)}</li>`)
    .join('')}</ul>`;
}

/** Totales del pedido para WhatsApp (con el cupón, si hay). */
function totalsText({ subtotal, coupon, discount, total }) {
  if (!discount) return [`Total: ${formatPrice(total)}`];
  return [`Subtotal: ${formatPrice(subtotal)}`, `Descuento ${coupon.code} (${coupon.percent} %): −${formatPrice(discount)}`, `Total: ${formatPrice(total)}`];
}

/** Si es un regalo, va avisado con el mensaje para la tarjeta. */
function giftText({ gift, note }) {
  if (!gift) return [];
  return ['', '🎁 Es un regalo', ...(note.trim() ? [`Mensaje para la tarjeta: "${note.trim()}"`] : [])];
}

/** Línea del pedido para WhatsApp. */
function orderText(line) {
  const head = `• ${line.qty} x ${lineName(line)}`;
  const total = formatPrice(line.qty * unitPrice(line));
  if (!line.pack) return `${head} (${line.color}, ${line.size}) — ${total}`;
  return [`${head} — ${total}`, ...line.parts.map((part) => `   – ${part.product.name} (${part.color}, ${part.size})`)].join('\n');
}

/** Anima una "bolita" desde el producto hasta el ícono del carrito. */
function flyToCart({ from, color }) {
  const target = document.querySelector('[data-open-cart]');
  if (!from || !target) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  // Si la cabecera está entrando/saliendo, apuntamos a su posición final
  const header = target.closest('.header');
  const offsetY = header ? new DOMMatrixReadOnly(getComputedStyle(header).transform).m42 : 0;
  const dot = document.createElement('div');
  dot.className = 'fly-dot';
  dot.style.background = color;
  dot.style.left = `${a.left + a.width / 2}px`;
  dot.style.top = `${a.top + a.height / 2}px`;
  document.body.append(dot);

  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top - offsetY + b.height / 2 - (a.top + a.height / 2);
  dot
    .animate(
      [
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy - 120}px)) scale(0.8)`, offset: 0.5 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.2)`, opacity: 0.6 },
      ],
      { duration: 800, easing: 'cubic-bezier(.5,0,.3,1)' },
    )
    .finished.then(() => dot.remove());
}

/** Confeti ligero en canvas al completar el pedido. */
function celebrate() {
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti';
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  ctx.scale(devicePixelRatio, devicePixelRatio);

  const colors = ['#ffffff', '#f4f4f4', '#bdbdbd', '#6f6f6f', '#1a1a1a'];
  const pieces = Array.from({ length: 140 }, () => ({
    x: innerWidth / 2,
    y: innerHeight * 0.6,
    vx: (Math.random() - 0.5) * 16,
    vy: -Math.random() * 16 - 6,
    size: 5 + Math.random() * 7,
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    color: colors[(Math.random() * colors.length) | 0],
  }));

  const start = performance.now();
  const frame = (now) => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    pieces.forEach((p) => {
      p.vy += 0.4;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    });
    if (now - start < 2600) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}
