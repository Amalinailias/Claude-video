"""Procedurally synthesised, royalty-free SFX library (48 kHz stereo float32)."""
import numpy as np
from scipy import signal

SR = 48000
rng = np.random.default_rng(7)


def t_axis(d):
    return np.arange(int(d * SR)) / SR


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * peak


def stereo(x, pan=0.0):
    # equal-power pan, pan in [-1, 1]; pan may be an array
    a = (np.asarray(pan) + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], axis=1)


def reverb(x, decay=1.2, mix=0.25, predelay=0.012, bright=6000):
    """Simple stereo noise-convolution reverb."""
    n = int(decay * SR)
    tt = np.arange(n) / SR
    out = []
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-6.9 * tt / decay)
        sos = signal.butter(2, bright, 'low', fs=SR, output='sos')
        ir = signal.sosfilt(sos, ir)
        ir = np.concatenate([np.zeros(int(predelay * SR)), ir])
        ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
        src = x[:, ch] if x.ndim == 2 else x
        wet = signal.fftconvolve(src, ir)[: len(src) + len(ir)]
        out.append(wet)
    wet = np.stack(out, axis=1)
    dry = x if x.ndim == 2 else stereo(x)
    dry = np.pad(dry, ((0, len(wet) - len(dry)), (0, 0)))
    return dry * (1 - mix) + wet * mix * 0.6


def band_sweep_noise(d, f0, f1, bw=0.5, curve=None):
    """Noise through a band-pass whose centre moves from f0 to f1 (STFT masking)."""
    n = int(d * SR)
    x = rng.standard_normal(n)
    f, tt, Z = signal.stft(x, fs=SR, nperseg=1024, noverlap=768)
    p = np.clip(tt / d, 0, 1)
    if curve is not None:
        p = curve(p)
    fc = f0 * (f1 / f0) ** p  # log sweep
    lf = np.log(np.maximum(f, 1))[:, None]
    mask = np.exp(-0.5 * ((lf - np.log(fc)[None, :]) / bw) ** 2)
    _, y = signal.istft(Z * mask, fs=SR, nperseg=1024, noverlap=768)
    y = y[:n]
    return np.pad(y, (0, n - len(y)))


def env_ar(d, attack, release_shape=3.0, peak_at=None):
    tt = t_axis(d)
    pk = peak_at if peak_at is not None else attack
    up = np.clip(tt / max(pk, 1e-4), 0, 1) ** 2
    down = np.exp(-release_shape * np.clip(tt - pk, 0, None) / max(d - pk, 1e-4))
    e = np.where(tt < pk, up, down)
    return e


# ---------------------------------------------------------------- library
def whoosh(d=0.6, f0=300, f1=4500, pan_from=-0.6, pan_to=0.6, peak=0.62):
    x = band_sweep_noise(d, f0, f1, bw=0.55)
    e = env_ar(d, 0, release_shape=5, peak_at=d * peak)
    x = norm(x * e)
    pan = np.linspace(pan_from, pan_to, len(x))
    return reverb(stereo(x, pan), decay=0.6, mix=0.18)


def whoosh_down(d=0.5):
    return whoosh(d, 5000, 250, 0.5, -0.5, peak=0.35)


def riser(d=2.0, f0=200, f1=6000):
    tt = t_axis(d)
    noise = band_sweep_noise(d, f0, f1, bw=0.45, curve=lambda p: p ** 1.6)
    # rising detuned saw chord
    base = 110 * (2 ** (2.0 * (tt / d) ** 1.5))
    tone = np.zeros_like(tt)
    for det, g in [(1.0, 1), (1.005, .8), (1.5, .5), (2.0, .4), (0.995, .8)]:
        ph = 2 * np.pi * np.cumsum(base * det) / SR
        tone += g * signal.sawtooth(ph)
    sos = signal.butter(2, 3000, 'low', fs=SR, output='sos')
    tone = signal.sosfilt(sos, tone)
    e = (tt / d) ** 2.2
    x = norm(noise) * 0.7 + norm(tone) * 0.35
    x = x * e
    # tiny fade at end to avoid click
    x[-200:] *= np.linspace(1, 0, 200)
    return reverb(stereo(norm(x)), decay=1.0, mix=0.25)


def impact(d=1.8, f0=70, f1=32, punch=1.0):
    tt = t_axis(d)
    f = f1 + (f0 - f1) * np.exp(-tt * 9)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.6)
    click = rng.standard_normal(len(tt)) * np.exp(-tt * 60)
    sos = signal.butter(2, 2500, 'low', fs=SR, output='sos')
    click = signal.sosfilt(sos, click)
    body = band_sweep_noise(d, 900, 120, bw=0.6) * np.exp(-tt * 7)
    x = norm(sub) * 1.0 + norm(click) * 0.55 * punch + norm(body) * 0.35
    x = np.tanh(x * 1.6)
    return reverb(stereo(norm(x)), decay=2.2, mix=0.22, bright=3500)


def sub_drop(d=1.2):
    tt = t_axis(d)
    f = 30 + 90 * np.exp(-tt * 4)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3) * np.clip(tt / 0.01, 0, 1)
    return stereo(norm(np.tanh(x * 1.4)))


def pop(f0=1100, f1=520, d=0.12):
    tt = t_axis(d)
    f = f1 + (f0 - f1) * np.exp(-tt * 45)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 38) * np.clip(tt / 0.002, 0, 1)
    x += 0.15 * rng.standard_normal(len(tt)) * np.exp(-tt * 400)
    return reverb(stereo(norm(x)), decay=0.35, mix=0.15)


def blip(freqs=(1318.5, 1975.5), d=0.16, gap=0.055):
    out = np.zeros(int((d + gap * len(freqs)) * SR))
    for i, fr in enumerate(freqs):
        tt = t_axis(d)
        x = (np.sin(2 * np.pi * fr * tt) + 0.25 * np.sin(2 * np.pi * fr * 2 * tt)) * np.exp(-tt * 30) * np.clip(tt / 0.002, 0, 1)
        s = int(i * gap * SR)
        out[s:s + len(x)] += x
    return reverb(stereo(norm(out)), decay=0.5, mix=0.2)


def tick(d=0.03, f=3200):
    tt = t_axis(d)
    x = rng.standard_normal(len(tt)) * np.exp(-tt * 220)
    sos = signal.butter(2, [f * 0.6, f * 1.6], 'band', fs=SR, output='sos')
    x = signal.sosfilt(sos, x) + 0.4 * np.sin(2 * np.pi * f * 1.3 * tt) * np.exp(-tt * 300)
    return stereo(norm(x))


def counter_ticks(d=1.1, n=26, accel=0.45):
    out = np.zeros((int((d + 0.05) * SR), 2))
    times = d * (np.linspace(0, 1, n) ** accel)
    for i, tm in enumerate(times):
        tk = tick(f=2600 + 900 * (i / n)) * (0.55 + 0.45 * i / n)
        s = int(tm * SR)
        out[s:s + len(tk)] += tk[: len(out) - s]
    return out


def clink(d=0.9, base=2350):
    tt = t_axis(d)
    ratios = [1, 1.34, 2.01, 2.63, 3.9]
    out = np.zeros(len(tt))
    for k, off in enumerate([0, 0.07]):
        s = int(off * SR)
        for i, r in enumerate(ratios):
            amp = 1 / (i + 1) * (0.8 if k else 1)
            seg = np.sin(2 * np.pi * base * r * (1 + 0.01 * k) * tt) * np.exp(-tt * (9 + 4 * i)) * amp
            out[s:] += seg[: len(out) - s]
    out *= np.clip(tt / 0.001, 0, 1)
    return reverb(stereo(norm(out), 0.15), decay=0.8, mix=0.25)


def shimmer(d=1.6, root=1046.5):
    tt = t_axis(d)
    notes = [1, 1.25, 1.5, 2.0, 2.5]
    out = np.zeros(len(tt))
    for i, r in enumerate(notes):
        s = int(i * 0.045 * SR)
        e = np.exp(-tt * 3.2)
        seg = (np.sin(2 * np.pi * root * r * tt) + 0.3 * np.sin(2 * np.pi * root * r * 2.01 * tt)) * e
        out[s:] += seg[: len(out) - s] * (0.9 - i * 0.1)
    air = band_sweep_noise(d, 6000, 11000, bw=0.3) * np.exp(-tt * 3) * 0.15
    x = norm(out) + air
    return reverb(stereo(norm(x)), decay=2.0, mix=0.4, bright=9000)


def ding(d=1.2):
    tt = t_axis(d)
    x = np.zeros(len(tt))
    for fr, off, g in [(1318.5, 0, 1), (1975.5, 0.09, 0.9)]:
        s = int(off * SR)
        seg = (np.sin(2 * np.pi * fr * tt) + 0.2 * np.sin(2 * np.pi * fr * 3 * tt)) * np.exp(-tt * 5) * g
        x[s:] += seg[: len(x) - s]
    return reverb(stereo(norm(x)), decay=1.2, mix=0.3)


def swipe(d=0.22):
    x = band_sweep_noise(d, 1800, 9000, bw=0.4)
    e = env_ar(d, 0, 6, peak_at=d * 0.3)
    return stereo(norm(x * e), np.linspace(-0.4, 0.4, int(d * SR)))


