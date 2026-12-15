
/**
 * ARCADE DE SWAGGY
 * -------------------------------------------------------------
 * Lista de mini juegos. Para agregar uno nuevo: crea su archivo en esta
 * carpeta (que exporte una función start(elemento, { onScore, onLives,
 * onInfo, onEnd }) y devuelva { stop() }) y agrégalo aquí.
 *
 * - load: trae el código del juego solo cuando alguien lo abre (así la web
 *   no descarga los 8 juegos al entrar). Devuelve la función start.
 * - kind: 'canvas' (el juego dibuja en un <canvas>) o 'dom' (arma su
 *   propio HTML dentro de un <div>).
 * - controls: texto de cómo se juega (con versión para mouse y para dedo).
 * - rules: lista de reglas que se muestra antes de empezar.
 * - lives: false si el juego no usa vidas (muestra su propia info arriba).
 * - music: estilo de la música ('calle' | 'rapido' | 'tension' | 'manual'),
 *   ver music.js. El juego recibe `music` y puede subirle el nivel.
 * - soon: true para mostrarlo como "Próximamente".
 * - season: 'xmas' si el juego solo sale en temporada navideña.
 * - prize: { minScore, coupon } premio por puntaje: al llegar a minScore se
 *   muestra el código (de js/data/coupons.js) y se puede aplicar al carrito.
 */
import { isXmas } from '../../../core/season.js';

const SEASONS = { xmas: isXmas };

