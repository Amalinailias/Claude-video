  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free, on top of the original song.
  // Hook: whoosh + pop per title, a loud swell-stab + boom on ROUTE BANDO! after a drumroll under 'night run,'.
  // Map: a rising cling as the dot passes each km marker. Intro: sparkle/tada on the Oppo goodies, rain on 'Hujan?', stamp + cheer
  // on NO JOKE!. Route: a pop per place pill, whistle_up on the hill, rewind on the U-turn, shutter + flash on 'cheese!',
  // drumroll into 7.3 KM, cheer + airhorn + confetti on DAH SAMPAI. Outro: snore on BORING?, fanfare on ROUTE BANDO, poll pops.
  // 'name:arg' sets a sound's length.
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g]);
  // ---- HOOK
  q(H1 - 0.12, 'whoosh', -15); q(H1 + 0.12, 'pop', -13); q(H1 + 0.3, 'bass_hit', -11); q(H1 + 0.32, 'pop', -13);
  q(SP, 'pop', -13); q(SP + 0.02, 'swipe', -18);
  q(ICO - 0.18, 'whoosh', -16); q(WF('h2', 'night'), 'impact_soft', -12); q(WF('h2', 'night') + 0.02, 'twinkle', -18);
  q(NM - 0.05, 'drumroll:' + (MAP0 + 0.06 - NM + 0.05).toFixed(2), -12);   // the roll's crash lands on ROUTE BANDO!
  q(MAP0 + 0.06 - 0.42, 'shock_big', -6); q(MAP0 + 0.04, 'boom', -8); q(MAP0 + 0.06, 'impact', -11);
  q(MAP0 + 0.35, 'whoosh', -16); q(MAP0 + 0.38, 'pop_lo', -15);
  // ---- MAP: the dot runs the loop, a rising cling at each km marker
  const MD = u => MAPDOT0 + (MAPDOT1 - MAPDOT0) * invInOut(u);
  M.km.forEach((k, j) => q(MD(uOf(k[0])), 'cling' + Math.min(6, j), -15));
  q(MAPDOT1 + 0.02, 'ding', -15);
  // ---- INTRO
  q(CUT('str') - 0.1, 'swipe', -17); q(WF('str', 'stretching'), 'pop', -14);
  q(CUT('opp') - 0.08, 'whoosh', -16); q(CUT('opp') + 0.02, 'pop', -13); q(CUT('opp') - 0.3, 'sparkle_up', -18);   // before her first word, not on it
  q(WF('opp', 'free'), 'tada', -14);
  q(RA - 0.1, 'rain', -15); q(WF('rain', 'hujan'), 'pop', -14);
  q(WF('rain', 'semangat'), 'pop', -13); q(WF('rain', 'semangat') + 0.03, 'whoosh_up', -18);
  q(WF('com', 'jb') - 0.08, 'whoosh', -17);
  q(WF('com', 'no') - 0.02, 'stamp', -10); q(WF('com', 'no'), 'boom', -13); q(WF('com', 'no') + 0.05, 'cheer', -18);
  // ---- ROUTE: a pop per place pill + the mini-map; acting-out SFX
  q(LS('r1') - 0.06, 'pop', -13); q(LS('r1'), 'blip', -18); q(LS('r1') + 0.1, 'footsteps', -20);
  STK.slice(6).forEach(s => q(s[5], 'pop_lo', -15));
  q(LS('r2') + 0.02, 'blip', -18); q(LS('r3') + 0.02, 'blip', -18); q(LS('r4') + 0.02, 'blip', -18);
  q(WF('r5', 'bukit'), 'whistle_up', -15); q(WF('r5', 'calf') + 0.02, 'boing', -17);
  q(WF('r6', 'city') + 0.05, 'shutter', -17); q(WF('r6', 'city') + 0.1, 'sparkle_up', -19);
  q(WF('r7', 'end') + 0.02, 'ding', -14);
  q(LS('r8') - 0.05, 'whoosh', -16); q(LS('r8') + 0.08, 'pop', -13); q(WF('r8', 'tambah'), 'cling4', -14);
  q(LS('r9') + 0.1, 'footsteps', -20);
  q(LS('r10') - 0.05, 'rewind', -13); q(LS('r10') + 0.02, 'punch', -16);
  q(WF('r12', 'wajib'), 'pop', -13);
  q(CH + 0.1, 'shutter', -9); q(CH + 0.12, 'sparkle_up', -17); q(WF('r13', 'say'), 'pop', -13);
  q(CUT('r14') + 0.02, 'whoosh', -16); q(WF('r14', 'jotic'), 'pop_lo', -15); q(WF('r14', 'tabung'), 'pop_lo', -15); q(LE('r14') - 0.25, 'pop_lo', -15);
  q(LS('r15') - 0.12, 'swipe', -16); q(WF('r15', 'zoo'), 'pop', -14); q(WF('r15', 'dataran'), 'pop', -13);
  // ---- DAH SAMPAI + 7.3 KM
  q(LS('fin') - 0.1, 'whoosh', -15); q(LS('fin') + 0.02, 'boom', -10); q(LS('fin') + 0.04, 'cheer', -15); q(LS('fin') + 0.05, 'airhorn', -17);
  q(KM0 + 0.1, 'counter', -16); q(KM1, 'stamp', -11); q(KM1 + 0.02, 'tada', -15);
  // ---- OUTRO
  q(CUT('o1') + 0.02, 'pop', -13); q(WF('o1', 'boring'), 'dun_dun', -14);
  q(WF('o2', 'route') - 0.1, 'fanfare', -14); q(WF('o2', 'ada'), 'sparkle_up', -15); q(WF('o2', 'ada') + 0.02, 'cheer', -20);
  q(OC, 'whoosh', -17); q(OC + 0.05, 'tick_tock', -19);
  OPTS.forEach((o, k) => q(WF('o4', o[2]), 'cling' + (2 + 2 * k), -14));
  q(WF('o5', 'drop'), 'notif', -13); q(WF('o5', 'drop') + 0.3, 'pop', -14);
  q(LE('o5') - 0.1, 'ding', -16); q(WF('bye', 'bye'), 'pop', -14); q(LE('bye') + 0.05, 'jingle_end', -11);
  window.CUES = C;
  T.total = TOTAL;
  // song arrangement (music12.py): drop on ROUTE BANDO!, crash per section, anthem from the route, breakdown under 'route boring?',
  // back in on 'Kan ROUTE BANDO ada!'
  T.hk = +(MAP0 + 0.06).toFixed(3); T.ex = ['str', 'rain', 'r1', 'r6', 'r10', 'fin'].map(k => +(LS(k) - 0.05).toFixed(3));
  T.end = +(LS('o1') - 0.05).toFixed(3); T.cta = +(WF('o2', 'route') - 0.02).toFixed(3); T.p1 = T.ex[2]; T.p2 = T.ex[5];
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
  };
  window.READY = document.fonts.ready.then(() => true);
})();
