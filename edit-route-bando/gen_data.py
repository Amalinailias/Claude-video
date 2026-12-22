"""Video 13 (Route Bando) pre-voiceover timeline: the script with estimated word times (syllable pace), so the preview has
captions she can record her voiceover to. Writes gfx/data_words.js (window.WORDS)."""
import json, re, sys
SYL = float(sys.argv[1]) if len(sys.argv) > 1 else 0.158
LINES = [
    ('h1', "Korang runners baru dekat JB?", 0.25),
    ('h2', "Meh I spill JB's iconic night run…", 0.0),
    ('h3', "nama dia…", 0.45),
    ('h4', "Route Bando!", 0.35),
    ('map', "Ni route dia.", 1.7),
    ('str', "Sebelum lari, stretching dulu.", 0.1),
    ('opp', "Bonus malam tu, team Oppo bagi free goodies!", 0.2),
    ('rain', "Hujan? Runners JB tak kisah, tetap semangat!", 0.1),
    ('com', "Tengok ramai ni. JB running community? No joke!", 0.25),
    ('r1', "Kita start dekat dataran,", 0.0),
    ('r2', "lalu tepi hospital,", 0.05),
    ('r3', "Masjid Sultan Abu Bakar,", 0.05),
    ('r4', "then tepi zoo.", 0.0),
    ('r5', "Part ni bukit sikit tau, betis ready?", 0.15),
    ('r6', "Lepas tu sepanjang Jalan Ayer Molek, deretan bangunan kerajaan, rasa macam city tour pulak!", 0.1),
    ('r7', "Sampai centre JB. Nak end sini pun boleh.", 0.15),
    ('r8', "Tapi I ni ikut je runners ni, tambah km,", 0.0),
    ('r9', "straight je cruising tepi shoplots.", 0.05),
    ('r10', "Then U-turn,", 0.25),
    ('r11', "balik ke centre JB,", 0.0),
    ('r12', "and wajib group photo.", 0.0),
    ('r13', "Say cheese!", 0.55),
    ('r14', "Run back ikut jalan belakang JOTIC dan Tabung Haji,", 0.0),
    ('r15', "guna lane sama balik ke zoo, terus ke dataran.", 0.2),
    ('fin', "Dah sampai! Total 7.3 km, settle!", 0.6),
    ('o1', "So guys, siapa cakap running kena guna route boring?", 0.0),
    ('o2', "Kan Route Bando ada!", 0.35),
    ('o3', "Next nak I spill route mana?", 0.0),
    ('o4', "Route Kapak? Adda Heights? UTM?", 0.15),
    ('o5', "Ada suggestion lain? Drop kat comment now!!", 0.8),
]
HL = {'runners', 'JB?', 'iconic', 'night', 'run…', 'Bando!', 'stretching', 'Oppo', 'free', 'goodies!', 'Hujan?', 'semangat!', 'ramai',
      'community?', 'No', 'joke!', 'dataran,', 'hospital,', 'Masjid', 'Sultan', 'Abu', 'Bakar,', 'zoo.', 'bukit', 'betis', 'ready?',
      'Jalan', 'Ayer', 'Molek,', 'city', 'tour', 'centre', 'JB.', 'end', 'tambah', 'km,', 'shoplots.', 'U-turn,', 'JB,', 'group', 'photo.',
      'cheese!', 'JOTIC', 'Tabung', 'Haji,', 'zoo,', 'dataran.', 'sampai!', '7.3', 'km,', 'settle!', 'boring?', 'Route', 'Kapak?', 'Adda',
      'Heights?', 'UTM?', 'comment', 'now!!'}
SPOKEN = {'JB?': 2, 'JB.': 2, 'JB,': 2, "JB's": 2, 'JB': 2, 'UTM?': 3, 'JOTIC': 2, 'km,': 2, '7.3': 4, 'U-turn,': 2, 'I': 1, 'Oppo': 2,
          'guys,': 1, 'shoplots.': 2, 'cheese!': 1, 'straight': 1, 'Heights?': 1, 'Next': 1, 'centre': 2, 'route': 1, 'Route': 1, 'lane': 1,
          'ready?': 2, 'stretching': 2, 'goodies!': 2, 'runners': 2, 'running': 2, 'community?': 4, 'joke!': 1, 'Say': 1, 'free': 1,
          'night': 1, 'spill': 1, 'tour': 1, 'Bonus': 2, 'team': 1, 'Run': 1, 'back': 1, 'then': 1, 'Then': 1, 'and': 1, 'Drop': 1, 'now!!': 1,
          'settle!': 2, 'boring?': 2, 'suggestion': 3, 'comment': 2, 'photo.': 2, 'group': 1, 'iconic': 3, 'Total': 2, 'So': 1, 'No': 1,
          'zoo.': 1, 'zoo,': 1, 'end': 1, 'run…': 1, 'Part': 1, 'city': 2}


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
        elif w.endswith(('?', '!', '.')):
            t += 0.2
        elif w.endswith(','):
            t += 0.1
    lines[lid] = [round(s0, 3), round(t, 3)]
    t += hold
TOTAL = round(t + 0.4, 2)
# caption chunks: up to 4 words, break after punctuation
chunks, cur = [], []
for i, w in enumerate(words):
    cur.append(i)
    nxt = words[i + 1] if i + 1 < len(words) else None
    if len(cur) >= 4 or w['t'][-1] in ',.?!…' or nxt is None or nxt['l'] != w['l']:
        chunks.append({'s': words[cur[0]]['s'] - 0.05, 'e': (nxt['s'] - 0.06) if nxt and nxt['s'] - words[cur[-1]]['e'] < 0.6 else words[cur[-1]]['e'] + 0.35,
                       'w': [words[k] for k in cur]})
        cur = []
open(sys.argv[2] if len(sys.argv) > 2 else 'gfx/data_words.js', 'w').write(
    'window.WORDS = ' + json.dumps({'words': words, 'lines': lines, 'chunks': chunks, 'total': TOTAL}) + ';\n')
for lid, (a, b) in lines.items():
    print(f'{lid:5s} {a:6.2f} {b:6.2f} {b - a:5.2f}')
print('TOTAL', TOTAL, 'words', len(words))
