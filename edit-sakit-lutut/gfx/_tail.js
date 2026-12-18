  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free, on top of the original song.
  // Hook: heartbeat + pain stab on the knee, a loud swell-stab and boom on SAKIT LUTUT?, a second boom on PALING SIMPLE.
  // Overview: count1/count2 as the two part tiles pop, a cling on ×8. Parts: a rising level-up per move, a swipe per slide.
  // 'name:arg' sets a sound's length.
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g]);
  // ---- HOOK: lepas lari, SAKIT LUTUT? (pain on the knee) -> meh I spill -> PALING SIMPLE & BERKESAN -> tanpa equipment
  q(0.0, 'heartbeat', -9); q(0.4, 'heartbeat', -9);
  q(0.02, 'shock', -12); q(0.04, 'glitch', -15); q(0.08, 'whoosh_up', -18); q(0.12, 'pop', -13);
  q(0.0, 'shock_big', -5);                                           // its stab lands on SAKIT LUTUT? (0.42)
  q(SL1 - 0.02, 'boom', -7); q(SL1, 'impact', -10);
  q(1.9, 'pop', -12); q(1.92, 'swipe', -17);
  q(SL2 - 0.18, 'whoosh', -14); q(SL2 - 0.02, 'boom', -6); q(SL2, 'impact', -9); q(SL2 + 0.12, 'pop', -14);
  q(3.5, 'pop', -13); q(3.55, 'ding', -14);
  q(HK - 0.3, 'whoosh_long', -14);
  // ---- OVERVIEW: 2 PART -> tile 1, tile 2 -> ×8 setiap satu
  q(HK + 0.02, 'pop', -12);
  q(TL[0], 'count1', -9); q(TL[1], 'count2', -9);
  q(TL[0] + 0.25, 'pop_lo', -17); q(TL[1] + 0.25, 'pop_lo', -17);
  q(X8, 'pop', -11); q(X8 + 0.04, 'cling4', -13);
  q(P1 - 0.25, 'whoosh', -15);
  // ---- PARTS: a rising level-up as each move lands (restarts for Part 2), a swipe as the card slides, a pop for the ×8 badge
  X.forEach((x, i) => {
    if (i > 0) q(EX[i] - 0.14, 'swipe', -17);
    q(EX[i] + 0.05 - 0.22, 'part' + (KI[i] + 1), -9);
    q(EX[i] + 0.14, 'pop_lo', -19);
  });
  q(P2 + 0.06, 'tada', -12); q(P2 + 0.08, 'pop', -12);              // Part 2 stinger
  // ---- ENDING: closing line, safety line, save & share, name tag
  q(END - 0.12, 'whoosh', -15); q(END + 0.35, 'pop', -12); q(END + 0.36, 'impact_soft', -14); q(END + 0.75, 'pop', -12); q(END + 0.8, 'sparkle_up', -14);
  q(SF, 'notif', -14);
  q(CTA - 0.02, 'pop', -11); q(CTA + 0.45, 'ding', -15); q(CTA + 0.7, 'jingle_end', -10);
  window.CUES = C;
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
  };
  window.READY = document.fonts.ready.then(() => true);
})();
