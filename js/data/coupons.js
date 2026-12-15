/**
 * CUPONES DE DESCUENTO
 * -------------------------------------------------------------
 * Se escriben en el carrito ("Código de descuento") y salen en el pedido
 * de WhatsApp, donde ustedes los confirman.
 *
 *   code:    lo que escribe la persona (sin importar mayúsculas)
 *   percent: descuento sobre el total, en %
 *   label:   de dónde sale (se ve en el carrito)
 *   endsAt:  hasta cuándo sirve (null = sin fin)
 */
export const COUPONS = [
  {
    code: 'SWAGGY10',
    percent: 10,
    label: 'Premio de "Atrapa los regalos"',
    endsAt: '2027-01-01T00:00:00-05:00',
  },
];

const normalize = (code) => String(code || '').trim().toUpperCase();

/** El cupón con ese código, si existe y sigue vigente. */
export function findCoupon(code) {
  const coupon = COUPONS.find((c) => c.code === normalize(code));
  if (!coupon) return null;
  if (coupon.endsAt && Date.now() >= new Date(coupon.endsAt).getTime()) return null;
  return coupon;
}

/** Pesos que descuenta sobre un total. */
export const couponDiscount = (coupon, total) => (coupon ? Math.round((total * coupon.percent) / 100) : 0);
