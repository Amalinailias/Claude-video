"""Video 14 v5: her re-recorded hook (h1 … 'Thanks to The Knight Runners sebab organized run.', with a new line 'Sebab I tak pernah
lari route ni langsung'; 'Since this is my first time… so excited' dropped) + her main voiceover from 'First, Waze…' on.
Both recordings get the same clean chain and are levelled to -14 LUFS on their own, then joined in the pause; holds and the speed
pieces (1.0x hook, 1.15x after it, 'This is downhill … kejar PB tu.' at 1.0x) are set on each recording's own times.
usage: python3 vo14b.py <main.wav> <main_words.json> <hook.wav> <hook_words.json> <voice_out.wav> <data_words.js>"""
import difflib, json, re, subprocess, sys, wave
import numpy as np

main_raw, main_words, hook_raw, hook_words, vout, dout = sys.argv[1:7]
SR = 48000
LEAD = 0.15                                   # silence before her first word
# (recording, from, to, silence added after): cuts and holds in her pauses
SEGS = [('hook', 0.0, 11.05, 0.25),          # a beat before 'Route Dataran Mahkota!' (the drumroll lands on 'Dataran')
        ('hook', 11.05, 17.45, 0.0),          # 'run' ends at 17.35 (Whisper put it early)
        ('main', 18.55, 63.10, 0.55),         # from her breath before 'First, Waze…' ('First' at 19.05, Whisper put it at 18.58);
                                              # a beat after 'And we have 2 more!' (sad trombone)
        ('main', 63.10, 67.85, 0.35),         # and one after 'FINISH!' (cheer + confetti)
        ('main', 67.85, 116.95, 0.0)]
SPEED = float(__import__('os').environ.get('SPEED', '1.15'))
SPEED_AT = [(('hook', 14.15), SPEED),         # the thanks line on: 1.15x ('buat cpt sikit')
            (('main', 44.05), 1.0),           # 'This is downhill … kejar PB tu.' at 1.0x (at 1.15x Whisper heard 'kecapi B2')
            (('main', 48.02), SPEED)]
HOOK_LINES = [
    ('h1', "Korang runners baru dekat JB?"),
    ('h2', "Kali ni kita lain sikit tau."),
    ('hx', "Sebab I tak pernah lari route ni langsung."),
    ('h3', "Meh I spill route famous di Pasir Gudang."),
    ('h4', "Route Dataran Mahkota Pasir Gudang!"),
    ('i3', "Thanks to The Knight Runners, sebab organized run."),
]
MAIN_LINES = [
    ('r1', "First, Waze or Google Maps this location."),
    ('r2', "Park your vehicles soundly, and the best part, it's FREE!"),
    ('r3', "Route dia 2 km untuk satu loop."),
    ('r4', "Since I tak tahu elevation gain dia and what to expect, I just maintain my easy pace."),
    ('r5', "Korang boleh start dekat sebelah Arc Dataran Mahkota ni."),
    ('r6', "Daripada situ, loop keliling taman, ikut arah jam."),
    ('r7', "Lalu tepi Laman Xtreme"),
    ('r8', "dan belok kanan sampai hujung."),
    ('r9', "This is downhill, jadi boleh la pace laju sikit kalau nak kejar PB tu."),
    ('r10', "Pasir Gudang bus terminal now dekat your left."),
    ('r11', "Then, lalu tepi Jalan Bandar, masuk kanan sikit, dan sini ada sedikit elevation gain."),
    ('r12', "Ikut GPX dan pusing balik ke dataran."),
    ('r13', "Dah sampai! That's my first loop!"),
    ('r14', "And we have 2 more!"),
    ('r15', "So, kita repeat je lah lagi."),
    ('fin', "Total, 6 km, FINISH!"),
    ('a1', "Lepas run, cooldown sama-sama"),
    ('a2', "and wajib group photo. Say cheese everyone!"),
    ('p1', "So, my review eh, Dataran Mahkota ni memang I bagi 8.5/10."),
    ('p2', "Sebab ni bukan untuk runners je tau."),
    ('p3', "Family boleh picnic, main layang-layang, main football. Kids playing the kasut roda with safety."),
    ('p4', "Lepas tu kalau lapar lepas run, food truck kan ada!"),
    ('p5', "Dan paling suka sebab tempat ni breezy, jadi masa lari tu tak penat."),
    ('p6', "Cuma because masa lepas terminal bus tu, track untuk pejalan kaki ada, cuma road tu kecil, jadi kena be careful dengan kereta."),
    ('p7', "Safety is first, blinkers kena on!"),
    ('o1', "Next video, I akan pergi ke kawasan Iskandar Puteri pula."),
    ('o2', "So runners Pasir Gudang, comment dekat bawah, mana lagi tempat yang boleh lari eh kat situ?"),
    ('o3', "Sharing is caring!"),
]
LINES = HOOK_LINES + MAIN_LINES
HL = {'pernah', 'langsung', 'runners', 'jb', 'lain', 'sikit', 'famous', 'pasir', 'gudang', 'dataran', 'mahkota', 'first', 'time', 'excited', 'knight', 'waze',
      'google', 'maps', 'free', '2', 'km', 'loop', 'elevation', 'gain', 'easy', 'pace', 'arc', 'arah', 'jam', 'laman', 'xtreme', 'kanan',
      'hujung', 'downhill', 'pb', 'bus', 'terminal', 'left', 'jalan', 'bandar', 'gpx', 'sampai', 'more', 'repeat', '6', 'finish', 'cooldown',
      'group', 'photo', 'cheese', '8.510', 'bukan', 'picnic', 'layanglayang', 'football', 'kasut', 'roda', 'food', 'truck', 'breezy', 'penat',
      'road', 'kecil', 'careful', 'kereta', 'safety', 'blinkers', 'on', 'iskandar', 'puteri', 'comment', 'bawah', 'sharing', 'caring'}