def glitch(d=0.32):
    n = int(d * SR)
    x = np.zeros(n)
    pos = 0
    while pos < n:
        L = int(rng.uniform(0.008, 0.03) * SR)
        kind = rng.integers(3)
        tt = np.arange(L) / SR
        if kind == 0:
            seg = signal.square(2 * np.pi * rng.uniform(200, 1800) * tt) * 0.5
        elif kind == 1:
            seg = np.round(rng.standard_normal(L) * 3) / 3 * 0.6
        else:
            seg = np.zeros(L)
        x[pos:pos + L] = seg[: n - pos]
        pos += L
    x *= np.exp(-np.arange(n) / SR * 6)
    sos = signal.butter(2, 7000, 'low', fs=SR, output='sos')
    return stereo(norm(signal.sosfilt(sos, x)), rng.uniform(-0.3, 0.3))


def shutter(d=0.35):
    tt = t_axis(d)
    c1 = rng.standard_normal(len(tt)) * np.exp(-tt * 90)
    c2 = np.roll(c1, int(0.06 * SR)) * 0.6
    sos = signal.butter(2, [1500, 9000], 'band', fs=SR, output='sos')
    x = signal.sosfilt(sos, c1 + c2)
    return reverb(stereo(norm(x)), decay=0.4, mix=0.2)


def pad(d=4.4, chord=(174.61, 220.0, 261.63, 329.63)):
    """Soft cinematic pad (Fmaj7) used under the hook."""
    tt = t_axis(d)
    x = np.zeros(len(tt))
    for fr in chord:
        for det in (0.997, 1.0, 1.003):
            x += signal.sawtooth(2 * np.pi * fr * det * tt + rng.uniform(0, 6))
    sos = signal.butter(2, 1400, 'low', fs=SR, output='sos')
    x = signal.sosfilt(sos, x)
    lfo = 0.85 + 0.15 * np.sin(2 * np.pi * 0.5 * tt)
    e = np.clip(tt / 0.6, 0, 1) * np.clip((d - tt) / 0.5, 0, 1)
    return reverb(stereo(norm(x * lfo * e)), decay=2.5, mix=0.45)


def heartbeat(d=0.9):
    tt = t_axis(d)
    x = np.zeros(len(tt))
    for off, g in [(0, 1), (0.22, 0.7)]:
        s = int(off * SR)
        L = len(tt) - s
        t2 = tt[:L]
        x[s:] += np.sin(2 * np.pi * (45 + 40 * np.exp(-t2 * 30)) * t2) * np.exp(-t2 * 14) * g
    return stereo(norm(np.tanh(2 * x)))


def tap(d=0.08):
    tt = t_axis(d)
    x = np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt * 120) + 0.5 * rng.standard_normal(len(tt)) * np.exp(-tt * 500)
    return stereo(norm(x))


LIB = {
    'whoosh': lambda: whoosh(0.55),
    'whoosh_long': lambda: whoosh(0.9, 200, 6000),
    'whoosh_down': whoosh_down,
    'riser': lambda: riser(2.0),
    'riser_short': lambda: riser(1.1, 400, 7000),
    'impact': impact,
    'impact_soft': lambda: impact(1.4, 60, 34, punch=0.4),
    'sub_drop': sub_drop,
    'pop': pop,
    'pop_lo': lambda: pop(700, 330),
    'blip': blip,
    'blip3': lambda: blip((1046.5, 1318.5, 1568.0)),
    'tick': tick,
    'counter': counter_ticks,
    'clink': clink,
    'shimmer': shimmer,
    'ding': ding,
    'swipe': swipe,
    'glitch': glitch,
    'shutter': shutter,
    'pad': pad,
    'heartbeat': heartbeat,
    'tap': tap,
}


def notif(d=0.9, f1=1567.98, f2=2349.32):
    """glassy two-tone notification ping"""
    out = np.zeros(int(d * SR))
    for fr, off, g in [(f1, 0.0, 1.0), (f2, 0.075, 0.85)]:
        tt = t_axis(d - off)
        x = (np.sin(2 * np.pi * fr * tt) + 0.35 * np.sin(2 * np.pi * fr * 2.76 * tt) * np.exp(-tt * 18)
             + 0.15 * np.sin(2 * np.pi * fr * 5.4 * tt) * np.exp(-tt * 30)) * np.exp(-tt * 7) * np.clip(tt / 0.002, 0, 1)
        s = int(off * SR); out[s:s + len(x)] += x * g
    return reverb(stereo(norm(out)), decay=0.9, mix=0.3, bright=9000)


def coins(d=0.7, n=14):
    out = np.zeros(int(d * SR))
    for i in range(n):
        tm = rng.uniform(0, d * 0.6) * (i / n) ** 0.5
        L = int(0.12 * SR); tt = np.arange(L) / SR
        base = rng.uniform(3000, 6200)
        x = sum(np.sin(2 * np.pi * base * r * tt) / (k + 1) for k, r in enumerate([1, 1.47, 2.09, 2.83])) * np.exp(-tt * rng.uniform(35, 60))
        s = int(tm * SR); e = min(len(out), s + L); out[s:e] += x[: e - s] * rng.uniform(0.3, 0.8)
    return reverb(stereo(norm(out), rng.uniform(-0.3, 0.3)), decay=0.6, mix=0.25)


def chaching(d=1.6):
    """cash-register style: lever click + drawer thunk + bright bell + coin rattle"""
    out = np.zeros((int(d * SR), 2))
    clk = tick(0.04, 2400) * 0.8
    out[: len(clk)] += clk
    tt = t_axis(0.25)
    thunk = np.sin(2 * np.pi * (90 + 120 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 18)
    s = int(0.06 * SR); out[s:s + len(tt)] += stereo(norm(thunk) * 0.6)
    tt = t_axis(1.3)
    bell = sum(np.sin(2 * np.pi * 2637 * r * tt) * np.exp(-tt * (3 + 2 * k)) / (k + 1) for k, r in enumerate([1, 2.0, 2.76, 4.07]))
    s = int(0.12 * SR); b = reverb(stereo(norm(bell)), decay=1.4, mix=0.3); e = min(len(out), s + len(b)); out[s:e] += b[: e - s] * 0.9
    c = coins(0.8); s = int(0.16 * SR); e = min(len(out), s + len(c)); out[s:e] += c[: e - s] * 0.5
    return out / (np.max(np.abs(out)) + 1e-9) * 0.9


def glass_tap(d=0.25):
    tt = t_axis(d)
    x = (np.sin(2 * np.pi * 3520 * tt) + 0.6 * np.sin(2 * np.pi * 5280 * tt)) * np.exp(-tt * 40) * np.clip(tt / 0.001, 0, 1)
    return reverb(stereo(norm(x)), decay=0.5, mix=0.25, bright=10000)


def bass_hit(d=1.4):
    tt = t_axis(d)
    f = 38 + 60 * np.exp(-tt * 14)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.8) * np.clip(tt / 0.004, 0, 1)
    x += 0.25 * band_sweep_noise(d, 2500, 200, bw=0.6) * np.exp(-tt * 12)
    return reverb(stereo(norm(np.tanh(1.8 * x))), decay=1.6, mix=0.18, bright=3000)


LIB.update({'notif': notif, 'notif2': lambda: notif(0.9, 1318.51, 1975.53), 'coins': coins, 'chaching': chaching,
            'glass_tap': glass_tap, 'bass_hit': bass_hit})


def _clap_dry(bright=1.0):
    n = int(0.22 * SR)
    tt = np.arange(n) / SR
    x = np.zeros(n)
    for k in range(4):  # several micro-transients = one hand clap
        off = int(rng.uniform(0, 0.012) * SR) if k else 0
        burst = rng.standard_normal(n - off) * np.exp(-np.arange(n - off) / SR * rng.uniform(150, 260))
        x[off:] += burst * (1 if k == 0 else rng.uniform(0.4, 0.8))
    lo, hi = 800 * bright, 3600 * bright
    x = signal.sosfilt(signal.butter(2, [lo, min(hi, 20000)], 'band', fs=SR, output='sos'), x)
    return norm(x)


def clap():
    return reverb(stereo(_clap_dry(), rng.uniform(-0.15, 0.15)), decay=0.5, mix=0.22, bright=7000)


def clap2():
    out = np.zeros((int(0.8 * SR), 2))
    for i, off in enumerate([0.0, 0.17]):
        c = clap() * (0.85 if i == 0 else 1.0)
        s = int(off * SR); e = min(len(out), s + len(c)); out[s:e] += c[: e - s]
    return out / (np.max(np.abs(out)) + 1e-9) * 0.9


def applause(d=1.8, n=90):
    out = np.zeros((int((d + 0.6) * SR), 2))
    for i in range(n):
        tm = rng.uniform(0, d)
        g = np.sin(np.pi * min(1, tm / d)) ** 0.6
        c = stereo(_clap_dry(rng.uniform(0.8, 1.3)), rng.uniform(-0.8, 0.8)) * g * rng.uniform(0.3, 1.0)
        s = int(tm * SR); e = min(len(out), s + len(c)); out[s:e] += c[: e - s]
    out = reverb(out, decay=1.25, mix=0.35)
    return out / (np.max(np.abs(out)) + 1e-9) * 0.8


