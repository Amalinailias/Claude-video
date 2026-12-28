"""Video 15, voiceover 2 ('Tak pelik ke.mov', 44.6 s, a CapCut export of her voice only): processed voice + gfx/data_words.js.
Changes from voiceover 1: hook 'Tak rasa pelik ke?' (was 'Did you know,'), 'you also are actually doing', the Orang Lidi line without
'also', '…Half Marathon too!' on Route Kucing JB, a new 'Congratulations!' after MARATHONER, 'Ha!' back before the CTA question and
'untuk complete(kan) korang punya LSD training'.
Whisper's word times run 0.4-0.5 s early on this recording, so each line is placed on her RAW envelope: it starts where the pause before
it ends and ends where the pause after it starts (checked by transcribing the pieces on their own), and Whisper's words are mapped
linearly into that span (Whisper run on each line's span on its own), then pinned to the pauses inside the line.
Her room is noisier than in voiceover 1 (pauses at -40 dB, were -57): afftdn nr=12 nf=-28 + a soft gate (pauses ~-49 dB), same polish.
usage: python3 vo15b.py <raw.wav> <linewords.json> <voice_out.wav> <data_words.js>"""
import difflib, json, re, subprocess, sys, wave
import numpy as np

raw, words_json, vout, dout = sys.argv[1:5]
SR = 48000
TAIL = 1.9
LINES = [
    ('h1', "Tak rasa pelik ke?"),
    ('t1', "Kalau you run loop Taman Merdeka, 21 kali,"),
    ('t2', "you are actually doing Half Marathon!"),
    ('d1', "Kalau you run loop Dataran Mahkota Pasir Gudang, 10.5 kali,"),
    ('d2', "you ALSO are actually doing Half Marathon!"),
    ('o1', "Kalau you run loop Orang Lidi, Iskandar Puteri, 4 kali je,"),
    ('o2', "you are actually doing Half Marathon!"),
    ('k1', "Kalau you run loop Route Kucing JB, 2 kali sahaja,"),
    ('k2', "you are actually doing Half Marathon too!"),
    ('b0', "But…"),
    ('b1', "kalau you run loop Route Kucing, 4 kali,"),
    ('b2', "you sebenarnya dah ENTITLED AS A MARATHONER!"),
    ('cg', "Congratulations!"),
    ('c1', "Ha! Mana satu route yang korang suka untuk complete korang punya LSD training?"),
    ('c2', "Comment dekat bawah!"),
]
# each line's span on her raw recording (pause ends / starts, see the docstring)
SPAN = {'h1': (0.64, 1.56), 't1': (1.88, 4.25), 't2': (4.69, 6.58), 'd1': (7.05, 11.03), 'd2': (11.60, 13.90),
        'o1': (14.67, 18.12), 'o2': (18.44, 20.94), 'k1': (21.59, 25.72), 'k2': (25.80, 28.52), 'b0': (29.20, 29.83),
        'b1': (30.24, 33.47), 'b2': (33.87, 36.76), 'cg': (37.08, 38.23), 'c1': (38.47, 43.30), 'c2': (43.51, 44.30)}
HL = {'pelik', 'Taman', 'Merdeka,', '21', 'Half', 'Marathon!', 'Dataran', 'Mahkota', 'Pasir', 'Gudang,', '10.5', 'ALSO', 'Orang', 'Lidi,',
      '4', 'Route', 'Kucing', 'Kucing,', 'JB,', '2', 'too!', 'ENTITLED', 'AS', 'A', 'MARATHONER!', 'Congratulations!', 'LSD', 'training?', 'Comment'}
SAME = {'makota': 'mahkota', 'kudang': 'gudang', 'rud': 'route', 'kuching': 'kucing', 'komplitkan': 'complete', 'marathoner': 'marathoner'}
norm = lambda w: re.sub(r'[^\w.]', '', w.lower()).strip('.')

# 1) clean chain, then level to -14 LUFS with a soft limiter
chain = ('highpass=f=80,afftdn=nr=12:nf=-28,agate=threshold=0.02:ratio=1.8:range=0.5:attack=8:release=200:knee=4,'
         'deesser=i=0.35:m=0.5:f=0.5,equalizer=f=320:t=q:w=1.1:g=-2,equalizer=f=140:t=q:w=1.0:g=-1,'
         'acompressor=threshold=-24dB:ratio=3:attack=5:release=120:makeup=3,'
         'equalizer=f=3200:t=q:w=1.0:g=2.5,equalizer=f=10000:t=q:w=1.4:g=1.5')
tmp = vout + '.c.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', chain, '-ac', '1', '-ar', str(SR), tmp], check=True)
r = subprocess.run(['ffmpeg', '-v', 'info', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
li = float(r.rsplit('Integrated loudness:', 1)[1].split('I:', 1)[1].split('LUFS')[0])
w = wave.open(tmp); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close()
x *= 10 ** ((-14.0 - li) / 20)
x[:int(0.60 * SR)] *= 0.25                      # a click + breath before 'Tak'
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
    if not W:                                   # one-word lines (But…, Congratulations!) are their span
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

# checked on the raw envelope + short transcriptions: word starts that the mapping put 0.1-0.4 s late
WFIX = {('t1', '21'): 3.10, ('d2', 'Half'): 13.12, ('o2', 'Half'): 19.90, ('o2', 'Marathon!'): 20.26, ('k2', 'Marathon'): 27.50,
        ('b2', 'AS'): 35.72, ('b2', 'A'): 35.79, ('b2', 'MARATHONER!'): 35.88, ('c1', 'punya'): 42.00}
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
