"""Video 15 ('Did you know… loop berapa kali = Half Marathon') pre-voiceover timeline: her script with estimated word times
(syllable pace), so the preview has captions she can record her voiceover to. Holds give the lap counters / stamps time.
Writes gfx/data_words.js (window.WORDS)."""
import json, re, sys
SYL = float(sys.argv[1]) if len(sys.argv) > 1 else 0.158
LINES = [
    ('h1', "Did you know,", 0.6),
    ('t1', "kalau you run loop Taman Merdeka 21 kali,", 0.1),
    ('t2', "you actually doing Half Marathon!", 0.55),
    ('d1', "Kalau you run loop Dataran Mahkota PG 10.5 kali,", 0.1),
    ('d2', "you ALSO actually doing Half Marathon!", 0.55),
    ('o1', "Kalau you run loop Orang Lidi, Iskandar Puteri, 4 kali je,", 0.1),
    ('o2', "you also actually doing Half Marathon!", 0.55),
    ('k1', "Kalau you run loop Route Kucing JB, 2 kali je,", 0.1),
    ('k2', "you are actually doing Half Marathon!", 0.6),
    ('b0', "But…", 0.25),
    ('b1', "kalau run loop Route Kucing 4 kali,", 0.15),
    ('b2', "you sebenarnya dah ENTITLED AS A MARATHONER!", 1.4),
    ('c1', "Ha! Mana satu route yang korang suka untuk complete your LSD training?", 0.3),
    ('c2', "Comment kat bawah!", 2.2),
]
HL = {'Taman', 'Merdeka', '21', 'Half', 'Marathon!', 'Dataran', 'Mahkota', 'PG', '10.5', 'ALSO', 'Orang', 'Lidi,', '4', 'Route',
      'Kucing', 'JB,', '2', 'ENTITLED', 'AS', 'A', 'MARATHONER!', 'LSD', 'training?', 'Comment'}
SPOKEN = {'Did': 1, 'you': 1, 'know,': 1, 'run': 1, 'loop': 1, '21': 4, '10.5': 5, '4': 2, '2': 2, 'actually': 4, 'doing': 2,
          'Half': 1, 'Marathon!': 3, 'ALSO': 2, 'also': 2, 'are': 1, 'PG': 2, 'JB,': 2, 'Route': 1, 'route': 1, 'But…': 1,
          'ENTITLED': 3, 'AS': 1, 'A': 1, 'MARATHONER!': 4, 'complete': 2, 'your': 1, 'LSD': 3, 'training?': 2, 'Comment': 2, 'Ha!': 1}


def syl(w):
    if w in SPOKEN:
        return SPOKEN[w]
    return max(1, len(re.findall(r'[aeiouAEIOU]+', w)))


t = 0.15
words, lines = [], {}
for lid, text, hold in LINES:
    s0 = t
    for w in text.split():
        d = 0.04 + SYL * syl(w)
        words.append({'t': w, 's': round(t, 3), 'e': round(t + d, 3), 'c': 'g' if w in HL else '', 'l': lid})
        t += d + 0.03
        if w.endswith('…'):
            t += 0.34
        elif w.endswith(('?', '!', '.', ';')):
            t += 0.2
        elif w.endswith(','):
            t += 0.1
    lines[lid] = [round(s0, 3), round(t, 3)]
    t += hold
TOTAL = round(t + 0.4, 2)
chunks, cur = [], []
for i, w in enumerate(words):
    cur.append(i)
    nxt = words[i + 1] if i + 1 < len(words) else None
    if len(cur) >= 4 or w['t'][-1] in ',.?!…;' or nxt is None or nxt['l'] != w['l']:
        chunks.append({'s': words[cur[0]]['s'] - 0.05, 'e': (nxt['s'] - 0.06) if nxt and nxt['s'] - words[cur[-1]]['e'] < 0.6 else words[cur[-1]]['e'] + 0.35,
                       'w': [words[k] for k in cur]})
        cur = []
open(sys.argv[2] if len(sys.argv) > 2 else 'gfx/data_words.js', 'w').write(
    'window.WORDS = ' + json.dumps({'words': words, 'lines': lines, 'chunks': chunks, 'total': TOTAL}) + ';\n')
for lid, (a, b) in lines.items():
    print(f'{lid:5s} {a:6.2f} {b:6.2f} {b - a:5.2f}')
print('TOTAL', TOTAL, 'words', len(words))
