"""Video 15 ('Did you know… loop berapa kali = Half Marathon'): her voiceover -> processed voice + gfx/data_words.js (window.WORDS).
She recorded it after the two style previews (44.5 s), so the edit is re-timed to her voice as she said it (no holds added):
1) clean chain for her phone recording (light FFT denoise, de-ess, compressor, presence) levelled to -14 LUFS, a short tail of silence;
2) the script lines as she said them ('Pasir Gudang' not 'PG', '2 kali sahaja', 'empat kali', no 'Ha!', 'Comment dekat bawah'),
   aligned to Whisper's words (difflib); each line's first word is snapped past the pause before it on the RAW envelope (the compressor
   fills pauses), so every cut (line start - 0.07 s) lands in her pause.
usage: python3 vo15.py <raw.wav> <words_raw.json> <voice_out.wav> <data_words.js>"""
import difflib, json, re, subprocess, sys, wave
import numpy as np

raw, words_json, vout, dout = sys.argv[1:5]
SR = 48000
TAIL = 1.9                                    # seconds after her last word (the ending: signature / name tag)
LINES = [
    ('h1', "Did you know,"),
    ('t1', "kalau you run loop Taman Merdeka, 21 kali,"),
    ('t2', "you are actually doing Half Marathon!"),
    ('d1', "Kalau you run loop Dataran Mahkota Pasir Gudang, 10.5 kali,"),
    ('d2', "you ALSO actually doing Half Marathon!"),
    ('o1', "Kalau you run loop Orang Lidi, Iskandar Puteri, 4 kali je,"),
    ('o2', "you are also actually doing Half Marathon!"),
    ('k1', "Kalau you run loop Route Kucing JB, 2 kali sahaja,"),
    ('k2', "you are actually doing Half Marathon!"),
    ('b0', "But…"),
    ('b1', "kalau you run loop Route Kucing, 4 kali,"),
    ('b2', "you sebenarnya dah ENTITLED AS A MARATHONER!"),
    ('c1', "Mana satu route yang korang suka untuk complete your LSD training?"),
    ('c2', "Comment dekat bawah!"),
]
HL = {'Taman', 'Merdeka,', '21', 'Half', 'Marathon!', 'Dataran', 'Mahkota', 'Pasir', 'Gudang,', '10.5', 'ALSO', 'Orang', 'Lidi,', '4',
      'Route', 'Kucing', 'Kucing,', 'JB,', '2', 'ENTITLED', 'AS', 'A', 'MARATHONER!', 'LSD', 'training?', 'Comment'}
SAME = {'makuta': 'mahkota', 'perut': 'route', 'root': 'route', 'empat': '4', 'komplitkan': 'complete'}   # Whisper -> script
norm = lambda w: re.sub(r'[^\w.]', '', w.lower()).strip('.')

# 1) clean chain, then level to -14 LUFS with a soft limiter
chain = ('highpass=f=80,afftdn=nr=8:nf=-50:tn=1,deesser=i=0.35:m=0.5:f=0.5,'
         'equalizer=f=320:t=q:w=1.1:g=-2,equalizer=f=140:t=q:w=1.0:g=-1,'
         'acompressor=threshold=-24dB:ratio=3:attack=5:release=120:makeup=3,'
         'equalizer=f=3200:t=q:w=1.0:g=2.5,equalizer=f=10000:t=q:w=1.4:g=1.5')
