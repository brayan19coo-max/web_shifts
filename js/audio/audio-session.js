/**
 * Sonido en el iPhone
 * -------------------------------------------------------------
 * Safari trata el audio de la web como "ambiente": si el iPhone tiene el
 * interruptor de silencio puesto, calla toda la música y los efectos
 * (en el PC y en Android no pasa). Cuando el usuario activa el sonido le
 * decimos a Safari que esto es reproducción, como un video, y suena igual.
 * - iOS 16.4 o más nuevo: navigator.audioSession.type = 'playback'.
 * - iOS más viejo: un audio en silencio en bucle hace el mismo cambio.
 */
const IS_IOS =
  /iP(hone|ad|od)/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); // iPad con modo escritorio

let silentLoop = null;

/** Medio segundo de silencio en WAV (8 kHz, 8 bits, mono). */
function makeSilentLoop() {
  const samples = 4000;
  const view = new DataView(new ArrayBuffer(44 + samples));
  const text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, 8000, true);
  view.setUint32(28, 8000, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, 'data');
  view.setUint32(40, samples, true);
  for (let i = 0; i < samples; i++) view.setUint8(44 + i, 128); // 128 = silencio en 8 bits
  const audio = new Audio(URL.createObjectURL(new Blob([view], { type: 'audio/wav' })));
  audio.loop = true;
  audio.setAttribute('playsinline', '');
  audio.setAttribute('x-webkit-airplay', 'deny');
  return audio;
}

/**
 * Llamar dentro del clic del usuario. on = true cuando el sitio va a sonar,
 * false cuando el usuario apaga todo (así no le pausa su Spotify de gratis).
 */
export function setAudible(on) {
  const session = navigator.audioSession;
  if (session) {
    try {
      session.type = on ? 'playback' : 'auto';
    } catch {
      /* navegador sin soporte completo: sigue igual */
    }
    return;
  }
  if (!IS_IOS) return;
  if (on) {
    silentLoop ||= makeSilentLoop();
    silentLoop.play().catch(() => {});
  } else {
    silentLoop?.pause();
  }
}
