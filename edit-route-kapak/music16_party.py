"""Video 16 (Route Kapak, a New Year post): the youthful beat track (Video 13/14 family) at 128 BPM, transposed to A minor
(Am-F-C-G), a new vocal-chop hook (HOOKSET=3) doubled by a glockenspiel for a festive sparkle. From the Video 14 song notes:
Video 14 (from the Video 13 song, SHIFT semitones up + a new hook phrase, HOOKSET=2) background song: original YOUTHFUL, beat-heavy track (140 BPM, E major / C#m: vi-IV-I-V), fully synthesised in
numpy so it is safe for IG/TikTok. She asked "Change background music. More beats. Youthfull."
Bouncy club kick pattern (x..x..x.x...x.x.) with an 808 under every kick, snare/clap on 2 and 4, rolling 16th hats with
trap-style 32nd rolls, bright pluck chords on the off-beats (sidechain pump), and a 'vocal chop' hook (formant-filtered saw).
Arranged to the edit: filtered build under the hook -> dead stop for 'nama dia…' (the drumroll SFX) -> reverse swell -> DROP on
ROUTE BANDO! -> crash + snare fill into each section, hook from the 2nd section -> breakdown under 'route boring?' -> back in on
'Kan ROUTE BANDO ada!' -> final hit.

usage: python3 music13_youth.py <meta.json> <out.wav>   (meta times: hk, ex, end, cta)
"""
import json, os, sys, wave
import numpy as np
from scipy import signal

SR = 48000
rng = np.random.default_rng(13)
meta = json.load(open(sys.argv[1]))
out_path = sys.argv[2]
TOTAL = meta['total']
T = meta['times']

BPM = float(os.environ.get('BPM', '128'))
BEAT = 60 / BPM
BAR = 4 * BEAT
DROP = T['hk']
T0 = DROP - 4 * BAR
N = int((TOTAL + 2) * SR)
t = np.arange(N) / SR
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
sos = lambda kind, f, order=2: signal.butter(order, f, kind, fs=SR, output='sos')
_cache = {}


def place(buf, x, tm, g=1.0):
    s = int(round(tm * SR))
    if s >= len(buf):
        return
    if s < 0:
        x = x[-s:]; s = 0
    e = min(len(buf), s + len(x))
    buf[s:e] += x[: e - s] * g


def cached(key, fn):
    if key not in _cache:
        _cache[key] = fn()
    return _cache[key]


# ------------------------------------------------------------------ sounds
def kick():
    def mk():
        tt = np.arange(int(0.3 * SR)) / SR
        f = 50 + 140 * np.exp(-tt * 40)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9)
        x += 0.5 * signal.sosfilt(sos('high', 3000), rng.standard_normal(len(tt))) * np.exp(-tt * 400)   # click
        return np.tanh(2.2 * x)
    return cached('kick', mk)


def b808(m, length):
    """808 sub: sine with a short pitch drop, saturated so it reads on phone speakers (2nd/3rd harmonics)"""
    def mk():
        tt = np.arange(int((length + 0.03) * SR)) / SR
        f = mtof(m) * (1 + 0.6 * np.exp(-tt * 45))
        ph = 2 * np.pi * np.cumsum(f) / SR
        env = np.minimum(1, tt / 0.003) * np.exp(-tt * 1.6) * np.clip((length + 0.02 - tt) / 0.03, 0, 1)
        return np.tanh(2.5 * np.sin(ph) * env) * 0.9
    return cached(('808', m, round(length, 3)), mk)


def snare():
    def mk():
        tt = np.arange(int(0.25 * SR)) / SR
        nz = signal.sosfilt(sos('band', [1800, 9000]), rng.standard_normal(len(tt))) * np.exp(-tt * 20)
        body = 0.55 * np.sin(2 * np.pi * np.cumsum(240 * (1 + 0.3 * np.exp(-tt * 60))) / SR) * np.exp(-tt * 30)
        return np.tanh(1.4 * (nz + body))
    return cached('snare', mk)


def clap():
    def mk():
        tt = np.arange(int(0.3 * SR)) / SR
        nz = signal.sosfilt(sos('band', [1000, 4200]), rng.standard_normal(len(tt)))
        env = sum(np.where(tt >= o, np.exp(-(tt - o) * (200 if o < 0.02 else 16)), 0) for o in (0.0, 0.009, 0.019))
        return nz * env * 0.8
    return cached('clap', mk)


def hat(open_=False):
    def mk():
        tt = np.arange(int((0.22 if open_ else 0.04) * SR)) / SR
        nz = signal.sosfilt(sos('high', 8000), rng.standard_normal(len(tt)))
        return nz * np.exp(-tt * (13 if open_ else 110))
    return cached(('hat', open_), mk)


