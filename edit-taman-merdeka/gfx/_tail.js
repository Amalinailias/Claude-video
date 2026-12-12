  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free; no background song (same style as video 10).
  // Sounds that act out the words: people popping in, 'jangan terkejut' shock, glow-up sparkle, footsteps on the walkway,
  // count 1-2 on the two routes, a cling per repeat lap, step 1-2-3 on the three cafes, cold air on 'sejuk ber-aircond',
  // teacup clinks on 'British', sizzle on shawarma, a zipline whizz + ka-ching on 'harga berpatutan', weight clanks,
  // a ball kick + coach whistle, pigeon coos + wings, hearts on 'tersayang'. 'name:arg' sets a sound's length.
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g + 2]);
  // ---- HOOK
  q(0.0, 'whoosh_up', -17); q(0.05, 'pop', -13); q(0.12, 'bass_hit', -14); q(WS(4) - 0.04, 'ding', -14); q(WS(4) + 0.05, 'twinkle', -15);
  q(HF - 0.06, 'whoosh', -16); q(WS(5) - 0.08, 'pop', -12); q(WS(6) - 0.02, 'shh', -20); q(WS(8) - 0.08, 'pop_lo', -15);
  q(WS(10) - 0.08, 'impact_soft', -12); q(WS(10) - 0.06, 'sparkle_up', -11); q(WS(11) - 0.08, 'pop', -14); q(WS(12) - 0.08, 'footsteps:0.9', -21);
  q(R0 - 0.42, 'shock_big', -1); q(R0, 'impact', -9); q(R0 + 0.02, 'glitch', -16);            // REVEAL: Route TAMAN MERDEKA!
  q(WS(16) - 0.06, 'impact_soft', -10); q(WS(16) + 0.05, 'boing', -16);                       // the tree pops up
  q(WS(17) - 0.04, 'boom', -6); q(WS(17) - 0.02, 'clap2', -14); q(WS(17) + 0.08, 'harp_gliss', -13); q(WS(17) + 0.3, 'tada', -9);
  q(S2 - 0.2, 'whoosh_long', -14);
  // ---- S2 semua lapisan masyarakat (a rising scale as the people pop in), jangan terkejut!, glow up
  q(S2 + 0.05, 'swipe', -16);
  PPL.forEach((_, i) => q(ppT(i) - 0.05, 'cling' + Math.min(6, i), -19));
  q(WS(26) - 0.12, 'shock', -13); q(WS(26) - 0.05, 'pop_lo', -14);
  q(WS(34) - 0.1, 'sparkle_up', -11); q(WS(34) - 0.05, 'shimmer', -16); q(WS(36) - 0.1, 'ding', -14);
  // ---- S3 FIRST (level-up), entrance, footsteps along the walkway
  q(S3 - 0.08, 'whoosh', -15); q(WS(37) - 0.06, 'step1', -8); q(WS(41) - 0.08, 'pop', -14);
  q(WS(45) - 0.1, 'pop', -15); q(WS(45) - 0.05, 'footsteps:1.4', -21);
  // ---- S4 two kinds of route: count 1 (larian) / 2 (santai)
  q(S4 - 0.05, 'whoosh_long', -15); q(WS(51) - 0.06, 'swipe', -17);
  q(WS(54) - 0.1, 'count1', -10); q(WS(60) - 0.05, 'footsteps:1.0', -22); q(WS(63) - 0.1, 'count2', -10); q(WS(68) - 0.04, 'wind_chime', -18);
  // ---- S5 map: the line draws (riser), 1 km lebih, repeat laps (a rising cling per lap)
  q(S5 - 0.08, 'whoosh_long', -14); q(S5 + 0.15, 'stamp_sm', -14);
  q(LD0, 'riser_short', -19); q(WS(82) - 0.1, 'pop', -13); q(WS(82) - 0.05, 'ding', -14);
  LAPS.forEach((x, k) => { q(x - 0.05, 'cling' + (2 + 2 * k), -13); q(x - 0.06, 'swipe', -20); });
  // ---- S6 route santai: 3 cafes (count 1-2-3 on '3 cafe'), step 1-2-3 on Satu / Kedua / ketiga, and the gags
  q(S6 - 0.08, 'whoosh', -15); q(WS(96) - 0.04, 'wind_chime', -19);
  [0, 1, 2].forEach(i => q(WS(101) - 0.12 + 0.15 * i, 'count' + (i + 1), -12));
  CAFE.forEach((x, i) => q(x - 0.06, 'step' + (i + 1), -9));
  q(WS(110) - 0.08, 'aircon', -14); q(WS(110) - 0.1, 'pop', -16);                            // sejuk ber-aircond: cold air + ice sparkle
  q(WS(120) - 0.1, 'pop', -15); q(WS(120) - 0.05, 'heart', -15); q(WS(121) - 0.08, 'wind_chime', -18);
  q(WS(129) - 0.1, 'pop', -14); q(WS(130) - 0.02, 'teacup', -11);                           // ala-ala British: spoon on a teacup
  q(WS(134) - 0.1, 'pop', -16); q(WS(134) - 0.04, 'harp_gliss', -16);
  q(WS(140) - 0.1, 'notif2', -14);                                                          // baru buka!
  q(WS(146) - 0.1, 'pop', -14); q(WS(146) - 0.02, 'sizzle', -15);                           // shawarma sizzle
  q(WS(154) - 0.1, 'pop', -15); q(WS(156) - 0.02, 'clap2', -16);                            // hangout with friends
  // ---- S7 zipline (whizz + wheee), harga berpatutan (ka-ching)
  q(S7 - 0.08, 'whoosh_long', -15); q(WS(159) - 0.05, 'footsteps:1.0', -22);
  q(WS(166) - 0.15, 'zipline:1.25', -12); q(WS(166) + 0.1, 'whistle_down', -16);
  q(WS(171) - 0.12, 'swipe', -18); q(WS(173) - 0.04, 'chaching', -13);
  // ---- simple gym (clank), kids (boing + twinkle), padang (kick + bounce, coach whistle)
  q(GY - 0.05, 'whoosh', -16); q(WS(176) - 0.1, 'pop', -13); q(WS(177) - 0.02, 'clank', -14);
  q(WS(182) - 0.1, 'boing', -15); q(WS(184) - 0.1, 'pop', -15); q(WS(185) - 0.02, 'clank', -16);
  q(KD - 0.05, 'whoosh', -16); q(WS(194) - 0.1, 'whistle_up', -15); q(WS(194) + 0.05, 'twinkle', -15);
  q(PD - 0.05, 'swipe', -16); q(WS(199) - 0.1, 'impact_soft', -12); q(WS(199) - 0.05, 'whoosh_up', -18);
  q(WS(207) - 0.1, 'kick', -11); q(WS(208) + 0.2, 'coach_whistle', -17);
  // ---- roundabout: pigeons coo, wings flap; bagi makan
  q(MP - 0.08, 'whoosh_long', -15); q(WS(217) - 0.1, 'pop', -15);
  q(WS(223) - 0.1, 'pop', -14); q(WS(224) - 0.05, 'flutter:1.1', -14); q(WS(224) + 0.25, 'coo', -12);
  q(WS(227) - 0.1, 'pop', -15); q(WS(228) + 0.05, 'coo', -15);
  // ---- back to the entrance (footsteps), Gimnasium Maju Johor
  q(BK - 0.05, 'whoosh', -16); q(WS(231) - 0.05, 'footsteps:1.5', -21); q(WS(233) - 0.1, 'pop', -15);
  q(GM - 0.05, 'swipe', -16); q(WS(242) - 0.1, 'pop', -13); q(WS(243) - 0.02, 'clank', -17);
  // ---- And yup! the whole route drawn, FINISH stamp
  q(YP - 0.08, 'whoosh_long', -14); q(YD0, 'riser_short', -18); q(WS(253) - 0.05, 'stamp', -9); q(WS(253) - 0.02, 'tada', -8);
  q(WS(254), 'clap2', -15); q(WS(254) + 0.05, 'sparkle_up', -13); q(YD1 + 0.1, 'ding', -15);
  // ---- simple, santai (ding, ding), with tersayang (hearts)
  q(SS - 0.05, 'whoosh', -16); q(WS(255) - 0.1, 'cling2', -13); q(WS(256) - 0.1, 'cling4', -13);
  q(WS(259) - 0.1, 'pop', -14); q(WS(262) - 0.1, 'heart', -12);
  // ---- CTA: ramai ke? family pops, comment, happy outro tune
  q(CT - 0.1, 'whoosh_long', -15); q(CT + 0.05, 'pop', -14); q(WS(266) - 0.05, 'tick_tock:1.0', -18);
  [0, 1, 2, 3, 4].forEach(i => q(WS(269) - 0.12 + 0.07 * i, 'blip', -20));
  q(WS(276) - 0.12, 'notif', -12); q(WS(278) + 0.1, 'pop', -12); q(WS(278) + 0.13, 'clap2', -16); q(WS(278) + 0.2, 'jingle_end', -9); q(D.endStart - 0.05, 'applause', -22);
  window.CUES = C;
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
    renderCaps(t);
    const cap = $('cap');
    cap.classList.toggle('map', (t >= S5 && t < S6) || (t >= YP && t < SS));   // map scenes: captions below the map
    cap.classList.toggle('low', false);
    cap.classList.toggle('mid', t >= C1 - 0.3 && t < S7 - 0.1);                   // cafe card sits at the bottom: captions above it
    if (t < HF || (t >= R0 - 0.02 && t < S2 - 0.05)) cap.style.display = 'none';   // the big statement / reveal title say it
  };
  window.READY = document.fonts.ready.then(() => true);
})();