tmp = vout + '.c.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', chain, '-ac', '1', '-ar', str(SR), tmp], check=True)
r = subprocess.run(['ffmpeg', '-v', 'info', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
li = float(r.rsplit('Integrated loudness:', 1)[1].split('I:', 1)[1].split('LUFS')[0])
w = wave.open(tmp); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close()
x *= 10 ** ((-14.0 - li) / 20)
lim = 10 ** (-1.5 / 20)
if np.max(np.abs(x)) > lim:
    g = np.minimum(1, lim / np.maximum(np.abs(x), 1e-6))
    k = int(0.004 * SR); gs = np.convolve(np.pad(g, (k, k), mode='edge'), np.ones(2 * k + 1) / (2 * k + 1), mode='valid')
    x = x * np.minimum(g, gs)
y = np.concatenate([x, np.zeros(int(TAIL * SR), np.float32)])
f = int(0.01 * SR); y[len(x) - f:len(x)] *= np.linspace(1, 0, f)
ww = wave.open(vout, 'wb'); ww.setnchannels(1); ww.setsampwidth(2); ww.setframerate(SR)
ww.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); ww.close()
subprocess.run(['rm', '-f', tmp])

# 2) align her lines to Whisper's words
W = json.load(open(words_json))
wt = [SAME.get(norm(v['t']), norm(v['t'])) for v in W]
toks = [(lid, tok) for lid, text in LINES for tok in text.split()]
tn = [norm(t) for _, t in toks]
sm = difflib.SequenceMatcher(None, tn, wt, autojunk=False)
S, E = [None] * len(toks), [None] * len(toks)
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op == 'equal':
        for k in range(i2 - i1):
            S[i1 + k], E[i1 + k] = W[j1 + k]['s'], W[j1 + k]['e']
    elif op == 'replace':
        s0, e0 = W[j1]['s'], W[j2 - 1]['e']; L = [max(1, len(tn[i])) for i in range(i1, i2)]; c = np.cumsum([0] + L) / sum(L)
        for k in range(i2 - i1):
            S[i1 + k], E[i1 + k] = s0 + (e0 - s0) * c[k], s0 + (e0 - s0) * c[k + 1]
        print('REPLACE', [toks[i][1] for i in range(i1, i2)], '<-', [W[j]['t'] for j in range(j1, j2)])
    elif op == 'delete':
        print('NOT HEARD:', [toks[i][1] for i in range(i1, i2)])
    else:
        print('EXTRA in voice:', [W[j]['t'] for j in range(j1, j2)])
for i in range(len(toks)):
    if S[i] is None:
        p = max([k for k in range(i) if E[k] is not None], default=None); q = min([k for k in range(i + 1, len(toks)) if S[k] is not None], default=None)
        S[i] = E[p] if p is not None else 0.0; E[i] = S[q] if q is not None else S[i] + 0.3

# raw envelope (10 ms RMS, dB): each line's first word starts after the pause before it
w0 = wave.open(raw); xr = np.frombuffer(w0.readframes(w0.getnframes()), np.int16).astype(np.float32) / 32768
if w0.getnchannels() > 1: xr = xr.reshape(-1, w0.getnchannels()).mean(1)
sr0 = w0.getframerate(); w0.close()
hop = sr0 // 100
fr = len(xr) // hop
env = 20 * np.log10(np.sqrt((xr[:fr * hop].reshape(fr, hop) ** 2).mean(1)) + 1e-7)
floor = np.percentile(env, 10); thr = max(floor + 12, -50)
print(f'noise floor {floor:.1f} dB, silence < {thr:.1f} dB')
first = {}
for i, (lid, _) in enumerate(toks):
    first.setdefault(lid, i)
for lid, i in first.items():
    if i == 0:
        continue
    a = int(max(E[i - 1] - 0.15, 0) * 100); b = int(min(S[i] + 0.45, fr / 100) * 100)
    sil = env[a:b] < thr
    best, cur, bs = (0, 0), 0, 0
    for k, v in enumerate(sil):
        if v:
            if cur == 0: bs = k
            cur += 1
            if cur > best[0]: best = (cur, bs)
        else:
            cur = 0
    n, s0 = best
    if n >= 8:                                  # a real pause (80 ms+): cut inside it, her word starts at its end
        p0, p1 = (a + s0) / 100, (a + s0 + n) / 100
        print(f'{lid:3s} pause {p0:6.2f}-{p1:6.2f} ({(p1 - p0) * 1000:.0f} ms)  start {S[i]:.2f} -> {p1:.2f}')
        S[i] = p1; E[i - 1] = min(E[i - 1], p0 + 0.02)
        if E[i] <= S[i]: E[i] = S[i] + 0.2
    else:
        print(f'{lid:3s} NO PAUSE before {toks[i][1]} (whisper start {S[i]:.2f})')

# checked by ear (line_check + the raw envelope): Whisper put 'But…' ~0.5 s early; 'But' is 29.94-30.47, 'kalau' starts 30.56
FIX = {'b0': (29.94, 30.47), 'b1': (30.56, None)}
# 'Did you know?' is 0.65-1.24 (0-0.62 is a breath; Whisper started 'Did' at 0.27)
WFIX = {('h1', 0): (0.65, 0.79), ('h1', 1): (0.80, 0.88), ('h1', 2): (0.88, 1.24)}
for (lid, k), (s_, e_) in WFIX.items():
    S[first[lid] + k], E[first[lid] + k] = s_, e_
for lid, (s_, e_) in FIX.items():
    i = first[lid]; S[i] = s_
    if E[i] <= s_: E[i] = s_ + 0.25
    if e_ is not None:
        j = max(k for k, (l2, _) in enumerate(toks) if l2 == lid); E[j] = e_
    if i > 0 and E[i - 1] > s_ - 0.03: E[i - 1] = s_ - 0.05
words, lines = [], {}
for i, (lid, tok) in enumerate(toks):
    words.append({'t': tok, 's': round(S[i], 3), 'e': round(E[i], 3), 'c': 'g' if tok in HL else '', 'l': lid})
for lid, _ in LINES:
    ws = [v for v in words if v['l'] == lid]
    lines[lid] = [ws[0]['s'], ws[-1]['e']]
TOTAL = round(len(y) / SR, 2)
chunks, cur = [], []
for i, v in enumerate(words):
    cur.append(i)
    nxt = words[i + 1] if i + 1 < len(words) else None
    if len(cur) >= 4 or v['t'][-1] in ',.?!…;' or nxt is None or nxt['l'] != v['l']:
        chunks.append({'s': words[cur[0]]['s'] - 0.05, 'e': (nxt['s'] - 0.06) if nxt and nxt['s'] - words[cur[-1]]['e'] < 0.6 else words[cur[-1]]['e'] + 0.35,
                       'w': [words[k] for k in cur]})
        cur = []
open(dout, 'w').write('window.WORDS = ' + json.dumps({'words': words, 'lines': lines, 'chunks': chunks, 'total': TOTAL}) + ';\n')
for lid, (a, b) in lines.items():
    print(f'{lid:5s} {a:6.2f} {b:6.2f}')
print('TOTAL', TOTAL, 'words', len(words))
