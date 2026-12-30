"""Video 16 v3: her New Year Run poster voiceover (a CapCut export, voice only) inserted between
'…the last route for this year.' (h0) and 'So, korang runners baru dekat JB?' (h1), as she asked:
"Letak tgh2 antara this is the last route for this year … [new voiceover utk share poster] dan so meh i spill".

Takes the main voice + words from vo16.py, cleans/levels the poster recording with the same chain, cuts the main voice in
the pause after h0, inserts PRE s of silence (room for the New Year SFX after 'for this year'), the poster lines, POST s,
then the rest of the main voice. Every main word after the cut moves by the inserted length.
Whisper ran ~0.4 s early on this recording too (WSHIFT2); word starts that land in a pause are snapped past it.

usage: python3 vo16b.py <voice16.wav> <data_words.js (vo16)> <poster_raw.wav> <poster_words.json> <voice_out.wav> <data_words_out.js>
"""
import sys, json, wave, subprocess, re
import numpy as np

vmain, dmain, raw2, wjson, vout, dout = sys.argv[1:7]
SR = 48000
PRE, POST = 0.55, 0.30          # silence before the poster lines (firework + cheer land here) and after them
WSHIFT2 = 0.40
TH = -40.0                      # pause threshold on the raw poster recording (its pauses sit at -55..-60 dB)
LINES2 = [('p1', "And don't forget to join this celebration of 2027 New Year Run di Pasir Gudang."),
          ('p2', "Dengar cerita ada makan free, betul ke?"),
          ('p3', "Haha! Jom join semua!")]
HL2 = {'join', 'celebration', '2027', 'new', 'year', 'run', 'pasir', 'gudang', 'makan', 'free', 'haha', 'jom', 'semua'}
FIXTXT = {'run': 'Run'}


