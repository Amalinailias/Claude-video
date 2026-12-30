  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free, on top of the original song.
  // Hook: whoosh + pop per title, a firework teaser on 'this year', bass hit on JB?, drumroll from 'Iskandar Puteri' into a loud
  // swell-stab + boom on KAPAK! while the axe line draws. Tease: shh + lock. Route: Waze blip, shimmer on the monument, cha-ching on
  // FREE!, counter into 7 KM, light switch + owl on DARK, dun-dun on LARI SEORANG, unlock + bike bell as a bike rides by on BIKERS,
  // a rising cling as the map dot passes each corner, car + horn on the highway, skid + boing on TERBABAS, rewind on 2 KALI,
  // error / ding on LEFT ✕ / RIGHT ✓, footsteps back to the monument, cheer + tada + confetti on 7 KM, rain, notif on comment,
  // fireworks + cheer on HAPPY NEW YEAR 2027, jingle at the end. 'name:arg' sets a sound's length.
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g]);
  const FWS = (b, j) => q(b.t - RISE, 'firework:' + (2.0 + 0.1 * (j % 5)).toFixed(1), b.hook ? -12 : -14);   // a different crackle per burst                     // launch whistle, the bang lands on the burst
  // ---- HOOK
  q(LS('h0') - 0.12, 'whoosh', -16); q(LS('h0'), 'pop_lo', -15);
  q(WF('h0', 'last') - 0.06, 'bass_hit', -11); q(WF('h0', 'last') - 0.04, 'pop', -13);
  q(WF('h0', 'year') - 0.12, 'pop', -13); q(WF('h0', 'year'), 'sparkle_up', -17);
  // v3 (her ask: 'lepas for this year, letak sound effects'): fireworks + party horn + cheer in the pause after 'for this year'
  q(LE('h0') + 0.02, 'party_horn', -13); q(LE('h0') + 0.12, 'cheer', -15); q(LE('h0') + 0.3, 'tada', -17);
  // ---- POSTER (p1-p3): the card whooshes in, a ding per ring, boing on 'makan free?', airhorn + cheer + confetti on 'jom join semua!'
  q(PST0 - 0.14, 'whoosh', -15); q(PST0 + 0.04, 'pop', -12);
  PHL.forEach(h => q(h[0], 'ding', -17));
  q(WF('p2', 'makan') + 0.05, 'boing', -16); q(WF('p3', 'haha') - 0.03, 'pop', -15);
  q(JOM - 0.05, 'airhorn', -15); q(JOM, 'cheer', -16); q(JOM + 0.02, 'party_horn', -15); q(JOM - 0.03, 'pop', -12);
  q(CUT('h1') - 0.05, 'whoosh', -16); q(WF('h1', 'runners') - 0.04, 'pop', -13);
  q(WF('h1', 'jb') - 0.12, 'bass_hit', -12); q(WF('h1', 'jb') - 0.1, 'pop', -13);
  q(LS('h2'), 'pop', -13); q(LS('h2') + 0.02, 'swipe', -18);
  q(WF('h2', 'wajib') - 0.03, 'impact_soft', -13); q(WF('h2', 'wajib'), 'pop', -13);
  q(WF('h2', 'iskandar') - 0.03, 'pop_lo', -14); q(WF('h2', 'iskandar') + 0.03, 'twinkle', -18);
  const DR = WF('h2', 'puteri') + 0.25;
  q(DR, 'drumroll:' + Math.max(0.5, KAPAK - DR).toFixed(2), -12);      // the roll's crash lands on KAPAK
  q(AX0, 'whoosh_up', -17);
  q(KAPAK - 0.42, 'shock_big', -6); q(KAPAK - 0.02, 'boom', -8); q(KAPAK, 'impact', -11); q(KAPAK + 0.05, 'sparkle_up', -17);
  // ---- TEASE
  q(LS('c1') - 0.05, 'whoosh', -17); q(WF('c1', 'satu') - 0.04, 'pop', -13); q(WF('c1', 'yang'), 'shh', -15);
  q(LK1, 'clink', -15); q(WF('c2', 'later') - 0.03, 'pop', -13); q(WF('c2', 'later'), 'tick_tock', -20);
  // ---- ROUTE
  q(LS('r1') - 0.05, 'whoosh', -16); q(LS('r1') + 0.12, 'pop', -13); q(WF('r1', 'waze'), 'blip', -16);
  q(WF('r2', 'giant') - 0.1, 'whoosh_up', -19); q(WF('r2', 'bulan') - 0.04, 'pop', -13); q(WF('r2', 'bulan'), 'shimmer', -17);
  q(WF('r2', 'bintang') - 0.04, 'pop', -13); q(WF('r2', 'bintang'), 'twinkle', -17);
  q(WF('r3', 'parking') - 0.03, 'pop', -14); q(WF('r3', 'free') - 0.04, 'stamp', -11); q(WF('r3', 'free') - 0.02, 'chaching', -13);
  q(KM0 - 0.05, 'whoosh', -17); q(KM0, 'pop_lo', -14); q(KM0 + 0.05, 'counter', -17); q(KM1 - 0.05, 'ding', -15);
  q(DK - 0.04, 'light_switch', -9); q(DK + 0.3, 'owl', -15); q(WF('r5', 'malam') - 0.03, 'pop', -15);
  q(WF('r6', 'seorang') - 0.06, 'dun_dun', -12); q(WF('r6', 'seorang') - 0.04, 'pop', -14);
  // ---- THE SECRET: bikers
  q(LS('s1') - 0.02, 'pop', -14); q(WF('s1', 'satu') - 0.04, 'pop', -13); q(WF('s1', 'bagitahu'), 'clink', -16);
  q(UL, 'unlock', -12); q(UL + 0.05, 'sparkle_up', -17);
  q(BK0 - 0.1, 'bike_bell', -12); q(BK0 + 0.1, 'whoosh_long', -18); q(WF('s2', 'bikers') - 0.05, 'pop', -13); q(WF('s2', 'bike') - 0.03, 'pop', -14);
  q(CUT('s3') + STILL, 'pop_lo', -14); q(WF('s3', 'girl') - 0.05, 'pop', -13); q(WF('s3', 'girl'), 'sparkle_up', -16);
  q(WF('s3', 'bikers'), 'bike_bell', -17);
  // ---- MAP
  q(LS('m1') - 0.1, 'whoosh', -15); q(LS('m1') - 0.03, 'pop_lo', -14); q(WF('m1', 'map') - 0.04, 'impact_soft', -13);
  q(MAPDOT0, 'whoosh_long', -19);
  const MD = u => MAPDOT0 + (MAPDOT1 - MAPDOT0) * invInOut(u);
  [N.j1, N.ne, N.nw, N.j2, N.br, N.bl].forEach((nd, j) => q(MD(uOf(nd)), 'cling' + (j + 1), -15));
  q(MAPDOT1 + 0.02, 'ding', -15); q(LS('m2') - 0.02, 'pop', -14); q(LS('m2'), 'blip', -18);
  // ---- PiP: highway, susur kiri, terbabas
  q(CUT('m3'), 'pop', -14); q(WF('m3', 'menghala') - 0.03, 'pop_lo', -15); q(WF('m3', 'highway') - 0.3, 'car_by', -17);
  q(LS('m4') - 0.04, 'whoosh', -18); q(WF('m4', 'susur') - 0.05, 'pop', -12); q(WF('m4', 'kiri') - 0.05, 'swipe', -16);
  q(CR0, 'skid', -14); q(WF('m5', 'terbabas') - 0.05, 'pop', -13); q(WF('m5', 'highway'), 'horn', -18); q(WF('m5', 'pula'), 'boing', -15);
  // ---- the same road twice
  q(LS('t1') - 0.04, 'whoosh', -17); q(WF('t1', 'jalan') - 0.05, 'pop', -13); q(WF('t1', 'jalan'), 'whoosh_up', -19);
  q(WF('t2', '2') - 0.04, 'stamp', -11); q(WF('t2', '2') + 0.05, 'rewind', -17);
  q(LS('t3') + 0.02, 'swipe', -16); q(LFT - 0.04, 'error8', -17); q(RGT - 0.04, 'ding', -13); q(RGT, 'sparkle_up', -17);
  q(WF('t4', 'continue') - 0.03, 'pop_lo', -15); q(WF('t4', 'continue') + 0.05, 'footsteps', -20); q(WF('t4', 'kembali') - 0.03, 'pop', -14);
  q(WF('t4', 'monumen') + 0.3, 'chime2', -17);
  // ---- FINISH, RAIN, BYE
  q(LS('f1') - 0.05, 'whoosh', -16); q(WF('f1', '7km') - 0.04, 'stamp', -11); q(WF('f1', '7km'), 'cheer', -15); q(WF('f1', '7km') + 0.03, 'tada', -15);
  q(RN0 - 0.1, 'rain:' + (RN1 - RN0 + 0.8).toFixed(2), -13); q(WF('f2', 'hujan') - 0.03, 'pop', -14);
  q(WF('f3', 'undur') - 0.03, 'pop', -14); q(WF('f3', 'undur') + 0.05, 'chime2', -19);
  // ---- OUTRO
  q(LS('o1') - 0.08, 'whoosh', -16); q(WF('o1', 'comment') - 0.03, 'notif', -13); q(WF('o1', 'next') - 0.05, 'pop', -13);
  q(WF('o1', 'next'), 'impact_soft', -15);
  q(LS('o2') - 0.05, 'whoosh', -17); q(WF('o2', 'explore') - 0.05, 'pop', -13); q(WF('o2', 'pula') - 0.03, 'tick_tock', -19);
  q(WF('o2', 'pula') + 0.1, 'pop', -15);
  q(LS('o3') - 0.4, 'riser_short', -17);
  FWB.forEach(FWS);
  q(WF('o3', '2027') - 0.05, 'boom', -11); q(WF('o3', '2027'), 'cheer', -16);
  q(LE('o3') + 0.05, 'jingle_end', -11);
  // v3 final (her ask: 'last sekali tu, letak clap sound fx'): applause from her last word to the end (two takes layered = a bigger crowd)
  const AP0 = WF('o3', 'everyone') - 0.05;
  q(AP0, 'applause:' + Math.max(1.5, TOTAL - AP0 - 0.05).toFixed(2), -12); q(AP0 + 0.25, 'applause:' + Math.max(1.5, TOTAL - AP0 - 0.35).toFixed(2), -14);
  q(AP0 + 0.05, 'clap2', -16);
  window.CUES = C;
  T.total = TOTAL;
  // song arrangement (music16_party.py): filtered build under the hook, stop + swell, DROP on KAPAK!, crash + fill per section,
  // breakdown under 'a bit dark… tak digalakkan lari seorang… ingat tak?', back in on 'RAMAI BIKERS'
  T.hk = +KAPAK.toFixed(3); T.ex = ['c1', 'r1', 'm1', 't1', 'f1', 'o1', 'o3'].map(k => +(LS(k) - 0.05).toFixed(3));
  T.end = +(LS('r5') - 0.05).toFixed(3); T.cta = +(WF('s2', 'bikers') - 0.03).toFixed(3);
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
  };
  window.READY = document.fonts.ready.then(() => true);
})();
