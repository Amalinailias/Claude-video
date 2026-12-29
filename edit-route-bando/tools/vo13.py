"""Video 13: her voiceover -> processed voice on the video timeline + gfx/data_words.js (window.WORDS) from her real words.
1) clean chain for a clean phone recording (light FFT denoise, de-ess, compressor, presence) levelled to VOICE_LUFS (-14);
2) head trimmed, and two holds inserted in her pauses: a short beat before 'Route Bando!' (the drumroll) and a hold after
   'Ini route dia.' so the dot can run the loop on the map (the approved preview had 1.7 s there);
3) the script lines as she said them, aligned to Whisper's words (difflib), word starts/ends snapped to the energy envelope.
usage: python3 vo13.py <raw.wav> <words_raw.json> <voice_out.wav> <data_words.js>"""
import difflib, json, re, subprocess, sys, wave
import numpy as np

raw, words_json, vout, dout = sys.argv[1:5]
SR = 48000
HEAD = 0.50                                   # first speech at 0.66 s -> starts 0.16 s in
GAPS = [(4.96, 0.25), (7.80, 1.20)]           # (raw time inside a pause, seconds of silence added)
TAIL = 71.30
LINES = [
    ('h1', "Korang runners baru dekat JB?"),
    ('h2', "Meh I spill JB's iconic night run,"),
    ('h4', "Route Bando!"),
    ('map', "Ini route dia."),
    ('str', "Sebelum lari, stretching dulu,"),
    ('opp', "bonus malam ni, team Oppo bagi free goodies tau!"),
    ('rain', "Hujan? Runners JB tak kisah, tetap semangat!"),
    ('com', "Tengok, ramai ni kan. JB running community, they're no joke!"),
    ('r1', "Kita start dekat dataran,"),
    ('r2', "lalu tepi hospital,"),
    ('r3', "Masjid Sultan Abu Bakar"),
    ('r4', "dan tepi zoo."),
    ('r5', "Part ni bukit sikit tau, calf ready?"),
    ('r6', "Lepas tu sepanjang Jalan Ayer Molek, deretan bangunan kerajaan, rasa macam city tour pula!"),
    ('r7', "Sampai centre JB. Nak end dekat sini pun boleh."),
    ('r8', "Tapi I nak ikut je runners ni, tambah kilometer,"),
    ('r9', "straight je cruising tepi shoplots."),
    ('r10', "Then U-turn,"),
    ('r11', "balik ke centre JB,"),
    ('r12', "and wajib group photo."),
    ('r13', "Say cheese!"),
    ('r14', "Run back ikut jalan belakang JOTIC dan Tabung Haji,"),
    ('r15', "guna lane sama balik ke zoo, terus ke dataran."),
    ('fin', "Dah sampai! Total 7.3 km, settle!"),
    ('o1', "So guys, siapa cakap running kena guna route boring?"),
    ('o2', "Kan Route Bando ada!"),
    ('o3', "Next, nak I spill route mana?"),
    ('o4', "Route Kapak? Adda Heights? UTM?"),
    ('o5', "Ataupun ada suggestion lain? Drop je dekat comment sekarang!"),
    ('bye', "Bye-bye!"),
]
HL = {'runners', 'jb', 'iconic', 'night', 'run', 'bando', 'stretching', 'oppo', 'free', 'goodies', 'hujan', 'semangat', 'ramai',
      'community', 'no', 'joke', 'dataran', 'hospital', 'masjid', 'sultan', 'abu', 'bakar', 'zoo', 'bukit', 'calf', 'ready', 'jalan',
      'ayer', 'molek', 'city', 'tour', 'centre', 'end', 'tambah', 'kilometer', 'shoplots', 'uturn', 'group', 'photo', 'cheese', 'jotic',
      'tabung', 'haji', 'sampai', '7.3', 'km', 'settle', 'boring', 'kapak', 'adda', 'heights', 'utm', 'comment', 'sekarang', 'byebye'}
