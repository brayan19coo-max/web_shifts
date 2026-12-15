import { createStore } from './store.js';
import { storage } from '../utils/storage.js';
import { getTotals } from './cart-store.js';
import { findCoupon, couponDiscount } from '../data/coupons.js';

/**
 * Lo que acompaña al pedido además de las prendas: si es un regalo (con
 * mensaje para la tarjeta) y el cupón de descuento. Se guarda en el
 * navegador, así no se pierde al cerrar la página.
 */
const KEY = 'checkout';
const NOTE_MAX = 200;
const saved = storage.get(KEY, {});
export const checkoutStore = createStore({
  gift: Boolean(saved.gift),
  note: String(saved.note || '').slice(0, NOTE_MAX),
  coupon: findCoupon(saved.coupon)?.code || '',
});
checkoutStore.subscribe((state) => storage.set(KEY, state));

export const GIFT_NOTE_MAX = NOTE_MAX;
export const setGift = (gift) => checkoutStore.set({ gift: Boolean(gift) });
export const setNote = (note) => checkoutStore.set({ note: String(note).slice(0, NOTE_MAX) });

/** Aplica un código; devuelve el cupón o null si no existe o ya venció. */
export function applyCoupon(code) {
  const coupon = findCoupon(code);
  if (coupon) checkoutStore.set({ coupon: coupon.code });
  return coupon;
}
export const removeCoupon = () => checkoutStore.set({ coupon: '' });

/** Después de pedir: se limpia el regalo (el cupón se queda por si vuelven). */
export const resetGift = () => checkoutStore.set({ gift: false, note: '' });

/** Totales del pedido con el descuento del cupón (si sigue vigente). */
export function orderSummary(items) {
  const { count, subtotal } = getTotals(items);
  const coupon = findCoupon(checkoutStore.get().coupon);
  const discount = couponDiscount(coupon, subtotal);
  return { count, subtotal, coupon, discount, total: subtotal - discount };
}
