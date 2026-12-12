import sys, json, wave, numpy as np
from faster_whisper import WhisperModel
f, out, vad = sys.argv[1], sys.argv[2], sys.argv[3] == '1'
m = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=8)
w = wave.open(f); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
segs, _ = m.transcribe(a, language='ms', vad_filter=vad, condition_on_previous_text=False, beam_size=5, word_timestamps=True)
segs = list(segs)
json.dump([dict(s=s.start, e=s.end, t=s.text.strip(), w=[(x.word.strip(), round(x.start, 2), round(x.end, 2), round(x.probability, 2)) for x in s.words]) for s in segs], open(out, 'w'), ensure_ascii=False, indent=1)
for s in segs: print(f'[{s.start:6.2f}-{s.end:6.2f}] {s.text.strip()}')
