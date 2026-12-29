"""Video 15 elegant v6 ("Besarkan suara… Ceptkn sikit"): her voiceover 3 as cleaned by vo15c.py, played 1.15x after the hook
('Did you know,' stays 1.0x; atempo keeps her pitch, pieces cut in pauses). The punchline 'you sebenarnya dah ENTITLED AS A
MARATHONER!' stays 1.0x too: at 1.15x Whisper's full pass heard 'dah hentai jelazah marathona'. With a second, firmer compressor so her voice
sits louder and denser (levelled to -12 LUFS, peaks limited at -1 dBFS; vo15c was -14). The word times of vo15c's data_words.js are
mapped onto the new timeline.
usage: python3 vo15d.py <voice15c.wav> <data_words_vo3.js> <voice_out.wav> <data_words.js>"""
import json, subprocess, sys, wave
import numpy as np

vin, din, vout, dout = sys.argv[1:5]
SR = 48000
END, TAIL = 46.75, 1.9                              # END: after 'bawah' (46.58)
# (start, speed) of each piece on the vo15c timeline; cuts in pauses: after 'know' (1.23-1.54), before / after b2 (35.76-36.08, 39.28-39.35)
PIECES = [(0.0, 1.0), (1.38, 1.15), (35.92, 1.0), (39.31, 1.15)]


def load(f):
    w = wave.open(f); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close(); return x


def save(f, x):
    w = wave.open(f, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()


def lufs(f):
    r = subprocess.run(['ffmpeg', '-v', 'info', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(r.rsplit('Integrated loudness:', 1)[1].split('I:', 1)[1].split('LUFS')[0])


x = load(vin)[:int(END * SR)]
parts = []
for k, (p0, sp) in enumerate(PIECES):
    p1 = PIECES[k + 1][0] if k + 1 < len(PIECES) else END
    seg = x[int(round(p0 * SR)):int(round(p1 * SR))]
    if sp != 1.0:
        save(vout + '.b.wav', seg)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vout + '.b.wav', '-af', f'atempo={sp}', '-ar', str(SR), '-ac', '1', vout + '.bs.wav'], check=True)
        seg = load(vout + '.bs.wav')
    parts.append(seg)
OUTS = np.cumsum([0] + [len(p) / SR for p in parts])            # where each piece starts on the new timeline (measured)
y = np.concatenate(parts)
save(vout + '.y.wav', y)
# louder + denser: a second compressor, a touch more presence, then level and limit
chain = ('agate=threshold=0.006:ratio=2:range=0.3:attack=5:release=180:knee=2.5,'      # keeps the room hiss down in the pauses
         'acompressor=threshold=-22dB:ratio=3.5:attack=3:release=90:knee=4:makeup=2,equalizer=f=2500:t=q:w=1.0:g=1.0,'
         'alimiter=limit=0.89:attack=1.5:release=50:level=disabled')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vout + '.y.wav', '-af', chain, '-ar', str(SR), '-ac', '1', vout + '.c.wav'], check=True)
z = load(vout + '.c.wav')
z *= 10 ** ((-12.0 - lufs(vout + '.c.wav')) / 20)
lim = 10 ** (-1.0 / 20)
if np.max(np.abs(z)) > lim:
    g = np.minimum(1, lim / np.maximum(np.abs(z), 1e-6))
    k = int(0.004 * SR); gs = np.convolve(np.pad(g, (k, k), mode='edge'), np.ones(2 * k + 1) / (2 * k + 1), mode='valid')
    z = z * np.minimum(g, gs)
z = np.concatenate([z, np.zeros(int(TAIL * SR), np.float32)])
save(vout, z)
for s in ('.b.wav', '.bs.wav', '.y.wav', '.c.wav'):
    subprocess.run(['rm', '-f', vout + s])
print('voice', round(lufs(vout), 1), 'LUFS, peak', round(float(np.max(np.abs(z))), 3), 'len', round(len(z) / SR, 2), 'pieces', [round(float(o), 3) for o in OUTS])

# word times onto the new timeline
def mp(t):
    k = max(i for i, (p0, _) in enumerate(PIECES) if p0 <= t + 1e-9)
    p0, sp = PIECES[k]; p1 = PIECES[k + 1][0] if k + 1 < len(PIECES) else END
    return OUTS[k] + (t - p0) * (OUTS[k + 1] - OUTS[k]) / (p1 - p0)     # measured piece length (atempo rounds by a few ms)
D = json.loads(open(din).read().split('=', 1)[1].strip().rstrip(';'))
for w in D['words']: w['s'] = round(mp(w['s']), 3); w['e'] = round(mp(w['e']), 3)
for c in D['chunks']:
    c['s'] = round(mp(c['s']), 3); c['e'] = round(mp(c['e']), 3)
    for w in c['w']: w['s'] = round(mp(w['s']), 3) if w['s'] > 0 else w['s']
D['chunks'] = [dict(c, w=[next(v for v in D['words'] if v['t'] == w['t'] and v['l'] == w['l'] and abs(v['s'] - w['s']) < 1e-3) for w in c['w']]) for c in D['chunks']]
D['lines'] = {k: [round(mp(a), 3), round(mp(b), 3)] for k, (a, b) in D['lines'].items()}
D['total'] = round(len(z) / SR, 2)
open(dout, 'w').write('window.WORDS = ' + json.dumps(D) + ';\n')
for k, (a, b) in D['lines'].items(): print(f'{k:4s} {a:6.2f} {b:6.2f}')
print('TOTAL', D['total'])