def shock(d=2.0):
    """dramatic orchestral stab + timpani: the 'shocked!' moment"""
    tt = t_axis(d)
    notes = [36, 43, 48, 51, 54, 60]  # C2 G2 C3 Eb3 F#3 C4 (tense)
    x = np.zeros(len(tt))
    for m in notes:
        f = 440 * 2 ** ((m - 69) / 12)
        for det in (0.996, 1.0, 1.004):
            x += signal.sawtooth(2 * np.pi * f * det * tt + rng.uniform(0, 6))
    env = np.minimum(1, tt / 0.008) * (0.65 * np.exp(-tt * 5) + 0.35 * np.exp(-tt * 1.3))
    lp_hi = signal.sosfilt(signal.butter(2, 3200, 'low', fs=SR, output='sos'), x)
    lp_lo = signal.sosfilt(signal.butter(2, 900, 'low', fs=SR, output='sos'), x)
    mixc = np.exp(-tt * 4)
    brass = (lp_hi * mixc + lp_lo * (1 - mixc)) * env
    timp = np.sin(2 * np.pi * np.cumsum(48 + 30 * np.exp(-tt * 20)) / SR) * np.exp(-tt * 3.2)
    hit = band_sweep_noise(d, 3000, 400, bw=0.7) * np.exp(-tt * 14)
    y = norm(brass) * 0.85 + norm(timp) * 0.7 + norm(hit) * 0.3
    return reverb(stereo(norm(np.tanh(1.3 * y))), decay=2.4, mix=0.32, bright=6000)


def scratch(d=0.42):
    """vinyl record scratch: back-and-forth pitch sweep"""
    tt = t_axis(d)
    ph = np.where(tt < d * 0.45, tt / (d * 0.45), 1 - (tt - d * 0.45) / (d * 0.55))
    rate = 0.2 + 2.2 * np.abs(np.gradient(np.sin(np.pi * ph))) * SR / 60
    f = 180 + 900 * np.clip(rate / rate.max(), 0, 1)
    tone = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * 0.6
    nz = rng.standard_normal(len(tt))
    x = tone + nz * 0.5
    x = signal.sosfilt(signal.butter(2, [250, 4000], 'band', fs=SR, output='sos'), x)
    env = np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 0.5 * (0.6 + 0.4 * (f - f.min()) / (np.ptp(f) + 1e-9))
    return reverb(stereo(norm(x * env), np.linspace(-0.3, 0.3, len(tt))), decay=0.4, mix=0.12)


LIB.update({'clap': clap, 'clap2': clap2, 'applause': applause, 'shock': shock, 'scratch': scratch})


def rec_beep():
    out = np.zeros(int(0.5 * SR))
    for off in (0.0, 0.16):
        tt = t_axis(0.09)
        x = np.sin(2 * np.pi * 1975.5 * tt) * np.minimum(1, tt / 0.003) * np.minimum(1, (0.09 - tt) / 0.01)
        s = int(off * SR); out[s:s + len(x)] += x
    return stereo(norm(out) * 0.8)


def projector(d=4.4):
    """film projector: 24 fps shutter clatter + motor whir"""
    tt = t_axis(d)
    x = np.zeros(len(tt))
    for k in range(int(d * 24)):
        L = int(0.012 * SR); s = int(k / 24 * SR)
        c = rng.standard_normal(L) * np.exp(-np.arange(L) / SR * 400) * (0.7 + 0.3 * rng.random())
        e = min(len(x), s + L); x[s:e] += c[: e - s]
    x = signal.sosfilt(signal.butter(2, [900, 6000], 'band', fs=SR, output='sos'), x)
    whir = np.sin(2 * np.pi * 96 * tt) * 0.25 + band_sweep_noise(d, 380, 420, bw=0.25) * 0.5
    y = norm(x) * 0.8 + norm(whir) * 0.35
    y *= np.minimum(1, tt / 0.15) * np.minimum(1, (d - tt) / 0.12)
    return reverb(stereo(norm(y)), decay=0.5, mix=0.12)


def type_key():
    tt = t_axis(0.09)
    x = rng.standard_normal(len(tt)) * np.exp(-tt * 260) + 0.6 * np.sin(2 * np.pi * rng.uniform(1700, 2400) * tt) * np.exp(-tt * 180)
    thock = np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 90) * 0.5
    x = signal.sosfilt(signal.butter(2, 600, 'high', fs=SR, output='sos'), x) + thock
    return stereo(norm(x) * rng.uniform(0.6, 0.9), rng.uniform(-0.2, 0.2))


def type_bell():
    tt = t_axis(1.2)
    x = sum(np.sin(2 * np.pi * 3135.96 * r * tt) * np.exp(-tt * (4 + 3 * k)) / (k + 1) for k, r in enumerate([1, 2.42, 3.9]))
    return reverb(stereo(norm(x) * 0.8), decay=0.8, mix=0.25, bright=10000)


def clapper():
    """clapperboard: hard wooden slap with a short room"""
    tt = t_axis(0.35)
    x = rng.standard_normal(len(tt)) * np.exp(-tt * 140)
    x = signal.sosfilt(signal.butter(2, [400, 5000], 'band', fs=SR, output='sos'), x)
    knock = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * 45) for f in (520, 1130, 1790))
    y = norm(x) + norm(knock) * 0.6
    return reverb(stereo(norm(y)), decay=0.5, mix=0.2, bright=8000)


LIB.update({'rec_beep': rec_beep, 'projector': projector, 'type_key': type_key, 'type_bell': type_bell, 'clapper': clapper})


# ---------------------------------------------------------------- 8-bit / chiptune
def _sq(f, d, duty=0.5, vol=1.0, decay=0.0):
    tt = t_axis(d)
    ph = (f * tt) % 1.0 if np.isscalar(f) else (np.cumsum(f) / SR) % 1.0
    x = np.where(ph < duty, 1.0, -1.0) * vol
    env = np.minimum(1, tt / 0.002) * np.minimum(1, (d - tt) / 0.006)
    if decay:
        env = env * np.exp(-tt * decay)
    return x * env


def chip(notes, step=0.06, duty=0.5, decay=6, tail=0.25):
    """sequence of (midi) notes as square-wave blips"""
    out = np.zeros(int((len(notes) * step + tail) * SR))
    for i, m in enumerate(notes):
        if m is None:
            continue
        f = 440 * 2 ** ((m - 69) / 12)
        x = _sq(f, step + 0.04, duty, 1.0, decay)
        s = int(i * step * SR); out[s:s + len(x)] += x[: len(out) - s]
    lp = signal.butter(2, 6500, 'low', fs=SR, output='sos')
    out = signal.sosfilt(lp, out)
    return reverb(stereo(norm(out) * 0.8), decay=0.4, mix=0.12)


def select8():
    return chip([76, 88], step=0.05, duty=0.25, decay=10)


def move8():
    return chip([84], step=0.045, duty=0.25, decay=18, tail=0.1)


def coin8():
    return chip([83, 88], step=0.07, duty=0.5, decay=5)


def levelup8():
    return chip([60, 64, 67, 72, 76, 79, 84], step=0.055, duty=0.5, decay=4, tail=0.4)


def powerup8():
    tt = t_axis(0.6)
    f = 220 * 2 ** (3 * tt / 0.6)
    x = _sq(f, 0.6, 0.5, 1.0, 1.5) * (1 + 0.4 * np.sign(np.sin(2 * np.pi * 18 * tt)))
    return reverb(stereo(norm(signal.sosfilt(signal.butter(2, 7000, 'low', fs=SR, output='sos'), x)) * 0.8), decay=0.5, mix=0.15)


def type8():
    return chip([rng.integers(86, 92)], step=0.025, duty=0.125, decay=30, tail=0.03)


def error8():
    return chip([52, 47], step=0.11, duty=0.5, decay=3)


def save8():
    return chip([72, 76, 79, 84, None, 84], step=0.07, duty=0.25, decay=5, tail=0.35)


LIB.update({'select8': select8, 'move8': move8, 'coin8': coin8, 'levelup8': levelup8, 'powerup8': powerup8,
            'type8': type8, 'error8': error8, 'save8': save8})


def alarm(d=1.1):
    """short two-tone siren"""
    tt = t_axis(d)
    f = np.where((tt * 4.5) % 1 < 0.5, 960.0, 770.0)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * 0.6 + np.sin(ph) * 0.4
    x = signal.sosfilt(signal.butter(2, [500, 3500], 'band', fs=SR, output='sos'), x)
    env = np.minimum(1, tt / 0.05) * np.minimum(1, (d - tt) / 0.25)
    return reverb(stereo(norm(x * env) * 0.8, np.sin(2 * np.pi * 1.5 * tt) * 0.4), decay=0.6, mix=0.25)


def whoosh_up(d=0.35):
    return whoosh(d, 600, 7000, -0.3, 0.3, peak=0.8)


LIB.update({'alarm': alarm, 'whoosh_up': whoosh_up})


def glass(d=1.6):
    """glass shatter: dense bright tinkles over a noisy crack"""
    n = int(d * SR); out = np.zeros(n)
    tt = np.arange(n) / SR
    crack = rng.standard_normal(n) * np.exp(-tt * 30)
    out += signal.sosfilt(signal.butter(2, [1800, 9000], 'band', fs=SR, output='sos'), crack) * 1.2
    for k in range(70):
        t0 = abs(rng.normal(0, 0.18)) + rng.uniform(0, 0.05)
        L = int(rng.uniform(0.04, 0.25) * SR); t2 = np.arange(L) / SR
        f = rng.uniform(2500, 9000)
        x = np.sin(2 * np.pi * f * t2) * np.exp(-t2 * rng.uniform(25, 60)) * rng.uniform(0.2, 0.7)
        s0 = int(t0 * SR); e = min(n, s0 + L); out[s0:e] += x[: e - s0]
    out *= np.exp(-tt * 1.6)
    return reverb(stereo(norm(out) * 0.9, np.sin(tt * 9) * 0.5), decay=1.2, mix=0.3, bright=11000)


