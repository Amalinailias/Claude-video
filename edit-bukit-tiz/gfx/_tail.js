  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g + 2]);
  // ---- HOOK
  q(0.0, 'whoosh_up', -17); q(0.05, 'pop', -13); q(0.12, 'bass_hit', -14);
  q(W(3) - 0.06, 'pop', -12); q(W(4) - 0.02, 'glass', -17);                 // 💔 putus cinta
  q(W(5) - 0.06, 'pop', -12); q(W(5) + 0.02, 'whoosh_down', -16);           // 😵 tercedok
  q(W(10) - 0.08, 'swipe', -15); q(W(10) - 0.05, 'pop', -13);               // 🏃‍♀️ running
  q(W(15) - 0.06, 'shimmer', -16); q(W(16) - 0.04, 'ding', -14);            // TRAIL RUN ?
  q(W(17) - 0.1, 'whoosh', -16); q(W(18) - 0.08, 'pop', -12); q(W(20) - 0.08, 'pop_lo', -15);
  const R0 = W(22) - 0.06;                                                    // REVEAL: Route ABANG SADO!
  q(R0 - 0.42, 'shock_big', -1); q(R0, 'impact', -9); q(R0 + 0.02, 'glitch', -16);
  q(W(23) - 0.08, 'pop', -11); q(W(24) - 0.04, 'boom', -6); q(W(24) - 0.02, 'clap2', -14);
  q(S1 - 0.18, 'whoosh_long', -14);
  // ---- S1/S2 map
  q(W(27) - 0.08, 'pop', -13); q(W(29) - 0.08, 'pop_lo', -15); q(S1 + 0.3, 'counter', -18); q(W(32) + 0.3, 'ding', -13);
  q(S2 - 0.1, 'whoosh', -17); q(W(35) - 0.08, 'stamp_sm', -12); q(W(38) - 0.08, 'pop_lo', -16); q(W(39) - 0.06, 'pop', -14);
  q(W(42) - 0.08, 'pop', -13); q(W(42) - 0.05, 'shimmer', -18);
  // ---- S3 directions, S4 daki, S5 boulder
  q(S3 - 0.05, 'swipe', -15); [W(50), W(57), W(61), W(68)].forEach((x, i) => { q(x - 0.1, 'tick', -14); if (i === 3) q(x - 0.05, 'ding', -17); });
  q(S4 - 0.08, 'whoosh_up', -14); q(W(73) - 0.1, 'impact_soft', -11);
  q(S5 - 0.05, 'whoosh', -17); q(W(83) - 0.12, 'pop', -12); q(W(87) - 0.08, 'stamp', -9);
  // ---- S6 many routes -> GPX
  q(S6 - 0.05, 'whoosh', -16); q(W(92) - 0.08, 'pop_lo', -15); q(W(94) - 0.1, 'pop', -13); [0, 1, 2, 3].forEach(i => q(W(95) + 0.12 * i, 'blip', -19));
  q(W(96), 'whoosh_up', -18); q(W(99) - 0.15, 'whoosh', -15); q(W(102) - 0.05, 'notif', -13); q(W(103) - 0.05, 'counter', -18); q(W(105), 'ding', -15);
  q(W(106) - 0.08, 'stamp', -8); q(W(106) - 0.05, 'shimmer', -17);
  // ---- S7 Puncak Lunchu, S8 lake
  q(S7 - 0.1, 'whoosh_long', -15); q(W(113) - 0.08, 'pop_lo', -15); q(W(114) - 0.08, 'impact_soft', -13); q(W(114) - 0.05, 'shimmer', -15);
  q(W(120) - 0.08, 'pop', -13); q(W(121) - 0.05, 'shimmer', -18); q(W(127) - 0.08, 'pop_lo', -15); q(W(131) - 0.1, 'swipe', -17); q(W(135), 'ding', -17);
  // ---- S9 remember this: 1-2-3 overview
  q(S9 - 0.05, 'whoosh', -15); q(W(136) - 0.08, 'pop', -12);
  [0, 1, 2].forEach(i => q(W(142) - 0.1 + 0.3 * i, 'count' + (i + 1), -8));
  // ---- S10-S12 steps: rising level-up landing on 'pertama' / 'kedua' / the third place
  q(S10 - 0.08, 'whoosh', -19); q(W(147) - 0.22 - 0.02, 'step1', -6);
  q(W(164) - 0.1, 'pop', -15); q(W(167) - 0.1, 'pop', -15);
  q(S11 - 0.08, 'whoosh', -19); q(W(171) - 0.22 - 0.02, 'step2', -6);
  q(W(181) - 0.1, 'pop', -14); q(W(183) - 0.1, 'pop_lo', -14); q(W(190) - 0.1, 'shimmer', -17);
  q(S12 - 0.08, 'whoosh', -19); q(W(196) - 0.22 - 0.02, 'step3', -6); q(W(206) - 0.1, 'pop', -15);
  // ---- S13 pesanan (music stops on 'So,' and comes back on 'make sure')
  q(S13 - 0.02, 'whoosh_down', -15); q(S13 + 0.12, 'pop_lo', -14);
  [W(216), W(225), W(237)].forEach(x => { q(x, 'tick', -13); q(x + 0.03, 'ding', -18); });
  q(W(244), 'stamp_sm', -9); q(W(244) + 0.02, 'pop_lo', -12); q(W(252) - 0.1, 'skid', -15); q(W(252) - 0.05, 'pop', -13);
  // ---- S14 CTA
  q(S14 - 0.1, 'whoosh_long', -15); q(W(257) - 0.05, 'pop', -14); q(W(258) - 0.05, 'pop', -14);
  q(S14b - 0.08, 'whoosh', -16); q(W(264) - 0.12, 'notif', -12); q(WL(3) - 0.08, 'pop_lo', -15);
  q(WL(0) + 0.15, 'pop', -12); q(WL(0) + 0.18, 'clap2', -16); q(D.endStart - 0.05, 'applause', -21);
  window.CUES = C;
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
    renderCaps(t);
    const cap = $('cap');
    cap.classList.toggle('low', t < S1);
    cap.classList.toggle('gm', t >= S2 - 0.05 && t < S3 - 0.05);                  // start point: under the Google Maps card                                          // hook: under the emotion stickers
    if ((t >= W(22) - 0.08 && t < S1) || (t >= S6 - 0.05 && t < W(99) - 0.1)) cap.style.display = 'none';   // the big titles say it
  };
  window.READY = document.fonts.ready.then(() => true);
})();
