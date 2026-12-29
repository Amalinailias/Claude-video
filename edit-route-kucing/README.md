# Suntingan video 7: Route Kucing (voiceover, <75 s)

Voiceover sahaja (suara dari rakaman "Voice") atas B-roll lari malam + peta laluan animasi.

- **Hook**: "korang RUNNER BARU KAT JB?" sebagai satu kenyataan-soalan, **teks di belakang subjek** (tanpa bingkai; frame escape ditolak): selfie skrin penuh,
  kepala di depan teks (pass `behind` + matte MediaPipe dalam `compose7.py`, `T.fe.frame = false`).
  Lepas tu "I spill route paling FAMOUS 🔥", peta malam dengan laluan dilukis + 🐱 berlari, dan Route Kucing VS Route Kucing Mengandung (kucing COROS, perut 🤰).
- **Peta**: laluan dikesan dari screenshot peta (`tools/trace_route.py`), peta asas dark-mode (© OpenStreetMap contributors),
  pin Dataran JB / HSA / Zoo Johor / Pejabat Istana / Hutan Bandar / KPJ, 3 bukit, turun ±2 km lepas KPJ.
- **Tipografi**: elegan tapi fun: Instrument Serif italic + Plus Jakarta Sans bold, saiz sederhana, outline nipis.
- **Audio**: RNNoise, speed 1.15x selepas hook (rubberband), lagu upbeat asli `music7.py` (berhenti pada "susah gila"),
  SFX sintesis termasuk `meow`, `count1-3`, `step1-3`.
- **Warna asal (HDR)**: klip iPhone HLG dikekalkan, hanya grafik ditukar ke HLG.
- Aset peribadi (screenshot peta, gambar COROS, laluan) tidak disimpan dalam repo.