def skid(d=0.75):
    """tyre screech"""
    tt = t_axis(d)
    f = 1150 + 180 * np.sin(2 * np.pi * 7 * tt) + 120 * rng.standard_normal(len(tt)).cumsum() / np.sqrt(len(tt)) * 0
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)
    nz = signal.sosfilt(signal.butter(2, [900, 4000], 'band', fs=SR, output='sos'), rng.standard_normal(len(tt)))
    env = np.minimum(1, tt / 0.06) * np.minimum(1, (d - tt) / 0.12) * (0.7 + 0.3 * np.sin(2 * np.pi * 13 * tt))
    return reverb(stereo(norm((tone * 0.6 + nz * 0.7) * env) * 0.8, np.linspace(-0.6, 0.6, len(tt))), decay=0.6, mix=0.2)


def stamp(d=0.9):
    """heavy rubber stamp: low thud + paper slap"""
    tt = t_axis(d)
    thud = np.sin(2 * np.pi * np.cumsum(55 + 140 * np.exp(-tt * 45)) / SR) * np.exp(-tt * 16)
    slap = signal.sosfilt(signal.butter(2, [500, 4500], 'band', fs=SR, output='sos'), rng.standard_normal(len(tt))) * np.exp(-tt * 70)
    x = norm(thud) + norm(slap) * 0.7
    return reverb(stereo(norm(np.tanh(1.6 * x)) * 0.9), decay=0.7, mix=0.18, bright=5000)


def stamp_sm():
    return stamp(0.6) * 0.8


LIB.update({'glass': glass, 'skid': skid, 'stamp': stamp, 'stamp_sm': stamp_sm})


def wail(d=1.35):
    """ambulance wail: smooth up/down sweep with doppler-ish pan"""
    tt = t_axis(d)
    f = 1050 + 330 * np.sin(2 * np.pi * 1.6 * tt - np.pi / 2)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * 0.7 + 0.3 * np.sign(np.sin(ph))
    x = signal.sosfilt(signal.butter(2, [450, 4000], 'band', fs=SR, output='sos'), x)
    env = np.minimum(1, tt / 0.12) * np.minimum(1, (d - tt) / 0.2)
    return reverb(stereo(norm(x * env) * 0.75, np.linspace(0.7, -0.5, len(tt))), decay=0.5, mix=0.22)


LIB['wail'] = wail


def _saw_add(f, tt, decay_base=1.5, decay_k=0.9, nh=24):
    x = np.zeros_like(tt)
    for k in range(1, nh + 1):
        if f * k > 16000:
            break
        x += np.sin(2 * np.pi * f * k * tt + 0.3 * k) / k * np.exp(-tt * (decay_base + decay_k * k))
    return x


PRE_SHOCK = 0.42   # shock_big: the hit lands this many seconds after the cue starts (reverse swell first)


def shock_big():
    """LOUD dramatic 'shocked' sting: reverse swell -> orchestral-style stab (dim chord) + timpani + sub boom + noise hit"""
    d = PRE_SHOCK + 2.6
    n = int(d * SR); out = np.zeros(n)
    # reverse swell (noise + chord) into the hit
    pre = int(PRE_SHOCK * SR); tp = np.arange(pre) / SR
    sw = signal.sosfilt(signal.butter(2, [400, 6000], 'band', fs=SR, output='sos'), rng.standard_normal(pre)) * (tp / PRE_SHOCK) ** 3
    out[:pre] += sw * 0.5
    th = np.arange(n - pre) / SR
    hit = np.zeros(n - pre)
    for m in (50, 53, 56, 62, 65, 68):                      # D dim-stacked stab (D F Ab | D F Ab)
        f = 440 * 2 ** ((m - 69) / 12)
        for det in (-0.08, 0, 0.08):
            hit += _saw_add(f * 2 ** (det / 12), th, 1.2, 0.55, 20) * 0.22
    hit *= np.minimum(1, th / 0.004)
    timp = np.sin(2 * np.pi * np.cumsum(55 + 45 * np.exp(-th * 9)) / SR) * np.exp(-th * 2.2) * 1.4
    sub = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-th * 14)) / SR) * np.exp(-th * 2.8) * 1.2
    nz = signal.sosfilt(signal.butter(2, [800, 9000], 'band', fs=SR, output='sos'), rng.standard_normal(n - pre)) * np.exp(-th * 14) * 0.9
    hit = np.tanh(1.4 * (hit + timp + sub + nz))
    out[pre:] += hit
    return reverb(stereo(norm(out) * 0.98), decay=1.6, mix=0.22, bright=7000)


def boom():
    """deep cinematic boom (sub drop with grit)"""
    tt = t_axis(1.8)
    f = 34 + 85 * np.exp(-tt * 10)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.2)
    x += 0.35 * np.sin(2 * np.pi * np.cumsum(f * 2) / SR) * np.exp(-tt * 4)
    x = np.tanh(2.2 * x)
    x += signal.sosfilt(signal.butter(2, 2500, 'low', fs=SR, output='sos'), rng.standard_normal(len(tt))) * np.exp(-tt * 25) * 0.4
    return reverb(stereo(norm(x) * 0.95), decay=1.4, mix=0.18, bright=3000)


def _bell(f, d=1.4, amp=1.0):
    tt = t_axis(d)
    x = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.0 * tt) * np.exp(-tt * 6)
         + 0.25 * np.sin(2 * np.pi * f * 3.01 * tt) * np.exp(-tt * 9) + 0.12 * np.sin(2 * np.pi * f * 4.2 * tt) * np.exp(-tt * 14))
    return x * np.minimum(1, tt / 0.002) * np.exp(-tt * 3.2) * amp


def count(k):
    """count-in tick for '1-2-3' (k = 0,1,2): marimba-bell, rising"""
    f = [784.0, 988.0, 1175.0][k]
    x = _bell(f, 0.9); x2 = _bell(f * 2, 0.5); x[: len(x2)] += 0.5 * x2
    tt = t_axis(0.9)
    x += np.sin(2 * np.pi * np.cumsum(180 * np.exp(-tt * 30) + 90) / SR) * np.exp(-tt * 25) * 0.6
    return reverb(stereo(norm(x) * 0.8, (k - 1) * 0.4), decay=0.8, mix=0.2)


def step(k, base=None, sparkle=None):
    """'level-up' step sound for reason k (0,1,2): short riser -> thump + rising two-note chime (+ sparkle on 3)"""
    pre = 0.22
    d = pre + 1.4
    n = int(d * SR); out = np.zeros(n)
    tp = np.arange(int(pre * SR)) / SR
    rs = signal.sosfilt(signal.butter(2, [1500, 9000], 'band', fs=SR, output='sos'), rng.standard_normal(len(tp))) * (tp / pre) ** 2 * 0.35
    out[:len(tp)] += rs
    base = base or [523.25, 659.25, 783.99][k]
    sparkle = (k == 2) if sparkle is None else sparkle
    th = np.arange(n - len(tp)) / SR
    hit = np.sin(2 * np.pi * np.cumsum(60 + 120 * np.exp(-th * 30)) / SR) * np.exp(-th * 12) * 0.9
    c1 = _bell(base, d - pre)[: len(th)]
    c2 = np.zeros(len(th)); o = int(0.09 * SR); c2[o:] = _bell(base * 1.5, d - pre)[: len(th) - o]
    sp = np.zeros(len(th))
    if sparkle:
        for j, fj in enumerate((base * 2, base * 2.5, base * 3)):
            oo = int((0.16 + 0.05 * j) * SR); sp[oo:] += _bell(fj, d - pre, 0.5)[: len(th) - oo]
    out[len(tp):] += hit + 0.7 * c1 + 0.7 * c2 + sp
    return reverb(stereo(norm(out) * 0.85), decay=1.1, mix=0.22)


STEP_PRE = 0.22
LIB.update({'shock_big': shock_big, 'boom': boom, 'count1': lambda: count(0), 'count2': lambda: count(1), 'count3': lambda: count(2),
            'step1': lambda: step(0), 'step2': lambda: step(1), 'step3': lambda: step(2)})
# video 9: five body parts of the 'Orang Lidi' route — rising C-D-E-G-A level-ups, sparkle on the finish
# video 12: eight moves in Part 1 — rising C-D-E-G-A-C-D-E level-ups, sparkle on the eighth
LIB.update({f'part{i + 1}': (lambda i=i: step(0, [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51][i], i == 7)) for i in range(8)})


def meow(pitch=1.0, d=0.62):
    """synthesised cat 'meow': glottal saw with gliding pitch through moving formants (i -> a -> u)"""
    tt = t_axis(d); n = len(tt); k = tt / d
    f0 = pitch * (520 + 380 * np.sin(np.pi * np.clip(k * 1.15, 0, 1)) - 120 * k)
    f0 *= 1 + 0.012 * np.sin(2 * np.pi * 6.5 * tt)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    src = signal.sawtooth(ph) + 0.3 * np.sin(ph)
    F = [np.interp(k, [0, 0.25, 0.6, 1], [400, 750, 800, 450]), np.interp(k, [0, 0.25, 0.6, 1], [2600, 1700, 1250, 900]),
         np.interp(k, [0, 1], [3300, 2900])]
    out = np.zeros(n); blk = 480
    for i in range(0, n, blk):
        seg = src[max(0, i - 2048): i + blk]
        y = np.zeros(len(seg))
        for j, (f, g) in enumerate(zip(F, (1.0, 0.7, 0.25))):
            fc = float(F[j][min(n - 1, i)]) * (pitch ** 0.3)
            sos = signal.butter(2, [fc * 0.8, fc * 1.2], 'band', fs=SR, output='sos')
            y += signal.sosfilt(sos, seg) * g
        out[i:i + blk] = y[-min(blk, n - i):]
    env = np.minimum(1, tt / 0.05) * np.clip((d - tt) / 0.18, 0, 1) ** 1.3
    return reverb(stereo(norm(out * env) * 0.85), decay=0.5, mix=0.15)