def crash():
    def mk():
        tt = np.arange(int(2.0 * SR)) / SR
        return signal.sosfilt(sos('high', 4500), rng.standard_normal(len(tt))) * np.minimum(1, tt / 0.003) * np.exp(-tt * 2.4) * 0.6
    return cached('crash', mk)


def pluck(notes, length=0.2):
    """bright detuned saw pluck chord (off-beat stabs)"""
    def mk():
        tt = np.arange(int((length + 0.2) * SR)) / SR
        x = np.zeros(len(tt))
        for m in notes:
            for det in (-0.12, 0.0, 0.12):
                x += signal.sawtooth(2 * np.pi * mtof(m + det) * tt + rng.uniform(0, 6.28))
        cut = 1800 + 5000 * np.exp(-tt * 18)                    # filter envelope: 'pluck'
        y = np.zeros_like(x); z1 = 0.0
        a = 1 - np.exp(-2 * np.pi * cut / SR)
        for i in range(len(x)):                                  # 1-pole low-pass with a moving cutoff
            z1 += a[i] * (x[i] - z1); y[i] = z1
        env = np.minimum(1, tt / 0.002) * np.exp(-tt * 7) * np.clip((length + 0.18 - tt) / 0.18, 0, 1)
        return y * env / (len(notes) * 3)
    return cached(('pl', tuple(notes), length), mk)


FORM = {'a': (750, 1200, 2600), 'o': (480, 850, 2500), 'e': (450, 1900, 2700)}


def chop(m, length, vow='a'):
    """'vocal chop': saw through three formant band-passes, quick pitch scoop, short gated tail"""
    def mk():
        tt = np.arange(int((length + 0.12) * SR)) / SR
        f = mtof(m) * (1 - 0.03 * np.exp(-tt * 40))
        ph = 2 * np.pi * np.cumsum(f) / SR
        src = signal.sawtooth(ph) + 0.08 * rng.standard_normal(len(tt))
        y = sum(g * signal.sosfilt(sos('band', [fc * 0.85, fc * 1.15]), src) for fc, g in zip(FORM[vow], (1.0, 0.7, 0.35)))
        env = np.minimum(1, tt / 0.006) * np.clip((length + 0.1 - tt) / 0.1, 0, 1) * (0.75 + 0.25 * np.exp(-tt * 8))
        return y * env * 1.6
    return cached(('ch', m, round(length, 3), vow), mk)


def pad(notes, length):
    tt = np.arange(int((length + 0.8) * SR)) / SR
    x = sum(signal.sawtooth(2 * np.pi * mtof(m + d) * tt + rng.uniform(0, 6.28)) for m in notes for d in (-0.1, 0, 0.1))
    env = np.minimum(1, tt / 0.4) * np.clip((length + 0.7 - tt) / 0.7, 0, 1)
    return signal.sosfilt(sos('low', 2200), x) * env / (len(notes) * 3)


def riser(d):
    tt = np.arange(int(d * SR)) / SR
    k = tt / d
    nz = rng.standard_normal(len(tt))
    x = signal.sosfilt(sos('band', [700, 2600]), nz) * (1 - k) + signal.sosfilt(sos('band', [3000, 11000]), nz) * k
    tone = signal.sawtooth(2 * np.pi * np.cumsum(220 * 2 ** (2 * k)) / SR) * 0.15
    return (x * 0.5 + tone) * k ** 2


def reverse_swell(d):
    return crash()[: int(d * SR)][::-1] * 1.3


# ------------------------------------------------------------------ arrangement
STOP = DROP - 0.85                                         # dead stop for 'nama dia…' (drumroll SFX), swell into the drop
EXT = T['ex']; END = T['end']; CTA = T['cta']
ANCH = [T0, DROP, CTA, TOTAL + 2 * BAR]
CH = [  # (808 root midi, chord voicing): C#m - A - E - B
    (37, [61, 64, 68, 73]),
    (33, [61, 64, 69, 73]),
    (40, [59, 64, 68, 71]),
    (35, [59, 63, 66, 71]),
]
SHIFT = int(os.environ.get('SHIFT', '-4'))                 # v14: transpose the whole song
CH = [(r + SHIFT, [m + SHIFT for m in v]) for r, v in CH]
KPAT = [0, 0.75, 1.5, 2.0, 3.0, 3.5]                       # club bounce: x..x..x.x...x.x. (beats)
HOOK = [  # 2-bar vocal-chop phrase: (beat in the 2 bars, midi, length beats, vowel)
    (0, 80, 0.5, 'a'), (0.75, 78, 0.5, 'o'), (1.5, 76, 0.5, 'a'), (2.0, 78, 0.5, 'e'), (2.75, 80, 0.75, 'a'), (3.5, 83, 0.5, 'o'),
    (4, 80, 0.5, 'a'), (4.75, 78, 0.5, 'o'), (5.5, 76, 0.75, 'a'), (6.5, 73, 0.5, 'e'), (7.0, 76, 0.5, 'a'), (7.5, 78, 0.5, 'o'),
]

