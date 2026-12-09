  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free; no background song (as video 9):
  // happy 'surprise' clings, sparkles, chimes and little tunes; loud shock on the reveal; a rising level-up on every route stop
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
  // ---- S1 a runner's Threads post: notif, marker strokes cling up a scale, elevation sticker
  q(S1 + 0.18, 'twinkle', -15); q(S1 + 0.26, 'notif', -12); q(S1 + 0.28, 'whoosh_up', -18);                     // the Threads post springs up
  [[S1 + 0.85, 0], [WS(24) - 0.12, 2], [WS(27) - 0.12, 4]].forEach(([x, k]) => { q(x, 'swipe', -18); q(x + 0.02, 'cling' + k, -13); });   // marker strokes
  q(WS(27) + 0.08, 'pop', -14);                                                      // elevation sticker
  q(WS(27) - 0.05, 'whistle_up', -17);
  // ---- S2 tenang / sunyi / Istana / gelap
  q(S2 - 0.08, 'whoosh', -16); q(WS(31) - 0.1, 'pop', -15); q(WS(31) - 0.08, 'cling1', -14); q(WS(34) - 0.08, 'twinkle', -13);
  q(WS(41) - 0.1, 'pop', -15); q(WS(41) - 0.06, 'chime2', -13); q(WS(45) - 0.08, 'sparkle_down', -12);
  // ---- S3 START + the route card (a rising level-up on every stop)
  q(S3 - 0.08, 'whoosh_long', -15); q(WS(51) - 0.1, 'stamp_sm', -11); q(WS(51) - 0.06, 'whistle_up', -12);
  STOP.forEach((x, i) => q(x - 0.24, 'part' + (i + 1), -7));
  q(WS(58) - 0.08, 'cling3', -16);
  q(WS(70) - 0.12, 'skid', -15); q(WS(70) - 0.1, 'boing', -13); q(WS(74) - 0.05, 'pop_lo', -15);   // jaga traffic!
  // ---- S4 naik bukit -> landai
  q(S4 - 0.05, 'whoosh', -16); q(WS(82) - 0.1, 'swipe', -16); q(WS(85) - 0.05, 'whistle_up', -12); q(WS(91) - 0.1, 'chime2', -13);
  // ---- S5 pagar Istana, laluan pelari
  q(S5 - 0.05, 'whoosh', -15); q(WS(104) - 0.1, 'pop', -14); q(WS(104) - 0.08, 'cling4', -13);
  // ---- S6 jangan lari seorang diri: ✕ solo, ✓ kawan, ✓ pacer
  q(S6 - 0.08, 'whoosh_down', -15); q(WS(119) - 0.12, 'pop_lo', -12); q(WS(119) - 0.1, 'tick', -12);
  q(WS(123) - 0.06, 'cling2', -12); q(WS(126) - 0.1, 'boing', -14); q(WS(126) - 0.06, 'twinkle', -15);
  q(WS(131) - 0.15, 'pop', -13); q(WS(131) - 0.02, 'cling5', -12);
  // ---- S7 YEAY!! dah sampai: Laman Mahkota, Royal Crown Arch
  q(WS(133) - 0.08, 'tada', -7); q(WS(133) - 0.06, 'clap2', -14); q(WS(133), 'sparkle_up', -12);
  q(WS(135) - 0.08, 'whoosh', -16); q(WS(140) - 0.08, 'impact_soft', -14);
  q(WS(147) - 0.12, 'harp_gliss', -11); q(WS(148) - 0.02, 'twinkle', -12); q(WS(150) - 0.08, 'chime2', -14); q(WS(150), 'wind_chime', -15);
  // ---- S8 cukupkan 8 km, patah balik, SETTLED!
  q(S8 - 0.05, 'swipe', -15); q(WS(157) - 0.1, 'counter', -16); q(WS(159) + 0.15, 'ding', -12); q(WS(159) + 0.2, 'cling6', -14);
  q(WS(160) - 0.12, 'whoosh', -15); q(WS(160) - 0.08, 'boing', -15);
  q(WS(168) - 0.06, 'stamp', -9); q(WS(168) - 0.02, 'tada', -8); q(WS(170) - 0.02, 'clap2', -14); q(WS(170), 'sparkle_up', -12);
  // ---- S9 CTA: Route Kucing (meow) vs Route Crown, comment, happy outro tune
  q(S9 - 0.1, 'whoosh_long', -15); q(WS(173) - 0.1, 'pop', -14); q(WS(178) - 0.05, 'cling1', -15);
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