LIB.update({'meow': lambda: meow(1.0), 'meow_hi': lambda: meow(1.35, 0.5), 'meow_lo': lambda: meow(0.8, 0.75)})


# ---------------------------------------------------------------- video 9: happy 'surprise' sounds (no music bed)
_SEED = np.random.default_rng(909)


def _kal(f, d=0.8, amp=1.0, dec=5.0):
    """kalimba / music-box note"""
    tt = t_axis(d)
    x = (np.sin(2 * np.pi * f * tt) * np.exp(-tt * dec) + 0.3 * np.sin(2 * np.pi * f * 4.07 * tt) * np.exp(-tt * dec * 2.8)
         + 0.12 * np.sin(2 * np.pi * f * 6.9 * tt) * np.exp(-tt * dec * 4.4))
    return x * np.minimum(1, tt / 0.0015) * amp


def _seq(notes, d, gap, amp=0.8, dec=5.0, fall=0.0):
    out = np.zeros(int(d * SR))
    for i, f in enumerate(notes):
        o = int(i * gap * SR)
        x = _kal(f, d - i * gap, amp - fall * i, dec)
        out[o:o + len(x)] += x[: len(out) - o]
    return out


def cling(k=0):
    """bright 'cling': inharmonic bell partials + airy tail; k = pitch step (rising C-major scale)"""
    f = [1568.0, 1760.0, 1975.5, 2093.0, 2349.3, 2637.0, 3136.0][k % 7]
    tt = t_axis(1.3)
    x = (np.sin(2 * np.pi * f * tt) * np.exp(-tt * 4.2) + 0.55 * np.sin(2 * np.pi * f * 2.41 * tt) * np.exp(-tt * 7)
         + 0.28 * np.sin(2 * np.pi * f * 3.9 * tt) * np.exp(-tt * 11)) * np.minimum(1, tt / 0.001)
    return reverb(stereo(norm(x) * 0.7, 0.25 * ((k % 3) - 1)), decay=1.2, mix=0.3)


def sparkle_up():
    """quick rising music-box run C6-E6-G6-C7-E7 (a happy 'ting-ting-ting')"""
    return reverb(stereo(norm(_seq([1046.5, 1318.5, 1568.0, 2093.0, 2637.0], 1.1, 0.05, 0.8, 5, 0.06)) * 0.75), decay=1.3, mix=0.32)


def sparkle_down():
    return reverb(stereo(norm(_seq([2637.0, 2093.0, 1568.0, 1318.5, 1046.5], 1.1, 0.05, 0.8, 5, 0.06)) * 0.7), decay=1.3, mix=0.32)


def tada():
    """happy 'ta-da!': grace note, then a bright C-major chord (music box + soft brassy pad)"""
    d = 1.5
    out = np.zeros(int(d * SR))
    g = _kal(783.99, 0.25, 0.55); out[:len(g)] += g
    o = int(0.12 * SR)
    for f in (523.25, 659.25, 783.99, 1046.5):
        x = _kal(f, d - 0.12, 0.6, 3.2); out[o:o + len(x)] += x[: len(out) - o]
        tt = t_axis(d - 0.12)
        saw = signal.sosfilt(signal.butter(2, 2400, 'low', fs=SR, output='sos'), signal.sawtooth(2 * np.pi * f * tt)) * np.exp(-tt * 2.6) * 0.16
        out[o:o + len(saw)] += saw[: len(out) - o]
    return reverb(stereo(norm(out) * 0.8), decay=1.4, mix=0.28)


def jingle_end():
    """little happy outro tune: G-C-E-G-C (up), then the chord rings"""
    d = 2.0
    out = _seq([783.99, 1046.5, 1318.5, 1568.0], d, 0.12, 0.7, 3.5)
    o = int(0.52 * SR)
    for f in (1046.5, 1318.5, 1568.0, 2093.0):
        x = _kal(f, d - 0.52, 0.55, 2.4); out[o:o + len(x)] += x[: len(out) - o]
    return reverb(stereo(norm(out) * 0.8), decay=1.6, mix=0.3)


def boing():
    """cartoon spring 'boing' (fun surprise)"""
    tt = t_axis(0.55)
    f = 170 + 130 * np.sin(2 * np.pi * 10 * tt) * np.exp(-tt * 5) + 140 * tt
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 5.5) * np.minimum(1, tt / 0.004)
    return stereo(norm(x) * 0.6)


def whistle_up():
    """slide-whistle up (surprise!)"""
    d = 0.45
    tt = t_axis(d)
    f = 650 + 1700 * (tt / d) ** 1.6
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 0.6
    x = x + 0.06 * _SEED.standard_normal(len(tt)) * np.sin(np.pi * tt / d)
    x = signal.sosfilt(signal.butter(2, [450, 6000], 'band', fs=SR, output='sos'), x)
    return reverb(stereo(norm(x) * 0.55), decay=0.6, mix=0.15)


def harp_gliss():
    """magic harp glissando up a pentatonic scale"""
    sc = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5, 1568.0, 1760.0, 2093.0]
    return reverb(stereo(norm(_seq(sc, 1.4, 0.035, 0.75, 3.6, 0.02)) * 0.7, 0.15), decay=1.5, mix=0.35)


def wind_chime():
    """tinkly wind chimes (breezy night)"""
    d = 2.6
    out = np.zeros((int(d * SR), 2))
    notes = [1568.0, 1760.0, 2093.0, 2349.3, 2637.0, 3136.0]
    tms = np.sort(_SEED.uniform(0, 1.6, 11))
    for i, tm in enumerate(tms):
        f = notes[_SEED.integers(len(notes))] * (1 + _SEED.uniform(-0.004, 0.004))
        tt = t_axis(d - tm)
        x = (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 6)) * np.exp(-tt * 2.6) * np.minimum(1, tt / 0.002)
        x *= 0.5 + 0.5 * _SEED.uniform()
        o = int(tm * SR)
        out[o:o + len(x)] += stereo(x, _SEED.uniform(-0.7, 0.7))[: len(out) - o]
    return reverb(norm(out) * 0.65, decay=1.8, mix=0.35)


def twinkle():
    """three soft high sparkles"""
    d = 1.0
    out = np.zeros((int(d * SR), 2))
    for i, (tm, f) in enumerate([(0, 2637.0), (0.09, 3136.0), (0.2, 3951.1)]):
        x = _kal(f, d - tm, 0.6 - 0.1 * i, 6.5); o = int(tm * SR)
        out[o:o + len(x)] += stereo(x, [-0.5, 0.5, 0][i])[: len(out) - o]
    return reverb(norm(out) * 0.6, decay=1.2, mix=0.35)


def chime2():
    """happy two-note 'ding-ding' (major third up)"""
    return reverb(stereo(norm(_seq([1318.5, 1661.2], 1.0, 0.11, 0.8, 4.5)) * 0.7), decay=1.1, mix=0.25)


LIB.update({'sparkle_up': sparkle_up, 'sparkle_down': sparkle_down, 'tada': tada, 'jingle_end': jingle_end, 'boing': boing,
            'whistle_up': whistle_up, 'harp_gliss': harp_gliss, 'wind_chime': wind_chime, 'twinkle': twinkle, 'chime2': chime2})
LIB.update({f'cling{k}': (lambda k=k: cling(k)) for k in range(7)})



# ---------------------------------------------------------------- video 10: 'make it entertaining' (all synthesised)
def _lp(x, f, o=2):
    return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x)


def _bp(x, a, b, o=2):
    return signal.sosfilt(signal.butter(o, [a, b], 'band', fs=SR, output='sos'), x)


def crickets(d=4.0):
    """night crickets: two insects (L/R) chirping in pulse trains, soft fade in/out"""
    out = np.zeros((int(d * SR), 2))
    for pan, f0, per, off in ((-0.6, 4650, 0.62, 0.0), (0.55, 4980, 0.71, 0.27)):
        tm = off
        while tm < d - 0.2:
            for k in range(3):
                tt = t_axis(0.032)
                x = np.sin(2 * np.pi * f0 * tt) * np.sin(np.pi * tt / 0.032) ** 2
                o = int((tm + k * 0.045) * SR)
                out[o:o + len(x)] += stereo(x, pan)[: len(out) - o]
            tm += per * _SEED.uniform(0.9, 1.1)
    tt = t_axis(d)
    out *= (np.minimum(1, tt / 0.6) * np.minimum(1, (d - tt) / 0.8))[:, None]
    return reverb(norm(out) * 0.5, decay=1.0, mix=0.3, bright=9000)


def owl():
    """'hoo ... hoo-hoo' (night owl)"""
    out = np.zeros(int(1.7 * SR))
    for st, d, f in ((0.0, 0.42, 405), (0.62, 0.2, 395), (0.86, 0.5, 380)):
        tt = t_axis(d)
        fr = f * (1.03 - 0.06 * tt / d) * (1 + 0.012 * np.sin(2 * np.pi * 6 * tt))
        x = np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.25 * np.sin(2 * np.pi * 2 * np.cumsum(fr) / SR)
        x += 0.08 * _lp(_SEED.standard_normal(len(tt)), 1200)
        x *= np.sin(np.pi * tt / d) ** 0.8
        o = int(st * SR); out[o:o + len(x)] += x
    return reverb(stereo(norm(out) * 0.6, 0.35), decay=1.6, mix=0.35, bright=3000)


