"""Video 12 soundtrack: her voiceover (optional) + original song + synthesised SFX cue sheet, levelled to MIX_LUFS (default -12).

Without a voice the song is the bed (MUSIC_DB under the SFX). With VOICE=<processed voice wav> the song sits MUSIC_UNDER dB
(default 7) under the voice's loudness and ducks MUSIC_DUCK_DB (default 5) more while she speaks: ~12 dB under her voice.
The song also ducks a little under loud SFX so the hook hits punch through. OUTRO_DB lifts it after her last word.
usage: [VOICE=voice.wav] python3 mix12.py <meta.json> <music.wav> <out.wav>
"""
import json, os, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import sfx  # noqa

meta_path, music_path, out = sys.argv[1:4]
SR = 48000
meta = json.load(open(meta_path))
TOTAL = meta['total']


def load(f):
    w = wave.open(f)
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    return x.reshape(-1, w.getnchannels())


def save(f, x):
    w = wave.open(f, 'wb')
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    w.close()


n = int(TOTAL * SR)
fx = sfx.render_cues([tuple(c) for c in meta['cues']], TOTAL)[:n]
fx = np.pad(fx, ((0, n - len(fx)), (0, 0)))
mus = load(music_path)
if mus.shape[1] == 1:
    mus = np.repeat(mus, 2, axis=1)
mus = np.pad(mus, ((0, max(0, n - len(mus))), (0, 0)))[:n]
# duck the song a little under loud SFX (fast attack, ~300 ms release)
hop = 480
lv = np.sqrt(np.convolve(np.mean(fx ** 2, axis=1), np.ones(hop) / hop, mode='same'))[::hop]
act = np.clip((20 * np.log10(lv + 1e-6) + 30) / 14, 0, 1)
sm = np.zeros_like(act)
for i in range(1, len(act)):
    k = 0.5 if act[i] > sm[i - 1] else 0.03
    sm[i] = sm[i - 1] + k * (act[i] - sm[i - 1])
duck = -float(os.environ.get('DUCK_DB', '4')) * np.interp(np.arange(n) / hop, np.arange(len(sm)), sm)


def lufs(f):
    r = subprocess.run(['ffmpeg', '-v', 'info', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(r.rsplit('Integrated loudness:', 1)[1].split('I:', 1)[1].split('LUFS')[0])


voice = np.zeros(n, np.float32)
if os.environ.get('VOICE'):
    v = load(os.environ['VOICE']).mean(axis=1)
    voice = np.pad(v, (0, max(0, n - len(v))))[:n]
    # voice space in the song: dip the presence band, then level the bed against her voice
    meq = out + '.meq.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', music_path, '-af', os.environ.get('MUSIC_EQ', 'equalizer=f=2800:t=q:w=1.2:g=-4,equalizer=f=1000:t=q:w=1.0:g=-2,highpass=f=45'),
                    '-ar', str(SR), meq], check=True)
    mus = load(meq); os.remove(meq)
    mus = np.repeat(mus, 2, axis=1) if mus.shape[1] == 1 else mus
    mus = np.pad(mus, ((0, max(0, n - len(mus))), (0, 0)))[:n]
    base = lufs(os.environ['VOICE']) - float(os.environ.get('MUSIC_UNDER', '7')) - lufs(music_path)
    fr = np.sqrt(np.convolve(voice ** 2, np.ones(hop) / hop, mode='same'))[::hop]
    va = np.clip((20 * np.log10(fr + 1e-6) + 42) / 12, 0, 1)
    vs = np.zeros_like(va)
    for i in range(1, len(va)):
        k = 0.45 if va[i] > vs[i - 1] else 0.022
        vs[i] = vs[i - 1] + k * (va[i] - vs[i - 1])
    duck = duck - float(os.environ.get('MUSIC_DUCK_DB', '5')) * np.interp(np.arange(n) / hop, np.arange(len(vs)), vs)
    od = float(os.environ.get('OUTRO_DB', '0'))                     # v12 v2: the song lifts after her last word ('you got THIS!')
    if od and (va > 0.5).any():
        te = (np.flatnonzero(va > 0.5)[-1] + 1) * hop / SR
        duck = duck + od * np.clip((np.arange(n) / SR - te) / 0.25, 0, 1)
        print('outro lift from', round(te, 2), 's', flush=True)
    music = mus * (10 ** ((base + duck) / 20))[:, None]
else:
    music = mus * (10 ** ((float(os.environ.get('MUSIC_DB', '-7')) + duck) / 20))[:, None]
mix = music + fx * (10 ** (float(os.environ.get('FX_DB', '0')) / 20)) + voice[:, None]
if os.environ.get('STEM'):                                          # debug: the levelled music bed alone (for level checks)
    save(os.environ['STEM'], music)
tmp = out + '.pre.wav'
save(tmp, mix * 0.5)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'volume=2.0,alimiter=limit=0.89:attack=2:release=60:level=disabled', '-ar', str(SR), out], check=True)
os.remove(tmp)
r = subprocess.run(['ffmpeg', '-v', 'info', '-i', out, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(r.rsplit('Integrated loudness:', 1)[1].split('I:', 1)[1].split('LUFS')[0])
g = float(os.environ.get('MIX_LUFS', '-12')) - I
tmp2 = out + '.loud.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-af', f'volume={g:.2f}dB,alimiter=limit=0.89:attack=3:release=80:level=disabled', '-ar', str(SR), tmp2], check=True)
os.replace(tmp2, out)
x = load(out)
print('mix', round(I, 1), '->', os.environ.get('MIX_LUFS', '-12'), 'LUFS; peak', round(float(np.max(np.abs(x))), 3), 'len', round(len(x) / SR, 2))
