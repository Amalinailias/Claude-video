"""Builds the final soundtrack: cleaned + levelled voice (cut per EDL) + SFX cue sheet.

usage: python3 mix.py <work_dir> <meta.json> <out.wav>
"""
import json, os, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import sfx  # noqa
from timeline import build, HOOK  # noqa

work, meta_path, out = sys.argv[1:4]
SR = 48000
meta = json.load(open(meta_path))
TOTAL = meta['total']


def load(f):
    w = wave.open(f)
    return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0


def save(f, x):
    x = np.clip(x, -1, 1)
    w = wave.open(f, 'wb')
    ch = 1 if x.ndim == 1 else x.shape[1]
    w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes())
    w.close()


# 1) voice: cut with short equal-power crossfades at every joint
# optional AI noise removal on each source voice (RNNoise model, e.g. bd.rnnn) before cutting
def _voice(n):
    v = os.path.join(work, f'v{n}.wav')
    if os.environ.get('DFN_MODEL'):                     # video 10: DeepFilterNet3 (cleaner than RNNoise, reduces room echo); cached
        d = os.path.join(work, f'v{n}_dfn.wav')
        if not os.path.exists(d) or os.path.getmtime(d) < os.path.getmtime(v):
            subprocess.run([os.environ['DFN_PY'], os.path.join(HERE, 'tools', 'dfn_enhance.py'), v, d, os.environ['DFN_MODEL']], check=True)
        return load(d)
    if os.environ.get('DENOISE_MODEL'):
        d = os.path.join(work, f'v{n}_denoised.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', v, '-af', f"highpass=f=80,arnndn=m={os.environ['DENOISE_MODEL']}", d], check=True)
        v = d
    return load(v)
src = {n: _voice(n) for n in sorted({e[0] for e in __import__('edl').EDL})}


def stretch(x, sp, pitch=1.0):
    """speed up without changing pitch (ffmpeg rubberband, speech-friendly settings); optional pitch shift, formants kept"""
    a_, b_ = os.path.join(work, '_st_in.wav'), os.path.join(work, '_st_out.wav')
    save(a_, x)
    if os.environ.get('STRETCH') == 'atempo' and pitch == 1.0:   # WSOLA: cleaner on speech than rubberband at ~1.15x (video 10 test)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a_, '-af', f'atempo={sp}', '-ar', str(SR), '-ac', '1', b_], check=True)
        y = load(b_)
        return y[: int(round(len(x) / sp))] if len(y) > len(x) / sp else y
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a_, '-af', f'rubberband=tempo={sp}:pitch={pitch}:transients=crisp:detector=compound:phase=laminar:window=standard:pitchq=quality:formant=preserved',
                    '-ar', str(SR), '-ac', '1', b_], check=True)
    y = load(b_)
    return y[: int(round(len(x) / sp))] if len(y) > len(x) / sp else y
segs, _ = build()
voice = np.zeros(int((TOTAL + 1) * SR), np.float32)
XF = int(0.012 * SR)
for s in segs:
    if s.get('mute'):
        continue
    a, b = int(s['src_in'] * SR), int(s['src_out'] * SR)
    x = src[s['clip']][max(0, a - XF // 2): b + XF // 2].copy()
    if s.get('speed', 1.0) != 1.0:
        x = stretch(x, s['speed'], s.get('pitch', 1.0))
    ramp = np.sin(np.linspace(0, np.pi / 2, XF)) ** 2
    x[:XF] *= ramp
    x[-XF:] *= ramp[::-1]
    if s.get('fout'):                                  # longer fade where a word was cut off right after (co-articulated)
        nf = int(s['fout'] * SR / s.get('speed', 1.0))
        x[-nf:] *= np.cos(np.linspace(0, np.pi / 2, nf)) ** 2
    o = int(s['out_in'] * SR) - XF // 2
    if o < 0:          # first segment starts at t=0: drop the pre-roll half of the crossfade
        x = x[-o:]; o = 0
    voice[o:o + len(x)] += x
raw_voice = os.path.join(work, 'voice_raw.wav')
proc_voice = os.path.join(work, 'voice_proc.wav')
save(raw_voice, voice)

# 2) clean-up chain: rumble cut, light denoise, gentle compression, presence, loudness
chain = ('highpass=f=85,afftdn=nr=8:nf=-38:tn=1,'
         'acompressor=threshold=-21dB:ratio=3:attack=6:release=120:makeup=2,'
         'equalizer=f=220:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1.0:g=2,equalizer=f=9000:t=q:w=1.5:g=1,'
         'loudnorm=I=-17:TP=-3:LRA=9')
if os.environ.get('VOICE_CLEAN') == '2':            # video 10 ('clean kan my voice'): DeepFilterNet did the denoise -> no afftdn
    chain = ('highpass=f=85,adeclick=w=55:o=75,'      # (spectral denoise on top only adds 'musical' artefacts); de-click mouth noise,
             'agate=threshold=0.008:ratio=2:range=0.25:attack=6:release=220,'      # soft expander keeps the pauses quiet
             'deesser=i=0.4:m=0.5:f=0.5,'
             'equalizer=f=320:t=q:w=1.1:g=-2.5,equalizer=f=140:t=q:w=1.0:g=-1,'   # less boxy room / mud
             'acompressor=threshold=-24dB:ratio=3:attack=5:release=120:makeup=3,'
             'equalizer=f=3200:t=q:w=1.0:g=2.5,equalizer=f=10000:t=q:w=1.4:g=2,'   # presence + air
             f"loudnorm=I={os.environ.get('VOICE_LUFS', '-14')}:TP=-1.5:LRA=7")
elif os.environ.get('VOICE_CLEAN'):                 # video 9: cleaner + louder voice (client: 'voice clean, make it louder')
    chain = ('highpass=f=90,lowpass=f=12500,afftdn=nr=14:nf=-50:tn=1,'
             'agate=threshold=0.012:ratio=2.5:range=0.2:attack=8:release=250,'
             'deesser=i=0.35:m=0.5:f=0.5,'
             'acompressor=threshold=-24dB:ratio=3.5:attack=5:release=110:makeup=3,'
             'equalizer=f=200:t=q:w=1.2:g=-2,equalizer=f=3000:t=q:w=1.0:g=2.5,equalizer=f=8500:t=q:w=1.5:g=1.5,'
             f"loudnorm=I={os.environ.get('VOICE_LUFS', '-14')}:TP=-1.5:LRA=7")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw_voice, '-af', chain, '-ar', str(SR), proc_voice], check=True)
