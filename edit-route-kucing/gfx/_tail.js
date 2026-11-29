  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g + 2]);
  // ---- HOOK
  q(0.0, 'whoosh_up', -17);
  q(0.0, 'impact_soft', -12); q(0.1, 'pop', -13); q(0.2, 'bass_hit', -14); q(W(4) - 0.06, 'blip', -13); q(W(4) - 0.02, 'pop_lo', -15);
  q(H2 - 0.04, 'whoosh', -16); q(W(7) - 0.08, 'pop', -12); q(W(7) - 0.06, 'shimmer', -18);
  q(W(8) - 0.06, 'pop', -16); q(W(10) - 0.08, 'impact', -12); q(W(10) - 0.06, 'shimmer', -15); q(W(10) - 0.05, 'clap2', -18);
  q(H3 - 0.35, 'riser_short', -15); q(H3, 'bass_hit', -10); q(H3 + 0.03, 'whoosh_long', -15);
  q(W(12) - 0.1, 'impact', -11); q(W(12) - 0.02, 'meow', -6);
  q(H4 - 0.04, 'whoosh', -15); q(W(16) - 0.08, 'pop', -13); q(W(16) - 0.05, 'ding', -18);
  q(W(18) - 0.12, 'swipe', -15); q(W(18) + 0.12, 'meow_lo', -10);
  q(W(20) - 0.06, 'impact_soft', -11); q(W(20) - 0.08, 'whoosh', -17);
  q(W(22) - 0.12, 'swipe', -15); q(W(24) - 0.05, 'pop', -12); q(W(24) + 0.05, 'meow_hi', -8); q(W(24) + 0.02, 'shimmer', -15);
  q(HK_END - 0.12, 'whoosh_long', -13);
  // ---- BODY
  q(W(32) - 0.08, 'pop', -15); q(W(37) - 0.08, 'pop', -15); q(W(40) - 0.08, 'pop', -15); q(W(40) - 0.05, 'ding', -19);
  q(S2 - 0.05, 'whoosh', -16); q(S2 + 0.05, 'meow_lo', -14); q(S2 + 0.18, 'meow_hi', -14); q(W(45) - 0.15, 'counter', -17); q(W(45) + 0.45, 'ding', -15); q(W(47) - 0.1, 'shimmer', -18);
  q(S3 - 0.05, 'swipe', -17); q(W(52) - 0.1, 'pop', -13); q(W(54) - 0.08, 'shimmer', -18); q(W(56) - 0.08, 'pop_lo', -18);
  q(S4 - 0.05, 'whoosh', -15); q(S4 + 0.1, 'pop', -16); q(W(72) - 0.12, 'pop', -14); q(W(72) - 0.1, 'ding', -18); q(W(78) - 0.12, 'pop', -14); q(W(78) - 0.1, 'ding', -17);
  q(S5, 'whoosh_long', -15); q(W(84) - 0.12, 'impact_soft', -15);
  [0, 1, 2].forEach(i => q(W(84) - 0.15 + 0.12 * i, 'count' + (i + 1), -9));
  q(S5h - 0.05, 'whoosh', -18); q(W(87) - 0.24, 'step1', -7);
  q(S5h2 - 0.05, 'whoosh', -18); q(W(90) - 0.24, 'step2', -7);
  q(S5h3 - 0.05, 'whoosh', -18); q(W(97) - 0.24, 'step3', -7); q(W(104) - 0.1, 'pop', -16);
  // trauma: music stops dead, record scratch, shocked boom, heartbeat
  q(S6 - 0.02, 'scratch', -10); q(W(109) - 0.06, 'shock', -9); q(W(109) - 0.05, 'boom', -9); q(W(109) - 0.04, 'glitch', -17);
  q(W(109) + 0.25, 'heartbeat', -9); q(W(112) - 0.05, 'heartbeat', -9); q(W(110), 'pop_lo', -18); q(W(111), 'pop_lo', -18);
  q(S7 - 0.05, 'whoosh', -15); q(S7 + 0.25, 'pop', -16); q(W(119) - 0.02, 'meow', -13); q(W(122) - 0.1, 'whoosh_down', -14); q(W(126) - 0.1, 'pop', -14);
  q(S7b - 0.02, 'whoosh_down', -16); q(W(133) - 0.08, 'pop_lo', -15);
  q(S7c - 0.05, 'swipe', -18); q(W(141) - 0.1, 'pop', -15);
  q(S7d - 0.05, 'swipe', -18); q(W(150) - 0.1, 'pop', -15); [0, 1, 2, 3].forEach(k => q(W(150) + 0.5 * k, 'blip', -19));
  q(S8 - 0.05, 'whoosh', -15); q(S8 + 0.12, 'meow_hi', -11); q(W(159) - 0.1, 'ding', -14); q(W(165) - 0.1, 'pop', -15); q(W(168) - 0.08, 'pop', -15);
  q(S9, 'whoosh', -16); [W(176), W(180), W(184), W(194)].forEach(x => { q(x, 'tick', -14); q(x + 0.03, 'ding', -19); });
  q(S10, 'whoosh', -16); [0, 1, 2].forEach(i => q(W(200) - 0.05 + 0.28 * i, 'pop', -16)); q(W(206), 'counter', -19);
  q(S11, 'whoosh', -16); q(W(209) - 0.1, 'notif', -13); q(W(214) + 0.3, 'pop', -15); q(W(214) + 0.32, 'shimmer', -18);
  q(W(217) - 0.1, 'pop', -12); q(W(217) - 0.05, 'clap2', -17); q(D.endStart - 0.05, 'applause', -21);
  window.CUES = C;
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
    renderCaps(t);
    $('cap').classList.toggle('top', t >= S4 + 0.05 && t < S5 - 0.05);   // map action is at the bottom here
    if (t < H2) $('cap').style.display = 'none';                          // the big statement says it
  };
  window.READY = document.fonts.ready.then(() => true);
})();
