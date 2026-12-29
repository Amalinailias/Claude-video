"""Original simple HAPPY background song (C major, 96 BPM, relaxed): strummed ukulele (Karplus-Strong), soft round bass,
glockenspiel melody, finger snaps, shaker and a soft kick. Light and calm so it sits under the voice without feeling loud,
but always present so the audio never feels empty. Fully synthesised in numpy/scipy -> safe for IG/TikTok.

Arranged to the edit: ukulele + snaps under the hook -> full groove from the reveal (mus.drop) -> calm, drum-less part
for the breezy night (mus.brk .. mus.brk_end) -> groove back -> last chord rings out at mus.end.

usage: python3 music_happy.py <data.js> <meta.json> <out.wav>
"""
import json, sys, wave
import numpy as np
from scipy import signal

SR = 48000
rng = np.random.default_rng(11)
meta = json.load(open(sys.argv[2]))
out_path = sys.argv[3]
TOTAL = meta['total']
M = meta['times']['mus']
BPM = 96.0
BEAT = 60 / BPM
BAR = 4 * BEAT
DROP = M['drop']
CALM0, CALM1 = M.get('brk', 1e9), M.get('brk_end', 1e9)
END = M.get('end', TOTAL - 1.0)
T0 = DROP - np.ceil(DROP / BAR) * BAR            # beat grid: a downbeat lands exactly on the reveal
N = int((TOTAL + 3) * SR)


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def place(buf, x, tm, g=1.0):
    s = int(round(tm * SR))
    if s >= len(buf) or s + len(x) <= 0:
        return
    if s < 0:
        x = x[-s:]; s = 0
    e = min(len(buf), s + len(x))
    buf[s:e] += x[: e - s] * g


_ks = {}


def pluck(m, dur=1.4):
    """ukulele-ish pluck: Karplus-Strong via an IIR comb (scipy lfilter), cached per note"""
    if m in _ks:
        return _ks[m]
    f = mtof(m)
    L = max(2, int(round(SR / f - 0.5)))             # the 2-tap average adds half a sample of delay
    n = int(dur * SR)
    burst = np.zeros(n)
    burst[:L] = signal.sosfilt(signal.butter(2, 5500, 'low', fs=SR, output='sos'), rng.uniform(-1, 1, L))
    a = np.zeros(L + 2); a[0] = 1; a[L] = -0.4985; a[L + 1] = -0.4985
    y = signal.lfilter([1.0], a, burst)
    y *= np.exp(-np.arange(n) / SR * 2.2)
    y = signal.sosfilt(signal.butter(1, 180, 'high', fs=SR, output='sos'), y)
    y /= np.max(np.abs(y)) + 1e-9
    _ks[m] = y
    return y


def glock(m, dur=1.6):
    t = np.arange(int(dur * SR)) / SR
    f = mtof(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.2) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 7) \
        + 0.12 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)
    return x * np.minimum(1, t / 0.002)


def bass(m, dur):
    t = np.arange(int(dur * SR)) / SR
    f = mtof(m)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) + 0.08 * np.sin(2 * np.pi * 3 * f * t)
    env = np.minimum(1, t / 0.015) * np.exp(-t * 1.6) * np.minimum(1, (dur - t) / 0.05).clip(0, 1)
    return x * env


def kick():
    t = np.arange(int(0.32 * SR)) / SR
    ph = 2 * np.pi * np.cumsum(48 + 80 * np.exp(-t * 28)) / SR
    return np.sin(ph) * np.exp(-t * 11)


def snap():
    t = np.arange(int(0.12 * SR)) / SR
    x = signal.sosfilt(signal.butter(2, [1700, 4200], 'band', fs=SR, output='sos'), rng.standard_normal(len(t)))
    return x * np.exp(-t * 55) * 2.2


def shaker():
    t = np.arange(int(0.07 * SR)) / SR
    x = signal.sosfilt(signal.butter(2, 6500, 'high', fs=SR, output='sos'), rng.standard_normal(len(t)))
    return x * np.sin(np.pi * t / t[-1]) ** 2