def rd(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    if w.getnchannels() > 1: x = x.reshape(-1, w.getnchannels()).mean(1)
    sr = w.getframerate(); w.close(); return x, sr


def wr(p, x):
    w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()


def env_db(x, sr, hop=0.01):
    n = int(hop * sr); k = len(x) // n
    return 20 * np.log10(np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-9)


# 1) the poster recording: same clean chain + level as vo16.py
chain = ('highpass=f=80,afftdn=nr=8:nf=-50:tn=1,deesser=i=0.35:m=0.5:f=0.5,'
         'equalizer=f=320:t=q:w=1.1:g=-2,equalizer=f=140:t=q:w=1.0:g=-1,'
         'acompressor=threshold=-24dB:ratio=3:attack=5:release=120:makeup=3,'
         'equalizer=f=3200:t=q:w=1.0:g=2.5,equalizer=f=10000:t=q:w=1.4:g=1.5')
tmp = vout + '.c.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw2, '-af', chain, '-ac', '1', '-ar', str(SR), tmp], check=True)
r = subprocess.run(['ffmpeg', '-v', 'info', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
li = float(r.rsplit('Integrated loudness:', 1)[1].split('I:', 1)[1].split('LUFS')[0])
x2, _ = rd(tmp); subprocess.run(['rm', '-f', tmp])
x2 = x2 * 10 ** ((-14.0 - li) / 20)
lim = 10 ** (-1.5 / 20)
if np.max(np.abs(x2)) > lim:
    g = np.minimum(1, lim / np.maximum(np.abs(x2), 1e-6)); k = int(0.004 * SR)
    gs = np.convolve(np.pad(g, (k, k), mode='edge'), np.ones(2 * k + 1) / (2 * k + 1), mode='valid')
    x2 = x2 * np.minimum(g, gs)
xr2, sr2 = rd(raw2)
db2 = env_db(xr2, sr2)
on = np.where(db2 > TH)[0]
first = on[on > 20][0] / 100                       # skip the first 0.2 s (CapCut fade-in click)
q = db2 < -45; last = None
for i in range(int(first * 100) + 50, len(q) - 10):
    if q[i:i + 50].all(): last = i / 100; break           # the end: 0.5 s of silence (her mid-line pauses are shorter)
A, B = round(first - 0.06, 2), round(last + 0.08, 2)
seg2 = x2[int(A * SR):int(B * SR)].copy(); f = int(0.006 * SR)
seg2[:f] *= np.linspace(0, 1, f); seg2[-f:] *= np.linspace(1, 0, f)

# 2) the main voice: cut in the quietest 10 ms between h0's last word and h1's first
s = open(dmain).read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
xm, _ = rd(vmain); dbm = env_db(xm, SR)
h0e, h1s = D['lines']['h0'][1], D['lines']['h1'][0]
a0, b0 = int((h0e - 0.02) * 100), int((h1s - 0.03) * 100)
SPLIT = (a0 + int(np.argmin(dbm[a0:b0]))) / 100
INS = PRE + len(seg2) / SR + POST
y = np.concatenate([xm[:int(SPLIT * SR)], np.zeros(int(PRE * SR), np.float32), seg2, np.zeros(int(POST * SR), np.float32), xm[int(SPLIT * SR):]])
wr(vout, y)

# 3) words: poster words onto the video timeline, snapped past pauses; main words after the cut moved by INS
W2 = json.load(open(wjson))
norm = lambda t: re.sub(r"[^\w']", '', t.lower())
toks = [(lid, t) for lid, txt in LINES2 for t in txt.split()]
assert len(toks) == len(W2), (len(toks), len(W2))
new = []
for (lid, tok), w in zip(toks, W2):
    s0, e0 = w['s'] + WSHIFT2, w['e'] + WSHIFT2
    i = int(round(s0 * 100))
    if 0 <= i < len(db2) and db2[i] < TH:          # starts in a pause: move to where she starts speaking
        j = i
        while j < len(db2) and db2[j] < TH: j += 1
        if j - i < 45: s0 = j / 100 + 0.01
    t = FIXTXT.get(tok, tok)
    new.append({'t': t, 's': s0, 'e': max(e0, s0 + 0.08), 'c': 'g' if norm(t) in HL2 else '', 'l': lid})
for i in range(1, len(new)):
    new[i]['s'] = max(new[i]['s'], new[i - 1]['s'] + 0.04); new[i - 1]['e'] = min(new[i - 1]['e'], new[i]['s'] + 0.02)
for v in new:
    v['s'] = round(SPLIT + PRE + (v['s'] - A), 3); v['e'] = round(SPLIT + PRE + (v['e'] - A), 3)
words = []
for v in D['words']:
    v = dict(v)
    if v['s'] >= SPLIT: v['s'] = round(v['s'] + INS, 3); v['e'] = round(v['e'] + INS, 3)
    words.append(v)
k = next(i for i, v in enumerate(words) if v['s'] >= SPLIT)
words = words[:k] + new + words[k:]
order = list(D['lines'].keys())
order = order[:order.index('h1')] + [l for l, _ in LINES2] + order[order.index('h1'):]
lines = {}
for lid in order:
    ws = [v for v in words if v['l'] == lid]; lines[lid] = [ws[0]['s'], ws[-1]['e'] + 0.05]
for a, b in zip(order, order[1:]):
    lines[a][1] = round(min(lines[a][1], lines[b][0] - 0.01), 3)
TOTAL = round(lines['o3'][1] + 2.4, 2)              # v3: the poster moved here, so the video ends on HAPPY NEW YEAR again
chunks, cur = [], []
for i, v in enumerate(words):
    cur.append(i)
    nxt = words[i + 1] if i + 1 < len(words) else None
    if len(cur) >= 4 or v['t'][-1] in ',.?!…' or nxt is None or nxt['l'] != v['l']:
        chunks.append({'s': words[cur[0]]['s'] - 0.05, 'e': (nxt['s'] - 0.06) if nxt and nxt['s'] - words[cur[-1]]['e'] < 0.6 else words[cur[-1]]['e'] + 0.35,
                       'w': [words[k] for k in cur]})
        cur = []
open(dout, 'w').write('window.WORDS = ' + json.dumps({'words': words, 'lines': lines, 'chunks': chunks, 'total': TOTAL}) + ';\n')
print(f'poster rec {A:.2f}-{B:.2f} s (level {li:.1f} -> -14 LUFS); cut main at {SPLIT:.2f}; inserted {INS:.2f} s; voice {len(y) / SR:.2f} s; TOTAL {TOTAL}')
for lid in order[:8]:
    print(f"{lid:4s} {lines[lid][0]:6.2f} {lines[lid][1]:6.2f}  " + ' '.join(f"{v['t']}@{v['s']:.2f}" for v in words if v['l'] == lid))
