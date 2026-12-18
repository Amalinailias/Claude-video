import json, sys, wave
import numpy as np
from faster_whisper import WhisperModel
w = wave.open(sys.argv[1]); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
if w.getframerate() != 16000:
    import scipy.signal as ss
    a = ss.resample_poly(a, 16000, w.getframerate()).astype(np.float32)
m = WhisperModel(sys.argv[3] if len(sys.argv) > 3 else 'large-v3', device='cpu', compute_type='int8')
prompt = ('Lepas lari, sakit lutut? Meh I spill, recovery training lutut yang PALING SIMPLE & BERKESAN, tak guna apa-apa equipment langsung! '
          'Part 1, body weight je, buat kat mana-mana. Part 2, cari any tiang. Setiap satu, buat 8 kali! Squats. Lunges. Side squats. '
          'Cossack squats. ATG split squats. Single-leg squats. Skater squats. Single-leg deadlift. Soleus raises. Wall sit, calf raise. '
          'Wall sit, lift. Reverse Nordics. Slow and steady. Lutut happy, lari pun happy! Save dan share dengan geng run you!')
segs, info = m.transcribe(a, language='ms', word_timestamps=True, vad_filter=True, condition_on_previous_text=False, initial_prompt=prompt, beam_size=5)
out = []
for s in segs:
    out.append(dict(start=round(s.start, 2), end=round(s.end, 2), text=s.text, words=[dict(w=x.word, s=round(x.start, 2), e=round(x.end, 2), p=round(x.probability, 3)) for x in s.words]))
    print(f'{s.start:6.2f}-{s.end:6.2f} {s.text}', flush=True)
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
