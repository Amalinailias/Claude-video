"""gfx/data.js for video 8 (Route Abang Sado voiceover): narration words mapped through the EDL; sentence-aware caption chunks."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from timeline import build, HOOK  # noqa

tr = json.load(open(sys.argv[1])); out_js = sys.argv[2]
segs, speech_end = build()
raw = {1: [w for s in tr['a1.wav'] for w in s['words']]}
if len(sys.argv) > 3:                                   # clip 2 = re-recorded hook, words aligned to its envelope
    raw[2] = [w for s in json.load(open(sys.argv[3]))['a1.wav'] for w in s['words']]
    for k, w in enumerate(raw[2]): w['i'] = -1 - k
FX_LATE = {253: 'do.'}                                  # she says 'slippery do' (the 'ye' after it is cut)
FX = {'8km.': '8 km.', 'Tis': 'Tiz', 'Luncu,': 'Lunchu,', 'Luncu.': 'Lunchu.', 'though': 'tau'}
FXI = {73: 'daki', 74: 'lah', 111: 'landmark', 112: 'Bukit Tiz,', 183: 'tahi', 184: 'lembu', 268: 'Kitorang'}   # whisper slips, checked by ear-prompted re-runs
DROP_I = {269}
for i, p in {154: ',', 158: '.', 169: '.', 179: '.', 181: ',', 185: '.', 194: '.', 207: '.', 220: '.', 232: '.', 240: '.', 253: '.', 267: '.', 272: '.'}.items():
    FXI[i] = FXI.get(i, FX.get(raw[1][i]['w'].strip(), raw[1][i]['w'].strip())).rstrip(',.') + p                                                                                                     # 'Kita orang' -> 'Kitorang'
FXI.update(FX_LATE)
TFIX = {77: (30.07, 30.40), 170: (65.20, 65.45), 129: (49.66, 49.98), 252: (95.77, 96.34), 253: (96.42, 96.64), 254: (97.16, 97.48)}   # whisper put these starts inside the silence that the cut removes (envelope says later)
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
# words large-v3 skipped (heard on the medium re-run + script): 'approximately 8 km', 'Ha, dah sampai'
def _out(src_t):
    sg = next(g for g in segs if g['src_in'] <= src_t <= g['src_out'])
    return round(sg['out_in'] + (src_t - sg['src_in']) / sg['speed'], 3)
for w in W:
    if w['src'] == 32: w['t'], w['s'] = 'approximately 8 km.', _out(11.64)
    if w['src'] == 107: w['t'] = 'Ha, dah'
W[-1]['t'] = W[-1]['t'].rstrip('.') + '!'          # 'Kitorang nak dengar ni!'
if W[-1]['e'] - W[-1]['s'] < 0.3: W[-1]['e'] = W[-1]['s'] + 0.3
KEEP = {'I', 'Bukit', 'Tiz,', 'Tiz', 'Seri', 'Alam,', 'Johor.', 'Checkpoint.', 'Puncak', 'Lunchu,', 'Lunchu.', 'GPX', 'Route', 'Abang', 'Sado!', 'Bukit Tiz,', 'Okay,', 'Normally', 'Kitorang', '8 km.'}
for i, w in enumerate(W):
    start = i == 0 or W[i - 1]['t'].endswith(('.', '?', '!'))
    if w['t'] in KEEP: continue
    w['t'] = (w['t'][:1].upper() + w['t'][1:]) if start else (w['t'][:1].lower() + w['t'][1:] if not w['t'][:1].isdigit() else w['t'])

GOLD = {'Approximately 8 km.', 'approximately 8 km.', 'trail', 'run.', 'Abang', 'Sado!', 'Bukit', 'Tiz,', 'Tiz', '8 km.', 'Checkpoint.', 'temple', 'parking', 'left.', 'batu', 'besar.', 'penanda', 'aras', 'Puncak',
        'Lunchu,', 'Lunchu.', 'GPX', 'selamat.', 'tasik', 'biru', 'cantik.', 'hijau', '-biruan.', 'desert', 'kering', 'coklat', 'sawit', 'monyet,', 'redup', 'pondok', 'kecil',
        'adab', 'snack', 'gear', 'safety.', 'desert.', 'sawit.', 'kering,', 'redup', 'share', 'experience', 'landmark', 'daki', 'pertama,', 'kedua,', 'highlighted', 'Bukit Tiz,', 'trail'}
CORAL = {'putus', 'cinta,', 'tercedok,', 'terik', 'terik.', "don't", 'slippery', 'lapar.', 'tahi', 'lembu'}
chunks, cur = [], []
for i, w in enumerate(W):
    if cur:
        prev = W[cur[-1]]
        chars = sum(len(W[k]['t']) + 1 for k in cur) + len(w['t'])
        newsent = w['t'][:1].isupper() and w['t'] not in KEEP
        closes = bool(re.search(r'[.,?!]$', w['t'])) and chars <= 30 and len(cur) <= 4   # let a clause finish instead of orphaning its last word
        if (len(cur) >= 4 and not closes) or (chars > 24 and not closes) or newsent or re.search(r'[.,?!]$', prev['t']) or w['s'] - prev['e'] > 0.35:
            chunks.append(cur); cur = []
    cur.append(i)
if cur: chunks.append(cur)
CH = []
for k, idx in enumerate(chunks):
    ws = [dict(i=i, t=W[i]['t'], s=W[i]['s'], e=W[i]['e'], c=('c' if W[i]['t'] in CORAL else ('g' if W[i]['t'] in GOLD else ''))) for i in idx]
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
