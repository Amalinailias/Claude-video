// Video 13 — Route Bando (JB's iconic night run). Pre-voiceover preview: the script's words are timed at a natural pace
// (gen_data.py -> data_words.js) so she can record her voiceover to it; everything is re-timed to her voice afterwards.
// clip / src = proxy + in-point (s, = raw time: proxies are full-length, full frame, 30 fps). IMG_7268 is landscape: a squeezed
// proxy (IMG_7268_sq) shown as a 16:9 card on its own blurred fill (IMG_7268_bg).
// map: her Route Bando map (crop 236,207-1020,622 of her picture, 784x415): her yellow line and km markers are in the image;
// path = the route in running order (orig picture px): start -> seafront -> up the zoo road -> down Jalan Ayer Molek (inner) -> centre JB
// corner -> up the outer road (JOTIC / Tabung Haji) -> back over the top -> down the zoo road -> seafront -> finish (red dot).
window.DATA = {
  map: {
    img: 'assets/bando_map.jpg', ox: 236, oy: 207, w: 784, h: 415,
    path: [[274.5, 394], [279.5, 415], [274.5, 437.5], [357, 460], [433, 480], [492, 500], [543.5, 522.5], [577, 537.5], [604.5, 550],
      [617, 515], [619.5, 455], [628, 388.5], [647, 340], [672, 315], [690.5, 296.5], [714.5, 275], [734.5, 255],
      [782, 300], [832, 350], [859.5, 390], [867, 430], [878.5, 483.5], [887, 550], [944.5, 545],
      [922, 495], [902, 415], [882, 370], [851, 339], [824, 330], [782, 300], [734.5, 255],
      [714.5, 275], [690.5, 296.5], [672, 315], [647, 340], [628, 388.5], [619.5, 455], [617, 515], [604.5, 550], [577, 537.5],
      [543.5, 522.5], [492, 500], [433, 480], [357, 460], [274.5, 437.5], [279.5, 415], [284.5, 370]],
    km: [[6, 543.5, 522.5], [14, 690.5, 296.5], [21, 878.5, 483.5], [27, 851, 339], [35, 628, 388.5], [42, 433, 480]],   // [path node, x, y]
    node: { start: 0, hosp: 3, masjid: 5, zoo: 10, km2: 14, top: 16, km3: 21, corner: 23, km4: 27, top2: 30, zoo2: 36, fin: 46 },
  },
  strava: { img: 'assets/strava.jpg', w: 1206, h: 747, exit: [1040, 510] },   // her Strava screenshot; the line leaves it on the right (extra km)
  icons: {}, words: [],
};
