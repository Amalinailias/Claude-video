"""Video 14 (Dataran Mahkota, Pasir Gudang) pre-voiceover timeline: her script with estimated word times (syllable pace), so the
preview has captions she can record her voiceover to. Writes gfx/data_words.js (window.WORDS)."""
import json, re, sys
SYL = float(sys.argv[1]) if len(sys.argv) > 1 else 0.158
LINES = [
    ('h1', "Korang runners baru dekat JB?", 0.2),
    ('h2', "Kali ni kita lain sikit!", 0.15),
    ('h3', "Meh I spill route famous di Pasir Gudang!", 0.1),
    ('h4', "Route Dataran Mahkota Pasir Gudang!", 0.55),
    ('i1', "Since this is my first time running here,", 0.0),
    ('i2', "I'm so excited to review this route!", 0.2),
    ('i3', "Thanks to The Knight Runners sebab organize run malam ni.", 0.35),
    ('r1', "First, Waze or Google Maps this location. I pinned dekat comment.", 0.3),
    ('r2', "Park your vehicles soundly. And the best part, it's FREE!", 0.4),
    ('r3', "Route dia 2 km untuk satu loop.", 0.25),
    ('r4', "Since I tak tahu elevation gain dia and what to expect, I just maintain my easy pace.", 0.3),
    ('r5', "Korang boleh start dekat sebelah Arc Dataran Mahkota ni.", 0.1),
    ('r6', "Dari situ, loop keliling taman, ikut arah jam.", 0.1),
    ('r7', "Lalu tepi Laman Xtreme,", 0.0),
    ('r8', "then belok kanan sampai hujung.", 0.05),
    ('r9', "This is downhill, jadi boleh la pace laju sikit kalau nak kejar PB.", 0.2),
    ('r10', "Pasir Gudang bus terminal now dekat your left.", 0.15),
    ('r11', "Then lalu tepi Jalan Bandar, masuk kanan sikit, dan sini ada sedikit elevation gain.", 0.15),
    ('r12', "Ikut GPX dan pusing balik ke dataran.", 0.1),
    ('r13', "Dah sampai! That's my first loop.", 0.2),
    ('r14', "And we have 2 more.", 0.6),
    ('r15', "So kita repeat je lagi 2 loop.", 0.3),
    ('fin', "Total 6 km! FINISH!", 0.6),
    ('a1', "Lepas run, cooldown sama-sama,", 0.0),
    ('a2', "and wajib group photo! Say cheese!", 0.5),
    ('p1', "So my review ek, Dataran Mahkota memang I bagi 8.5/10,", 0.0),
    ('p2', "sebab ni bukan untuk runners je tau.", 0.15),
    ('p3', "Family boleh picnic, main layang-layang, main football, kids playing kasut roda with safety.", 0.15),
    ('p4', "Pastu kalau lapar lepas run? Food truck pun ada!", 0.3),
    ('p5', "And paling suka, sebab tempat ni breezy, jadi rasa lari tu tak penat.", 0.3),
    ('p6', "Cuma, because masa lepas terminal bus tu, track untuk pejalan kaki ada, cuma road tu kecik, jadi kena be careful dengan kereta.", 0.1),
    ('p7', "Safety is first; blinkers kena on!", 0.45),
    ('o1', "Next video, I akan pergi ke kawasan Iskandar Puteri pulak.", 0.2),
    ('o2', "So runners Pasir Gudang, comment dekat bawah, mana lagi tempat yang boleh lari ek dekat situ?", 0.25),
    ('o3', "Sharing is caring!", 0.9),
]
HL = {'runners', 'JB?', 'lain', 'sikit!', 'famous', 'Pasir', 'Gudang!', 'Dataran', 'Mahkota', 'first', 'time', 'excited', 'Knight', 'Runners',
      'Waze', 'Google', 'Maps', 'comment.', 'FREE!', '2', 'km', 'loop.', 'elevation', 'gain', 'easy', 'pace.', 'Arc', 'arah', 'jam.',
      'Laman', 'Xtreme,', 'kanan', 'hujung.', 'downhill,', 'PB.', 'bus', 'terminal', 'left.', 'Jalan', 'Bandar,', 'GPX', 'dataran.', 'sampai!',
      'more.', 'repeat', '6', 'FINISH!', 'cooldown', 'group', 'photo!', 'cheese!', '8.5/10,', 'bukan', 'picnic,', 'layang-layang,',
      'football,', 'kasut', 'roda', 'Food', 'truck', 'breezy,', 'penat.', 'road', 'kecik,', 'careful', 'kereta.', 'Safety', 'first;',
      'blinkers', 'on!', 'Iskandar', 'Puteri', 'comment', 'bawah,', 'Sharing', 'caring!'}
SPOKEN = {'JB?': 2, 'I': 1, "I'm": 1, 'Since': 1, 'this': 1, 'This': 1, 'is': 1, 'my': 1, 'first': 1, 'First,': 1, 'time': 1, 'running': 2,
          'here,': 1, 'so': 1, 'So': 1, 'excited': 3, 'to': 1, 'review': 2, 'route!': 1, 'route': 1, 'Route': 1, 'Thanks': 1, 'The': 1,
          'Knight': 1, 'Runners': 2, 'runners': 2, 'organize': 3, 'run': 1, 'Waze': 1, 'or': 1, 'Google': 2, 'Maps': 1, 'location.': 3,
          'pinned': 1, 'comment.': 2, 'comment': 2, 'Park': 1, 'your': 1, 'vehicles': 3, 'soundly.': 2, 'And': 1, 'and': 1, 'the': 1,
          'best': 1, 'part,': 1, "it's": 1, 'FREE!': 1, '2': 1, 'km': 2, 'loop.': 1, 'loop': 1, 'elevation': 4, 'gain': 1, 'what': 1,
          'expect,': 2, 'just': 1, 'maintain': 2, 'easy': 2, 'pace.': 1, 'pace': 1, 'Arc': 1, 'Xtreme,': 2, 'then': 1, 'Then': 1,
          'downhill,': 2, 'PB.': 2, 'bus': 1, 'terminal': 3, 'now': 1, 'left.': 1, 'GPX': 3, "That's": 1, 'we': 1, 'have': 1, 'more.': 1,
          'repeat': 2, '6': 1, 'FINISH!': 2, 'Total': 2, 'cooldown': 2, 'group': 1, 'photo!': 2, 'Say': 1, 'cheese!': 1, '8.5/10,': 6,
          'picnic,': 2, 'football,': 2, 'kids': 1, 'playing': 2, 'with': 1, 'safety.': 2, 'Food': 1, 'truck': 1, 'breezy,': 2,
          'because': 2, 'track': 1, 'road': 1, 'be': 1, 'careful': 2, 'Safety': 2, 'first;': 1, 'blinkers': 2, 'on!': 1, 'Next': 1,
          'video,': 3, 'Sharing': 2, 'caring!': 2, 'famous': 2, 'here': 1}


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
# caption chunks: up to 4 words, break after punctuation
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
