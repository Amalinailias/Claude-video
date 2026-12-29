  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free, on top of the original song.
  // Hook: heartbeat + pain stab on the knee, a loud swell-stab and boom on SAKIT LUTUT?, a second boom on PALING SIMPLE.
  // Overview: count1/count2 as the two part tiles pop, a cling on ×8. Parts: a rising level-up per move, a swipe per slide.
// Motivational theme (v2): boxing bell into Part 1, a punch per sticker, stamp + crowd cheer at Part 2, air horn + cheer at the end.
  // 'name:arg' sets a sound's length.
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g]);
  // ---- HOOK: lepas lari, SAKIT LUTUT? (pain on the knee) -> meh I spill -> PALING SIMPLE & BERKESAN -> tak guna equipment
  q(SL1 - 0.45, 'heartbeat', -10); q(SL1 - 0.05, 'heartbeat', -10);
  q(SL1 - 0.4, 'shock', -13); q(SL1 - 0.38, 'glitch', -16); q(SL1 - 0.34, 'whoosh_up', -19); q(SL1 - 0.3, 'pop', -14);
  q(SL1 - 0.42, 'shock_big', -5);                                    // its stab lands on SAKIT LUTUT?
  q(SL1 - 0.02, 'boom', -7); q(SL1, 'impact', -10);
  q(V.meh, 'pop', -13); q(V.meh + 0.02, 'swipe', -18);
  q(V.rec - 0.1, 'whoosh', -17);
  q(SL2 - 0.18, 'whoosh', -15); q(SL2 - 0.02, 'boom', -7); q(SL2, 'impact', -10); q(V.berk, 'pop', -14);
  q(V.eqp, 'pop', -13); q(V.eqp + 0.05, 'ding', -15);
  q(HK - 0.3, 'whoosh_long', -15);
  // ---- OVERVIEW: 2 PART -> tile 1, tile 2 -> ×8 kali each
  q(HK + 0.02, 'pop', -12);
  q(TL[0], 'count1', -9); q(TL[1], 'count2', -9);
  q(TL[0] + 0.25, 'pop_lo', -17); q(TL[1] + 0.25, 'pop_lo', -17);
  q(X8, 'pop', -12); q(X8 + 0.04, 'cling4', -14);
  q(P1 - 0.25, 'whoosh', -15);
  // ---- PARTS: a rising level-up as each move lands (restarts for Part 2), a swipe as the card slides, a pop for the ×8 badge
  X.forEach((x, i) => {
    if (i > 0) q(EX[i] - 0.14, 'swipe', -17);
    q(EX[i] + 0.05 - 0.22, 'part' + (KI[i] + 1), -12);
    q(EX[i] + 0.14, 'pop_lo', -21);
  });
  // ---- MOTIVATION: a boxing bell as Part 1 starts ('round 1'), a punch for every sticker, PART 1 DONE stamp + cheer + confetti,
  // a coach's whistle on the Part 2 stinger
  q(P1 - 0.55, 'bell_box', -17);
  X.forEach((x, i) => { if (x.mot) q(EX[i] + 0.45, 'punch', -15); });
  q(P2 - 0.02, 'stamp', -11); q(P2, 'cheer', -19); q(P2 + 0.03, 'sparkle_up', -18);
  q(P2 + 1.0, 'pop', -13); q(P2 + 0.98, 'coach_whistle', -19);      // Part 2 stinger
  // ---- ENDING: closing line, safety line, save & share, name tag
  q(END - 0.12, 'whoosh', -16); q(V.cl2, 'pop', -13); q(V.cl2 + 0.01, 'impact_soft', -15); q(V.cl3, 'pop', -13); q(V.cl3 + 0.05, 'sparkle_up', -15);
  q(V.cl2 + 0.04, 'cling3', -16);                                     // her thumbs-up
  q(V.cl3 - 0.08, 'swipe', -18);                                      // cut back to the pole shot
  q(V.cl3, 'cheer', -21);                                             // confetti
  q(V.vend + 0.03, 'whoosh', -15); q(V.vend + 0.15, 'boom', -11); q(V.vend + 0.12, 'airhorn', -17); q(V.vend + 0.1, 'cheer', -15);   // you got THIS!
  q(SF, 'notif', -14);
  q(CTA - 0.02, 'pop', -12); q(V.nmt, 'ding', -16); q(V.vend + 0.05, 'jingle_end', -11);
  window.CUES = C;
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
  };
  window.READY = document.fonts.ready.then(() => true);
})();