export const GAMES = [
  {
    id: 'regalos',
    season: 'xmas',
    music: 'calle',
    name: 'Atrapa los regalos',
    icon: '🎁',
    kind: 'canvas',
    prize: { minScore: 40, coupon: 'SWAGGY10' },
    load: () => import('./catch-gifts.js').then((m) => m.startGiftsGame),
    controls: {
      mouse: 'Mueve el mouse (o usa ← →) para mover a Swaggy.',
      touch: 'Arrastra el dedo para mover a Swaggy.',
    },
    rules: [
      ['rule-icon', '🎁 Regalo: +1'],
      ['rule-icon', '✨ Regalo dorado: +5'],
      ['rule-icon', '🪨 Carbón: pierdes una vida'],
      ['rule-icon', '🏆 Llega a 40 y ganas 10 % de descuento'],
    ],
  },
  {
    id: 'flap',
    music: 'rapido',
    name: 'Swaggy Flap',
    icon: '🚀',
    kind: 'canvas',
    lives: false,
    load: () => import('./flap.js').then((m) => m.startFlapGame),
    controls: {
      mouse: 'Clic o espacio = un impulso con la lata. Pasa entre los muros sin tocarlos.',
      touch: 'Cada toque = un impulso con la lata. Pasa entre los muros sin tocarlos.',
    },
    rules: [
      ['rule-icon', '🧱 Cada muro que pasas: +1'],
      ['can can--gold', 'Lata dorada en el hueco: +3'],
      ['rule-icon', '💥 Un solo golpe y se acaba'],
      ['rule-icon', '🔥 Cada 10 muros, más difícil'],
    ],
  },
  {
    id: 'tapdrop',
    music: 'tension',
    name: 'Tap the Drop',
    icon: '⏱️',
    kind: 'canvas',
    load: () => import('./tap-drop.js').then((m) => m.startTapDropGame),
    controls: {
      mouse: 'Para el contador lo más cerca de 00.000 con clic o espacio.',
      touch: 'Para el contador lo más cerca de 00.000 tocando la pantalla.',
    },
    rules: [
      ['rule-icon', '🎯 Perfecto (≤ 15 ms): +100 y recuperas una vida'],
      ['rule-icon', '✅ Excelente +60 · Bien +30 · Casi +10'],
      ['rule-icon', '🔥 Aciertos seguidos = combo que multiplica'],
      ['rule-icon', '👀 Desde la ronda 4 los números se esconden'],
    ],
  },
  {
    id: 'stack',
    music: 'calle',
    name: 'Stack Drop',
    icon: '👕',
    kind: 'canvas',
    lives: false,
    load: () => import('./stack.js').then((m) => m.startStackGame),
    controls: {
      mouse: 'Clic o espacio para soltar la prenda sobre la pila.',
      touch: 'Toca para soltar la prenda sobre la pila.',
    },
    rules: [
      ['rule-icon', '👕 Cada prenda apilada: +1'],
      ['rule-icon', '✂️ Lo que sobresale se corta y se cae'],
      ['rule-icon', '✨ Caída perfecta: +3, y 3 seguidas la agrandan'],
      ['rule-icon', '💥 Si la sueltas por fuera, se acaba'],
    ],
  },
  {
    id: 'combo',
    music: 'calle',
    name: 'Combo Spray',
    icon: '🌈',
    kind: 'canvas',
    lives: false,
    load: () => import('./combo.js').then((m) => m.startComboGame),
    controls: {
      mouse: 'Arrastra una lata hacia la de al lado (o haz clic en las dos) para cambiarlas.',
      touch: 'Desliza una lata hacia la de al lado (o toca las dos) para cambiarlas.',
    },
    rules: [
      ['rule-icon', '🎨 3 o más iguales en fila explotan: +10 cada una'],
      ['rule-icon', '⛓️ Las cadenas multiplican los puntos y suman tiempo'],
      ['rule-icon', '💣 Fila de 5: bomba de pintura (+3 s)'],
      ['rule-icon', '⏱ Tienes 60 segundos'],
    ],
  },
  {
    id: 'guard',
    music: 'tension',
    name: 'Esquiva al guardia',
    icon: '🚨',
    kind: 'canvas',
    load: () => import('./guard.js').then((m) => m.startGuardGame),
    controls: {
      mouse: 'Mantén presionado el clic (o espacio) para pintar. Cuando el guardia voltee, ¡suelta!',
      touch: 'Mantén el dedo para pintar. Cuando el guardia voltee, ¡suelta!',
    },
    rules: [
      ['rule-icon', '🖌️ +1 por cada 1 % del muro pintado'],
      ['rule-icon', '🤨 Cuando hace "¿?" está por voltear (a veces es amague)'],
      ['rule-icon', '😮‍💨 Soltar justo a tiempo: ¡UFF! +15'],
      ['rule-icon', '🧱 Muro terminado: +50 × nivel'],
    ],
  },
  {
    id: 'rhythm',
    music: 'manual',
    name: "Ritmo Shift's",
    icon: '🎵',
    kind: 'canvas',
    lives: false,
    load: () => import('./rhythm.js').then((m) => m.startRhythmGame),
    controls: {
      mouse: 'Usa ← ↓ → (o A S D, o clic en el carril) cuando la lata toque la línea roja.',
      touch: 'Toca el carril cuando la lata llegue a la línea roja.',
    },
    rules: [
      ['rule-icon', '🎯 Perfecto +100 · Bien +60 · OK +30'],
      ['rule-icon', '🔥 Cada 10 seguidas sube el multiplicador (hasta x4)'],
      ['rule-icon', '⚡ Si se te pasan, pierdes energía'],
      ['rule-icon', '🔊 Mejor con sonido: cada acierto es una nota'],
    ],
  },
  {
    id: 'catch',
    music: 'calle',
    name: 'Atrapa la lata',
    icon: '🥫',
    kind: 'canvas',
    load: () => import('./catch-can.js').then((m) => m.startCatchGame),
    controls: {
      mouse: 'Mueve el mouse (o usa ← →) para mover a Swaggy.',
      touch: 'Arrastra el dedo para mover a Swaggy.',
    },
    rules: [
      ['can can--white', 'Lata blanca: +1'],
      ['can can--gold', 'Lata dorada: +5'],
      ['can can--bad', 'Lata negra con X: pierdes una vida'],
    ],
  },
  {
    id: 'runner',
    music: 'rapido',
    name: 'Escape del muro',
    icon: '🏃',
    kind: 'canvas',
    load: () => import('./runner.js').then((m) => m.startRunnerGame),
    controls: {
      mouse: 'Clic, espacio o ↑ para saltar. Mantén para saltar más alto y salta otra vez en el aire para el doble salto.',
      touch: 'Toca para saltar. Mantén para saltar más alto y toca otra vez en el aire para el doble salto.',
    },
    rules: [
      ['rule-icon', '🚧 Salta conos, canecas y vallas: cada golpe quita una vida'],
      ['can can--white', 'Lata en el aire: +5'],
      ['can can--gold', 'Lata dorada: +15'],
      ['rule-icon', '🏁 Entre más lejos llegues, más puntos'],
    ],
  },
];

/** Los juegos que se pueden jugar hoy (los de temporada solo en su fecha). */
export const availableGames = () => GAMES.filter((g) => !g.season || SEASONS[g.season]?.());

/** Trae (una sola vez) la función start de un juego. */
const loaded = new Map();
export function loadGame(game) {
  if (!loaded.has(game.id)) {
    const promise = game.load().catch((error) => {
      loaded.delete(game.id); // si falla la red, se puede volver a intentar
      throw error;
    });
    loaded.set(game.id, promise);
  }
  return loaded.get(game.id);
}