if os.environ.get('HOOKSET') == '2':                       # v14: a new 2-bar vocal-chop phrase (call and answer)
    HOOK = [(0, 76, 0.5, 'a'), (0.5, 76, 0.25, 'e'), (1.0, 78, 0.5, 'o'), (1.75, 80, 0.75, 'a'), (3.0, 78, 0.5, 'e'), (3.5, 76, 0.5, 'o'),
            (4, 73, 0.5, 'a'), (4.5, 76, 0.5, 'a'), (5.0, 78, 0.25, 'e'), (5.5, 80, 0.5, 'o'), (6.0, 83, 1.0, 'a'), (7.25, 80, 0.5, 'e')]
if os.environ.get('HOOKSET', '3') == '3':                  # v16: a new rising/falling 2-bar phrase
    HOOK = [(0, 80, 0.5, 'a'), (0.5, 83, 0.5, 'o'), (1.0, 85, 0.75, 'a'), (2.0, 83, 0.5, 'e'), (2.5, 80, 0.5, 'a'), (3.0, 78, 1.0, 'o'),
            (4, 76, 0.5, 'a'), (4.5, 78, 0.5, 'e'), (5.0, 80, 0.5, 'a'), (5.5, 83, 0.5, 'o'), (6.0, 80, 0.75, 'a'), (7.0, 78, 0.5, 'e')]
HOOK = [(b_, m + SHIFT, l, v) for b_, m, l, v in HOOK]
glk = np.zeros(N)


def glock(m, d):
    n = int((d + 0.9) * SR); tt = np.arange(n) / SR; f = mtof(m)
    return (np.sin(2 * np.pi * f * tt) * np.exp(-tt * 5) + 0.35 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 11)
            + 0.15 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt * 18)) * np.minimum(1, tt / 0.002)


drums = np.zeros(N); sub = np.zeros(N); keys = np.zeros(N); vox = np.zeros(N); padb = np.zeros(N); fxb = np.zeros(N)
KK, SN, CL, HC, HO = kick(), snare(), clap(), hat(), hat(True)
for si in range(len(ANCH) - 1):
    a, end = ANCH[si], ANCH[si + 1]
    P_ = lambda buf, x, tm, g=1.0: place(buf, x, tm, g) if tm < end - 0.01 else None
    tb, bi = a, 0
    while tb < end - 0.01:
        root, voic = CH[bi % 4]
        hook = tb < DROP - 1e-6
        brk = si == 1 and tb >= END - BEAT
        full = not hook and not brk
        hook_on = (si == 1 and len(EXT) > 1 and tb >= EXT[1] - BEAT and not brk) or si == 2
        bars_left = (end - tb) / BAR
        if full:
            for j, kb in enumerate(KPAT):
                P_(drums, KK, tb + kb * BEAT, 0.95)
                nxt = KPAT[j + 1] if j + 1 < len(KPAT) else 4.0
                P_(sub, b808(root, (nxt - kb) * BEAT * 0.95), tb + kb * BEAT, 0.85)
            for b in (1, 3):
                P_(drums, SN, tb + b * BEAT, 0.6); P_(drums, CL, tb + b * BEAT + 0.004, 0.45)
            roll = bi % 2 == 1
            for s16 in range(16):
                bt = tb + s16 * BEAT / 4
                if roll and s16 >= 12:                         # trap roll: 32nds on the last beat of every 2nd bar
                    for r in range(2):
                        P_(drums, HC, bt + r * BEAT / 8, 0.13 + 0.03 * (s16 - 12))
                else:
                    P_(drums, HC, bt, 0.2 if s16 % 4 == 2 else 0.11)
            P_(drums, HO, tb + 3.5 * BEAT, 0.16)
            if bars_left <= 1.01 and si == 1 and end > CTA:   # (no fill into the breakdown; CTA is its own anchor)
                pass
        elif hook:                                           # filtered build: four-on-the-floor + 8th hats, claps join late
            k = np.clip((tb - T0) / max(BAR, DROP - T0), 0, 1)
            for b in range(4):
                P_(drums, KK, tb + b * BEAT, 0.55 + 0.25 * k)
                P_(drums, HC, tb + b * BEAT + BEAT / 2, 0.12 + 0.08 * k)
                if k > 0.4 and b in (1, 3):
                    P_(drums, CL, tb + b * BEAT, 0.4)
        if not brk:
            for sb in (0.5, 1.5, 2.5, 3.5) if full else (0.5, 1.5, 2.5, 3.5):
                P_(keys, pluck(voic), tb + sb * BEAT, 0.9 if full else 0.6)
        else:
            P_(padb, pad(voic, BAR), tb, 0.9)
            P_(vox, chop(voic[-1] + 12, BEAT * 1.5, 'o'), tb, 0.35)
        if hook_on and bi % 2 == 0:
            for hb, m, ln, vw in HOOK:
                P_(vox, chop(m, ln * BEAT, vw), tb + hb * BEAT, 0.5)
                P_(glk, glock(m + 12, ln * BEAT), tb + hb * BEAT, 0.22)
        tb += BAR
        bi += 1