SAME = {'night': 'knight', 'saya': 'i', 'ekstrim': 'xtreme', 'pibi': 'pb', 'look': 'loop', 'air': 'i', 'perjalan': 'pejalan', 'pasti': 'pasir', 'gunang': 'gudang',
        'daripada': 'daripada', 'kan': 'kan', 'km': 'km'}
norm = lambda w: re.sub(r'[^\w.]', '', w.lower()).strip('.')

# 1) the same clean chain for both recordings, each levelled to -14 LUFS with a soft limiter
chain = ('highpass=f=80,afftdn=nr=8:nf=-50:tn=1,deesser=i=0.35:m=0.5:f=0.5,'
         'equalizer=f=320:t=q:w=1.1:g=-2,equalizer=f=140:t=q:w=1.0:g=-1,'
         'acompressor=threshold=-24dB:ratio=3:attack=5:release=120:makeup=3,'
         'equalizer=f=3200:t=q:w=1.0:g=2.5,equalizer=f=10000:t=q:w=1.4:g=1.5')
def clean(path):
    tmp = vout + '.c.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-af', chain, '-ac', '1', '-ar', str(SR), tmp], check=True)
    r = subprocess.run(['ffmpeg', '-v', 'info', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    li = float(r.rsplit('Integrated loudness:', 1)[1].split('I:', 1)[1].split('LUFS')[0])
    w = wave.open(tmp); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close()
    subprocess.run(['rm', '-f', tmp])
    x = x * 10 ** ((-14.0 - li) / 20)
    lim = 10 ** (-1.5 / 20)
    if np.max(np.abs(x)) > lim:                # soft limiter: smooth gain under the peaks
        g = np.minimum(1, lim / np.maximum(np.abs(x), 1e-6))
        k = int(0.004 * SR); gs = np.convolve(np.pad(g, (k, k), mode='edge'), np.ones(2 * k + 1) / (2 * k + 1), mode='valid')
        x = x * np.minimum(g, gs)
    return x, li
def rawload(path):                             # unprocessed: the pause envelope (the compressor fills the pauses)
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
X, XR, LI = {}, {}, {}
for k_, p_ in (('main', main_raw), ('hook', hook_raw)):
    X[k_], LI[k_] = clean(p_); XR[k_] = rawload(p_)

# 2) join: lead-in, her new hook, then the main voiceover from 'First, Waze…', with holds in her pauses
parts, rparts, OFF, t_ = [np.zeros(int(LEAD * SR), np.float32)], [np.zeros(int(LEAD * SR), np.float32)], [], LEAD
for src_, a_, b_, hold in SEGS:
    seg = X[src_][int(a_ * SR):int(b_ * SR)].copy(); f = int(0.006 * SR)
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    rs = XR[src_][int(a_ * SR):int(a_ * SR) + len(seg)]
    rs = np.pad(rs, (0, len(seg) - len(rs)))
    parts.append(seg); rparts.append(rs); OFF.append((src_, a_, b_, t_)); t_ += len(seg) / SR
    if hold:
        z = np.zeros(int(hold * SR), np.float32); parts.append(z); rparts.append(z); t_ += len(z) / SR
y = np.concatenate(parts); yr = np.concatenate(rparts)
def m(t, src='main'):                          # a recording's own time -> (pre-speed) video time
    best = None
    for s_, a_, b_, o_ in OFF:
        if s_ != src: continue
        if a_ - 1e-6 <= t <= b_ + 1e-6: return o_ + (t - a_)
        d = min(abs(t - a_), abs(t - b_)); v = o_ + (min(max(t, a_), b_) - a_)
        if best is None or d < best[0]: best = (d, v)
    return best[1]
B = [(0.0, 1.0)] + [(m(tt, ss), sp) for (ss, tt), sp in SPEED_AT]
PIECES = [(B[i][0], B[i + 1][0] if i + 1 < len(B) else 1e9, B[i][1]) for i in range(len(B))]
def m2(tv):                                     # pre-speed video time -> final video time
    o = 0.0
    for a_, b_, sp in PIECES:
        if tv <= a_: break
        o += (min(tv, b_) - a_) / sp
    return o
outs = []
for a_, b_, sp in PIECES:
    seg = y[int(a_ * SR):int(min(b_, len(y) / SR) * SR)]
    if sp != 1.0 and len(seg):
        tl = vout + '.t.wav'; tf = vout + '.f.wav'
        wt_ = wave.open(tl, 'wb'); wt_.setnchannels(1); wt_.setsampwidth(2); wt_.setframerate(SR)
        wt_.writeframes((np.clip(seg, -1, 1) * 32767).astype(np.int16).tobytes()); wt_.close()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tl, '-af', f'atempo={sp}', '-ar', str(SR), '-ac', '1', tf], check=True)
        w1 = wave.open(tf); seg = np.frombuffer(w1.readframes(w1.getnframes()), np.int16).astype(np.float32) / 32768; w1.close()
        subprocess.run(['rm', '-f', tl, tf])
    outs.append(seg)
