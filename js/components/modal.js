import { $, lockScroll, trapFocus } from '../utils/dom.js';
import { sound } from '../audio/sound-manager.js';

/**
 * Comportamiento común de una ventana (.modal): abrir y cerrar con
 * animación, bloquear el scroll, atrapar el foco, cerrar con Esc, con la
 * ✕ o tocando afuera, y devolver el foco a donde estaba.
 *
 *   const modal = createModal($('#mi-modal'), { owner: 'mi-modal', closeSelector: '[data-mi-close]' });
 *   modal.open();
 */
export function createModal(element, { owner, closeSelector, onOpen, onClose } = {}) {
  let returnFocus = null;
  const isOpen = () => !element.hidden;

  const open = () => {
    if (isOpen()) return;
    returnFocus = document.activeElement;
    element.hidden = false;
    requestAnimationFrame(() => element.classList.add('is-open'));
    lockScroll(owner, true);
    onOpen?.();
    sound.play('open');
    $(closeSelector, element)?.focus({ preventScroll: true });
  };

  const close = () => {
    if (!isOpen()) return;
    element.classList.remove('is-open');
    lockScroll(owner, false);
    sound.play('close');
    setTimeout(() => (element.hidden = true), 350);
    returnFocus?.focus?.({ preventScroll: true });
    onClose?.();
  };

  element.addEventListener('click', (event) => {
    if (event.target === element || event.target.closest(closeSelector)) close();
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen()) return;
    if (event.key === 'Escape') close();
    if (event.key === 'Tab') trapFocus(event, element);
  });

  return { open, close, isOpen };
}
