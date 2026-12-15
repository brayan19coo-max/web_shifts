import { LITE } from '../utils/perf.js';

/**
 * Fuegos artificiales en un <canvas> que llena a su contenedor.
 * Se pausan solos cuando no se ven (fuera de pantalla o pestaña oculta).
 * Devuelve { burst(), party() }: party() los vuelve una lluvia de cohetes.
 */
const COLORS = ['#ffdf96', '#ff5a5f', '#fff3dc', '#6cf06a', '#6fa3ff', '#ffd23a'];
const rand = (a, b) => a + Math.random() * (b - a);

export function startFireworks(host) {
  const canvas = document.createElement('canvas');
  canvas.className = 'fireworks';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = LITE ? 1 : Math.min(2, window.devicePixelRatio || 1);
  const SPARKS = LITE ? 40 : 70;
  let W = 0;
  let H = 0;
  const fit = () => {
    W = host.clientWidth;
    H = host.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  fit();
  new ResizeObserver(fit).observe(host);

  const rockets = [];
  const sparks = [];
  let nextIn = 0.4;
  let every = [0.6, 1.4];
  let visible = true;
  let raf = 0;
  let last = 0;

  const launch = () => {
    rockets.push({ x: rand(W * 0.1, W * 0.9), y: H, vy: -rand(H * 0.9, H * 1.2), top: rand(H * 0.12, H * 0.45), color: COLORS[Math.floor(rand(0, COLORS.length))] });
  };
  const explode = ({ x, y, color }) => {
    const speed = rand(90, 170);
    for (let i = 0; i < SPARKS; i++) {
      const a = (i / SPARKS) * Math.PI * 2;
      const v = speed * rand(0.55, 1);
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color: Math.random() < 0.2 ? '#fff' : color });
    }
  };

  const frame = (now) => {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    // estela: lo anterior se va borrando poco a poco
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    nextIn -= dt;
    if (nextIn <= 0) {
      launch();
      nextIn = rand(...every);
    }
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.y += r.vy * dt;
      ctx.fillStyle = '#fff3dc';
      ctx.fillRect(r.x - 1, r.y, 2, 7);
      if (r.y <= r.top) {
        explode(r);
        rockets.splice(i, 1);
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.vx *= 1 - 1.6 * dt;
      s.vy = s.vy * (1 - 1.6 * dt) + 90 * dt; // gravedad
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt * 0.75;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = s.life;
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - 1.2, s.y - 1.2, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  };
  const resume = () => {
    if (raf || !visible || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  };

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
  }).observe(host);
  document.addEventListener('visibilitychange', resume);
  resume();

  return {
    burst: launch,
    /** ¡Año nuevo! muchos más cohetes */
    party() {
      every = [0.12, 0.35];
      for (let i = 0; i < 5; i++) launch();
    },
  };
}
