"""Video 12 background song (Video 15 elegant: P2 may come from times.p2), "motivational inspiration" version (she asked "Motivational inspiration background music xde?").
Original uplifting cinematic-pop in D major (I-V-vi-IV: D A Bm G), fully synthesised in numpy so it is safe for IG/TikTok:
bright piano 8th-note ostinato, glockenspiel melody, legato + staccato strings, big drums with roomy claps, toms and taiko.
Not soft: the drums drive from Part 1. Arranged to the edit like music12.py:
hook = piano + heartbeat kick + rising strings, hard stop + reverse swell before 'ada 2 part' -> drums in -> full chorus from
Part 1 (crash on every move) -> bigger in Part 2 -> piano breakdown under the safety note -> biggest chorus for save & share.

usage: python3 music12_insp.py <meta.json> <out.wav>      (BPM env, default 120)
"""
import json, os, sys, wave
import numpy as np
from scipy import signal

SR = 48000
rng = np.random.default_rng(7)
meta = json.load(open(sys.argv[1]))
out_path = sys.argv[2]
TOTAL = meta['total']
T = meta['times']

BPM = float(os.environ.get('BPM', '120'))
BEAT = 60 / BPM
BAR = 4 * BEAT
DROP = T['hk']
T0 = DROP - 5 * BAR                                  # grid starts before 0 so the piano is already playing at the first frame
N = int((TOTAL + 2) * SR)
t = np.arange(N) / SR
EXT = T['ex']; END = T['end']; CTA = T['cta']
P1 = EXT[0]
P2 = T['p2'] if 'p2' in T else (EXT[6] if len(EXT) > 6 else EXT[-1])   # 'Part 2, soleus raises' (Video 15: bigger from Orang Lidi)
STOP = DROP - 0.85


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


def place(buf, x, tm, g=1.0):
    s = int(round(tm * SR))
    if s >= len(buf):
        return
    if s < 0:
        if -s >= len(x):
            return
        x = x[-s:]; s = 0
    e = min(len(buf), s + len(x))
    buf[s:e] += x[: e - s] * g


def sos(kind, f, order=2):
    return signal.butter(order, f, kind, fs=SR, output='sos')


_cache = {}


def cached(key, fn):
    if key not in _cache:
        _cache[key] = fn()
    return _cache[key]


# ------------------------------------------------------------------ instruments
def piano(m, length=0.9, vel=1.0):
    def mk():
        tt = np.arange(int((length + 0.6) * SR)) / SR
        f = mtof(m); B = 0.00035
        x = np.zeros(len(tt))
        for k in range(1, 14):
            fk = k * f * np.sqrt(1 + B * k * k)
            if fk > 16000:
                break
            amp = (1 / k ** 1.25) * (1.0 if k > 1 else 1.2)
            dec = 2.2 + 0.9 * k + f / 900
            x += amp * np.sin(2 * np.pi * fk * tt + rng.uniform(0, 6.28)) * (0.65 * np.exp(-tt * dec * 2.4) + 0.35 * np.exp(-tt * dec * 0.45))
        x += 0.05 * signal.sosfilt(sos('band', [1500, 6000]), rng.standard_normal(len(tt))) * np.exp(-tt * 160)   # hammer
        env = np.minimum(1, tt / 0.002) * np.clip((length + 0.5 - tt) / 0.5, 0, 1)
        return x * env * 0.5
    return cached(('pn', m, round(length, 3)), mk) * vel


def glock(m, length=0.8):
    def mk():
        tt = np.arange(int((length + 1.2) * SR)) / SR
        f = mtof(m)
        x = sum(a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt * d) for r, a, d in
                ((1, 1.0, 2.2), (2.76, 0.35, 6), (5.40, 0.18, 12), (8.93, 0.08, 20)))
        return x * np.minimum(1, tt / 0.001) * 0.5
    return cached(('gl', m, round(length, 3)), mk)


def strings(notes, length, attack=0.35):
    def mk():
        tt = np.arange(int((length + 0.9) * SR)) / SR
        x = np.zeros(len(tt))
        for m in notes:
            for det in (-0.12, -0.05, 0.0, 0.05, 0.12):
                vib = 1 + 0.003 * np.sin(2 * np.pi * (5 + rng.uniform(-0.4, 0.4)) * tt + rng.uniform(0, 6.28))
                x += signal.sawtooth(2 * np.pi * np.cumsum(mtof(m + det) * vib) / SR + rng.uniform(0, 6.28))
        x = signal.sosfilt(sos('low', 2600), x)
        env = np.minimum(1, tt / attack) * np.clip((length + 0.8 - tt) / 0.8, 0, 1)
        return x * env / (len(notes) * 5)
    return cached(('st', tuple(notes), round(length, 3), attack), mk)