def car_by(d=1.5):
    """car passing by: engine + tyres with doppler, panned right -> left"""
    tt = t_axis(d); u = tt / d
    dop = 1.1 - 0.2 / (1 + np.exp(-(u - 0.5) * 14))
    eng = signal.sawtooth(2 * np.pi * np.cumsum(88 * dop) / SR) + 0.5 * signal.sawtooth(2 * np.pi * np.cumsum(176 * dop) / SR)
    eng = _lp(eng, 900)
    tyre = _bp(_SEED.standard_normal(len(tt)), 300, 2400)
    env = 1 / (1 + ((u - 0.5) / 0.16) ** 2)
    x = (norm(eng) * 0.7 + norm(tyre) * 0.5) * env
    return reverb(stereo(norm(x) * 0.7, np.linspace(0.85, -0.85, len(tt))), decay=0.5, mix=0.1)


def horn():
    """two short car-horn beeps"""
    out = np.zeros(int(0.5 * SR))
    for st in (0.0, 0.2):
        tt = t_axis(0.14)
        x = sum(signal.square(2 * np.pi * f * tt, 0.5) for f in (415.3, 523.25))
        x = _lp(x, 2200) * np.minimum(1, tt / 0.005) * np.minimum(1, (0.14 - tt) / 0.015)
        o = int(st * SR); out[o:o + len(x)] += x
    return reverb(stereo(norm(out) * 0.6, -0.2), decay=0.4, mix=0.12)


def _brass(f, d, amp=1.0):
    tt = t_axis(d)
    x = signal.sawtooth(2 * np.pi * f * tt * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * tt)))
    b = np.minimum(1, tt / 0.07) * (0.75 + 0.25 * np.exp(-tt * 3))   # brassy attack: dark -> bright crossfade (no filter clicks)
    y = _lp(x, 800) * (1 - b) + _lp(x, 3200) * b * 0.8
    return y * np.minimum(1, tt / 0.02) * np.minimum(1, (d - tt) / 0.06) * amp


def fanfare():
    """short royal trumpet fanfare: ta-ta-taaa (G4 G4 C5) + major chord"""
    out = np.zeros(int(1.5 * SR))
    for st, f, d in ((0.0, 392.0, 0.11), (0.14, 392.0, 0.11), (0.28, 523.25, 0.5)):
        x = _brass(f, d); o = int(st * SR); out[o:o + len(x)] += x
    for f in (523.25, 659.25, 783.99):
        x = _brass(f, 0.75, 0.55); o = int(0.72 * SR); out[o:o + len(x)] += x[: len(out) - o]
    return reverb(stereo(norm(out) * 0.7), decay=1.4, mix=0.3)


def dun_dun():
    """dramatic sting 'dun dun DUNNN' (low brass + timpani)"""
    out = np.zeros(int(2.0 * SR))
    for st, fs, d, a in ((0.0, (146.83,), 0.18, 0.7), (0.24, (146.83,), 0.18, 0.7), (0.5, (116.54, 146.83, 174.61), 1.3, 1.0)):
        for f in fs:
            x = _brass(f, d, a); o = int(st * SR); out[o:o + len(x)] += x[: len(out) - o]
        tt = t_axis(0.6)
        tim = np.sin(2 * np.pi * 70 * tt * (1 - 0.15 * tt)) * np.exp(-tt * 6) * a
        o = int(st * SR); out[o:o + len(tim)] += 1.4 * tim[: len(out) - o]
    return reverb(stereo(norm(out) * 0.8), decay=1.6, mix=0.28, bright=4000)


def drumroll(d=1.4):
    """snare roll building up, cymbal crash at the end"""
    out = np.zeros(int((d + 1.6) * SR))
    n = int(d * 30)
    for k in range(n):
        tt = t_axis(0.06)
        x = _bp(_SEED.standard_normal(len(tt)), 1500, 7000) * np.exp(-tt * 70) + 0.4 * np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 50)
        o = int(k / 30 * SR); out[o:o + len(x)] += x * (0.25 + 0.75 * (k / n) ** 1.5) * (0.8 + 0.2 * _SEED.uniform())
    tt = t_axis(1.6)
    crash = signal.sosfilt(signal.butter(2, 3500, 'high', fs=SR, output='sos'), _SEED.standard_normal(len(tt))) * np.exp(-tt * 2.6)
    o = int(d * SR); out[o:o + len(crash)] += 1.3 * crash
    return reverb(stereo(norm(out) * 0.75), decay=1.0, mix=0.15)


def footsteps(d=1.6, rate=2.9):
    """light running footsteps (trainers on tarmac), L/R"""
    out = np.zeros((int(d * SR), 2))
    for k in range(int(d * rate)):
        tt = t_axis(0.09)
        x = np.sin(2 * np.pi * 85 * tt) * np.exp(-tt * 55) + 0.5 * _bp(_SEED.standard_normal(len(tt)), 900, 5000) * np.exp(-tt * 80)
        o = int((k / rate + _SEED.uniform(0, 0.01)) * SR)
        out[o:o + len(x)] += stereo(x * (0.8 + 0.2 * _SEED.uniform()), 0.25 if k % 2 else -0.25)[: len(out) - o]
    return reverb(norm(out) * 0.6, decay=0.4, mix=0.12)


def whistle_down():
    """slide-whistle down (wheee, downhill)"""
    d = 0.5
    tt = t_axis(d)
    f = 2300 - 1650 * (tt / d) ** 0.8
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 0.6
    x = _bp(x + 0.06 * _SEED.standard_normal(len(tt)) * np.sin(np.pi * tt / d), 450, 6000)
    return reverb(stereo(norm(x) * 0.55), decay=0.6, mix=0.15)


def rewind(d=0.9):
    """tape rewind 'wiki-wiki' squeal (going back)"""
    tt = t_axis(d)
    ph = (tt * 11) % 1
    f = 2600 - 1700 * ph + 500 * tt / d
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(np.pi * ph)) + 0.15 * _bp(_SEED.standard_normal(len(tt)), 2000, 8000)
    x *= np.minimum(1, tt / 0.03) * np.minimum(1, (d - tt) / 0.08)
    return reverb(stereo(norm(x) * 0.5, np.linspace(0.5, -0.5, len(tt))), decay=0.4, mix=0.12)


def coach_whistle():
    """coach's pea whistle 'pheeet' (pacer!)"""
    d = 0.55
    tt = t_axis(d)
    f = 2850 * (1 + 0.035 * np.sin(2 * np.pi * 42 * tt))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.75 + 0.25 * np.sin(2 * np.pi * 42 * tt)) + 0.12 * _bp(_SEED.standard_normal(len(tt)), 2000, 6000)
    x *= np.minimum(1, tt / 0.015) * np.minimum(1, (d - tt) / 0.04)
    return reverb(stereo(norm(x) * 0.5), decay=0.7, mix=0.2)


def heart():
    """cute 'bloop-bloop' (love) + a sparkle"""
    out = np.zeros(int(1.0 * SR))
    for st, f0, f1 in ((0.0, 520, 880), (0.13, 700, 1180)):
        tt = t_axis(0.12)
        x = np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * tt / 0.12) / SR) * np.sin(np.pi * tt / 0.12)
        o = int(st * SR); out[o:o + len(x)] += x
    sp = _kal(2637.0, 0.7, 0.35, 6); o = int(0.26 * SR); out[o:o + len(sp)] += sp[: len(out) - o]
    return reverb(stereo(norm(out) * 0.6), decay=0.9, mix=0.25)


def light_switch():
    """click (lights off)"""
    tt = t_axis(0.12)
    x = _bp(_SEED.standard_normal(len(tt)), 1500, 7000) * np.exp(-tt * 300) + 0.6 * np.sin(2 * np.pi * 140 * tt) * np.exp(-tt * 60)
    return reverb(stereo(norm(x) * 0.7), decay=0.3, mix=0.1)


def shh(d=0.7):
    """'shhh' (quiet)"""
    tt = t_axis(d)
    x = _bp(_SEED.standard_normal(len(tt)), 2200, 6500) * np.sin(np.pi * np.minimum(1, tt / d)) ** 0.7
    return reverb(stereo(norm(x) * 0.45), decay=0.5, mix=0.15)


def tick_tock(d=1.6):
    """clock tick-tock (thinking...)"""
    out = np.zeros(int(d * SR))
    for k in range(int(d / 0.25)):
        tt = t_axis(0.05)
        f = 2400 if k % 2 == 0 else 1800
        x = (np.sin(2 * np.pi * f * tt) + 0.5 * _bp(_SEED.standard_normal(len(tt)), 1500, 6000)) * np.exp(-tt * 120)
        o = int(k * 0.25 * SR); out[o:o + len(x)] += x
    return reverb(stereo(norm(out) * 0.55), decay=0.5, mix=0.15)


LIB.update({'crickets': crickets, 'crickets_long': lambda: crickets(6.0), 'owl': owl, 'car_by': car_by, 'horn': horn,
            'fanfare': fanfare, 'dun_dun': dun_dun, 'drumroll': drumroll, 'footsteps': footsteps, 'whistle_down': whistle_down,
            'rewind': rewind, 'coach_whistle': coach_whistle, 'heart': heart, 'light_switch': light_switch, 'shh': shh,
            'tick_tock': tick_tock})



