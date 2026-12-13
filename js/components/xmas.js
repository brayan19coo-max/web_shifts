import { BRAND, XMAS } from '../config.js';
import { isXmas } from '../core/season.js';

/**
 * Decoración navideña: logo con gorro, esferas colgantes y mural de grafitis.
 * Fuera de temporada (XMAS.until en config.js) quita la clase "xmas"
 * del <html>, vuelve al logo normal y la web queda en su blanco y negro.
 */

// Pedazo de la imagen de esferas que le toca a cada una (S H I F T 'S Swaggy),
// cuánto tarda en mecerse y desde qué punto arranca.
const BAUBLES = [
  { pos: -0.711, speed: 3.1 },
  { pos: 16.055, speed: 4.1 },
  { pos: 33.175, speed: 3.6 },
  { pos: 49.763, speed: 4.5 },
  { pos: 65.936, speed: 3.3 },
  { pos: 83.116, speed: 3.8 },
  { pos: 100.533, speed: 4.3 },
];

// Dónde va el mural (detrás del contenido)
const MURAL_HOSTS = '#loader, .noel, main .section, .lookbook__sticky, .footer';

function hangGarlands() {
  const baubles = BAUBLES.map(
    ({ pos, speed }, i) => `<i style="--pos:${pos}%;--speed:${speed}s;--delay:${-1.35 * i}s"></i>`,
  ).join('');
  document.querySelectorAll('[data-garland]').forEach((garland) => (garland.innerHTML = baubles));
}

function paintMural() {
  document.querySelectorAll(MURAL_HOSTS).forEach((host) => {
    const wall = document.createElement('div');
    wall.className = 'xwall';
    wall.setAttribute('aria-hidden', 'true');
    host.prepend(wall);
  });
}

/** Fuera de temporada: logo normal y textos de siempre. */
function takeDown() {
  document.documentElement.classList.remove('xmas');
  document.querySelectorAll(`img[src^="${XMAS.logo}"], link[href^="${XMAS.logo}"]`).forEach((el) => {
    el.setAttribute(el.tagName === 'LINK' ? 'href' : 'src', BRAND.logoSticker);
  });
  document.querySelectorAll('[data-xmas-text]').forEach((el) => (el.textContent = el.dataset.xmasText));
}

export function initXmas() {
  if (!isXmas()) return takeDown();
  // corre antes que los demás módulos: los logos que ellos pintan salen con gorro
  BRAND.logoSticker = XMAS.logo;
  document.documentElement.classList.add('xmas');
  hangGarlands();
  paintMural();
}
