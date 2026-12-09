import json, sys, wave
import numpy as np
from faster_whisper import WhisperModel
w = wave.open(sys.argv[1]); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
m = WhisperModel('large-v3', device='cpu', compute_type='int8')
prompt = ('Korang runners baru dekat JB? Meh I spill another JB famous route. Route Crown. endurance, 8km, hilly area, kawasan Istana, Dataran Merdeka JB, Medan Selera Tepian Tebrau, traffic, bukit, landai, laluan pelari, pacer, Laman Mahkota Istana Bukit Serene, Royal Crown Arch, Route Kucing, comment.')
segs, info = m.transcribe(a, language='ms', word_timestamps=True, vad_filter=True, condition_on_previous_text=False, initial_prompt=prompt, beam_size=5)
out = []
for s in segs:
    out.append(dict(start=round(s.start, 2), end=round(s.end, 2), text=s.text, words=[dict(w=x.word, s=round(x.start, 2), e=round(x.end, 2), p=x.probability) for x in s.words]))
    print(f'{s.start:6.2f}-{s.end:6.2f} {s.text}', flush=True)
json.dump({'a1.wav': out}, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