# ---------------------------------------------------------------- video 11 (Taman Merdeka): sounds that act out the words
def coo():
    """pigeon 'croo-croo-oo' (burung merpati)"""
    out = np.zeros(int(1.3 * SR))
    for st, d, f0, f1 in ((0.0, 0.32, 290, 360), (0.38, 0.22, 300, 340), (0.64, 0.5, 340, 255)):
        tt = t_axis(d)
        fr = f0 + (f1 - f0) * np.sin(np.pi * 0.5 * tt / d)
        ph = 2 * np.pi * np.cumsum(fr) / SR
        x = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * (1 + 0.5 * np.sin(2 * np.pi * 28 * tt))
        x = _lp(x, 1400) * np.sin(np.pi * tt / d) ** 1.2
        o = int(st * SR); out[o:o + len(x)] += x
    return reverb(stereo(norm(out) * 0.6, 0.25), decay=0.6, mix=0.18, bright=3000)


def flutter(d=0.9):
    """wings flapping (pigeons take off)"""
    out = np.zeros(int(d * SR))
    k, tm = 0, 0.0
    while tm < d - 0.06:
        tt = t_axis(0.05)
        x = _bp(_SEED.standard_normal(len(tt)), 400, 3500) * np.exp(-tt * 70)
        o = int(tm * SR); out[o:o + len(x)] += x * (0.6 + 0.4 * _SEED.random())
        tm += 0.055 + 0.02 * _SEED.random(); k += 1
    tt = t_axis(d)
    out *= np.minimum(1, (d - tt) / 0.3)
    return reverb(stereo(norm(out) * 0.5, np.linspace(-0.3, 0.6, len(out))), decay=0.5, mix=0.15)


def sizzle(d=1.0):
    """hot plate sizzle (shawarma)"""
    tt = t_axis(d)
    cr = _SEED.standard_normal(len(tt)) * (_SEED.random(len(tt)) > 0.985)
    x = _bp(_SEED.standard_normal(len(tt)), 3000, 9000) * 0.35 + _bp(cr, 2000, 8000) * 1.4
    x *= np.minimum(1, tt / 0.04) * np.minimum(1, (d - tt) / 0.35)
    return reverb(stereo(norm(x) * 0.5), decay=0.3, mix=0.08)


def zipline(d=1.3):
    """pulley whizzing down the cable, panned left -> right, with a whistle-down 'wheee'"""
    tt = t_axis(d); u = tt / d
    f = 900 - 420 * u
    ph = 2 * np.pi * np.cumsum(f) / SR
    whir = (signal.sawtooth(ph) * 0.5 + np.sin(2 * ph) * 0.3) * (1 + 0.6 * np.sin(2 * np.pi * (38 - 14 * u) * tt))
    whir = _bp(whir, 500, 4000)
    hiss = _bp(_SEED.standard_normal(len(tt)), 1500, 7000) * 0.3
    env = np.minimum(1, tt / 0.12) * np.minimum(1, (d - tt) / 0.25)
    x = norm(whir + hiss) * env
    return reverb(stereo(x * 0.6, np.linspace(-0.85, 0.85, len(tt))), decay=0.6, mix=0.15)


def clank():
    """two metal weight-plate clanks (weight training)"""
    out = np.zeros(int(0.9 * SR))
    for st, g in ((0.0, 1.0), (0.22, 0.7)):
        tt = t_axis(0.6)
        x = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * dk) for f, a, dk in ((523, 1, 9), (1347, .7, 14), (2311, .5, 20), (3720, .35, 30)))
        x += 0.5 * _bp(_SEED.standard_normal(len(tt)), 2000, 8000) * np.exp(-tt * 90)
        o = int(st * SR); out[o:o + len(x)] += x * g
    return reverb(stereo(norm(out) * 0.55, 0.15), decay=0.7, mix=0.2)


def kick():
    """ball kick thump + bounce"""
    out = np.zeros(int(0.9 * SR))
    for st, g in ((0.0, 1.0), (0.36, 0.5), (0.6, 0.28)):
        tt = t_axis(0.18)
        x = np.sin(2 * np.pi * np.cumsum(170 * np.exp(-tt * 12) + 70) / SR) * np.exp(-tt * 28) + 0.3 * _bp(_SEED.standard_normal(len(tt)), 600, 3000) * np.exp(-tt * 80)
        o = int(st * SR); out[o:o + len(x)] += x * g
    return reverb(stereo(norm(out) * 0.7), decay=0.5, mix=0.15)


def aircon(d=1.2):
    """cold air 'fwoosh' + icy sparkle (sejuk ber-aircond)"""
    tt = t_axis(d)
    w = band_sweep_noise(d, 2500, 900, bw=0.6) * np.sin(np.pi * np.minimum(1, tt / d)) ** 0.8
    out = norm(w) * 0.5
    for k, f in enumerate((3136.0, 3951.1, 4698.6, 5274.0)):
        sp = _kal(f, 0.5, 0.2, 5); o = int((0.15 + 0.09 * k) * SR); out[o:o + len(sp)] += sp[: len(out) - o] * 0.35
    return reverb(stereo(norm(out) * 0.55, np.linspace(-0.4, 0.4, len(out))), decay=1.0, mix=0.3, bright=9000)


def teacup():
    """spoon clinks on a teacup, 'ting-ting' (ala-ala British tea time)"""
    out = np.zeros(int(1.0 * SR))
    for st in (0.0, 0.14, 0.28):
        tt = t_axis(0.7)
        x = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * dk) for f, a, dk in ((2793, 1, 7), (4186, .45, 11), (6272, .25, 16)))
        o = int(st * SR); out[o:o + len(x)] += x[: len(out) - o] * (1 if st == 0.28 else 0.7)
    return reverb(stereo(norm(out) * 0.5, 0.2), decay=0.9, mix=0.25, bright=9000)


LIB.update({'coo': coo, 'flutter': flutter, 'sizzle': sizzle, 'zipline': zipline, 'clank': clank, 'kick': kick, 'aircon': aircon, 'teacup': teacup})



# ---- Video 12 (motivational theme): crowd cheer, air horn, punch, boxing bell -------------------------------------------
def cheer(d=2.2, n=70):
    """stadium crowd 'yeaah!': many voiced 'ah' formants + a whistle or two"""
    out = np.zeros((int((d + 0.8) * SR), 2))
    for i in range(n):
        st = _SEED.uniform(0, 0.35)
        dd = _SEED.uniform(0.7, d - st)
        tt = t_axis(dd)
        f0 = _SEED.uniform(170, 330) * (1 + 0.12 * np.minimum(1, tt / 0.25))    # rising 'yeah'
        f0 = f0 * (1 + 0.01 * np.sin(2 * np.pi * _SEED.uniform(4, 7) * tt))
        ph = 2 * np.pi * np.cumsum(f0) / SR
        x = sum(np.sin(k * ph) / k for k in range(1, 12))
        x = 0.6 * norm(_bp(x, 600, 2600)) + 0.5 * norm(_bp(_SEED.standard_normal(len(tt)), 700, 4200))   # voiced + breathy
        env = np.minimum(1, tt / 0.06) * np.minimum(1, (dd - tt) / 0.35) ** 1.5
        c = stereo(x * env * _SEED.uniform(0.4, 1.0), _SEED.uniform(-0.9, 0.9))
        o = int(st * SR); out[o:o + len(c)] += c[: len(out) - o]
    for st in (0.25, 0.7):                     # two-finger whistles
        tt = t_axis(0.5)
        f = 2400 + 700 * np.sin(np.pi * tt / 0.5)
        w = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 0.5) ** 0.5
        o = int(st * SR); out[o:o + len(w)] += stereo(w * 0.35, _SEED.uniform(-0.6, 0.6))
    out = reverb(norm(out) * 0.8, decay=1.6, mix=0.35, bright=5000)
    return out / (np.max(np.abs(out)) + 1e-9) * 0.8


def airhorn(d=0.95):
    """stadium air horn 'BWAAAP' (three bursts)"""
    out = np.zeros(int((d + 0.5) * SR))
    for st, dd in ((0.0, 0.16), (0.2, 0.16), (0.4, d - 0.4)):
        tt = t_axis(dd)
        f = 466.16 * (1 - 0.03 * np.exp(-tt * 30))
        x = sum(signal.sawtooth(2 * np.pi * f * det * tt + _SEED.uniform(0, 6)) for det in (0.995, 1.0, 1.006, 1.5, 1.503))
        x = np.tanh(2.2 * _lp(x, 3400)) * np.minimum(1, tt / 0.012) * np.minimum(1, (dd - tt) / 0.03)
        o = int(st * SR); out[o:o + len(x)] += x
    return reverb(stereo(norm(out) * 0.7), decay=0.9, mix=0.22)


def punch():
    """boxing punch 'thwack' (body hit + slap), for the motivational stickers"""
    d = 0.5
    tt = t_axis(d)
    body = np.sin(2 * np.pi * np.cumsum(110 + 120 * np.exp(-tt * 40)) / SR) * np.exp(-tt * 16)
    slap = _bp(_SEED.standard_normal(len(tt)), 700, 5000) * np.exp(-tt * 55)
    x = np.tanh(1.8 * (norm(body) * 0.9 + norm(slap) * 0.6))
    return reverb(stereo(norm(x) * 0.8), decay=0.35, mix=0.12)


