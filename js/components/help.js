import { $, $$, escapeHtml } from '../utils/dom.js';
import { BRAND, HELP } from '../config.js';
import { createModal } from './modal.js';

/**
 * Páginas de ayuda (Envíos, Cambios y devoluciones, Guía de tallas)
 * -------------------------------------------------------------
 * Los enlaces [data-help="clave"] abren una ventana con el texto de
 * HELP[clave] (config.js). Si la página no existe, el enlace se oculta.
 */
export function initHelp() {
  const modal = $('#help');
  if (!modal) return;
  const content = $('[data-help-content]', modal);
  // Swaggy no se asoma encima del texto mientras la ayuda está abierta
  const ui = createModal(modal, {
    owner: 'help',
    closeSelector: '[data-help-close]',
    onOpen: () => document.documentElement.classList.add('is-help'),
    onClose: () => document.documentElement.classList.remove('is-help'),
  });

  $$('[data-help]').forEach((link) => {
    if (!HELP[link.dataset.help]) (link.closest('li') || link).hidden = true;
  });

  const open = (key) => {
    const page = HELP[key];
    if (!page) return;
    const paragraphs = (text) => [].concat(text).map((t) => `<p>${escapeHtml(t)}</p>`).join('');
    const wa =
      page.whatsapp && BRAND.whatsapp
        ? `<a class="btn btn--accent help__cta" href="https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(page.whatsapp)}" target="_blank" rel="noopener" data-sfx="click"><span>Escribir por WhatsApp</span><span class="btn__arrow">→</span></a>`
        : '';
    content.innerHTML = `
      <h2 class="help__title" id="help-title">${escapeHtml(page.title)}</h2>
      ${page.blocks.map((b) => `<section class="help__block"><h3>${escapeHtml(b.title)}</h3>${paragraphs(b.text)}</section>`).join('')}
      ${wa}`;
    $('.modal__panel', modal).scrollTop = 0;
    ui.open();
  };

  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-help]');
    if (link) {
      event.preventDefault();
      open(link.dataset.help);
    }
  });
}
