/**
 * Compartir un link: en el celular abre el menú de compartir del teléfono;
 * si no existe (o en computador), abre WhatsApp con el texto listo.
 */
export async function shareLink({ title, text, url }) {
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return 'shared';
    } catch (error) {
      if (error?.name === 'AbortError') return 'cancelled'; // la persona cerró el menú
    }
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, '_blank', 'noopener');
  return 'whatsapp';
}

/** El link de la web con parámetros (sin lo que ya traía en la barra). */
export function siteLink(params = {}) {
  const url = new URL(location.href);
  url.search = '';
  url.hash = '';
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  return url.toString();
}
