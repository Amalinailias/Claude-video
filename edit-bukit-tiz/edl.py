# Video 8 (Route Abang Sado, Bukit Tiz — voiceover). Voice-only EDL over the narration (clip 1 = vo/v1.wav, clip 2 = vo/v2.wav: re-recorded hook).
# Cuts sit inside the silences measured on the audio envelope; every sentence is kept whole.
# (clip, src_in, src_out, zoom, note, opts) — the picture is B-roll chosen in gfx (T.broll)
SPEED_AFTER_HOOK = 1.18
HOOK_SEGS = 1
EDL = [
 (2, 0.40, 10.42, 1.0, "(new hook take, vo/v2.wav) Kepada korang yang baru putus cinta, tercedok ... Meh I spill route hiking. Route Abang Sado!", {}),
 (1, 9.50, 29.80, 1.0, "Terletak di Bukit Tiz, Seri Alam, Johor. 8 km. Normally boleh start ... and you can go left. Dan daki lah daripada situ.", {}),
 (1, 29.98, 34.34, 1.0, "Kalau korang perasan, akan nampak satu batu besar. Yang ini penanda aras korang.", {}),
 (1, 34.62, 41.70, 1.0, "Untuk ke Puncak Lunchu, banyak route korang boleh guna. Jadi penting untuk install GPX route supaya selamat.", {}),
 (1, 41.97, 46.29, 1.0, "Dah sampai pun dekat landmark Bukit Tiz, Puncak Lunchu. Dari sini, nampak", {}),
 (1, 46.29, 47.30, 1.0, "ada satu tasik biru — normal speed: at 1.18x her quick 'satu tasik' sounds like 'satas'", {'speed': 1.0}),
 (1, 47.30, 64.98, 1.0, "yang memang cantik ... sebab tak ada pokok.", {}),
 (1, 65.12, 96.665, 1.0, "Yang kedua ... because it's slippery do", {'fout': 0.06}),   # 'ye' after 'slippery do' removed (client)
 (1, 97.12, 103.20, 1.0, "So, siapa yang pernah naik Bukit Tiz ni ... Kitorang nak dengar ni.", {'gap': 0.22}),
]
