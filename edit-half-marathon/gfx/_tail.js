  // =====================================================================
  // SFX cue sheet (time, name, gain dB): all synthesised, copyright-free, on top of the original song.
  // Hook: whoosh, pop + bass hit on KNOW?. Per route: whoosh + a rising step sound as the card slides in, a callback gag on the place
  // (pigeons at Taman Merdeka, a royal fanfare on 'Mahkota', a boing for Orang Lidi, a meow for Route Kucing), a tick per loop
  // (clings, rising, when there are only a few), a pop when the counter lands, stamp + a happy sting on HALF MARATHON!.
  // Twist: record scratch on 'But…' (the song breaks down), heartbeat, a drumroll landing on '4', then shock stab + boom + airhorn +
  // cheer + confetti on MARATHONER!. CTA: pop on 'Ha!', a cling per route chip, notif on 'comment', jingle at the end.
  // 'name:arg' sets a sound's length.
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g]);
  const invEase = y => (y < 0.5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 - 2 * y) / 2);
  // ---- HOOK
  q(0.0, 'whoosh', -16); q(WF('h1', 'tak') - 0.02, 'pop', -15);
  q(WF('h1', 'pelik') - 0.06, 'bass_hit', -11); q(WF('h1', 'pelik') - 0.04, 'pop', -12); q(WF('h1', 'pelik') + 0.05, 'twinkle', -19);
  // ---- ROUTES
  const STEP = ['step1', 'step2', 'step3', 'step3'];
  const GAG = [['coo', 'taman', 0.35, -17], ['fanfare', 'mahkota', 0.0, -17], ['boing', 'lidi', 0.0, -15], ['meow', 'kucing', 0.0, -13]];
  const HMS = ['tada', 'sparkle_up', 'twinkle', 'chime2'];
  R.forEach((r, i) => {
    q(r.t0 - 0.08, 'whoosh', -15);
    q(WF(r.l1, r.placeW) - 0.22, STEP[i], -15);                       // the step's thump lands on the place name
    const g = GAG[i]; q(WF(r.l1, g[1]) + g[2], g[0], g[3]);
    if (i === 0) q(WF(r.l1, 'taman') + 0.5, 'flutter', -20);
    q(WF(r.l1, r.subW), 'pop_lo', -17);
    const nInt = Math.floor(r.n);
    for (let k = 1; k <= nInt; k++) {                                  // one tick per finished loop
      const tk = r.c0 + invEase(k / r.n) * (r.c1 - r.c0);
      if (r.n >= 10) q(tk, 'tick', -19); else q(tk, 'cling' + Math.min(6, k - 1), -17);
    }
    q(r.c1, 'pop', -13); q(r.c1 + 0.02, 'stamp_sm', -16);
    q(LS(r.l2) - 0.06, 'whoosh', -19);
    if (i === 1) q(WF('d2', 'also') - 0.02, 'pop', -14);
    q(r.hm - 0.02, 'stamp', -11); q(r.hm + 0.02, HMS[i], -15);
  });
  // ---- TWIST
  q(LS('b0') - 0.06, 'scratch', -11); q(LS('b0') + 0.1, 'whoosh_down', -18);
  q(TW1, 'heartbeat', -14); q(WF('b1', 'kucing'), 'meow_hi', -15);
  q(TC0, 'drumroll:' + Math.max(0.5, TC1 - 0.12 - TC0).toFixed(2), -12);   // the crash lands on '4'
  q(WF('b1', '4') - 0.02, 'pop', -12);
  q(LS('b2') - 0.05, 'whoosh', -17); q(WF('b2', 'entitled') - 0.02, 'impact_soft', -12);
  q(MAR - 0.42, 'shock_big', -6); q(MAR - 0.02, 'boom', -8); q(MAR, 'impact', -11);
  q(MAR + 0.08, 'airhorn', -14); q(MAR + 0.2, 'cheer', -14); q(MAR + 0.35, 'applause', -20);
  // ---- CTA
  q(LS('c1') - 0.08, 'whoosh', -15); q(WF('c1', 'ha') - 0.02, 'pop', -12); q(WF('c1', 'ha'), 'boing', -18);
  [0, 1, 2, 3].forEach(k => q(chipT(k), 'cling' + (k + 2), -17));
  q(WF('c1', 'lsd') - 0.03, 'pop', -13); q(WF('c1', 'lsd'), 'sparkle_up', -18);
  q(WF('c2', 'comment') - 0.02, 'notif', -13); q(WF('c2', 'comment') + 0.3, 'pop', -15);
  q(LE('c2') + 0.2, 'jingle_end', -12);
  window.CUES = window.SFX_ON ? C : [];                              // v5: 'buang bunyi' (no sound effects; the song stays)
  T.total = TOTAL;
  // song (music15.py = the Video 14 youthful track): filtered build under the hook, stop + swell, DROP on the first HALF MARATHON!,
  // crash + fill into each route, breakdown under 'But… kalau run loop Route Kucing 4 kali', back in on MARATHONER!
  const DROPT = R[0].hm;
  T.hk = +DROPT.toFixed(3); T.ex = [DROPT, LS('d1'), LS('o1'), LS('k1'), LS('c1')].map(x => +(x - 0.05).toFixed(3));
  T.end = +(LS('b0') - 0.05).toFixed(3); T.cta = +(MAR - 0.03).toFixed(3);
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
  };
  window.READY = document.fonts.ready.then(() => true);
})();