def spiccato(notes):
    def mk():
        tt = np.arange(int(0.22 * SR)) / SR
        x = np.zeros(len(tt))
        for m in notes:
            for det in (-0.08, 0.0, 0.08):
                x += signal.sawtooth(2 * np.pi * mtof(m + det) * tt + rng.uniform(0, 6.28))
        x = signal.sosfilt(sos('band', [250, 3500]), x)
        return x * np.minimum(1, tt / 0.006) * np.exp(-tt * 18) / (len(notes) * 3)
    return cached(('sp', tuple(notes)), mk)


def bass_note(m, length):
    def mk():
        tt = np.arange(int((length + 0.08) * SR)) / SR
        f = mtof(m)
        x = np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 2 * f * tt) + 0.15 * signal.sawtooth(2 * np.pi * f * tt)
        env = np.minimum(1, tt / 0.006) * np.clip((length + 0.06 - tt) / 0.06, 0, 1) * (0.6 + 0.4 * np.exp(-tt * 3))
        return np.tanh(1.4 * x * env)
    return cached(('bs', m, round(length, 3)), mk)


def kick(big=False):
    tt = np.arange(int(0.6 * SR)) / SR
    f = (38 if big else 46) + 120 * np.exp(-tt * 30)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * (4.5 if big else 7))
    x += 0.3 * signal.sosfilt(sos('high', 2500), rng.standard_normal(len(tt))) * np.exp(-tt * 300)
    return np.tanh(1.7 * x)


def clap():
    tt = np.arange(int(0.4 * SR)) / SR
    nz = signal.sosfilt(sos('band', [800, 3600]), rng.standard_normal(len(tt)))
    env = np.zeros(len(tt))
    for o in (0.0, 0.010, 0.021, 0.030):
        env += np.where(tt >= o, np.exp(-(tt - o) * (170 if o < 0.03 else 12)), 0)
    body = 0.35 * np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 30)
    return nz * env * 0.75 + body


def shaker():
    tt = np.arange(int(0.07 * SR)) / SR
    return signal.sosfilt(sos('band', [5000, 11000]), rng.standard_normal(len(tt))) * np.sin(np.pi * tt / tt[-1]) ** 2


def tom(f):
    tt = np.arange(int(0.45 * SR)) / SR
    x = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.5 * np.exp(-tt * 28))) / SR) * np.exp(-tt * 7)
    x += 0.2 * signal.sosfilt(sos('band', [300, 4000]), rng.standard_normal(len(tt))) * np.exp(-tt * 40)
    return np.tanh(1.5 * x)


def taiko():
    tt = np.arange(int(1.0 * SR)) / SR
    x = np.sin(2 * np.pi * np.cumsum(62 + 70 * np.exp(-tt * 18)) / SR) * np.exp(-tt * 4)
    x += 0.5 * signal.sosfilt(sos('band', [120, 900]), rng.standard_normal(len(tt))) * np.exp(-tt * 14)
    return np.tanh(1.6 * x)


def crash():
    tt = np.arange(int(2.6 * SR)) / SR
    nz = signal.sosfilt(sos('high', 3800), rng.standard_normal(len(tt)))
    return nz * np.minimum(1, tt / 0.003) * np.exp(-tt * 1.8) * 0.55


def riser(d):
    tt = np.arange(int(d * SR)) / SR
    k = tt / d
    nz = rng.standard_normal(len(tt))
    x = signal.sosfilt(sos('band', [700, 3000]), nz) * (1 - k) + signal.sosfilt(sos('band', [3000, 11000]), nz) * k
    return x * 0.5 * k ** 2


def reverse_swell(d):
    return crash()[: int(d * SR)][::-1] * 1.3


def verb(x, decay=1.6, mix=0.25):
    n = int(decay * SR)
    tt = np.arange(n) / SR
    ir = signal.sosfilt(sos('low', 7000), rng.standard_normal(n)) * np.exp(-6.9 * tt / decay)
    ir /= np.sqrt(np.sum(ir ** 2))
    return x * (1 - mix) + signal.fftconvolve(x, ir)[: len(x)] * mix * 0.7


