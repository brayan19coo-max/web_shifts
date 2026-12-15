# Uso: python3 tools/musica-navidad.py assets/sounds/navidad.mp3
#
# Compone la música navideña de la web: un loop de villancico clásico sobre
# "Jingle Bells" (James Lord Pierpont, 1857, dominio público), con celesta,
# campanitas, cuerdas, bajo pizzicato, cascabeles y campanas, en Sol mayor a
# 120 pulsos por minuto. Todo se sintetiza aquí: no usa grabaciones de nadie.
# El loop dura 26 compases (52 s) y empalma sin corte (la cola del eco se
# suma al inicio). Necesita numpy, scipy y ffmpeg.
import subprocess, sys, tempfile
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
BPM = 120
BEAT = 60 / BPM
BAR = 4 * BEAT
rng = np.random.default_rng(7)

NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
def hz(name):
    n, o = name[:-1], int(name[-1])
    return 440 * 2 ** ((NOTE[n] + 12 * (o + 1) - 69) / 12)

# ---------- partitura (en pulsos) ----------
VERSE = [  # "Dashing through the snow..." (primera mitad)
    ('D4', 1), ('B4', 1), ('A4', 1), ('G4', 1), ('D4', 3), ('D4', .5), ('D4', .5),
    ('D4', 1), ('B4', 1), ('A4', 1), ('G4', 1), ('E4', 4),
    ('E4', 1), ('C5', 1), ('B4', 1), ('A4', 1), ('F#4', 4),
    ('D5', 1), ('D5', 1), ('C5', 1), ('A4', 1), ('B4', 4)]
CHORUS_A = [
    ('B4', 1), ('B4', 1), ('B4', 2), ('B4', 1), ('B4', 1), ('B4', 2),
    ('B4', 1), ('D5', 1), ('G4', 1.5), ('A4', .5), ('B4', 4),
    ('C5', 1), ('C5', 1), ('C5', 1.5), ('C5', .5), ('C5', 1), ('B4', 1), ('B4', 1), ('B4', .5), ('B4', .5)]
CHORUS = (CHORUS_A + [('B4', 1), ('A4', 1), ('A4', 1), ('B4', 1), ('A4', 2), ('D5', 2)]
          + CHORUS_A + [('D5', 1), ('D5', 1), ('C5', 1), ('A4', 1), ('G4', 4)])
CHORDS = {  # acorde por compás
    'G': ['G3', 'B3', 'D4'], 'C': ['C4', 'E4', 'G3'], 'Am': ['A3', 'C4', 'E4'], 'D': ['D4', 'F#3', 'A3'],
    'D7': ['D4', 'F#3', 'C4'], 'A7': ['A3', 'C#4', 'G3']}
ROOT = {'G': 'G2', 'C': 'C3', 'Am': 'A2', 'D': 'D3', 'D7': 'D3', 'A7': 'A2'}
INTRO_BARS = ['G', 'D7']
VERSE_BARS = ['G', 'G', 'G', 'C', 'Am', 'D', 'D7', 'G']
CHORUS_BARS = ['G', 'G', 'G', 'G', 'C', 'G', 'A7', 'D7', 'G', 'G', 'G', 'G', 'C', 'G', 'D7', 'G']
BARS = INTRO_BARS + VERSE_BARS + CHORUS_BARS
LOOP = len(BARS) * BAR
TAIL = 3.0
N = int((LOOP + TAIL) * SR)
L = np.zeros(N); R = np.zeros(N)

def add(sig, t, pan=0.0, gain=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if j <= i: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:j] += sig[:j - i] * gain * l * 1.414; R[i:j] += sig[:j - i] * gain * r * 1.414

def env(dur, a=0.004, d=3.0):
    t = np.arange(int(dur * SR)) / SR
    return np.minimum(1, t / a) * np.exp(-t * d), t

# ---------- instrumentos ----------
def celesta(f, dur):
    e, t = env(dur + 0.8, 0.003, 3.2)
    s = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * k * 0.9) for k, a in ((1, 1), (2, .3), (3, .1), (4.2, .05)))
    return s * e

def glock(f, dur):
    e, t = env(1.6, 0.002, 2.4)
    s = np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + .2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 10)
    return s * e

