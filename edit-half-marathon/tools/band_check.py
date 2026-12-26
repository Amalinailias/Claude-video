# music bed vs voice in the 300-5000 Hz band while she speaks (phone speakers): dB the bed sits under her voice
import sys, wave, numpy as np
from scipy.signal import butter, sosfilt
def load(f):
    w = wave.open(f); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return x.reshape(-1, w.getnchannels()).mean(1), w.getframerate()
v, sr = load(sys.argv[1]); m, _ = load(sys.argv[2]); n = min(len(v), len(m)); v, m = v[:n], m[:n]
sos = butter(4, [300, 5000], btype='band', fs=sr, output='sos'); vb, mb = sosfilt(sos, v), sosfilt(sos, m)
hop = sr // 20; k = n // hop
fr = lambda x: np.sqrt(np.mean(x[:k * hop].reshape(k, hop) ** 2, axis=1)) + 1e-9
fv, fm = fr(vb), fr(mb); act = 20 * np.log10(fr(v)) > -32
d = 20 * np.log10(fv[act]) - 20 * np.log10(fm[act])
print(f'bed under voice (300-5000 Hz, while speaking): median {np.median(d):.1f} dB, mean-power {10*np.log10(np.mean(fv[act]**2)/np.mean(fm[act]**2)):.1f} dB')
