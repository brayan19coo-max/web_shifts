import { $ } from '../utils/dom.js';
import { XMAS } from '../config.js';
import { isNewYear } from '../core/season.js';
import { startClock } from '../utils/countdown.js';
import { startFireworks } from './fireworks.js';

/**
 * Cuenta regresiva de Año Nuevo en la portada (de XMAS.newYearFrom a
 * XMAS.until), con fuegos artificiales detrás. A la medianoche dice
 * "¡Feliz año!" y los fuegos se vuelven una lluvia; al recargar, la web
 * ya vuelve sola a su blanco y negro.
 */
export function initNewYear() {
  const hero = $('[data-pack-hero]');
  if (!hero || !isNewYear()) return;
  const year = XMAS.until.slice(0, 4);

  hero.classList.add('is-newyear');
  $('[data-pack-eyebrow]', hero).textContent = '✦ CUENTA REGRESIVA ✦';
  const title = $('h1', hero);
  title.innerHTML = `Hola <em>${year}</em>`;
  $('article > p', hero).textContent = 'Gracias por rodar con nosotros este año. Lo que viene está más duro.';
  ['[data-pack-price]', '[data-pack-terms]', '[data-ask-gift]', '[data-pack-clock]'].forEach((sel) => $(sel, hero)?.remove());
  document.querySelectorAll('[data-xmas-text]').forEach((el) => (el.textContent = '✧ Feliz Año Nuevo ✧'));

  const cta = $('[data-pack-cta]', hero);
  cta.removeAttribute('data-pack-open');
  cta.href = '#tienda';
  cta.textContent = 'Ver colección ↓';
  const clock = document.createElement('p');
  clock.className = 'pack-clock';
  clock.setAttribute('aria-label', `Tiempo para el ${year}`);
  cta.before(clock);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fireworks = reduce ? null : startFireworks(hero);
  startClock(clock, XMAS.until, {
    label: 'Faltan',
    onEnd: () => {
      title.innerHTML = `¡Feliz <em>${year}</em>!`;
      clock.remove();
      fireworks?.party();
    },
  });
}
