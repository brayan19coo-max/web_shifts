import { XMAS } from '../config.js';

/** ¿Estamos en temporada navideña? (hasta XMAS.until, en config.js) */
export const isXmas = () => Boolean(XMAS?.until) && Date.now() < new Date(XMAS.until).getTime();
