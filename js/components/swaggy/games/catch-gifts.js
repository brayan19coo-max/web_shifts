import { startCatchGame } from './catch-can.js';

/**
 * Mini juego navideño "Atrapa los regalos"
 * -------------------------------------------------------------
 * El mismo motor de "Atrapa la lata" (catch-can.js) con otro tema:
 *   - Regalo: +1
 *   - Regalo dorado: +5
 *   - Carbón: pierdes una vida (hay 3), porque te portaste mal
 * Mientras tanto, nieva. El premio por puntaje está en games/index.js.
 */
const WRAPS = [
  ['#e8202b', '#ffd23a'], // rojo con cinta dorada
  ['#22b532', '#f4f3ef'], // verde con cinta blanca
  ['#2463e6', '#ff5a5f'], // azul con cinta roja
  ['#f4f3ef', '#e8202b'], // blanco con cinta roja
];

function drawGift(ctx, { type, x, y, w, rot }) {
  const s = w * 1.15;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  if (type === 'bad') {
    // carbón: una piedra negra con brasas
    ctx.fillStyle = '#1b1b1f';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.1);
    ctx.lineTo(-s * 0.3, -s * 0.42);
    ctx.lineTo(s * 0.15, -s * 0.5);
    ctx.lineTo(s * 0.52, -s * 0.1);
    ctx.lineTo(s * 0.38, s * 0.42);
    ctx.lineTo(-s * 0.2, s * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff6a1f';
    [[-0.15, -0.1], [0.18, 0.12], [0.05, -0.28]].forEach(([dx, dy]) => ctx.fillRect(dx * s, dy * s, s * 0.1, s * 0.1));
    ctx.restore();
    return;
  }
  const [box, ribbon] = type === 'gold' ? ['#ffcf3a', '#e8202b'] : WRAPS[Math.abs(Math.floor(x)) % WRAPS.length];
  // caja
  ctx.fillStyle = box;
  ctx.strokeStyle = '#0a0a0a';
  ctx.lineWidth = 2;
  ctx.fillRect(-s / 2, -s / 2 + s * 0.15, s, s * 0.85);
  ctx.strokeRect(-s / 2, -s / 2 + s * 0.15, s, s * 0.85);
  // tapa
  ctx.fillRect(-s * 0.56, -s / 2 + s * 0.02, s * 1.12, s * 0.2);
  ctx.strokeRect(-s * 0.56, -s / 2 + s * 0.02, s * 1.12, s * 0.2);
  // cinta en cruz
  ctx.fillStyle = ribbon;
  ctx.fillRect(-s * 0.09, -s / 2 + s * 0.02, s * 0.18, s * 0.98);
  ctx.fillRect(-s / 2, s * 0.12, s, s * 0.14);
  // moño
  ctx.beginPath();
  ctx.ellipse(-s * 0.16, -s / 2, s * 0.16, s * 0.1, -0.5, 0, Math.PI * 2);
  ctx.ellipse(s * 0.16, -s / 2, s * 0.16, s * 0.1, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (type === 'gold') {
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(-s * 0.38, -s * 0.1, s * 0.1, s * 0.4);
  }
  ctx.restore();
}

/** Copos que caen detrás de todo. */
function snowfall() {
  const flakes = [];
  return (ctx, W, H, dt) => {
    while (flakes.length < Math.min(90, Math.round(W / 6))) {
      flakes.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2, v: 25 + Math.random() * 45, ph: Math.random() * 6 });
    }
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    flakes.forEach((f) => {
      f.y += f.v * dt;
      f.ph += dt;
      f.x += Math.sin(f.ph) * 12 * dt;
      if (f.y > H) {
        f.y = -4;
        f.x = Math.random() * W;
      }
      ctx.fillRect(f.x, f.y, f.r, f.r);
    });
  };
}

export function startGiftsGame(canvas, callbacks) {
  return startCatchGame(canvas, callbacks, {
    spawn() {
      const r = Math.random();
      return r < 0.08 ? 'gold' : r < 0.28 ? 'bad' : 'gift';
    },
    points: { gold: 5, gift: 1 },
    draw: drawGift,
    background: snowfall(),
  });
}
