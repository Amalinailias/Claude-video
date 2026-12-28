"""Video 15, voiceover 3 ('Diduknow….mov', 47.0 s, her phone voice only): processed voice + gfx/data_words.js, for the elegant design
(she picked it: "I nk yg background hitam"). Back to her first script: 'Did you know,', 'you actually doing' (Taman Merdeka),
'you also actually doing' (Dataran Mahkota, Orang Lidi), '2 kali je', '…Half Marathon too' (Route Kucing JB), 'empat kali',
'Tahniah!' after MARATHONER, 'Ha! Mana satu route yang korang suka untuk buat LSD training?'.
Whisper's word times run ~0.45 s early on her exports, so as in vo15b each line's span comes from the pauses on her RAW envelope
(checked by transcribing the pieces), and Whisper's words (run on each span) are mapped linearly into it, pinned to inner pauses.
Clean recording (pauses at -57 dB): the light chain of vo15.py.
usage: python3 vo15c.py <raw.wav> <linewords.json> <voice_out.wav> <data_words.js>"""
import difflib, json, re, subprocess, sys, wave
import numpy as np

raw, words_json, vout, dout = sys.argv[1:5]
SR = 48000
TAIL = 1.9
END = 46.75
LINES = [
    ('h1', "Did you know,"),
    ('t1', "kalau you run loop Taman Merdeka, 21 kali,"),
    ('t2', "you actually doing Half Marathon!"),
    ('d1', "Kalau you run loop Dataran Mahkota Pasir Gudang, 10.5 kali,"),
    ('d2', "you ALSO actually doing Half Marathon!"),
    ('o1', "Kalau you run loop Orang Lidi, Iskandar Puteri, 4 kali je,"),
    ('o2', "you ALSO actually doing Half Marathon!"),
    ('k1', "Kalau you run loop Route Kucing JB, 2 kali je,"),
    ('k2', "you are actually doing Half Marathon too!"),
    ('b0', "But…"),
    ('b1', "kalau you run loop Route Kucing, 4 kali,"),
    ('b2', "you sebenarnya dah ENTITLED AS A MARATHONER!"),
    ('cg', "Tahniah!"),
    ('c1', "Ha! Mana satu route yang korang suka untuk buat LSD training?"),
    ('c2', "Comment dekat bawah!"),
]
# each line's span on her raw recording (pause ends / starts on the 10 ms envelope; breaths between lines left out)
SPAN = {'h1': (0.52, 1.23), 't1': (1.54, 4.36), 't2': (4.83, 7.14), 'd1': (8.05, 12.06), 'd2': (12.61, 15.41),
        'o1': (16.20, 20.17), 'o2': (20.59, 23.18), 'k1': (24.04, 27.35), 'k2': (27.76, 30.72), 'b0': (31.21, 32.29),
        'b1': (32.40, 35.76), 'b2': (36.08, 38.97), 'cg': (39.36, 39.98), 'c1': (40.34, 45.22), 'c2': (45.43, 46.58)}
HL = {'know,', 'Taman', 'Merdeka,', '21', 'Half', 'Marathon!', 'Dataran', 'Mahkota', 'Pasir', 'Gudang,', '10.5', 'ALSO', 'Orang', 'Lidi,',
      '4', 'Route', 'Kucing', 'Kucing,', 'JB,', '2', 'too!', 'ENTITLED', 'AS', 'A', 'MARATHONER!', 'Tahniah!', 'LSD', 'training?', 'Comment'}
SAME = {'makota': 'mahkota', 'kudang': 'gudang', 'rud': 'route', 'rute': 'route', 'kuching': 'kucing', 'empat': '4', 'dua': '2',
        'jer': 'je', 'entitle': 'entitled', 'komen': 'comment', 'tania': 'tahniah', 'hugh': 'you', 'luar': 'loop', 'lup': 'loop'}
norm = lambda w: re.sub(r'[^\w.]', '', w.lower()).strip('.')

# 1) clean chain, then level to -14 LUFS with a soft limiter
chain = ('highpass=f=80,afftdn=nr=8:nf=-50:tn=1,'
         'deesser=i=0.35:m=0.5:f=0.5,equalizer=f=320:t=q:w=1.1:g=-2,equalizer=f=140:t=q:w=1.0:g=-1,'
         'acompressor=threshold=-24dB:ratio=3:attack=5:release=120:makeup=3,'
         'equalizer=f=3200:t=q:w=1.0:g=2.5,equalizer=f=10000:t=q:w=1.4:g=1.5')
