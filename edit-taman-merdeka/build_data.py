"""gfx/data.js for video 11 (Taman Merdeka voiceover): narration words mapped through the EDL; sentence-aware caption chunks."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from timeline import build, HOOK  # noqa

tr = json.load(open(sys.argv[1])); out_js = sys.argv[2]
segs, speech_end = build()
raw = {1: [w for s in tr['a1.wav'] for w in s['words']]}   # tx_adj.json: script-primed large-v3 times + 0.24 s
# her script spelling where Whisper misheard; English words in English
FXI = {21: 'tau', 279: 'untuk', 46: 'pejalan', 77: 'ni.', 82: '1 km', 101: '3', 102: 'cafe.', 104: 'cafe', 105: 'Richiamo', 108: 'Ambience', 110: 'sejuk', 111: 'ber-aircond.',
       113: 'cafe', 114: 'viral', 115: 'scone.', 118: 'sangat-sangat', 126: 'kembali', 129: 'ala-ala', 143: 'Cafe', 146: 'shawarma.',
       223: 'burung', 224: 'merpati', 225: 'jinak.', 246: 'yup!', 274: 'weekend?', 278: 'bawah!'}
MERGE = {118: 119, 225: 226, 274: 275}                        # 'je nak' -> 'jinak.', 'we can' -> 'weekend?' (one word, end time of the 2nd)
DROP_I = set(MERGE.values())
for i, p_ in {4: '?', 7: ',', 14: '.', 17: '!', 27: ',', 36: '!', 49: '.', 53: '.', 61: '', 70: '.', 73: ',', 83: '.', 91: '.', 97: ',', 107: '.', 112: ',',
              120: ',', 121: ',', 131: ',', 136: '.', 138: ',', 142: ',', 156: '.', 157: ',', 160: ',', 173: '.', 185: '.', 190: ',', 195: '.', 200: ',',
              210: '.', 214: ',', 229: '.', 237: ',', 244: '.', 254: '.', 255: ',', 256: '.', 262: '.', 264: ','}.items():
    FXI[i] = FXI.get(i, raw[1][i]['w'].strip()).rstrip(',.?!') + p_
for a_, b_ in MERGE.items():
    raw[1][a_]['e'] = raw[1][b_]['e']
FX = {}
TFIX = {21: (8.36, 8.48), 22: (8.62, 8.96)}   # 'sesuai TAU untuk semua' (the script-primed pass dropped 'tau'; times from the plain VAD pass)
raw[1].append(dict(w='untuk', s=8.48, e=8.62, p=1.0))
for i, w in enumerate(raw[1]):
    w['i'] = i
    if i in TFIX: w['s'], w['e'] = TFIX[i]
W = []
for sg in segs:
    for w in raw[sg['clip']]:
        ov = min(w['e'], sg['src_out']) - max(w['s'], sg['src_in'])
        mid = (w['s'] + w['e']) / 2
        if w['i'] in DROP_I:
            continue
        if ov < min(0.12, 0.4 * (w['e'] - w['s'])) or not (sg['src_in'] <= mid <= sg['src_out']):
            continue
        if w['s'] > sg['src_out'] - 0.45 and w['e'] > sg['src_out'] + 0.3:   # next take's word leaking over the cut
            continue
        s0 = sg['out_in'] + (max(w['s'], sg['src_in']) - sg['src_in']) / sg['speed']
        e0 = sg['out_in'] + (min(w['e'], sg['src_out']) - sg['src_in']) / sg['speed']
        t = FXI.get(w['i'], FX.get(w['w'].strip(), w['w'].strip()))
        W.append(dict(t=t, s=round(s0, 3), e=round(max(e0, s0 + 0.05), 3), src=w['i']))
W.sort(key=lambda w: w['s'])
if W[-1]['e'] - W[-1]['s'] < 0.3: W[-1]['e'] = W[-1]['s'] + 0.3
KEEP = {'I', 'JB?', 'JB.', 'Route', 'Taman', 'Merdeka!', 'Merdeka', 'Merdeka.', 'Meh', 'First,', 'Richiamo', 'British', 'Maju', 'Johor.', 'And', 'Next,', 'Closer',
        'So', 'You', 'Kedua,', 'Ambience', 'Simple,'}
for i, w in enumerate(W):
    start = i == 0 or W[i - 1]['t'].endswith(('.', '?', '!'))
    if w['t'] in KEEP: continue
    w['t'] = (w['t'][:1].upper() + w['t'][1:]) if start else (w['t'][:1].lower() + w['t'][1:] if not w['t'][:1].isdigit() else w['t'])

GOLD_I = {1, 4, 9, 10, 11, 17, 22, 23, 24, 36, 37, 41, 45, 46, 47, 51, 60, 61, 68, 73, 79, 82, 85, 96, 101, 102, 105, 110, 111, 112, 114, 115, 120, 121,
          130, 136, 138, 146, 154, 156, 166, 173, 176, 177, 182, 184, 185, 194, 197, 199, 208, 217, 223, 224, 225, 229, 243, 244, 246, 249, 250, 251,
          255, 256, 262, 264, 269, 274, 276}
CORAL_I = {26, 27}
for w in W:
    w['c'] = 'c' if w['src'] in CORAL_I else ('g' if w['src'] in GOLD_I else '')
chunks, cur = [], []
for i, w in enumerate(W):
    if cur:
        prev = W[cur[-1]]
        chars = sum(len(W[k]['t']) + 1 for k in cur) + len(w['t'])
        newsent = w['t'][:1].isupper() and w['t'] not in KEEP
        closes = bool(re.search(r'[.,?!]$', w['t'])) and chars <= 34 and len(cur) <= 5   # let a clause finish instead of orphaning its last word
        if (len(cur) >= 4 and not closes) or (chars > 24 and not closes) or newsent or re.search(r'[.,?!]$', prev['t']) or w['s'] - prev['e'] > 0.35:
            chunks.append(cur); cur = []
    cur.append(i)
if cur: chunks.append(cur)
CH = []
for k, idx in enumerate(chunks):
    ws = [dict(i=i, t=W[i]['t'], s=W[i]['s'], e=W[i]['e'], c=W[i]['c']) for i in idx]
    nxt = W[chunks[k + 1][0]]['s'] if k + 1 < len(chunks) else ws[-1]['e'] + 0.4
    CH.append(dict(s=round(ws[0]['s'] - 0.04, 3), e=round(min(nxt, ws[-1]['e'] + 0.9) - 0.02, 3), w=ws))

icons = {}
idir = os.path.join(HERE, 'node_modules/lucide-static/icons')
for name in ['droplet', 'calendar', 'message-circle', 'clock', 'triangle-alert', 'briefcase', 'siren', 'circle-help', 'message-circle-question', 'receipt', 'hourglass', 'send', 'user-round', 'bell', 'credit-card', 'hospital', 'file-search', 'phone-call', 'siren', 'bed', 'stethoscope', 'map-pin', 'file-text', 'building-2',
             'circle-check', 'clock', 'timer', 'user-check', 'handshake', 'share-2', 'bookmark', 'save', 'gamepad-2', 'shield-check',
             'wallet', 'calendar-clock', 'arrow-right', 'check', 'x', 'heart-handshake', 'sparkles', 'badge-check', 'zap', 'heart-pulse', 'ambulance', 'bone', 'shield-alert', 'clipboard-check', 'lightbulb']:
    p = os.path.join(idir, name + '.svg')
    if not os.path.exists(p):
        print('missing icon', name); continue
    svg = re.sub(r'\s+', ' ', re.sub(r'<!--.*?-->', '', open(p).read(), flags=re.S).strip())
    icons[name] = svg.replace('width="24"', '').replace('height="24"', '').replace('stroke-width="2"', 'stroke-width="2"')
end_start = speech_end + 0.05
data = dict(hook=HOOK, words=W, chunks=CH, icons=icons, endStart=round(end_start, 3), total=round(speech_end + 1.2, 3), segments=segs,
            psEnd=segs[0]['out_out'])
open(out_js, 'w').write('window.DATA = ' + json.dumps(data, ensure_ascii=False) + ';\n')
print('words', len(W), 'chunks', len(CH), 'total', data['total'], 'psEnd', data['psEnd'])
print('  '.join(f"{i}:{w['t']}@{w['s']:.2f}" for i, w in enumerate(W)))
print('segs', [(s['i'], s['out_in'], s['out_out']) for s in segs])
