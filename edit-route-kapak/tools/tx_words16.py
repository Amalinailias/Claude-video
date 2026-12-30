# Video 16 (Route Kapak): faster-whisper large-v3 word timestamps (Malay + English), VAD, no conditioning on previous text -> JSON words
import sys, json, subprocess
import numpy as np
from faster_whisper import WhisperModel
wav, out = sys.argv[1:3]
model_name = sys.argv[3] if len(sys.argv) > 3 else 'large-v3'
prompt = ("Korang runners baru di JB? Meh I spill, route wajib run dekat Iskandar Puteri, Route Kapak! Tapi ada satu benda pasal route ni yang orang tak bagitahu, which I will tell you later. "
          "Start. Waze Dataran Laksamana Iskandar Puteri, giant monument bulan sabit dan bintang, parking area, it's free. This route 7 km. It's a bit dark waktu malam, tak digalakkan lari seorang. "
          "Bikers, girl bikers, sharing is caring. Ikut route seperti map yang tertera. Caution, Highway, make sure masuk susur kiri, jangan terbabas. Perasan tak jalan ni, 2 kali, second time, instead of going right, now you go left. "
          "Dah cukup 7 km! Hujan pulak. Okay lah I undur diri dulu. Drop kat comment untuk next year, mana route nak sis explore. Happy New Year 2027 everyone!")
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