# ------------------------------------------------------------------ harmony + melody (D major: D A Bm G)
CH = [  # (bass midi, chord tones for strings, piano ostinato over one bar of 8ths)
    (38, [62, 66, 69], [62, 69, 74, 78, 74, 69, 74, 78]),
    (33, [61, 64, 69], [57, 64, 69, 73, 69, 64, 69, 73]),
    (35, [62, 66, 71], [59, 66, 71, 74, 71, 66, 71, 74]),
    (31, [62, 67, 71], [55, 62, 67, 71, 67, 62, 67, 71]),
]
MEL = [  # per bar: (beat, midi, length in beats): the uplifting hook
    [(0, 78, 1), (1, 81, 1), (2, 83, 0.5), (2.5, 81, 1.5)],
    [(0, 76, 1), (1, 78, 1), (2, 81, 1), (3, 76, 1)],
    [(0, 74, 1), (1, 78, 1), (2, 83, 1), (3, 81, 1)],
    [(0, 79, 1.5), (1.5, 78, 0.5), (2, 76, 1), (3, 74, 1)],
]

pn = np.zeros(N); gl = np.zeros(N); stl = np.zeros(N); sts = np.zeros(N); bs = np.zeros(N); dr = np.zeros(N); fx = np.zeros(N)
K, KB, CL, SH, TK = kick(), kick(True), clap(), shaker(), taiko()
ANCH = [T0, DROP, CTA, TOTAL + 2 * BAR]


def snap(tgt):                                       # nearest beat on the grid of the section that holds tgt
    a0 = max(x for x in ANCH if x <= tgt + 1e-6)
    return a0 + round((tgt - a0) / BEAT) * BEAT


P1s, P2s, BRK = snap(P1), snap(P2), snap(END - 0.25)


def sect(tm):
    if tm < DROP - 1e-6:
        return 'hook'
    if tm >= CTA - 1e-6:
        return 'final'
    if tm < P1s - 1e-6:
        return 'over'
    if tm < P2s - 1e-6:
        return 'part1'
    if tm < BRK - 1e-6:
        return 'part2'
    return 'brk'


FULL = ('part1', 'part2', 'final')
for si in range(len(ANCH) - 1):
    a, end = ANCH[si], ANCH[si + 1]
    P_ = (lambda e: (lambda buf, x, tm, g=1.0: place(buf, x, tm, g) if tm < e - 0.01 else None))(end)
    tb, bi = a, 0
    while tb < end - 0.01:
        bm, chord, arp = CH[bi % 4]
        sb = sect(tb + 1e-4)
        late_hook = sb == 'hook' and tb >= DROP - 2 * BAR - 1e-6
        # strings: legato pad (swells in during the hook), a low line under the melody in Part 2 and the final chorus
        P_(stl, strings(chord, BAR, 0.6 if sb == 'hook' else 0.25), tb, {'hook': 0.35, 'over': 0.55, 'brk': 0.5}.get(sb, 0.75))
        if sb in ('part2', 'final'):
            P_(stl, strings([MEL[bi % 4][0][1] - 12], BAR, 0.15), tb, 0.45)
        for k in range(8):                           # 8th notes: piano ostinato, bass, staccato strings
            te = tb + k * BEAT / 2
            s8 = sect(te + 1e-4)
            P_(pn, piano(arp[k], BEAT * 0.9, {'hook': 0.55, 'over': 0.75, 'brk': 0.75}.get(s8, 0.9)), te)
            if s8 in FULL:
                P_(bs, bass_note(bm if k % 2 == 0 else bm + 12, BEAT * 0.45), te, 0.8)
            elif s8 in ('over', 'brk') and k % 4 == 0:
                P_(bs, bass_note(bm, BEAT * 1.9), te, 0.7 if s8 == 'over' else 0.45)
            if s8 in FULL or (s8 == 'hook' and late_hook):
                P_(sts, spiccato([c - 12 for c in chord]), te, 0.55 if s8 == 'hook' else 0.8)
        for b0, m, ln in MEL[bi % 4]:                # melody (glockenspiel) in the choruses
            tm = tb + b0 * BEAT
            sm = sect(tm + 1e-4)
            if sm in FULL:
                P_(gl, glock(m, ln * BEAT), tm, 0.55 if sm == 'part1' else 0.65)
        for b in range(4):                           # drums
            bt = tb + b * BEAT
            sd = sect(bt + 1e-4)
            if sd == 'hook':
                if b == 0 or (late_hook and b == 2):
                    P_(dr, K, bt, 0.55)              # heartbeat
            elif sd == 'over':
                if b in (0, 2):
                    P_(dr, KB, bt, 0.8)
                if b in (1, 3):
                    P_(dr, CL, bt, 0.5)
                P_(dr, SH, bt + BEAT / 2, 0.2)
            elif sd == 'brk':
                if b == 0:
                    P_(dr, K, bt, 0.45)
            else:
                P_(dr, KB if b == 0 else K, bt, 0.9)
                if b in (1, 3):
                    P_(dr, CL, bt, 0.62)
                for s16 in (0.25, 0.5, 0.75):
                    P_(dr, SH, bt + s16 * BEAT, 0.16 if s16 != 0.5 else 0.24)
                if sd == 'final' and b == 0:
                    P_(dr, TK, bt, 0.5)
        tb += BAR
        bi += 1

