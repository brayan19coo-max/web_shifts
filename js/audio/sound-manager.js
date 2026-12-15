import { SOUNDS, AUDIO, XMAS } from '../config.js';
import { isXmas } from '../core/season.js';
import { RECIPES, startAmbientPad } from './synth.js';
import { storage } from '../utils/storage.js';
import { bus } from '../core/bus.js';
import { setAudible } from './audio-session.js';

/**
 * Gestor de sonido
 * -------------------------------------------------------------
 * - Carga los archivos definidos en config.js (o usa el sintetizador).
 * - Dos canales con volumen independiente: efectos (sfx) y música.
 * - Activa el audio tras la primera interacción (requisito del navegador).
 * - En el iPhone suena aunque esté en silencio (audio-session.js) y se
 *   reactiva solo si iOS lo pausa (llamada, bloqueo de pantalla, otra app).
 * - Sonidos declarativos en el HTML:
 *     data-sfx="click"          → suena al hacer clic
 *     data-sfx-hover="hover"    → suena al pasar el mouse
 */

let ctx = null;
let sfxBus = null;
let musicBus = null;
let gameBus = null; // música de los mini juegos
let master = null;
const buffers = new Map();
const lastPlayed = new Map();
let stopAmbient = null;
let ambientSource = null;

const state = {
  sfxOn: storage.get('sfxOn', true),
  musicOn: storage.get('musicOn', false),
  gameMusicOn: storage.get('gameMusicOn', true),
};

const gameVolume = () => (state.gameMusicOn && state.sfxOn ? AUDIO.gameMusicVolume ?? 0.55 : 0);

const soundSettings = (name) => AUDIO.perSound?.[name] || {};
const wantsSound = () => state.sfxOn || state.musicOn;

/** iOS deja el audio en "suspended" o "interrupted" tras una llamada o al
 *  bloquear la pantalla: en el siguiente toque o al volver lo reanudamos. */
function keepAwake() {
  const wake = () => {
    if (ctx && ctx.state !== 'running' && wantsSound()) ctx.resume().catch(() => {});
  };
  ['pointerup', 'touchend', 'keydown'].forEach((type) =>
    window.addEventListener(type, wake, { capture: true, passive: true }),
  );
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) wake();
  });
}

function ensureContext() {
  if (ctx) return ctx;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  ctx = new AudioCtx();

  const compressor = ctx.createDynamicsCompressor();
  compressor.connect(ctx.destination);
  master = compressor;

  sfxBus = ctx.createGain();
  musicBus = ctx.createGain();
  sfxBus.gain.value = state.sfxOn ? AUDIO.sfxVolume : 0;
  musicBus.gain.value = AUDIO.musicVolume;
  sfxBus.connect(compressor);
  musicBus.connect(compressor);

  preload();
  keepAwake();
  return ctx;
}

/** Música de fondo: en Navidad el villancico (XMAS.music), el resto del año SOUNDS.ambient. */
const musicUrl = () => (isXmas() && XMAS.music) || SOUNDS.ambient;

async function loadBuffer(name, url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(response.statusText);
    const data = await response.arrayBuffer();
    buffers.set(name, await ctx.decodeAudioData(data));
  } catch (err) {
    console.warn(`[sonido] No se pudo cargar "${url}", se usará el sintetizador.`, err);
  }
}

function preload() {
  Object.entries(SOUNDS).forEach(([name, url]) => {
    if (url && name !== 'ambient') loadBuffer(name, url);
  });
}

function playBuffer(buffer, out, { rate = 1, volume = 1, loop = false } = {}) {
  const src = ctx.createBufferSource();
  const gain = ctx.createGain();
  src.buffer = buffer;
  src.loop = loop;
  src.playbackRate.value = rate;
  gain.gain.value = volume;
  src.connect(gain).connect(out);
  src.start();
  return src;
}

function emitState() {
  bus.emit('sound:change', { ...state });
}