# snare fill + crash into every section (on the beat grid), riser into the last drop
for tgt in list(EXT[1:]) + [CTA]:
    a0 = max(x for x in ANCH if x <= tgt + 1e-6)
    sn = a0 + round((tgt - a0) / BEAT) * BEAT
    for k in range(8):
        place(drums, SN, sn - BEAT + k * BEAT / 8, 0.25 + 0.06 * k)
    place(fxb, crash(), sn, 0.8)
place(fxb, crash(), DROP, 0.9)
place(fxb, riser(1.6), CTA - 1.6, 0.55)
pre = np.zeros(N)
dr = min(1.8, DROP - STOP + 0.9)
place(pre, riser(dr), DROP - dr, 0.5); place(pre, reverse_swell(0.85), DROP - 0.85, 0.8)
# final hit
place(pre, KK, TOTAL - 1.2, 1.0); place(pre, b808(CH[0][0], 1.0), TOTAL - 1.2, 0.9); place(pre, crash(), TOTAL - 1.2, 0.8)

# ------------------------------------------------------------------ bus: sidechain pump (from the kicks), reverb, glue
kenv = np.zeros(N)
for si in range(len(ANCH) - 1):
    a, end = ANCH[si], ANCH[si + 1]
    tb = a
    while tb < end - 0.01:
        pat = KPAT if tb >= DROP - 1e-6 else [0, 1, 2, 3]
        for kb in pat:
            s = int((tb + kb * BEAT) * SR)
            if 0 <= s < N:
                n = min(N - s, int(0.25 * SR)); kenv[s:s + n] = np.maximum(kenv[s:s + n], np.exp(-np.arange(n) / SR / 0.06))
        tb += BAR
pump = 1 - 0.55 * kenv


def verb(x, decay=1.3, mix=0.2):
    n = int(decay * SR)
    tt = np.arange(n) / SR
    ir = signal.sosfilt(sos('low', 6500), rng.standard_normal(n)) * np.exp(-6.9 * tt / decay)
    ir /= np.sqrt(np.sum(ir ** 2))
    return x * (1 - mix) + signal.fftconvolve(x, ir)[: len(x)] * mix * 0.6


keys = verb(signal.sosfilt(sos('high', 250), keys), 1.1, 0.25)
d8 = int(BEAT * 0.75 * SR)
voxL = vox.copy(); voxR = vox.copy()
voxR[d8:] += 0.35 * vox[:-d8]; voxL[2 * d8:] += 0.22 * vox[:-2 * d8]
voxL = verb(voxL, 1.4, 0.28); voxR = verb(voxR, 1.5, 0.28)
padb = verb(padb, 2.2, 0.35)
drums = verb(drums, 0.6, 0.08)
mono = drums * 0.9 + sub * 0.8 + keys * pump * 0.75 + padb * pump * 0.5 + fxb * 0.45
glk = verb(glk, 1.6, 0.3)
L = mono + voxL * 0.45 + glk * 0.5; R = mono + voxR * 0.45 + glk * 0.5

# hook: low-pass opening up, dead stop before the drop
lo_L = signal.sosfilt(sos('low', 900), L); lo_R = signal.sosfilt(sos('low', 900), R)
mx = np.clip(t / max(0.1, STOP), 0, 1) ** 1.6 * 0.75
L = np.where(t < DROP, lo_L * (1 - mx) + L * mx, L); R = np.where(t < DROP, lo_R * (1 - mx) + R * mx, R)
g = np.interp(t, [0, 0.1, STOP - 0.04, STOP, DROP - 0.001, DROP, TOTAL - 1.25, TOTAL - 1.2, TOTAL], [0, 0.75, 0.85, 0, 0, 1, 1, 0, 0])
L = L * g + pre * 0.5; R = R * g + pre * 0.5
L = np.tanh(L * 1.15); R = np.tanh(R * 1.15)
mix = np.stack([L, R], 1)[: int(TOTAL * SR)]
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.88
w = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
f = wave.open(out_path, 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(w.tobytes()); f.close()
print('music13 ok', round(TOTAL, 2), 'bpm', BPM, 'drop', round(DROP, 2), 'stop', round(STOP, 2), 'ex', EXT, 'end', END, 'cta', CTA)
