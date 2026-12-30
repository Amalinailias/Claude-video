# transcribe each line of the voice on its own, cut at the video's cut points (line start - 0.07 s): checks that every cut lands
# in the pause before the line (first word heard = first word of the line, nothing of the previous line left over)
import json, subprocess, sys, wave
import numpy as np
from faster_whisper import WhisperModel
voice, data_js = sys.argv[1:3]
D = json.loads(open(data_js).read().split('=', 1)[1].rstrip().rstrip(';'))
L = D['lines']; ids = [k for k in L]; ids.sort(key=lambda k: L[k][0])
import os
ONLY = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None   # check only these lines (their cuts)
w = wave.open(voice); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
m = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
for i, k in enumerate(ids):
    if ONLY and k not in ONLY: continue
    a = max(0, L[k][0] - 0.07); b = (L[ids[i + 1]][0] - 0.07) if i + 1 < len(ids) else len(x) / sr
    seg = x[int(a * sr):int(b * sr)]
    seg16 = np.interp(np.arange(0, len(seg), sr / 16000), np.arange(len(seg)), seg).astype(np.float32)
    segs, _ = m.transcribe(seg16, language='ms', condition_on_previous_text=False, beam_size=5, without_timestamps=True)
    txt = ' '.join(s.text.strip() for s in segs)
    want = ' '.join(v['t'] for v in D['words'] if v['l'] == k)
    print(f'{k:5s} {a:6.2f}-{b:6.2f} | {txt}  || {want}', flush=True)
