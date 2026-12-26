# faster-whisper large-v3 word timestamps (Malay + English), VAD, no conditioning on previous text -> JSON words
import sys, json, subprocess
import numpy as np
from faster_whisper import WhisperModel
wav, out = sys.argv[1:3]
model_name = sys.argv[3] if len(sys.argv) > 3 else 'large-v3'
prompt = ("Korang runners baru dekat JB? Kali ni kita lain sikit! Meh I spill route famous di Pasir Gudang. Route Dataran Mahkota Pasir Gudang. "
          "First time running here, so excited to review this route. Thanks to The Knight Runners. Waze or Google Maps, pinned dekat comment. "
          "Park your vehicles, FREE parking. 2 km satu loop, elevation gain, easy pace. Arc Dataran Mahkota, Laman Xtreme, downhill, kejar PB, bus terminal, Jalan Bandar, GPX. Total 6 km, finish! Cooldown, group photo, say cheese. 8.5 over 10, picnic, layang-layang, football, kasut roda, food truck, breezy, blinkers. Iskandar Puteri. Sharing is caring.")
m = WhisperModel(model_name, device='cpu', compute_type='int8', cpu_threads=4)
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, info = m.transcribe(audio, language='ms', word_timestamps=True, vad_filter=True, condition_on_previous_text=False,
                          initial_prompt=prompt, beam_size=5)
W = []
for s in segs:
    print(f'[{s.start:6.2f}-{s.end:6.2f}] {s.text}', flush=True)
    for w in s.words:
        W.append({'t': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3), 'p': round(w.probability, 3)})
json.dump(W, open(out, 'w'), ensure_ascii=False, indent=0)
print('words', len(W))