tmp = vout + '.c.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', chain, '-ac', '1', '-ar', str(SR), tmp], check=True)
r = subprocess.run(['ffmpeg', '-v', 'info', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
li = float(r.rsplit('Integrated loudness:', 1)[1].split('I:', 1)[1].split('LUFS')[0])
w = wave.open(tmp); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close()
x *= 10 ** ((-14.0 - li) / 20)
x = x[:int(END * SR)]                            # pauses only after 'bawah' (46.58)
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

# 2) each line: Whisper on its own span (linewords.json, 0.25 s of padding before it) -> her words (difflib), mapped linearly from
#    Whisper's span (its first word starts in the padding, its last ends ~0.3 s early) onto the line's real span; then word boundaries
#    within 0.15 s of a real pause (100 ms+) on the raw envelope are pinned to it
LW = json.load(open(words_json))
w0 = wave.open(raw); xr = np.frombuffer(w0.readframes(w0.getnframes()), np.int16).astype(np.float32) / 32768
if w0.getnchannels() > 1: xr = xr.reshape(-1, w0.getnchannels()).mean(1)
sr0 = w0.getframerate(); w0.close()
hop = sr0 // 100; fr = len(xr) // hop
env = 20 * np.log10(np.sqrt((xr[:fr * hop].reshape(fr, hop) ** 2).mean(1)) + 1e-7)
thr = max(np.percentile(env, 10) + 12, -50)
pauses, k = [], 0
while k < fr:
    if env[k] < thr:
        j = k
        while j < fr and env[j] < thr: j += 1
        if j - k >= 10: pauses.append((k / 100, j / 100))
        k = j
    else:
        k += 1
toks = [(lid, tok) for lid, text in LINES for tok in text.split()]
S, E = [None] * len(toks), [None] * len(toks)
for lid, _ in LINES:
    idx = [i for i, (l2, _) in enumerate(toks) if l2 == lid]
    a, b = SPAN[lid]
    W = LW.get(lid)
    if not W or len(idx) == 1:                  # one-word lines (But…, Tahniah!) are their span
        L = [max(1, len(toks[i][1])) for i in idx]; c = np.cumsum([0] + L) / sum(L)
        for q, i in enumerate(idx): S[i], E[i] = a + (b - a) * c[q], a + (b - a) * c[q + 1]
        continue
    wt = [SAME.get(norm(v['t']), norm(v['t'])) for v in W]
    tn = [norm(toks[i][1]) for i in idx]
    ws, we = W[0]['s'], W[-1]['e']
    m = lambda t: a + (t - ws) * (b - a) / max(we - ws, 1e-3)
    sm = difflib.SequenceMatcher(None, tn, wt, autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal' or (op == 'replace' and i2 - i1 == j2 - j1):
            for q in range(i2 - i1): S[idx[i1 + q]], E[idx[i1 + q]] = m(W[j1 + q]['s']), m(W[j2 - (i2 - i1) + q]['e'])
        elif op == 'replace':
            s0, e0 = m(W[j1]['s']), m(W[j2 - 1]['e']); L = [max(1, len(tn[i])) for i in range(i1, i2)]; c = np.cumsum([0] + L) / sum(L)
            for q in range(i2 - i1): S[idx[i1 + q]], E[idx[i1 + q]] = s0 + (e0 - s0) * c[q], s0 + (e0 - s0) * c[q + 1]
            print(lid, 'REPLACE', tn[i1:i2], '<-', wt[j1:j2])
        elif op == 'delete':
            print(lid, 'NOT HEARD:', tn[i1:i2])
        else:
            print(lid, 'EXTRA in voice:', wt[j1:j2])
    for q, i in enumerate(idx):
        if S[i] is None:
            S[i] = E[idx[q - 1]] if q else a; E[i] = S[i] + 0.25
    for p0, p1 in pauses:
        if p0 <= a + 0.05 or p1 >= b - 0.05: continue
        q = min(range(len(idx) - 1), key=lambda q: abs(S[idx[q + 1]] - p1))
        if abs(S[idx[q + 1]] - p1) <= 0.15:
            print(f'{lid:3s} pause {p0:6.2f}-{p1:6.2f}: {toks[idx[q + 1]][1]!r} {S[idx[q + 1]]:.2f} -> {p1:.2f}')
            S[idx[q + 1]] = p1; E[idx[q]] = min(E[idx[q]], p0 + 0.02)

# checked on the raw envelope + short transcriptions ('Did you' 0.50-0.88, '4 kali je' ends 19.95, 'Ha!' 40.34-40.67, 'Mana' from 40.98)
WFIX = {('h1', 'you'): 0.70, ('h1', 'know,'): 0.88, ('o1', 'kali'): 19.62, ('o1', 'je,'): 19.88, ('b2', 'A'): 38.24,
        ('c1', 'Mana'): 40.98}
for i, (lid, tok) in enumerate(toks):
    if (lid, tok) in WFIX:
        S[i] = WFIX[(lid, tok)]
        if i and toks[i - 1][0] == lid: E[i - 1] = min(E[i - 1], S[i] - 0.02)
for i in range(len(toks)):
    E[i] = max(E[i], S[i] + 0.1)
    if i + 1 < len(toks) and toks[i + 1][0] == toks[i][0]: E[i] = min(E[i], S[i + 1] - 0.01)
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
    print(f'{lid:5s} {a:6.2f} {b:6.2f}  ' + ' '.join(f"{v['t']}@{v['s']:.2f}" for v in words if v['l'] == lid))
print('TOTAL', TOTAL, 'words', len(words))