export const sound = {
  /** Debe llamarse desde un gesto del usuario (clic/tecla). */
  async unlock() {
    setAudible(wantsSound()); // antes de cualquier await: sigue dentro del toque
    if (!ensureContext()) return;
    if (ctx.state !== 'running') await ctx.resume().catch(() => {});
    if (state.musicOn) this.startMusic();
  },

  play(name, options = {}) {
    if (!ctx || !state.sfxOn || ctx.state !== 'running') return;

    const { volume = 1, cooldown = 0 } = soundSettings(name);
    const now = performance.now();
    // Espera mínima entre repeticiones (evita que se amontone al pasar rápido)
    if (cooldown && now - (lastPlayed.get(name) || -Infinity) < cooldown) return;
    lastPlayed.set(name, now);

    const buffer = buffers.get(name);
    if (buffer) {
      // Afinación por índice para las notas del logo cuando se usa archivo
      const rate = options.index != null ? 2 ** ((options.index * 2) / 12) : options.rate ?? 1;
      return playBuffer(buffer, sfxBus, { rate, volume });
    }
    const recipe = RECIPES[name];
    if (!recipe) return;
    if (volume === 1) return recipe(ctx, sfxBus, options);
    const gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(sfxBus);
    recipe(ctx, gain, options);
    setTimeout(() => gain.disconnect(), 3000);
  },

  get state() {
    return { ...state };
  },

  setSfx(on) {
    state.sfxOn = on;
    storage.set('sfxOn', on);
    setAudible(wantsSound());
    if (sfxBus) sfxBus.gain.setTargetAtTime(on ? AUDIO.sfxVolume : 0, ctx.currentTime, 0.05);
    if (gameBus) gameBus.gain.setTargetAtTime(gameVolume(), ctx.currentTime, 0.05);
    emitState();
  },

  /**
   * Audio para la música de los mini juegos: { ctx, out } o null si el
   * audio todavía no está activo. Sigue el botón de sonido del sitio y el
   * botón ♪ de los juegos.
   */
  gameAudio() {
    if (!ctx || ctx.state !== 'running') return null;
    if (!gameBus) {
      gameBus = ctx.createGain();
      gameBus.gain.value = gameVolume();
      gameBus.connect(master);
    }
    return { ctx, out: gameBus };
  },

  setGameMusic(on) {
    state.gameMusicOn = on;
    storage.set('gameMusicOn', on);
    if (gameBus) gameBus.gain.setTargetAtTime(gameVolume(), ctx.currentTime, 0.05);
    emitState();
  },

  /** Baja la música de fondo del sitio mientras suena la de un juego. */
  duckMusic(on) {
    if (musicBus && ctx) musicBus.gain.setTargetAtTime(on ? 0 : AUDIO.musicVolume, ctx.currentTime, 0.25);
  },

  toggleSfx() {
    this.setSfx(!state.sfxOn);
  },

  async startMusic() {
    if (!ensureContext() || stopAmbient) return;
    state.musicOn = true;
    storage.set('musicOn', true);
    setAudible(true);
    emitState();

    const url = musicUrl();
    if (url) {
      if (!buffers.has(url)) await loadBuffer(url, url);
      const buffer = buffers.get(url);
      if (buffer && state.musicOn && !stopAmbient) {
        const fade = ctx.createGain();
        fade.gain.setValueAtTime(0.0001, ctx.currentTime);
        fade.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 2);
        fade.connect(musicBus);
        ambientSource = playBuffer(buffer, fade, { loop: true });
        stopAmbient = () => {
          const t = ctx.currentTime;
          fade.gain.setValueAtTime(fade.gain.value, t);
          fade.gain.exponentialRampToValueAtTime(0.0001, t + 1);
          const src = ambientSource;
          setTimeout(() => src.stop(), 1100);
        };
        return;
      }
    }
    stopAmbient = startAmbientPad(ctx, musicBus);
  },

  stopMusic() {
    state.musicOn = false;
    storage.set('musicOn', false);
    setAudible(wantsSound());
    stopAmbient?.();
    stopAmbient = null;
    emitState();
  },

  toggleMusic() {
    if (state.musicOn) this.stopMusic();
    else {
      setAudible(true); // dentro del toque, antes de esperar al audio
      this.unlock().then(() => this.startMusic());
    }
  },

  /** Conecta los atributos data-sfx / data-sfx-hover de todo el documento. */
  bindDeclarative(root = document) {
    root.addEventListener('click', (event) => {
      const el = event.target.closest('[data-sfx]');
      if (el) this.play(el.dataset.sfx);
    });
    root.addEventListener('pointerover', (event) => {
      if (event.pointerType !== 'mouse') return;
      const el = event.target.closest('[data-sfx-hover]');
      if (!el || el.contains(event.relatedTarget)) return;
      this.play(el.dataset.sfxHover);
    });
  },
};