def bell_box(d=1.6):
    """boxing ring bell: ding-ding"""
    out = np.zeros(int((d + 0.4) * SR))
    for st in (0.0, 0.22):
        tt = t_axis(d)
        x = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, a, k in ((1180, 1.0, 2.6), (2950, 0.5, 4.0), (4410, 0.3, 6.0), (590, 0.3, 3.0)))
        x *= np.minimum(1, tt / 0.002)
        o = int(st * SR); out[o:o + len(x)] += x[: len(out) - o]
    return reverb(stereo(norm(out) * 0.6), decay=1.0, mix=0.2)


LIB.update({'cheer': cheer, 'airhorn': airhorn, 'punch': punch, 'bell_box': bell_box})


def render_cues(cues, total):
    """cues: list of (time, name, gain_db). Returns stereo mix."""
    out = np.zeros((int((total + 3) * SR), 2))
    cache = {}
    for tm, name, gdb in cues:
        if name not in cache:   # 'name:arg' passes a length (e.g. 'drumroll:1.08' = crash lands 1.08 s after the cue)
            base, _, arg = name.partition(':')
            cache[name] = LIB[base](float(arg)) if arg else LIB[base]()
        x = cache[name] * (10 ** (gdb / 20))
        s = int(tm * SR)
        if s < 0:
            x = x[-s:]
            s = 0
        e = min(len(out), s + len(x))
        out[s:e] += x[: e - s]
    return out[: int(total * SR)]



def rain(d=3.2):
    """night rain: a soft hiss (band-passed noise, gently swelling) + random droplet ticks on the road, wide stereo"""
    tt = t_axis(d); n = len(tt)
    env = np.clip(tt / 0.5, 0, 1) * np.clip((d - tt) / 0.9, 0, 1)
    out = np.zeros((n, 2))
    for ch in range(2):
        hiss = signal.sosfilt(signal.butter(2, [900, 7500], 'band', fs=SR, output='sos'), rng.standard_normal(n))
        hiss += 0.5 * signal.sosfilt(signal.butter(2, 400, 'low', fs=SR, output='sos'), rng.standard_normal(n))
        hiss *= 0.25 * (1 + 0.15 * np.sin(2 * np.pi * 0.7 * tt + ch))
        drops = np.zeros(n)
        for _ in range(int(d * 55)):
            s = int(rng.uniform(0, n - 2000)); k = np.arange(1200) / SR
            f = rng.uniform(2500, 6500)
            drops[s:s + 1200] += rng.uniform(0.1, 0.45) * np.sin(2 * np.pi * f * k) * np.exp(-k * rng.uniform(250, 600))
        out[:, ch] = (hiss + drops) * env
    return norm(out, 0.8)


LIB.update({'rain': rain})


def sad_trombone(d=2.1):
    """'wah wah wah waaah': four falling brassy notes (saw + odd harmonics through a wah filter), the last one wobbles (2 more loops 😭)"""
    out = np.zeros(int(d * SR))
    notes = ((0.0, 0.34, 293.66), (0.4, 0.34, 277.18), (0.8, 0.34, 261.63), (1.2, 0.85, 246.94))
    for st, ln, f in notes:
        tt = t_axis(ln)
        vib = 1 + (0.025 * np.sin(2 * np.pi * 6.5 * tt) * np.clip((tt - 0.15) / 0.2, 0, 1) if ln > 0.5 else 0)
        fr = f * vib * (1 - 0.06 * np.clip((tt - ln + 0.25) / 0.25, 0, 1) if ln > 0.5 else 1)
        ph = 2 * np.pi * np.cumsum(fr) / SR
        x = sum(np.sin(k * ph) / k for k in range(1, 14)) * (1 + 0.3 * np.sin(ph * 0.5))
        env = np.clip(tt / 0.04, 0, 1) * np.clip((ln - tt) / 0.08, 0, 1)
        wah = signal.sosfilt(signal.butter(2, [500, 1800], 'band', fs=SR, output='sos'), x) * 0.8 + 0.25 * x
        o = int(st * SR); out[o:o + len(tt)] += (wah * env)[: len(out) - o]
    return reverb(stereo(norm(out) * 0.6), decay=0.8, mix=0.2)


def breeze(d=2.6):
    """soft wind gust: slow band-swept noise swelling in and out, panning left to right, a few leaf rustles"""
    tt = t_axis(d)
    w = band_sweep_noise(d, 500, 1400, bw=0.9) * np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 1.5
    w += 0.4 * band_sweep_noise(d, 1800, 900, bw=0.7) * np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 2
    out = norm(w) * 0.55
    for _ in range(14):
        o = int(rng.uniform(0.3, d - 0.4) * SR); k = t_axis(0.12)
        out[o:o + len(k)] += 0.12 * signal.sosfilt(signal.butter(2, [2500, 7000], 'band', fs=SR, output='sos'), rng.standard_normal(len(k))) * np.exp(-k * 30)
    return reverb(stereo(norm(out) * 0.6, np.linspace(-0.7, 0.7, len(out))), decay=1.2, mix=0.25)


LIB.update({'sad_trombone': sad_trombone, 'breeze': breeze})

if __name__ == '__main__':
    import sys, soundfile  # noqa


# ---------------------------------------------------------------- Video 16 (Route Kapak)
def firework(d=2.2, rise=0.42):
    """launch whistle (rising sine + hiss, `rise` s) -> bang (low thump + noise burst) -> crackle (random sparks), wide stereo"""
    n = int(d * SR); out = np.zeros((n, 2))
    tt = t_axis(rise)
    f = 700 + 2100 * (tt / rise) ** 1.4
    wh = 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(tt / 0.05, 0, 1) * (0.4 + 0.6 * tt / rise)
    wh += 0.12 * _bp(_SEED.standard_normal(len(tt)), 1500, 7000) * (tt / rise)
    pan = np.linspace(-0.3, 0.3, len(tt))
    out[:len(tt), 0] += wh * (1 - pan) * 0.8; out[:len(tt), 1] += wh * (1 + pan) * 0.8
    o = int(rise * SR); kb = t_axis(1.0)
    bang = (np.sin(2 * np.pi * (55 + 60 * np.exp(-kb * 18)) * kb) * np.exp(-kb * 5) * 0.9
            + signal.sosfilt(signal.butter(2, 2500, 'low', fs=SR, output='sos'), _SEED.standard_normal(len(kb))) * np.exp(-kb * 9) * 1.1)
    m = min(len(kb), n - o); out[o:o + m, 0] += bang[:m]; out[o:o + m, 1] += bang[:m]
    for _ in range(70):                                               # crackle
        s = o + int(_SEED.uniform(0.08, d - rise - 0.2) * SR); k = t_axis(0.02)
        if s + len(k) >= n: continue
        c = _bp(_SEED.standard_normal(len(k)), 2500, 9000) * np.exp(-k * 260) * _SEED.uniform(0.1, 0.45) * np.exp(-(s - o) / SR * 1.3)
        p = _SEED.uniform(-0.9, 0.9)
        out[s:s + len(k), 0] += c * (1 - p); out[s:s + len(k), 1] += c * (1 + p)
    return reverb(norm(out, 0.8), decay=1.6, mix=0.3)


def bike_bell(d=0.9):
    """bicycle bell 'ring-ring': two quick bright strikes (inharmonic partials, fast flutter)"""
    out = np.zeros(int(d * SR))
    for st in (0.0, 0.16):
        tt = t_axis(d - st)
        x = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, a, k in ((2730, 1.0, 7), (3910, 0.55, 10), (5480, 0.3, 14), (1840, 0.25, 8)))
        x *= (1 + 0.35 * np.sin(2 * np.pi * 32 * tt)) * np.minimum(1, tt / 0.002)
        o = int(st * SR); out[o:o + len(x)] += x[: len(out) - o]
    return reverb(stereo(norm(out) * 0.6), decay=0.6, mix=0.15)


def unlock(d=0.5):
    """padlock opening: a key turn tick + a metallic snap"""
    out = np.zeros(int(d * SR))
    for st, f0, g in ((0.0, 3200, 0.5), (0.09, 2400, 0.7), (0.16, 1700, 1.0)):
        tt = t_axis(0.12)
        x = _bp(_SEED.standard_normal(len(tt)), f0 * 0.6, f0 * 1.8) * np.exp(-tt * 120) * g
        x += 0.5 * g * np.sin(2 * np.pi * f0 * 0.75 * tt) * np.exp(-tt * 60)
        o = int(st * SR); out[o:o + len(x)] += x[: len(out) - o]
    return reverb(stereo(norm(out) * 0.6), decay=0.4, mix=0.12)


LIB.update({'firework': firework, 'bike_bell': bike_bell, 'unlock': unlock})


def party_horn(d=0.75):
    """New Year party blower: a buzzy paper reed that swells and bends up, with a little wobble, then cuts off"""
    tt = t_axis(d)
    f = 430 + 70 * np.minimum(1, tt / 0.18) + 18 * np.sin(2 * np.pi * 7.5 * tt)          # quick bend up + wobble
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * 0.6 + 0.4 * signal.sawtooth(ph)                            # reedy square/saw mix
    x = _bp(x, 380, 4200) + 0.06 * _bp(_SEED.standard_normal(len(tt)), 900, 5000)          # paper buzz
    a = np.minimum(1, tt / 0.035) * (1 - np.clip((tt - (d - 0.12)) / 0.1, 0, 1)) * (0.85 + 0.15 * np.minimum(1, tt / 0.3))
    return reverb(stereo(norm(np.tanh(1.6 * x) * a) * 0.55), decay=0.5, mix=0.14)


LIB.update({'party_horn': party_horn})