SAME = {'darutan': 'deretan', 'rasam': 'rasa', 'center': 'centre', 'bang': 'back', 'jotting': 'jotic', 'tambung': 'tabung',
        'berani': 'running', 'bandar': 'bando', 'komen': 'comment', 'tim': 'team', 'air': 'ayer'}
norm = lambda w: re.sub(r'[^\w.]', '', w.lower()).strip('.')

# 1) clean chain, then level to VOICE_LUFS with a limiter
chain = ('highpass=f=80,afftdn=nr=6:nf=-60:tn=1,deesser=i=0.35:m=0.5:f=0.5,'
         'equalizer=f=320:t=q:w=1.1:g=-2,equalizer=f=140:t=q:w=1.0:g=-1,'
         'acompressor=threshold=-24dB:ratio=3:attack=5:release=120:makeup=3,'
         'equalizer=f=3200:t=q:w=1.0:g=2.5,equalizer=f=10000:t=q:w=1.4:g=1.5')
tmp = vout + '.c.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', chain, '-ac', '1', '-ar', str(SR), tmp], check=True)
r = subprocess.run(['ffmpeg', '-v', 'info', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
li = float(r.rsplit('Integrated loudness:', 1)[1].split('I:', 1)[1].split('LUFS')[0])
w = wave.open(tmp); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close()
x *= 10 ** ((-14.0 - li) / 20)
pk = np.max(np.abs(x)); lim = 10 ** (-1.5 / 20)
if pk > lim:                                   # soft limiter: smooth gain under the peaks
    env = np.maximum.accumulate(np.abs(x)) * 0 + np.abs(x)
    g = np.minimum(1, lim / np.maximum(env, 1e-6))
    k = int(0.004 * SR); gs = np.convolve(np.pad(g, (k, k), mode='edge'), np.ones(2 * k + 1) / (2 * k + 1), mode='valid')
    x = x * np.minimum(g, gs)

# 2) head, holds, tail
cuts = [HEAD] + [g[0] for g in GAPS] + [TAIL]
parts, shift = [], []
for i in range(len(cuts) - 1):
    a, b = int(cuts[i] * SR), int(cuts[i + 1] * SR)
    seg = x[a:b].copy(); f = int(0.006 * SR)
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    parts.append(seg)
    if i < len(GAPS):
        parts.append(np.zeros(int(GAPS[i][1] * SR), np.float32))
y = np.concatenate(parts)
def m(t):                                      # raw time -> video time
    o = t - HEAD
    for g0, add in GAPS:
        if t >= g0: o += add
    return o
ww = wave.open(vout, 'wb'); ww.setnchannels(1); ww.setsampwidth(2); ww.setframerate(SR)
ww.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); ww.close()
subprocess.run(['rm', '-f', tmp])

# 3) align her lines to Whisper's words
W = json.load(open(words_json))
wt = [norm(v['t']) for v in W]; wt = [SAME.get(v, v) for v in wt]
toks = [(lid, tok) for lid, text in LINES for tok in text.split()]
tn = [norm(t) for _, t in toks]
sm = difflib.SequenceMatcher(None, tn, wt, autojunk=False)
S, E = [None] * len(toks), [None] * len(toks)
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op == 'equal':
        for k in range(i2 - i1):
            S[i1 + k], E[i1 + k] = W[j1 + k]['s'], W[j1 + k]['e']
    elif op == 'replace':                       # spread the block's time over the script tokens by length
        s0, e0 = W[j1]['s'], W[j2 - 1]['e']; L = [max(1, len(tn[i])) for i in range(i1, i2)]; c = np.cumsum([0] + L) / sum(L)
        for k in range(i2 - i1):
            S[i1 + k], E[i1 + k] = s0 + (e0 - s0) * c[k], s0 + (e0 - s0) * c[k + 1]
    elif op == 'delete':
        print('NOT HEARD:', [toks[i][1] for i in range(i1, i2)])
    else:
        print('EXTRA in voice:', [W[j]['t'] for j in range(j1, j2)])
for i in range(len(toks)):                       # fill gaps (deleted tokens) by interpolation
    if S[i] is None:
        p = max([k for k in range(i) if E[k] is not None], default=None); q = min([k for k in range(i + 1, len(toks)) if S[k] is not None], default=None)
        S[i] = E[p] if p is not None else 0.0; E[i] = S[q] if q is not None else S[i] + 0.3
# energy envelope on the edited voice (10 ms): snap word starts past silences, word ends before them
hop = SR // 100
db = 20 * np.log10(np.array([np.sqrt(np.mean(y[i * hop:(i + 1) * hop] ** 2)) for i in range(len(y) // hop)]) + 1e-9)
TH = -40.0
def snap(s, e):
    """move a word's start past a pause inside its Whisper span (Whisper often starts a word at the end of the last one),
    and its end back to the start of a pause"""
    a, b = max(0, int(round(s * 100))), max(int(round(s * 100)) + 2, int(round(e * 100)))
    seg = db[a:b]; q = seg < TH
    runs, i = [], 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if j - i >= 5 or i == 0: runs.append((i, j))
            i = j
        else: i += 1
    for i, j in runs[::-1]:                     # the last pause that ends 100 ms+ before the word's end
        if j < len(seg) - 10:
            s = (a + j) / 100; break
    for i, j in runs:                           # a pause that runs to the end -> end the word there
        if j >= len(seg) - 1 and (a + i) / 100 - s > 0.12:
            e = (a + i) / 100; break
    return s, e
FIX = {('fin', 'settle!'): 56.40}              # starts checked on the envelope: 'set-' comes before a short pause inside the word
words = []
for i, (lid, tok) in enumerate(toks):
    s, e = snap(m(S[i]), m(E[i]))
    if (lid, tok) in FIX: s = m(FIX[(lid, tok)])
    words.append({'t': tok, 's': round(s, 3), 'e': round(max(e, s + 0.08), 3), 'c': 'g' if norm(tok).replace('-', '') in HL else '', 'l': lid})
for i in range(1, len(words)):                    # keep order
    words[i]['s'] = max(words[i]['s'], words[i - 1]['s'] + 0.04)
lines = {}
for lid, _ in LINES:
    ws = [v for v in words if v['l'] == lid]; lines[lid] = [ws[0]['s'], ws[-1]['e'] + 0.05]
ids = [l for l, _ in LINES]
for a, b in zip(ids, ids[1:]):
    lines[a][1] = round(min(lines[a][1], lines[b][0] - 0.01), 3)
lines['h3'] = [lines['h2'][1], lines['h4'][0]]   # she didn't say 'nama dia…': an empty beat before ROUTE BANDO
TOTAL = round(lines['bye'][1] + 1.6, 2)
chunks, cur = [], []
for i, v in enumerate(words):
    cur.append(i)
    nxt = words[i + 1] if i + 1 < len(words) else None
    if len(cur) >= 4 or v['t'][-1] in ',.?!…' or nxt is None or nxt['l'] != v['l']:
        chunks.append({'s': words[cur[0]]['s'] - 0.05, 'e': (nxt['s'] - 0.06) if nxt and nxt['s'] - words[cur[-1]]['e'] < 0.6 else words[cur[-1]]['e'] + 0.35,
                       'w': [words[k] for k in cur]})
        cur = []
open(dout, 'w').write('window.WORDS = ' + json.dumps({'words': words, 'lines': lines, 'chunks': chunks, 'total': TOTAL}) + ';\n')
print(f'voice {len(y) / SR:.2f} s (level {li:.1f} -> -14 LUFS), TOTAL {TOTAL}')
for lid in ids:
    print(f"{lid:5s} {lines[lid][0]:6.2f} {lines[lid][1]:6.2f}  " + ' '.join(f"{v['t']}@{v['s']:.2f}" for v in words if v['l'] == lid))
