import { XMAS } from '../config.js';

/** ¿Estamos en temporada navideña? (hasta XMAS.until, en config.js) */
export const isXmas = () => Boolean(XMAS?.until) && Date.now() < new Date(XMAS.until).getTime();

/** ¿Estamos en la cuenta regresiva de Año Nuevo? (de XMAS.newYearFrom a XMAS.until) */
export const isNewYear = () =>
  Boolean(XMAS?.newYearFrom) && Date.now() >= new Date(XMAS.newYearFrom).getTime() && isXmas();
