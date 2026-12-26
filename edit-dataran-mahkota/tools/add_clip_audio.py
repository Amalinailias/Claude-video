"""v3: lay a B-roll clip's own camera sound into the finished mix (Video 14: the crowd's 'huiyooo!!!' in IMG_7410 on 'Kali ni lain sikit tau').
The clip sound is cleaned (highpass + light FFT denoise), levelled so its loud part sits REL_DB relative to her voice in the same window,
faded in/out, added, then soft-limited.
usage: python3 add_clip_audio.py <mix.wav> <voice.wav> <clip.mov> <src_start> <t0> <t1> <out.wav> [rel_db=-3] [fade_out=0.3]"""
import subprocess, sys, numpy as np

mix_p, voice_p, clip_p = sys.argv[1:4]
src0, t0, t1 = map(float, sys.argv[4:7]); out_p = sys.argv[7]
rel = float(sys.argv[8]) if len(sys.argv) > 8 else -3.0
fo = float(sys.argv[9]) if len(sys.argv) > 9 else 0.3
SR = 48000

def load(p, ch, extra=()):
    pcm = subprocess.run(['ffmpeg', '-v', 'error', *extra, '-i', p, '-map', '0:a:0', '-af', 'aresample=48000', '-ac', str(ch), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32).reshape(-1, ch).copy()

mix = load(mix_p, 2); voice = load(voice_p, 1)[:, 0]
d = t1 - t0
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{src0}', '-t', f'{d}', '-i', clip_p, '-map', '0:a:0',
                      '-af', 'highpass=f=150,afftdn=nr=8:nf=-45,aresample=48000', '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
c = np.frombuffer(pcm, np.float32).reshape(-1, 2).copy()
a, n = int(t0 * SR), len(c)
rms = lambda v: float(np.sqrt(np.mean(v ** 2)) + 1e-9)
vs = voice[a:a + n]; vr = rms(vs[np.abs(vs) > 0.01]) if np.any(np.abs(vs) > 0.01) else rms(vs)
env = np.sqrt(np.convolve(c.mean(axis=1) ** 2, np.ones(4800) / 4800, mode='same'))
loud = c[env > np.percentile(env, 60)]                                     # the shout, not the quiet bits around it
g = 10 ** (rel / 20) * vr / rms(loud)
fi = int(0.04 * SR); fo_n = int(fo * SR)
ramp = np.ones(n); ramp[:fi] = np.linspace(0, 1, fi); ramp[-fo_n:] = np.linspace(1, 0, fo_n)
mix[a:a + n] += c * (g * ramp)[:, None]
pk = float(np.max(np.abs(mix))); lim = 10 ** (-1.0 / 20)
if pk > lim:
    gg = np.minimum(1, lim / np.maximum(np.abs(mix).max(axis=1), 1e-6)); k = 240
    gs = np.convolve(np.pad(gg, (k, k), mode='edge'), np.ones(2 * k + 1) / (2 * k + 1), mode='valid')
    mix *= np.minimum(gg, gs)[:, None]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', out_p],
               input=np.clip(mix, -1, 1).astype(np.float32).tobytes(), check=True)
print(f'clip sound {src0}s -> {t0}-{t1}s, gain {20 * np.log10(g):.1f} dB (loud part {rel} dB vs her voice), peak before limit {pk:.3f}')
