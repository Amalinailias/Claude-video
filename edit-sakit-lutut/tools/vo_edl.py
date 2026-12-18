# Trim long pauses in the voiceover: every silence (< THR dB for >= MINS s) is shortened to KEEP s, cut in its middle.
# Writes the kept source ranges + a word list re-timed to the output timeline.
import json, sys, wave
import numpy as np
wav, words_json, out_json = sys.argv[1:4]
THR, MINS, KEEP, HEAD, TAIL = -42.0, 0.30, 0.22, 0.10, 0.45
w = wave.open(wav); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
if w.getnchannels() > 1: a = a.reshape(-1, w.getnchannels()).mean(1)
hop = sr // 100; n = len(a) // hop
db = 20 * np.log10(np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2)) for i in range(n)]) + 1e-9)
on = np.where(db >= THR)[0]
first, last = on[0] / 100, (on[-1] + 1) / 100
sil = []; i = on[0]
while i < on[-1]:
    if db[i] < THR:
        j = i
        while db[j] < THR: j += 1
        if (j - i) / 100 >= MINS: sil.append((i / 100, j / 100))
        i = j
    else: i += 1
keep = []; s0 = max(0.0, first - HEAD)
for (x0, x1) in sil:
    mid = (x0 + x1) / 2
    keep.append((s0, mid - KEEP / 2)); s0 = mid + KEEP / 2
keep.append((s0, min(len(a) / sr, last + TAIL)))
keep = [(round(x, 3), round(y, 3)) for x, y in keep]
def m(t):                                   # source time -> output time
    o = 0.0
    for x, y in keep:
        if t < x: return o
        if t <= y: return o + t - x
        o += y - x
    return o
W = json.load(open(words_json)); W = [x for s in W for x in s['words']] if 'words' in W[0] else W
words = [dict(w=x['w'].strip(), s=round(m(x['s']), 3), e=round(m(x['e']), 3), src=x['s']) for x in W]
tot = sum(y - x for x, y in keep)
json.dump(dict(keep=keep, total=round(tot, 3), words=words), open(out_json, 'w'), ensure_ascii=False, indent=1)
print(f'{len(keep)} ranges, {len(a)/sr:.2f} s -> {tot:.2f} s (speech {first:.2f}-{last:.2f})')
for x in words: print(f"{x['s']:6.2f} {x['w']}")
