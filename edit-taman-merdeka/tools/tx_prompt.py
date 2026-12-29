import sys, json, wave, numpy as np
from faster_whisper import WhisperModel
f, out = sys.argv[1], sys.argv[2]
prompt = ("Korang runners baru dekat JB? Meh I spill, the best weekend morning route in JB. Route Taman Merdeka! Route ni sesuai untuk semua lapisan masyarakat. "
          "Richiamo, aircond, cafe viral scone, ala-ala British, shawarma, zipline, parkour, weight training, playground, roundabout, burung merpati jinak, Gym Maju Johor, weekend.")
m = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=8)
w = wave.open(f); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
segs, _ = m.transcribe(a, language='ms', vad_filter=False, condition_on_previous_text=False, beam_size=5, word_timestamps=True, initial_prompt=prompt)
segs = list(segs)
words = [(x.word.strip(), round(x.start, 2), round(x.end, 2), round(x.probability, 2)) for s in segs for x in s.words]
json.dump(dict(segs=[dict(s=s.start, e=s.end, t=s.text.strip()) for s in segs], words=words), open(out, 'w'), ensure_ascii=False, indent=1)
for s in segs: print(f'[{s.start:6.2f}-{s.end:6.2f}] {s.text.strip()}')
