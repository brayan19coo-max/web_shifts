import { $, escapeHtml } from '../utils/dom.js';
import { checkoutStore, setGift, setNote, applyCoupon, removeCoupon, GIFT_NOTE_MAX } from '../core/checkout-store.js';
import { findCoupon } from '../data/coupons.js';
import { sound } from '../audio/sound-manager.js';
import { bus } from '../core/bus.js';
import { toast } from './toast.js';

/**
 * Extras del carrito: "Es un regalo" (con mensaje para la tarjeta) y el
 * código de descuento. Todo sale en el pedido de WhatsApp (ver cart.js).
 */
export function initCartExtras() {
  const box = $('[data-cart-extras]');
  if (!box) return;

  box.innerHTML = `
    <label class="gift-check">
      <input type="checkbox" data-gift-toggle>
      <span>🎁 Es un regalo</span>
    </label>
    <div class="gift-note" data-gift-box hidden>
      <textarea data-gift-note rows="2" maxlength="${GIFT_NOTE_MAX}" placeholder="Mensaje para la tarjeta (opcional)" aria-label="Mensaje para la tarjeta"></textarea>
      <small data-gift-count></small>
    </div>
    <form class="coupon" data-coupon-form novalidate>
      <input type="text" data-coupon-input placeholder="Código de descuento" aria-label="Código de descuento" autocomplete="off" autocapitalize="characters" spellcheck="false">
      <button type="submit" class="btn btn--ghost" data-sfx="click">Aplicar</button>
    </form>
    <p class="coupon__on" data-coupon-on hidden></p>`;

  const toggle = $('[data-gift-toggle]', box);
  const giftBox = $('[data-gift-box]', box);
  const note = $('[data-gift-note]', box);
  const count = $('[data-gift-count]', box);
  const form = $('[data-coupon-form]', box);
  const input = $('[data-coupon-input]', box);
  const on = $('[data-coupon-on]', box);

  const render = ({ gift, note: text, coupon: code }) => {
    toggle.checked = gift;
    giftBox.hidden = !gift;
    if (document.activeElement !== note) note.value = text;
    count.textContent = `${text.length}/${GIFT_NOTE_MAX}`;
    const coupon = findCoupon(code);
    form.hidden = Boolean(coupon);
    on.hidden = !coupon;
    if (coupon) {
      on.innerHTML = `✅ <strong>${escapeHtml(coupon.code)}</strong> · ${coupon.percent} % menos <small>${escapeHtml(coupon.label)}</small>
        <button type="button" class="coupon__remove" data-coupon-remove>Quitar</button>`;
    }
  };

  toggle.addEventListener('change', () => {
    setGift(toggle.checked);
    sound.play('tick');
    if (toggle.checked) note.focus({ preventScroll: true });
  });
  note.addEventListener('input', () => setNote(note.value));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const coupon = applyCoupon(input.value);
    if (coupon) {
      input.value = '';
      sound.play('success');
      toast(`Código ${coupon.code} aplicado: ${coupon.percent} % menos 🎉`, 'success');
    } else {
      sound.play('error');
      form.classList.remove('is-shake');
      void form.offsetWidth;
      form.classList.add('is-shake');
      toast('Ese código no existe o ya venció', 'error');
    }
  });
  on.addEventListener('click', (event) => {
    if (!event.target.closest('[data-coupon-remove]')) return;
    removeCoupon();
    sound.play('remove');
  });

  // un juego puede regalar un código (ver el arcade de Swaggy)
  bus.on('coupon:apply', ({ code }) => applyCoupon(code));

  render(checkoutStore.get());
  checkoutStore.subscribe(render);
}
