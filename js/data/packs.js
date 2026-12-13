import { getProduct } from './products.js';

/**
 * PACKS: varias prendas juntas a un precio especial.
 * -------------------------------------------------------------
 * Quien compra el pack elige color y talla de cada prenda (en la ventana
 * "Arma tu pack") y entra al carrito como una sola línea.
 *
 *   id:      único, sin espacios ni tildes
 *   name:    nombre que sale en el carrito y en el pedido de WhatsApp
 *   items:   ids de las prendas (de products.js), una de cada una
 *   price:   precio del pack, en pesos, sin puntos ni signo $
 *   endsAt:  hasta cuándo se puede pedir (después desaparece solo,
 *            también de los carritos guardados). En null = sin fin.
 *   note:    texto corto que acompaña el precio
 */
export const PACKS = [
  {
    id: 'xmas-bonnie-clyde',
    name: 'Xmas Pack Bonnie & Clyde',
    tagline: 'Una para ti. Otra para tu cómplice.',
    items: ['tee-clyde', 'tee-bonnie'],
    price: 119900,
    endsAt: '2026-12-19T00:00:00-05:00', // se puede pedir hasta el 18 de diciembre
    note: 'Envío aparte. Confirma por WhatsApp si llega antes de Navidad a tu ciudad.',
  },
];

export const getPack = (id) => PACKS.find((pack) => pack.id === id);

/** ¿Se puede pedir este pack ahora mismo? */
export const isPackActive = (pack) =>
  Boolean(pack) && (pack.endsAt == null || Date.now() < new Date(pack.endsAt).getTime());

/** Prendas del pack (descarta ids que ya no existan en el catálogo). */
export const packProducts = (pack) => pack.items.map(getProduct).filter(Boolean);

/** Lo que costarían las prendas sueltas. */
export const packRegularPrice = (pack) => packProducts(pack).reduce((sum, product) => sum + product.price, 0);

/** Descuento en porcentaje entero (p.ej. 20). */
export const packDiscount = (pack) => {
  const regular = packRegularPrice(pack);
  return regular > pack.price ? Math.round((1 - pack.price / regular) * 100) : 0;
};