# tom fills into Part 1, Part 2 and save & share (on the beat grid), crashes on the drop, every move and the CTA
for sn in (P1s, P2s, CTA):
    for k, fq in enumerate((220, 196, 165, 147, 123, 110, 98, 82)):
        place(dr, tom(fq), sn - (8 - k) * BEAT / 4, 0.45 + 0.05 * k)
for tm in [DROP] + list(EXT) + [CTA]:
    place(fx, crash(), tm, 0.7)
place(fx, taiko(), DROP, 0.8); place(fx, taiko(), CTA, 0.8)
place(fx, riser(1.4), CTA - 1.4, 0.45); place(fx, riser(1.2), P1 - 1.2, 0.35)
pre = np.zeros(N)
d = min(1.6, DROP - STOP + 0.75)
place(pre, riser(d), DROP - d, 0.5); place(pre, reverse_swell(0.85), DROP - 0.85, 0.7)

# ------------------------------------------------------------------ bus
anc = np.array(ANCH[:-1]); ai = np.clip(np.searchsorted(anc, t, side='right') - 1, 0, len(anc) - 1)
ph = (t - anc[ai]) % BEAT
pump = 1 - 0.3 * np.exp(-ph / 0.09)                  # gentle pump (less 'EDM' than the house track)
pn = verb(signal.sosfilt(sos('high', 90), pn), 1.8, 0.22)
gl = verb(gl, 2.4, 0.35)
stl = verb(stl, 2.6, 0.35); sts = verb(sts, 1.2, 0.22)
bs = signal.sosfilt(sos('low', 1000), bs)
dr = verb(dr, 1.4, 0.16)
glL = gl.copy(); glR = gl.copy(); d8 = int(BEAT * 0.75 * SR); glR[d8:] += 0.35 * gl[:-d8]
mono = pn * 0.55 + stl * pump * 0.5 + sts * pump * 0.42 + bs * pump * 0.62 + dr * 0.8 + fx * 0.4
L = mono + glL * 0.42 + 0.06 * np.roll(stl, 240); R = mono + glR * 0.42 + 0.06 * np.roll(stl, -240)

# hook: a little darker, stops dead before the drop, reverse swell + riser into it
lo_L = signal.sosfilt(sos('low', 2200), L); lo_R = signal.sosfilt(sos('low', 2200), R)
mx = np.clip(t / max(0.1, STOP), 0, 1) ** 1.5
L = np.where(t < DROP, lo_L * (1 - mx) + L * mx, L); R = np.where(t < DROP, lo_R * (1 - mx) + R * mx, R)
g = np.interp(t, [0, 0.1, STOP - 0.05, STOP, DROP - 0.001, DROP, TOTAL - 1.2, TOTAL], [0, 1.25, 1.45, 0, 0, 1, 1, 0])
L = L * g + pre * 0.45; R = R * g + pre * 0.45
L = np.tanh(L * 1.05); R = np.tanh(R * 1.05)
mix = np.stack([L, R], 1)[: int(TOTAL * SR)]
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.85
w = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
f = wave.open(out_path, 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(w.tobytes()); f.close()
print('music12_insp ok', round(TOTAL, 2), 'bpm', BPM, 'drop', round(DROP, 2), 'p1', P1, 'p2', P2, 'end', END, 'cta', CTA)