# C - G - Am - F, ukulele voicings (G C E A tuning)
CH = [(36, [67, 60, 64, 72]), (43, [67, 62, 67, 71]), (45, [69, 60, 64, 69]), (41, [69, 60, 65, 69])]
STRUM = [(0, 'D', 1.0), (1, 'D', 0.8), (1.5, 'U', 0.55), (2.5, 'U', 0.55), (3, 'D', 0.75), (3.5, 'U', 0.5)]
MEL = [  # (beat, midi, gain) per bar — a simple, sunny 4-bar tune
    [(0, 76, 1), (1, 79, 0.9), (2, 84, 1), (3.5, 79, 0.7)],
    [(0, 74, 1), (1, 79, 0.9), (2, 83, 1), (3.5, 81, 0.7)],
    [(0, 84, 1), (1, 81, 0.9), (2, 76, 1), (3.5, 79, 0.7)],
    [(0, 77, 1), (1, 81, 0.9), (2, 84, 0.9), (3, 81, 0.7), (3.5, 79, 0.7)],
]

uke = np.zeros(N); bas = np.zeros(N); glk = np.zeros(N); drm = np.zeros(N); shk = np.zeros(N)
K, SN, SH = kick(), snap(), shaker()
tb, bi = T0, 0
while tb < END + BAR:
    root, voic = CH[bi % 4]
    hook = tb < DROP - 1e-6
    calm = CALM0 - 1e-6 <= tb < CALM1 - BEAT * 0.5
    last = tb >= END - 1e-6
    if last:                                         # final chord rings out, then silence
        for j, m in enumerate([60, 64, 67, 72]):
            place(uke, pluck(m, 3.0), tb + 0.014 * j, 0.8)
        place(glk, glock(84, 3.0), tb, 0.6)
        place(bas, bass(36, 2.4), tb, 0.8)
        break
    for b, d, g in STRUM:
        order = voic if d == 'D' else voic[::-1]
        for j, m in enumerate(order):
            place(uke, pluck(m), tb + b * BEAT + j * (0.013 if d == 'D' else 0.009), g * (0.7 if hook else 1.0))
    if not hook:
        place(bas, bass(root, BEAT * 1.4), tb, 0.9)
        place(bas, bass(root + (7 if bi % 2 else 12), BEAT * 0.9), tb + 2.5 * BEAT, 0.6)
        if not calm:
            for b in (0, 2):
                place(drm, K, tb + b * BEAT, 0.55)
            for e in range(8):
                place(shk, SH, tb + e * BEAT / 2, 0.55 if e % 2 else 0.3)
        if (bi // 4) % 2 == 0 or calm:               # melody every other phrase (and in the calm part) — keeps it simple
            for b, m, g in MEL[bi % 4]:
                place(glk, glock(m), tb + b * BEAT, g)
    for b in (1, 3):
        place(drm, SN, tb + b * BEAT, 0.32 if not calm else 0.0)
    tb += BAR
    bi += 1


def verb(x, decay=1.3, mix=0.22):
    n = int(decay * SR)
    tt = np.arange(n) / SR
    ir = signal.sosfilt(signal.butter(2, 5000, 'low', fs=SR, output='sos'), rng.standard_normal(n)) * np.exp(-6.9 * tt / decay)
    ir /= np.sqrt(np.sum(ir ** 2))
    return x * (1 - mix) + signal.fftconvolve(x, ir)[: len(x)] * mix * 0.7


uke = verb(uke, 1.2, 0.2); glk = verb(glk, 1.8, 0.32)
bas = signal.sosfilt(signal.butter(2, 700, 'low', fs=SR, output='sos'), bas)
mono = uke * 0.42 + bas * 0.42 + drm * 0.38 + shk * 0.05
d = int(BEAT * 0.5 * SR)                             # glock ping-pong echo for width
gL = glk.copy(); gR = glk.copy(); gR[d:] += 0.35 * glk[:-d]; gL[2 * d:] += 0.2 * glk[:-2 * d]
upL = np.zeros(N); upR = np.zeros(N); sp = int(0.011 * SR)        # uke slightly wide
upR[sp:] = uke[:-sp] * 0.12
L = mono + gL * 0.22 + upL; R = mono + gR * 0.22 + upR
t = np.arange(N) / SR
g = np.interp(t, [0, 0.25, TOTAL - 0.8, TOTAL], [0, 1, 1, 0])
L *= g; R *= g
mix = np.stack([np.tanh(L * 1.05), np.tanh(R * 1.05)], 1)[: int(TOTAL * SR)]
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.85
w = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
f = wave.open(out_path, 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(w.tobytes()); f.close()
print('happy music ok', round(TOTAL, 2), 'drop', round(DROP, 2), 'calm', round(CALM0, 2), '-', round(CALM1, 2), 'end', round(END, 2))