def bell(f):
    e, t = env(4.0, 0.002, 0.9)
    parts = ((0.5, .5), (1, 1), (1.19, .35), (1.5, .3), (2, .45), (2.74, .2), (3.76, .1))
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (0.6 + k * 0.5)) for k, a in parts) * e

def strings(notes, dur):
    t = np.arange(int((dur + 0.5) * SR)) / SR
    e = np.minimum(1, t / 0.35) * np.where(t > dur, np.exp(-(t - dur) * 6), 1)
    out = np.zeros_like(t)
    for n in notes:
        f = hz(n)
        for det in (-0.004, 0.004):  # dos violines un pelo desafinados = coro
            vib = 1 + 0.003 * np.sin(2 * np.pi * 5.2 * t + rng.random() * 6)
            ph = 2 * np.pi * np.cumsum(f * (1 + det) * vib) / SR
            out += sum(np.sin(k * ph) / k ** 1.4 for k in range(1, 9))
    return out * e / len(notes)

def pizz(f):
    e, t = env(0.7, 0.003, 7)
    return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t)) * e

HP = butter(4, 6500, 'hp', fs=SR, output='sos')
def sleigh(gain):
    e, t = env(0.12, 0.002, 30)
    return sosfilt(HP, rng.standard_normal(len(t))) * e * gain

# ---------- arreglo ----------
def melody(seq, start, inst, pan, gain, octave=1):
    t = start
    for n, b in seq:
        add(inst(hz(n) * octave, b * BEAT), t, pan, gain)
        t += b * BEAT

verse_t = len(INTRO_BARS) * BAR
chorus_t = verse_t + len(VERSE_BARS) * BAR
melody(VERSE, verse_t, celesta, -0.15, 0.32)
melody(CHORUS, chorus_t, celesta, -0.15, 0.32)
melody(CHORUS, chorus_t, glock, 0.35, 0.16, octave=2)   # el coro lleva campanitas una octava arriba
# intro: campanitas subiendo
for k, n in enumerate(['G5', 'B5', 'D6', 'G6', 'D6', 'B5', 'A5', 'F#5']):
    add(glock(hz(n), BEAT), k * BEAT, 0.3, 0.13)

for i, ch in enumerate(BARS):
    t0 = i * BAR
    add(strings(CHORDS[ch], BAR), t0, 0.0, 0.06)
    if i >= len(INTRO_BARS):
        add(pizz(hz(ROOT[ch])), t0, -0.1, 0.3)
        add(pizz(hz(ROOT[ch]) * 1.5), t0 + 2 * BEAT, -0.1, 0.22)   # la quinta en el pulso 3
    if i % 4 == 0:
        add(bell(hz('G4')), t0, 0.5, 0.08)                          # campana cada 4 compases
    in_chorus = i >= len(INTRO_BARS) + len(VERSE_BARS)
    step = BEAT / 2 if in_chorus else BEAT
    for k in range(int(BAR / step)):
        t = t0 + k * step + rng.normal(0, 0.006)
        accent = 1.0 if k % (2 if in_chorus else 1) == 0 else 0.6
        add(sleigh(0.055 * accent * rng.uniform(.8, 1.1)), max(0, t), rng.uniform(-.4, .4))

# ---------- eco de sala ----------
ir_t = np.arange(int(2.2 * SR)) / SR
def ir():
    return sosfilt(butter(2, 5000, 'lp', fs=SR, output='sos'), rng.standard_normal(len(ir_t))) * np.exp(-ir_t * 2.6)
irL, irR = ir(), ir()
wetL = fftconvolve(L, irL)[:N] * 0.012
wetR = fftconvolve(R, irR)[:N] * 0.012
L, R = L + wetL, R + wetR

# ---------- empalme del loop: la cola vuelve al principio ----------
n = int(LOOP * SR)
L[:N - n] += L[n:]; R[:N - n] += R[n:]
L, R = L[:n], R[:n]
mix = np.stack([L, R], axis=1)
mix = np.tanh(mix / np.max(np.abs(mix)) * 1.2) / np.tanh(1.2) * 0.89  # techo suave a −1 dB

with tempfile.TemporaryDirectory() as d:
    wav = f'{d}/navidad.wav'
    wavfile.write(wav, SR, (mix * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '128k', sys.argv[1]], check=True)
print(f'{sys.argv[1]}: {LOOP:.0f} s')
