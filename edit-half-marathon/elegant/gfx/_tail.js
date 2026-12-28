  // =====================================================================
  // SFX (elegant): soft paper swipes on every push, a shimmer + low boom on 'know?', ticks / clinks per loop, a ding when the counter
  // lands, chime + sparkle on 'Half Marathon', a breath (whoosh down) on 'But…', heartbeat into the twist, then shock + boom + harp
  // + shimmer on MARATHONER (no gags, no airhorn). All synthesised (sfx.py). 'name:arg' sets a sound's length.
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g]);
  const invEase = y => (y < 0.5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 - 2 * y) / 2);
  // HOOK
  q(0.0, 'shimmer', -19); q(WF('h1', 'tak') - 0.04, 'swipe', -20);
  q(WF('h1', 'pelik') - 0.42, 'shock_big', -9); q(WF('h1', 'pelik') - 0.02, 'boom', -11); q(WF('h1', 'pelik') + 0.03, 'sparkle_up', -18);
  // pushes between posters
  PST.forEach(([a], i) => { if (i) q(a - TD / 2 + 0.02, 'swipe', -17); });
  // ROUTES
  R.forEach((r, i) => {
    q(WF(r.l1, r.placeW) - 0.02, 'clink', -19);
    const nInt = Math.floor(r.n);
    for (let k = 1; k <= nInt; k++) {
      const tk = r.c0 + invEase(k / r.n) * (r.c1 - r.c0);
      if (r.n >= 10) q(tk, 'tick', -21); else q(tk, 'cling' + Math.min(6, k + 1), -19);
    }
    q(r.c1 - 0.01, 'ding', -15);
    q(r.hm - 0.03, 'impact_soft', -15); q(r.hm, 'chime2', -15); q(r.hm + 0.12, 'sparkle_up', -20);
  });
  // TWIST
  q(LS('b0') - 0.05, 'whoosh_down', -14); q(LS('b0') + 0.05, 'sub_drop', -16);
  q(PST[10][0] + 0.05, 'heartbeat', -14);
  const nT = [3, 4]; nT.forEach(k => q(TC0 + invEase((k - 2) / 2) * (TC1 - TC0), 'cling' + (k + 1), -17));
  q(TC1 - 0.01, 'ding', -14);
  q(WF('b2', 'entitled') - 0.02, 'impact_soft', -14);
  q(MAR - 0.42, 'shock_big', -7); q(MAR - 0.02, 'boom', -9); q(MAR + 0.02, 'harp_gliss', -15); q(MAR + 0.05, 'shimmer', -15);
  q(MAR + 0.3, 'wind_chime', -19);
  // CTA
  q(WF('c1', 'ha') - 0.02, 'pop_lo', -16);
  [0, 1, 2, 3].forEach(k => q(LS('c1') + 0.55 + 0.32 * k + 0.05, 'cling' + (k + 2), -19));
  q(WF('c1', 'lsd') - 0.02, 'sparkle_up', -18);
  q(WF('c2', 'comment') - 0.02, 'notif', -15);
  q(LE('c2') + 0.3, 'jingle_end', -15);
  window.CUES = window.SFX_ON ? C : [];
  T.total = TOTAL;
  // song (music12_insp.py: piano ostinato, strings, glockenspiel, big drums, 120 BPM): piano + heartbeat under the hook, the drums
  // in on the first 'Half Marathon', a lift into each route, breakdown on 'But…', the biggest chorus from MARATHONER
  const DROPT = R[0].hm;
  T.hk = +DROPT.toFixed(3); T.ex = [DROPT, LS('d1'), LS('o1'), LS('k1'), LS('c1')].map(x => +(x - 0.05).toFixed(3));
  T.end = +(LS('b0') - 0.05).toFixed(3); T.cta = +(MAR - 0.03).toFixed(3);
  T.ex = T.ex.slice(0, 4); T.p2 = +(LS('o1') - 0.05).toFixed(3);                 // part 2 (bigger) from Orang Lidi, breakdown on 'But…'
  window.TIMES = T;

  window.renderAt = function (t) { renderPosters(t); };
  window.READY = document.fonts.ready.then(() => true);
})();
