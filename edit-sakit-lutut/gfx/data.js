// Video 12 — Sakit Lutut: Recovery Training untuk Runners. Her voiceover, each move shown once with a ×8 badge.
// Part 1: body weight only (anywhere). Part 2: any pole / tiang for support. Original framing (slow push-in on every shot).
// clip/src = source clip + in-point (s). Every time below is from her voiceover (pauses trimmed; 'Cossack squats' and
// 'Skater squats' cut out at her request: 42.3 s of voice).
// IMG_6833_inc = IMG_6833 from 177.9 s (2:58, she shakes out her legs and lifts her knee on 'sakit'), 1.4x crop 1544x2744 at (438, 1096).
// IMG_6835_d = IMG_6835 from 41.0 s (single-leg squat: the steadiest rep, she called the 0:21.7 one wobbly).
// IMG_6836_a/b/c/e are cut proxies of IMG_6836 starting at 0 / 58 / 161.5 / 204.6 s. IMG_6835_a starts at 21.3 s.
// IMG_6835_s = IMG_6835 from 257.0 s (4:17; her side squats, she named 4:18), IMG_6835_g = IMG_6835 from 243.8 s (4:04: walks up,
// smiles, thumbs-up at 4:05.5 -> 'LUTUT HAPPY'; she turns away at 4:06.3, so the shot ends before that).
// mot = motivational sticker for the move (pops after its name). ben = the benefit of the move (on the card, under its name).
window.DATA = {
  ex: [
    { part: 1, name: 'SQUATS', sub: 'turun slow, naik', clip: 'IMG_6833', src: 53.9, mot: "LET'S GO!", me: '🔥',
      ben: 'kuatkan <b>quads &amp; glutes</b>, lutut lebih stabil' },
    { part: 1, name: 'LUNGES', sub: 'kiri &amp; kanan', clip: 'IMG_6833', src: 28.1, mot: 'STEADY!', me: '💪',
      ben: 'kuatkan <b>setiap kaki</b>, kiri &amp; kanan sama kuat' },
    { part: 1, name: 'SIDE SQUATS', sub: 'lateral squat', clip: 'IMG_6835_s', src: 3.95, mot: 'POWER!', me: '⚡',     // raw 4:20.9
      ben: 'kuatkan <b>inner thigh &amp; hip</b>, stabilkan lutut' },
    { part: 1, name: 'ATG SPLIT SQUATS', sub: 'knee over toes', clip: 'IMG_6833', src: 98.0, mot: 'GO DEEP!', me: '🔥',
      ben: '<b>lutut &amp; tendon</b> kuat sampai posisi paling dalam' },
    { part: 1, name: 'SINGLE-LEG SQUATS', sub: 'satu kaki, tumit lagi satu cecah', clip: 'IMG_6835_d', src: 0.65, mot: 'BALANCE!', me: '🎯',   // raw 0:41.65, her steadiest rep
      ben: 'latih <b>kawalan lutut</b>, tak masuk ke dalam' },
    { part: 1, name: 'SINGLE-LEG RDL', sub: 'tanpa berat, fokus stability', clip: 'IMG_6834', src: 20.9, mot: 'FOCUS!', me: '🧠',
      ben: 'kuatkan <b>hamstring &amp; glutes</b>, balance lebih baik' },
    { part: 2, name: 'SOLEUS RAISES', sub: 'lutut bengkok, angkat tumit', clip: 'IMG_6836_a', src: 3.4, mot: '', me: '',
      ben: 'kuatkan <b>soleus</b>, betis tahan hentakan masa lari' },
    { part: 2, name: 'WALL SIT + CALF RAISE', sub: 'sandar tiang, angkat tumit', clip: 'IMG_6836_b', src: 1.6, mot: 'HOLD IT!', me: '💪',
      ben: '<b>quads &amp; betis</b> kuat serentak, tanpa hentakan' },
    { part: 2, name: 'WALL SIT + LIFT', sub: 'angkat kaki selang-seli', clip: 'IMG_6836_a', src: 27.0, mot: 'ALMOST THERE!', me: '⚡',
      ben: '<b>quads</b> makin kuat + latih <b>core</b> stabil' },
    { part: 2, name: 'REVERSE NORDICS', sub: 'melutut, condong ke belakang', clip: 'IMG_6836_c', src: 1.0, mot: 'LAST ONE!', me: '🏆',
      ben: 'kuatkan &amp; regangkan <b>quads</b> sekaligus' },
  ],
  purpose: ['kuatkan <b>quads, glutes</b> &amp; <b>balance</b>', '<b>betis &amp; quads</b> kuat, tanpa hentakan'],
  thumbs: { clip: 'IMG_6835_g', at: 1.7 },          // her thumbs-up (proxy time) lands on 'LUTUT HAPPY'; the shot runs to 'LARI PUN HAPPY'
  endClip: 'IMG_6836_e', endSrc: 0.3,             // raw 204.9: walks from the pole, then stands facing the camera (head below the titles)
  vo: {
    sl1: 0.94, meh: 1.99, rec: 3.17, sl2: 4.91, berk: 6.0, eqp: 6.6,     // 'sakit', 'Meh I spill', 'recovery', 'paling', 'berkesan', 'tak guna'
    hk: 8.78, tl: [9.77, 12.5], x8: 15.04,                                // 'Ada 2 part', 'Part 1', 'Part 2', 'buat 8 kali'
    ex: [16.5, 18.39, 19.76, 21.08, 22.87, 24.74, 26.64, 29.38, 31.7, 33.63],   // 'Part 1, squats', each name, 'part 2'
    end: 35.28, cl2: 36.43, cl3: 37.17, cta: 38.38, sf: 39.33, nmt: 40.38, vend: 41.85, total: 43.4,
  },
  knee: [603, 1374],                              // her raised knee on 'sakit' in IMG_6833_inc (the 1.4x hook crop)
  // her box per move in the full frame [x0, y0 (top of head), x1] (person matte, tools/person_box.py): stickers sit above her head
  box: [[580, 1110, 853], [538, 1187, 759], [259, 1072, 632], [500, 1283, 727], [430, 1099, 833], [526, 1128, 783],
        [491, 782, 797], [475, 956, 825], [346, 921, 775], [542, 1109, 1028]],
  icons: {}, words: [],
};