yo = np.concatenate(outs)
ww = wave.open(vout, 'wb'); ww.setnchannels(1); ww.setsampwidth(2); ww.setframerate(SR)
ww.writeframes((np.clip(yo, -1, 1) * 32767).astype(np.int16).tobytes()); ww.close()

# 3) align her lines to Whisper's words, per recording, then onto the video timeline
def align(lines, W, src):
    wt = [SAME.get(norm(v['t']), norm(v['t'])) for v in W]
    toks = [(lid, tok) for lid, text in lines for tok in text.split()]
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
    return toks, [m(v, src) for v in S], [m(v, src) for v in E]
WH = json.load(open(hook_words)); WM = [v for v in json.load(open(main_words)) if v['s'] >= 18.40]
t1_, S1, E1 = align(HOOK_LINES, WH, 'hook'); t2_, S2, E2 = align(MAIN_LINES, WM, 'main')
toks = t1_ + t2_; S = S1 + S2; E = E1 + E2
# energy envelope on the edited voice (10 ms): snap word starts past silences, word ends before them
hop = SR // 100
db = 20 * np.log10(np.array([np.sqrt(np.mean(yr[i * hop:(i + 1) * hop] ** 2)) for i in range(len(yr) // hop)]) + 1e-9)
TH = -31.0                                    # v14: on the raw recording (floor ~-40 dB)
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
            if j - i >= 15: runs.append((i, j))      # v14: real pauses only (150 ms+), she speaks fast
            i = j
        else: i += 1
    for i, j in runs[::-1]:                     # the last pause that ends 100 ms+ before the word's end
        if j < len(seg) - 10:
            if np.sum(seg[:i] > TH + 10) >= 12:  # v14: 120 ms+ of speech before that pause -> the word began there already
                continue
            s = (a + j) / 100; break
    for i, j in runs:                           # a pause that runs to the end -> end the word there
        if j >= len(seg) - 1 and (a + i) / 100 - s > 0.12:
            e = (a + i) / 100; break
    return s, e
FIX = {('fin', 'FINISH!'): 67.13, ('o1', 'Next'): 106.59}            # checked on the raw envelope: 'kilometer' ends 66.87, a pause, then 'finish' at 67.13
words = []; MOV = []
for i, (lid, tok) in enumerate(toks):
    s, e = snap(S[i], E[i])
    if (lid, tok) in FIX: s = m(FIX[(lid, tok)])
    MOV.append((lid, tok, round(S[i], 2), round(s, 2)))
    words.append({'t': tok, 's': round(s, 3), 'e': round(max(e, s + 0.08), 3), 'c': 'g' if norm(tok).replace('-', '') in HL else '', 'l': lid})
first = {}                                     # v14: she speaks fast; put each line's first word after the dip between sentences
for i, v in enumerate(words):
    if v['l'] not in first: first[v['l']] = i
for lid, i in first.items():
    if i == 0 or (lid, words[i]['t']) in FIX or abs(MOV[i][3] - MOV[i][2]) > 0.1: continue   # FIXed, or snapped past a pause already
    s0 = words[i]['s']; a0, b0 = int(round((s0 - 0.12) * 100)), int(round((s0 + 0.60) * 100))
    seg = db[a0:b0]; q = seg < TH + 3; runs, k = [], 0
    while k < len(q):
        if q[k]:
            j = k
            while j < len(q) and q[j]: j += 1
            if j - k >= 4: runs.append((k, j))
            k = j
        else: k += 1
    if runs:
        runs = [r for r in runs if r[0] <= 42] or [(0, 12)]   # a dip that starts within 0.3 s of Whisper's start
        k, j = max(runs, key=lambda r: r[1])
        ns = (a0 + j) / 100
        if abs(ns - s0) > 0.04:
            MOV.append((lid, words[i]['t'], s0, ns, 'line'))
            words[i]['s'] = ns
            if i + 1 < len(words) and words[i + 1]['s'] <= ns: words[i + 1]['s'] = ns + 0.12
for i in range(1, len(words)):                    # keep order
    words[i]['s'] = max(words[i]['s'], words[i - 1]['s'] + 0.04)
for v in words:                                  # v2: onto the sped-up timeline
    v['s'], v['e'] = round(m2(v['s']), 3), round(m2(v['e']), 3)
lines = {}
for lid, _ in LINES:
    ws = [v for v in words if v['l'] == lid]; lines[lid] = [ws[0]['s'], ws[-1]['e'] + 0.05]
ids = [l for l, _ in LINES]
for a, b in zip(ids, ids[1:]):
    lines[a][1] = round(min(lines[a][1], lines[b][0] - 0.01), 3)
TOTAL = round(lines['o3'][1] + 2.2, 2)
print('PIECES', [(round(a, 2), round(b, 2), sp) for a, b, sp in PIECES])
chunks, cur = [], []
for i, v in enumerate(words):
    cur.append(i)
    nxt = words[i + 1] if i + 1 < len(words) else None
    if len(cur) >= 4 or v['t'][-1] in ',.?!…' or nxt is None or nxt['l'] != v['l']:
        chunks.append({'s': words[cur[0]]['s'] - 0.05, 'e': (nxt['s'] - 0.06) if nxt and nxt['s'] - words[cur[-1]]['e'] < 0.6 else words[cur[-1]]['e'] + 0.35,
                       'w': [words[k] for k in cur]})
        cur = []
open(dout, 'w').write('window.WORDS = ' + json.dumps({'words': words, 'lines': lines, 'chunks': chunks, 'total': TOTAL}) + ';\n')
print('MOVED >0.15:', [v for v in MOV if abs(v[3] - v[2]) > 0.15])
print(f'voice {len(yo) / SR:.2f} s (pieces {PIECES[1:]}) (levels {LI['hook']:.1f} / {LI['main']:.1f} -> -14 LUFS), TOTAL {TOTAL}')
for lid in ids:
    print(f"{lid:5s} {lines[lid][0]:6.2f} {lines[lid][1]:6.2f}  " + ' '.join(f"{v['t']}@{v['s']:.2f}" for v in words if v['l'] == lid))
