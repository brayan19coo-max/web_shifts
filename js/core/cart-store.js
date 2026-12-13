import { createStore } from './store.js';
import { storage } from '../utils/storage.js';
import { getProduct, priceOf } from '../data/products.js';
import { getPack, isPackActive } from '../data/packs.js';
import { canBuyDrop } from './drop-state.js';

const KEY = 'cart';
const MAX_QTY = 20;

/**
 * El carrito guarda dos tipos de línea:
 * - prenda: { key, id, size, color, qty }
 * - pack:   { key, packId, parts: [{ id, size, color }], qty }
 */
const isPackItem = (item) => Boolean(item.packId);

/** ¿La línea todavía se puede comprar? (prenda existente, drop abierto, pack vigente) */
function isValid(item) {
  if (!item) return false;
  if (isPackItem(item)) {
    const pack = getPack(item.packId);
    return (
      isPackActive(pack) &&
      Array.isArray(item.parts) &&
      item.parts.length === pack.items.length &&
      item.parts.every((part, i) => part?.id === pack.items[i] && getProduct(part.id))
    );
  }
  const product = getProduct(item.id);
  // Prendas de un drop que todavía no se puede comprar se sacan del carrito
  // (por si alguien las agregó cuando el drop estaba abierto por error)
  return Boolean(product) && (!product.drop || canBuyDrop());
}

const sanitizeQty = (qty) => Math.min(MAX_QTY, Math.max(1, Math.floor(Number(qty)) || 1));

// Lo guardado en el navegador se revisa antes de usarlo
const raw = storage.get(KEY, []);
const saved = (Array.isArray(raw) ? raw : []).filter(isValid).map((item) => ({ ...item, qty: sanitizeQty(item.qty) }));
export const cartStore = createStore({ items: saved });

cartStore.subscribe((state) => storage.set(KEY, state.items));

const productKey = (id, size, color) => `${id}|${size}|${color}`;
const packKey = (packId, parts) => `pack:${packId}|${parts.map((p) => productKey(p.id, p.size, p.color)).join('|')}`;

function addLine(line) {
  cartStore.set(({ items }) => {
    const existing = items.find((item) => item.key === line.key);
    return {
      items: existing
        ? items.map((item) => (item.key === line.key ? { ...item, qty: sanitizeQty(item.qty + line.qty) } : item))
        : [...items, line],
    };
  });
}

export function addItem({ id, size, color, qty = 1 }) {
  addLine({ key: productKey(id, size, color), id, size, color, qty });
}

/** Agrega un pack: parts = [{ id, size, color }] en el mismo orden que pack.items. */
export function addPack({ packId, parts, qty = 1 }) {
  const line = { key: packKey(packId, parts), packId, parts: parts.map(({ id, size, color }) => ({ id, size, color })), qty };
  if (isValid(line)) addLine(line);
}

export function changeQty(key, delta) {
  cartStore.set(({ items }) => ({
    items: items
      .map((item) => (item.key === key ? { ...item, qty: Math.min(MAX_QTY, item.qty + delta) } : item))
      .filter((item) => item.qty > 0),
  }));
}

export function removeItem(key) {
  cartStore.set(({ items }) => ({ items: items.filter((item) => item.key !== key) }));
}

export function clearCart() {
  cartStore.set({ items: [] });
}

/**
 * Líneas del carrito listas para mostrar: las de prenda traen `product`,
 * las de pack traen `pack` y cada parte con su `product`.
 * Descarta lo que ya no se puede comprar (p.ej. un pack que se venció).
 */
export function getLines(items = cartStore.get().items) {
  return items.filter(isValid).map((item) =>
    isPackItem(item)
      ? { ...item, pack: getPack(item.packId), parts: item.parts.map((part) => ({ ...part, product: getProduct(part.id) })) }
      : { ...item, product: getProduct(item.id) },
  );
}

/** Precio de una unidad de la línea (el del pack o el de la prenda). */
export const unitPrice = (line) => (line.pack ? line.pack.price : priceOf(line.product));

export function getTotals(items = cartStore.get().items) {
  return getLines(items).reduce(
    (totals, line) => ({
      count: totals.count + line.qty,
      subtotal: totals.subtotal + line.qty * unitPrice(line),
    }),
    { count: 0, subtotal: 0 },
  );
}
