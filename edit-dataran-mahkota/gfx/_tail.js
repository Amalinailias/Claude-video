  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free, on top of the original song.
  // Hook: whoosh + pop per title, a record scratch on 'LAIN SIKIT!', drumroll under 'Pasir Gudang!', a loud swell-stab + boom on
  // DATARAN MAHKOTA!. Intro: sparkle on 'excited', tada on the club. Route: location pings, cha-ching on FREE!, a rising cling as the
  // dot passes each PR medal, a pop per place pill + acting-out SFX (whistle down the hill, whistle up the climb, bus horn), confetti
  // + tada on LOOP 1, sad trombone on '2 more 😭', a whoosh per extra loop, drumroll into 6.0 KM, cheer + airhorn on FINISH.
  // After: shutter + flash on 'cheese!'. Review: counter + stamp on 8.5, a rising cling per checklist row, sizzle on food truck,
  // breeze on BREEZY, car + horn on 'kereta', blinker beeps. Outro: whoosh to Iskandar Puteri, notif on comment, heart + jingle.
  // 'name:arg' sets a sound's length.
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g]);
  // ---- HOOK
  q(H1 - 0.12, 'whoosh', -15); q(H1 + 0.12, 'pop', -13); q(WF('h1', 'jb') - 0.1, 'bass_hit', -11); q(WF('h1', 'jb') - 0.08, 'pop', -13);
  q(LS('h2') - 0.05, 'whoosh', -17); q(LN - 0.04, 'scratch', -12); q(LN, 'pop', -13);
  q(SP, 'pop', -13); q(SP + 0.02, 'swipe', -18);
  q(FAM - 0.15, 'whoosh', -16); q(PG, 'impact_soft', -12); q(PG + 0.02, 'twinkle', -18);
  const DR = WF('h3', 'gudang') + 0.1, DROPT = WF('h4', 'dataran');
  q(DR, 'drumroll:' + Math.max(0.5, DROPT - DR).toFixed(2), -12);      // the roll's crash lands on DATARAN
  q(DROPT - 0.42, 'shock_big', -6); q(DROPT - 0.02, 'boom', -8); q(DROPT, 'impact', -11);
  q(WF('h4', 'mahkota') - 0.02, 'pop', -12); q(WF('h4', 'mahkota') + 0.05, 'sparkle_up', -17); q(WF('h4', 'pasir'), 'pop_lo', -15);
  // ---- INTRO
  q(WF('i1', 'first'), 'pop', -14); q(WF('i1', 'first') + 0.05, 'twinkle', -19);
  q(LS('i2') - 0.05, 'whoosh', -18); q(WF('i2', 'excited') - 0.3, 'sparkle_up', -18); q(WF('i2', 'excited'), 'pop', -13);
  q(LS('i3') - 0.05, 'whoosh', -18); q(WF('i3', 'the'), 'tada', -15); q(WF('i3', 'organize'), 'pop', -14);
  // ---- ROUTE
  q(LS('r1') + 0.05, 'whoosh', -16); q(LS('r1') + 0.12, 'pop', -13); q(WF('r1', 'waze'), 'blip', -17); q(WF('r1', 'google'), 'blip', -17);
  q(LS('r2'), 'pop', -14); q(WF('r2', 'free') - 0.02, 'stamp', -11); q(WF('r2', 'free'), 'chaching', -13);
  q(LS('r3') - 0.08, 'whoosh', -15); q(LS('r3'), 'pop_lo', -14); q(WF('r3', '2'), 'impact_soft', -13);
  const MD = u => MAPDOT0 + (MAPDOT1 - MAPDOT0) * invInOut(u);
  PR.forEach((k, j) => q(MD(uOf(k[0])), 'cling' + Math.min(6, j + 1), -15));
  q(MAPDOT1 + 0.02, 'ding', -15);
  q(WF('r4', 'elevation'), 'boing', -17); q(WF('r4', 'easy'), 'pop', -14);
  q(LS('r5') - 0.06, 'pop', -13); q(LS('r5'), 'blip', -18); q(LS('r5') + 0.1, 'footsteps', -20);
  STK.filter(s => s[4] === 170).forEach(s => q(s[5], 'pop_lo', -15));
  STK.filter(s => s[4] === 600 && s[5] > LS('r5')).forEach(s => q(s[5], 'pop', -14));
  q(WF('r6', 'ikut') + 0.05, 'whoosh_up', -19);
  q(LS('r7') + 0.02, 'blip', -18); q(LS('r8') + 0.02, 'swipe', -16);
  q(LS('r9') + 0.05, 'whistle_down', -15); q(WF('r9', 'kejar') + 0.02, 'whoosh', -15);
  q(WF('r10', 'bus') + 0.05, 'horn', -19);
  q(WF('r11', 'elevation'), 'whistle_up', -15);
  q(LS('r12') + 0.02, 'blip', -18);
  q(LS('r13') - 0.1, 'whoosh', -15); q(LS('r13') + 0.02, 'boom', -12); q(WF('r13', 'first'), 'stamp', -11); q(WF('r13', 'first') + 0.02, 'tada', -15);
  q(WF('r14', '2') - 0.02, 'sad_trombone', -12);
  q(LS('r15') - 0.08, 'whoosh', -15); q(LS('r15'), 'pop_lo', -14);
  const LPT = k => LP0 + (LP1 - LP0) * invInOut(k / 2);
  q(LPT(1) - 0.05, 'cling3', -14); q(LPT(2) - 0.05, 'cling5', -13); q(LP0 + 0.1, 'whoosh_long', -18); q(LPT(1) + 0.05, 'whoosh_long', -18);
  // ---- FINISH + 6.0 KM
  q(KM0, 'drumroll:' + Math.max(0.5, FIN - KM0).toFixed(2), -14); q(KM0 + 0.1, 'counter', -17);
  q(FIN - 0.02, 'boom', -10); q(FIN, 'cheer', -15); q(FIN + 0.03, 'airhorn', -17);
  // ---- AFTER
  q(WF('a1', 'cooldown'), 'pop', -14); q(WF('a1', 'cooldown') + 0.05, 'chime2', -19);
  q(CUT('a2') + 0.02, 'whoosh', -16); q(WF('a2', 'wajib'), 'pop', -13);
  q(CH + 0.1, 'shutter', -9); q(CH + 0.12, 'sparkle_up', -17); q(WF('a2', 'say'), 'pop', -13);
  // ---- REVIEW
  q(LS('p1') + 0.02, 'whoosh', -16); q(LS('p1') + 0.08, 'pop', -13); q(RV0, 'counter', -17); q(RV1 - 0.3, 'stamp', -11); q(RV1 - 0.28, 'tada', -16);
  q(WF('p2', 'runners'), 'pop', -13); q(WF('p2', 'runners') + 0.03, 'whoosh_up', -19);
  q(CUT('p3') + 0.02, 'swipe', -16);
  CK.forEach((c, k) => q(c[2] - 0.03, 'cling' + (2 + k), -14));
  q(WF('p3', 'kids') + 0.05, 'whistle_up', -20);
  q(WF('p4', 'lapar'), 'boing', -16); q(WF('p4', 'food'), 'pop', -13); q(WF('p4', 'food') + 0.05, 'sizzle', -16);
  q(WF('p5', 'paling'), 'heart', -16); q(WF('p5', 'breezy') - 0.4, 'breeze', -14); q(WF('p5', 'breezy'), 'pop', -13); q(WF('p5', 'tak'), 'pop', -14);
  q(CUT('p6') + 0.05, 'swipe', -16); q(WF('p6', 'track'), 'pop_lo', -15); q(WF('p6', 'road'), 'pop_lo', -15);
  q(WF('p6', 'careful'), 'pop_lo', -15); q(WF('p6', 'kereta') - 0.6, 'car_by', -15); q(WF('p6', 'kereta') + 0.2, 'horn', -17);
  q(LS('p7') - 0.02, 'stamp', -11); q(LS('p7'), 'alarm', -20);
  for (let k = 0; k < 6; k++) { const tb = BL0 + k / 3; if (tb < CUT('o1') - 0.2) q(tb, 'blip', -20); }
  // ---- OUTRO
  q(LS('o1') - 0.08, 'whoosh', -16); q(WF('o1', 'iskandar'), 'pop', -13); q(WF('o1', 'puteri'), 'pop', -13); q(WF('o1', 'pula'), 'pop', -14);
  q(WF('o1', 'iskandar') + 0.05, 'riser_short', -20);
  q(LS('o2') - 0.05, 'whoosh', -17); q(WF('o2', 'pasir'), 'pop', -13); q(WF('o2', 'mana'), 'tick_tock', -19);
  q(WF('o2', 'comment'), 'notif', -13); q(WF('o2', 'comment') + 0.3, 'pop', -14);
  q(WF('o3', 'caring'), 'heart', -13); q(WF('o3', 'caring') + 0.05, 'sparkle_up', -17);
  q(LE('o3') - 0.1, 'ding', -16); q(LE('o3') + 0.05, 'jingle_end', -11);
  window.CUES = C;
  T.total = TOTAL;
  // song arrangement (music13_youth.py): filtered build under the hook, stop + swell, DROP on DATARAN MAHKOTA!, crash + fill per
  // section, breakdown under the safety part ('Cuma… careful dengan kereta'), back in on 'Safety is first'
  T.hk = +DROPT.toFixed(3); T.ex = ['i1', 'r1', 'r5', 'r13', 'fin', 'p1', 'o1'].map(k => +(LS(k) - 0.05).toFixed(3));
  T.end = +(LS('p6') - 0.05).toFixed(3); T.cta = +(LS('p7') - 0.03).toFixed(3); T.p1 = T.ex[2]; T.p2 = T.ex[5];
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
  };
  window.READY = document.fonts.ready.then(() => true);
})();
