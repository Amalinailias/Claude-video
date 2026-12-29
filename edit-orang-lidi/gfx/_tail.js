  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g + 2]);
  // no background song (client): the sound design carries it — happy 'surprise' clings, sparkles, chimes and little tunes
  // ---- HOOK (kept) + happy accents
  q(0.0, 'whoosh_up', -17); q(0.05, 'pop', -13); q(0.12, 'bass_hit', -14); q(WS(4) - 0.04, 'ding', -14); q(WS(4) + 0.05, 'twinkle', -15);
  q(HF - 0.06, 'whoosh', -16); q(WS(6) - 0.08, 'pop', -12); q(WS(6) - 0.05, 'cling2', -16); q(WS(9) - 0.08, 'pop_lo', -15);
  q(WS(12) - 0.08, 'impact_soft', -12); q(WS(12) - 0.06, 'sparkle_up', -11);
  q(R0 - 0.42, 'shock_big', -1); q(R0, 'impact', -9); q(R0 + 0.02, 'glitch', -16);            // REVEAL: Route ORANG LIDI!
  q(WS(15) - 0.08, 'pop', -11); q(WS(16) - 0.04, 'boom', -6); q(WS(16) - 0.02, 'clap2', -14); q(R0 + 0.15, 'counter', -18);
  q(WS(16) + 0.3, 'tada', -9); q(WS(16) + 0.2, 'boing', -16);                                 // the doodle pops: ta-da!
  q(S1 - 0.18, 'whoosh_long', -14);
  // ---- S1: the chips cling up a scale, elevation = harp
  [[WS(24), 0], [WS(26), 2], [WS(34), 4]].forEach(([x, k]) => { q(x - 0.1, 'pop', -15); q(x - 0.08, 'cling' + k, -13); });
  q(WS(37) - 0.1, 'harp_gliss', -12); q(WS(39), 'chime2', -14);
  // ---- S2: EDUCITY
  q(S2 - 0.08, 'whoosh', -16); q(WS(43) - 0.08, 'impact_soft', -14); q(WS(43) - 0.06, 'tada', -10); q(WS(44) - 0.08, 'cling4', -15); q(WS(46) - 0.08, 'pop', -14); q(WS(46) - 0.05, 'twinkle', -15);
  // ---- S3 parking (map)
  q(S3 - 0.08, 'whoosh_long', -15); q(WS(52) - 0.08, 'pop', -12); q(WS(52) - 0.06, 'chime2', -14);
  q(WS(55) - 0.1, 'boing', -15); q(WS(55) - 0.06, 'cling1', -13); q(WS(62) - 0.1, 'boing', -15); q(WS(62) - 0.06, 'cling3', -13); q(WS(70) - 0.1, 'cling5', -14);
  // ---- S4 5 km loop
  q(S4 - 0.05, 'whoosh', -16); q(S4 + 0.05, 'counter', -17); q(WS(73) + 0.15, 'sparkle_up', -10); q(WS(76) - 0.05, 'chime2', -14);
  // ---- S5 body parts: rising level-up on each part, a different 'surprise' sound for each clip's entrance, START / FINISH
  q(WS(79) - 0.08, 'pop', -14); q(WS(79) - 0.05, 'twinkle', -15); q(PT[0] - 0.12, 'stamp_sm', -12);
  PT.forEach((x, i) => q(x - 0.22 - 0.02, 'part' + (i + 1), -7));
  const PIPSFX = { pop: [['boing', -13]], slide: [['whoosh', -15], ['cling3', -13]], iris: [['harp_gliss', -12]], flip: [['swipe', -14], ['twinkle', -12]], zoom: [['whistle_up', -12], ['sparkle_up', -13]] };
  (T.pip || []).forEach(p => (PIPSFX[p[8]] || []).forEach(([nm, g], j) => q(p[0] + 0.02 + 0.12 * j, nm, g)));
  q(PT[4] + 0.35, 'stamp_sm', -11); q(PT[4] + 0.45, 'tada', -9);
  // ---- S6 breezy: wind chimes, syahdu twinkles
  q(S6 - 0.3, 'whoosh_down', -16); q(MAPEND - 0.05, 'wind_chime', -10); q(WS(118) - 0.1, 'cling2', -15); q(WS(122) - 0.08, 'twinkle', -13); q(WS(126) - 0.05, 'chime2', -15);
  // ---- S7 cafes
  q(S7 - 0.05, 'whoosh', -15); q(WS(131) - 0.1, 'pop', -13); q(WS(131) - 0.05, 'clink', -14); q(WS(132) + 0.05, 'cling4', -15); q(WS(138) - 0.1, 'pop', -14); q(WS(138) - 0.06, 'chime2', -15);
  // ---- S8 safe: each tick dings one step higher
  q(S8 - 0.05, 'swipe', -15); q(S8 + 0.05, 'sparkle_up', -13);
  [WS(146), WS(152), WS(159), WS(163)].forEach((x, i) => { q(x + 0.15, 'tick', -14); q(x + 0.17, 'cling' + (i * 2), -12); });
  // ---- S9 CTA + happy outro tune
  q(S9 - 0.1, 'whoosh_long', -15); q(S9 + 0.05, 'harp_gliss', -14); q(WS(169) - 0.05, 'pop', -14); q(WS(169) - 0.03, 'cling1', -15); q(WS(171) - 0.05, 'pop', -14); q(WS(171) - 0.03, 'cling3', -15);
  q(WS(174) - 0.12, 'notif', -12); q(WS(177) + 0.1, 'pop', -12); q(WS(177) + 0.13, 'clap2', -16); q(WS(177) + 0.2, 'jingle_end', -9); q(D.endStart - 0.05, 'applause', -22);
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