v = load(proc_voice)
v = np.pad(v, (0, max(0, int(TOTAL * SR) - len(v))))[: int(TOTAL * SR)]

# 3) SFX
fx = sfx.render_cues([tuple(c) for c in meta['cues']], TOTAL)
fx *= 10 ** (1.5 / 20)

# 4) music bed (optional): voice-space EQ, sidechain-style ducking under speech
music = np.zeros_like(fx)
if len(sys.argv) > 4:
    mpath = os.path.join(work, 'music_eq.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', sys.argv[4], '-af',
                    'equalizer=f=2800:t=q:w=1.2:g=-4,equalizer=f=1000:t=q:w=1.0:g=-2,highpass=f=45',
                    '-ar', str(SR), mpath], check=True)
    w_ = wave.open(mpath)
    mus = np.frombuffer(w_.readframes(w_.getnframes()), dtype=np.int16).astype(np.float32).reshape(-1, 2) / 32768.0
    mus = np.pad(mus, ((0, max(0, len(fx) - len(mus))), (0, 0)))[: len(fx)]
    # voice activity envelope (attack ~40 ms, release ~450 ms)
    hop = 480
    fr = np.sqrt(np.convolve(v ** 2, np.ones(hop) / hop, mode='same'))[::hop]
    act = np.clip((20 * np.log10(fr + 1e-6) + 42) / 12, 0, 1)
    sm = np.zeros_like(act)
    for i in range(1, len(act)):
        k = 0.45 if act[i] > sm[i - 1] else 0.022
        sm[i] = sm[i - 1] + k * (act[i] - sm[i - 1])
    duck_db = -float(os.environ.get('MUSIC_DUCK_DB', '7')) * np.interp(np.arange(len(v)) / hop, np.arange(len(sm)), sm)
    tt = np.arange(len(v)) / SR
    MB = float(os.environ.get('MUSIC_BASE_DB', '-2.0'))     # upbeat track is denser: run with MUSIC_BASE_DB=-13
    base_db = MB + 6.0 * (tt < float(os.environ.get('MUSIC_HOOK_UNTIL', '0')))  # muffled hook bed a bit louder
    music = mus * (10 ** ((base_db + duck_db) / 20))[:, None]
save(os.path.join(work, "music_bus.wav"), music)
mix = np.stack([v, v], axis=1) * 0.98 + fx + music
fade = int(0.6 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
tmp = out + '.pre.wav'
save(tmp, mix * 0.5)  # headroom; limiter restores level
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'volume=2.0,alimiter=limit=0.89:attack=2:release=60:level=disabled',
                '-ar', str(SR), out], check=True)
os.remove(tmp)
if os.environ.get('MIX_LUFS'):                      # bring the whole mix to a target loudness, peaks held at -1 dBFS
    r = subprocess.run(['ffmpeg', '-v', 'info', '-i', out, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(r.rsplit('Integrated loudness:', 1)[1].split('I:', 1)[1].split('LUFS')[0])
    g = float(os.environ['MIX_LUFS']) - I
    tmp2 = out + '.loud.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-af', f'volume={g:.2f}dB,alimiter=limit=0.89:attack=3:release=80:level=disabled',
                    '-ar', str(SR), tmp2], check=True)
    os.replace(tmp2, out)
    print('mix loudness', round(I, 1), '->', os.environ['MIX_LUFS'], 'LUFS (gain', round(g, 1), 'dB)')
mix = load(out)
print('mix peak', float(np.max(np.abs(mix))), 'len', len(mix) / SR)
