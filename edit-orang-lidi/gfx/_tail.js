  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g + 2]);
  // ---- HOOK
  q(0.0, 'whoosh_up', -17); q(0.05, 'pop', -13); q(0.12, 'bass_hit', -14); q(WS(4) - 0.04, 'ding', -14);
  q(HF - 0.06, 'whoosh', -16); q(WS(6) - 0.08, 'pop', -12); q(WS(9) - 0.08, 'pop_lo', -15); q(WS(12) - 0.08, 'impact_soft', -12); q(WS(12) - 0.05, 'shimmer', -16);
  q(R0 - 0.42, 'shock_big', -1); q(R0, 'impact', -9); q(R0 + 0.02, 'glitch', -16);            // REVEAL: Route ORANG LIDI!
  q(WS(15) - 0.08, 'pop', -11); q(WS(16) - 0.04, 'boom', -6); q(WS(16) - 0.02, 'clap2', -14); q(R0 + 0.15, 'counter', -18);
  q(S1 - 0.18, 'whoosh_long', -14);
  // ---- S1
  q(WS(24) - 0.1, 'pop', -14); q(WS(26) - 0.1, 'pop', -14); q(WS(34) - 0.1, 'pop', -14); q(WS(37) - 0.1, 'swipe', -16); q(WS(39), 'ding', -18);
  // ---- S2
  q(S2 - 0.08, 'whoosh', -16); q(WS(43) - 0.08, 'impact_soft', -13); q(WS(43) - 0.05, 'shimmer', -16); q(WS(44) - 0.08, 'pop_lo', -15); q(WS(46) - 0.08, 'pop', -14);
  // ---- S3 parking (map)
  q(S3 - 0.08, 'whoosh_long', -15); q(WS(52) - 0.08, 'pop', -12); q(WS(55) - 0.1, 'pop', -12); q(WS(55) - 0.05, 'ding', -18);
  q(WS(62) - 0.1, 'pop', -12); q(WS(62) - 0.05, 'ding', -17); q(WS(70) - 0.1, 'tick', -14);
  // ---- S4 5 km loop
  q(S4 - 0.05, 'whoosh', -16); q(S4 + 0.05, 'counter', -17); q(WS(73) + 0.15, 'ding', -14);
  // ---- S5 body parts: rising level-up on each part, START / FINISH
  q(WS(79) - 0.08, 'pop', -14); q(PT[0] - 0.12, 'stamp_sm', -12);
  PT.forEach((x, i) => q(x - 0.22 - 0.02, 'part' + (i + 1), -6));
  q(PT[4] + 0.35, 'stamp_sm', -11); q(PT[4] + 0.4, 'clap2', -16);
  // ---- S6 breezy (music stops, calm)
  q(S6 - 0.3, 'whoosh_down', -15); q(S6 + 0.1, 'whoosh_long', -18); q(WS(118) - 0.1, 'whoosh', -19); q(WS(118) - 0.08, 'pop', -15); q(WS(122) - 0.08, 'shimmer', -17);
  // ---- S7 cafes
  q(S7 - 0.05, 'whoosh', -15); q(WS(131) - 0.1, 'pop', -13); q(WS(131) - 0.05, 'clink', -17); q(WS(138) - 0.1, 'pop', -14);
  // ---- S8 safe
  q(S8 - 0.05, 'swipe', -15); [WS(146), WS(152), WS(159), WS(163)].forEach(x => { q(x + 0.15, 'tick', -13); q(x + 0.18, 'ding', -18); });
  // ---- S9 CTA
  q(S9 - 0.1, 'whoosh_long', -15); q(WS(169) - 0.05, 'pop', -14); q(WS(171) - 0.05, 'pop', -14);
  q(WS(174) - 0.12, 'notif', -12); q(WS(177) + 0.1, 'pop', -12); q(WS(177) + 0.13, 'clap2', -16); q(D.endStart - 0.05, 'applause', -21);
  window.CUES = C;
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
    renderCaps(t);
    const cap = $('cap');
    cap.classList.toggle('map', (t >= S3 && t < MAPEND - 0.05) || t >= S9);
    if (t < HF || (t >= WS(14) - 0.08 && t < S1)) cap.style.display = 'none';      // the big statement / reveal title say it
  };
  window.READY = document.fonts.ready.then(() => true);
})();
