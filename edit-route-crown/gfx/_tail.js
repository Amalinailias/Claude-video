  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free; no background song (as video 9).
  // Video 10 'make it entertaining': sounds that act out the words — hearts on LOVE, running feet, shh + crickets on 'sunyi',
  // a royal fanfare on every 'Istana' (running gag), lights-off click + owl on 'gelap', a car + horn on 'traffic', slide whistle
  // up the hill / down to 'landai', km blips as the dot passes each marker, dun-dun-DUNNN on 'seorang diri', coach whistle on
  // 'pacer', a drum roll into 8 km, tape rewind on 'patah balik', tick-tock on 'mana best?'. 'name:arg' sets a sound's length.
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g + 2]);
  // ---- HOOK
  q(0.0, 'whoosh_up', -17); q(0.05, 'pop', -13); q(0.12, 'bass_hit', -14); q(WS(4) - 0.04, 'ding', -14); q(WS(4) + 0.05, 'twinkle', -15);
  q(HF - 0.06, 'whoosh', -16); q(WS(5) - 0.08, 'pop', -12); q(WS(5) - 0.05, 'cling2', -16); q(WS(8) - 0.08, 'pop_lo', -15);
  q(WS(10) - 0.08, 'impact_soft', -12); q(WS(10) - 0.06, 'sparkle_up', -11);
  q(R0 - 0.42, 'shock_big', -1); q(R0, 'impact', -9); q(R0 + 0.02, 'glitch', -16);            // REVEAL: Route CROWN!
  q(WS(13) - 0.04, 'boom', -6); q(WS(13) - 0.02, 'clap2', -14); q(WS(13) + 0.08, 'harp_gliss', -13); q(WS(13) + 0.3, 'tada', -9);   // the crown drops on: ta-da!
  q(S1 - 0.18, 'whoosh_long', -14);
  // ---- S1 a runner's Threads post: LOVE (hearts float up), notif, marker strokes cling up a scale, elevation sticker
  q(S1 + 0.18, 'heart', -11); q(S1 + 0.26, 'notif', -13); q(S1 + 0.28, 'whoosh_up', -18); q(S1 + 0.55, 'twinkle', -19);
  [[S1 + 0.85, 0], [WS(24) - 0.12, 2], [WS(27) - 0.12, 4]].forEach(([x, k]) => { q(x, 'swipe', -18); q(x + 0.02, 'cling' + k, -13); });   // marker strokes
  q(WS(21) - 0.04, 'footsteps:1.3', -21);                                            // 'endurance': running feet
  q(WS(27) - 0.05, 'whistle_up', -17); q(WS(27) + 0.08, 'pop', -14);                // hilly ↗ / elevation sticker
  // ---- S2 tenang (chimes) / sunyi (shh + crickets) / Istana (fanfare) / gelap (lights off + owl)
  q(S2 - 0.08, 'whoosh', -16);
  q(WS(31) - 0.1, 'pop', -15); q(WS(31) - 0.04, 'wind_chime', -16);
  q(WS(34) - 0.1, 'pop', -16); q(WS(34) - 0.04, 'shh', -14); q(WS(34) + 0.25, 'crickets:4.6', -22);
  q(WS(41) - 0.1, 'pop', -15); q(WS(41) - 0.04, 'fanfare', -15);
  q(WS(45) - 0.1, 'pop', -16); q(WS(46) - 0.02, 'light_switch', -10); q(WS(46) + 0.12, 'owl', -19);
  // ---- S3 START + the route card (a rising level-up on every stop), feet along the coast road, km blips, traffic!
  q(S3 - 0.08, 'whoosh_long', -15); q(WS(51) - 0.1, 'stamp_sm', -11); q(WS(51) - 0.06, 'whistle_up', -12);
  STOP.forEach((x, i) => q(x - 0.24, 'part' + (i + 1), -7));
  q(WS(56) - 0.05, 'footsteps', -18);                                                // ikut susur jalan
  Object.entries(KMX).forEach(([k, x]) => { if (k >= 3) q(x - 0.03, 'cling' + (k - 1), -16); });   // dot passes km 3..7: a rising scale (km 1/2 land on the hill level-up + slide whistle)
  q(WS(70) - 0.12, 'skid', -17); q(WS(70) - 0.08, 'pop', -15);                       // Jaga traffic! sticker
  q(WS(74) - 0.75, 'car_by', -14); q(WS(74) - 0.02, 'horn', -15);                    // 🚗💨 drives past: beep beep
  // ---- S4 endurance (heart pounding), naik bukit (slide up), landai (slide down)
  q(S4 - 0.05, 'whoosh', -16); q(WS(82) - 0.1, 'swipe', -16); q(WS(82) - 0.02, 'heartbeat', -13); q(WS(82) + 0.5, 'heartbeat', -14);
  q(WS(85) - 0.05, 'whistle_up', -12); q(WS(91) - 0.12, 'whistle_down', -11);
  // ---- S5 teruskan larian (feet), pagar Istana (fanfare), laluan pelari
  q(S5 - 0.05, 'whoosh', -15); q(WS(93) - 0.05, 'footsteps', -18); q(WS(99) - 0.04, 'fanfare', -16);
  q(WS(104) - 0.1, 'pop', -14); q(WS(104) - 0.08, 'ding', -14); q(WS(108) - 0.35, 'whoosh_up', -19);
  // ---- S6 sunyi dan gelap (crickets, click) — jangan lari seorang diri (dun dun DUNNN) — ✓ kawan, ✓ pacer (coach whistle)
  q(S6 - 0.08, 'whoosh_down', -15); q(WS(113) - 0.05, 'crickets:2.4', -22); q(WS(115) - 0.02, 'light_switch', -11);
  q(WS(119) - 0.12, 'pop_lo', -13); q(WS(120) - 0.25, 'dun_dun', -12);
  q(WS(123) - 0.06, 'cling2', -12); q(WS(126) - 0.1, 'boing', -14); q(WS(126) - 0.06, 'twinkle', -15);
  q(WS(131) - 0.15, 'pop', -13); q(WS(131) - 0.02, 'cling5', -13); q(WS(132) + 0.06, 'coach_whistle', -15);
  // ---- S7 YEAY!! dah sampai (cheers): Laman Mahkota Istana Bukit Serene (fanfare), Royal Crown Arch (snap!)
  q(WS(133) - 0.08, 'tada', -7); q(WS(133) - 0.06, 'clap2', -14); q(WS(133), 'sparkle_up', -12); q(WS(133) + 0.12, 'applause', -18);
  q(WS(135) - 0.08, 'whoosh', -16); q(WS(140) - 0.08, 'impact_soft', -15); q(WS(140) - 0.04, 'fanfare', -14);
  q(WS(147) - 0.12, 'harp_gliss', -11); q(WS(148) - 0.02, 'twinkle', -12); q(WS(149) + 0.12, 'shutter', -12);
  q(WS(150) - 0.08, 'chime2', -14); q(WS(150), 'wind_chime', -16);
  // ---- S8 drum roll into 8 km, patah balik (rewind), km blips home, SETTLED!
  q(S8 - 0.05, 'swipe', -15);
  q(WS(157) - 0.05, 'drumroll:' + (WS(159) + 0.2 - (WS(157) - 0.05)).toFixed(2), -14); q(WS(159) + 0.15, 'ding', -13);
  q(WS(160) - 0.06, 'rewind', -13);
  q(WS(168) - 0.06, 'stamp', -9); q(WS(168) - 0.02, 'tada', -8); q(WS(170) - 0.02, 'clap2', -14); q(WS(170), 'sparkle_up', -12);
  // ---- S9 CTA: mana best? (tick-tock), Route Kucing (meow) vs Route Crown, comment, happy outro tune
  q(S9 - 0.1, 'whoosh_long', -15); q(WS(173) - 0.1, 'pop', -14); q(WS(178) - 0.05, 'tick_tock:1.0', -15);
  q(WS(181) - 0.1, 'meow', -14); q(WS(184) - 0.1, 'cling5', -12); q(WS(184) - 0.05, 'twinkle', -14);
  q(WS(185) - 0.12, 'notif', -12); q(WS(188) + 0.1, 'pop', -12); q(WS(188) + 0.13, 'clap2', -16); q(WS(188) + 0.2, 'jingle_end', -9); q(D.endStart - 0.05, 'applause', -22);
  window.CUES = C;
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
    renderCaps(t);
    const cap = $('cap');
    cap.classList.toggle('map', (t >= S3 && t < S6) || (t >= S8 + 2.1 && t < WS(168) - 0.06));   // map scenes: captions below the map
    if (t < HF || (t >= R0 - 0.02 && t < P1 - 0.05)) cap.style.display = 'none';   // the big statement / reveal title say it; no caption in the 2 s pause
  };
  window.READY = document.fonts.ready.then(() => true);
})();
