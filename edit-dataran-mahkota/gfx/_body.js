  // =====================================================================
  // VIDEO 14 — Dataran Mahkota, Pasir Gudang: a night-run route review (her own script). Neon PURPLE #D17BFF + black-blue outline
  // (her purple jersey, the arch's purple lights). Every shot exactly as filmed (full frame, no zoom, no push-in, no shake).
  // Times come from the word timeline (WORDS: gen_data.py before her voiceover, her voice after).
  // Hook (v5: her re-recorded hook): 'korang RUNNER BARU KAT JB?' (behind her, on her selfie) -> 'kali ni LAIN SIKIT!' (IMG_7410 with
  //       its own 'huiyooo!!!') -> 'sebab I TAK PERNAH lari route ni langsung!' -> 'meh I spill' / 'famous route di PASIR GUDANG'
  //       (drumroll) -> 'route DATARAN MAHKOTA! 👑' slams on the 'Dataran Mahkota @Pasir Gudang' sign.
  // Intro: thanks to @theknightrunners ('first time… so excited' dropped in v5). Route: location card (Waze / Google Maps, pinned in the comments),
  //       FREE parking, her Strava loop (2 km, dot runs it, PR medals light up), then a PiP mini-map follows the dot to each place she
  //       names; DAH SAMPAI + LOOP 1, '2 more?! 😭', the dot runs 2 more loops, FINISH + 6.0 KM. After: cooldown, group photo.
  // Review: 8.5/10 card, 'bukan untuk runners je' checklist (picnic / kite / football / kasut roda), food truck, BREEZY, safety card
  //       (narrow road after the bus terminal), blinkers ON. Outro: next Iskandar Puteri, comment CTA, sharing is caring + name tag.
  // =====================================================================
  const T = {};
  const BR = [];
  const br = (t0, t1, clip, src, rate = 1) => { if (t1 - t0 > 0.01) BR.push([+t0.toFixed(3), +t1.toFixed(3), clip, +src.toFixed(3), +rate.toFixed(4)]); };
  const seq = (t0, t1, list) => {                                      // fill [t0, t1] with clips in turn: [clip, src, max length]
    let t = t0;
    list.forEach(([c, s, mx], i) => { const e = i === list.length - 1 ? t1 : Math.min(t1, t + mx); br(t, e, c, s); t = e; });
  };
  const center = (html, top, id) => `<div class="abs" style="left:0;right:0;top:${top}px;display:flex;justify-content:center"><div id="${id}" style="position:relative">${html}</div></div>`;
  const WD = window.WORDS;
  D.words = WD.words;
  const L = WD.lines, TOTAL = WD.total;
  D.total = TOTAL;
  const LS = id => L[id][0], LE = id => L[id][1];
  const WL = {};
  WD.words.forEach(w => { (WL[w.l] = WL[w.l] || []).push(w); });
  const norm = s => s.replace(/[^\w.]/g, '').toLowerCase();
  const WN = (id, txt, k = 0) => { const ws = WL[id].filter(x => norm(x.t).startsWith(txt.toLowerCase())); return ws[k] ? ws[k].s : LS(id); };
  const WF = (id, txt) => WN(id, txt, 0);
  const CUT = id => LS(id) - 0.07;                                     // cut just before the line

  // ---------------------------------------------------------------- B-roll plan (clip, in-point = raw time)
  const HC = CUT('h2');
  const HK1 = HC;                                                      // v2 'muka cerah': IMG_7438, her pick: arm out, she spins round, then smiles at the camera, bright
  br(0, HC, 'IMG_7438', 7.1);                                          // the spin on 'Korang runners baru dekat JB?'
  br(HC, CUT('hx'), 'IMG_7410', 2.2);                                  // v3 her pick for 'Kali ni lain sikit tau': IMG_7410 ~3 s, its own 'huiyooo!!!' heard (add_clip_audio.py)
                                                                       // (ends by src 3.8: a driver's face shows from ~4.2)
  br(CUT('hx'), CUT('h3'), 'IMG_7410', 5.2);                           // v6 her pick for 'sebab I tak pernah lari route ni langsung': IMG_7410
                                                                       // 'yg tgh lari' (running with the group; not the moon)
  br(CUT('h3'), CUT('h4'), 'IMG_7408', 0.3);                           // runners gathering
  seq(CUT('h4'), CUT('i3'), [['IMG_7410', 0.1, 2.0], ['IMG_7403', 0.4]]);   // the 'Dataran Mahkota @Pasir Gudang' sign (0-2 s; h2 has 2.2+), then the arch
  br(CUT('i3'), CUT('r1'), 'IMG_7410', 9.5);                           // The Knight Runners jacket: the same run, picked up where hx left it
  br(CUT('r1'), CUT('r2'), 'IMG_7402', 0.2);                           // walking in from the car park (clock tower)
  br(CUT('r2'), CUT('r3'), 'IMG_7402', 5.8);                           // the car park; her finger points on FREE!
  br(CUT('r3'), CUT('r5'), 'IMG_7419', 0.5);                           // frosted under the map card
  br(CUT('r5'), CUT('r6'), 'IMG_7403', 5.5);                           // START by the arch
  br(CUT('r6'), CUT('r7'), 'IMG_7410', 4.3);                           // off they go (west side)
  br(CUT('r7'), CUT('r8'), 'IMG_7410', 11.0);                          // tepi Laman Xtreme
  br(CUT('r8'), CUT('r9'), 'IMG_7411', 0.0);                           // right turn onto the top road (GPS: Jalan Mawar)
  br(CUT('r9'), CUT('r11'), 'IMG_7411', 1.75);                         // downhill, one take to the end of the top road (bus terminal)
  br(CUT('r11'), CUT('r12'), 'IMG_7413', 0.3);                         // Jalan Bandar side (GPS: east)
  br(CUT('r12'), CUT('r13'), 'IMG_7414', 0.2);                         // back towards the dataran, clock tower ahead (GPS: south-west)
  br(CUT('r13'), CUT('r14'), 'IMG_7416', 0.0);                         // dah sampai: the arch
  br(CUT('r14'), CUT('r15'), 'IMG_7416', 2.0);                         // runners at the dataran
  br(CUT('r15'), CUT('fin'), 'IMG_7413', 5.8);                         // frosted under the map: 2 more loops
  br(CUT('fin'), Math.min(CUT('a1'), CUT('fin') + 2.85), 'IMG_7417', 18.6);   // FINISH: her smile (eyes open from 18.4; the phone swings away at 21.6)
  br(CUT('fin') + 2.85, CUT('a1'), 'IMG_7419', 0.15);
  br(CUT('a1'), CUT('a2'), 'IMG_7419', 1.0);                           // cooldown together
  br(CUT('a2'), CUT('p1'), 'IMG_7424_bg', 0.0);                        // group selfie (landscape card on its blurred fill)
  seq(CUT('p1'), CUT('p2'), [['IMG_7432', 0.0, 3.4], ['IMG_7437', 6.9]]);    // the clock tower
  const KM_ = WN('p3', 'main', 0), KF_ = WN('p3', 'main', 1), KK_ = WF('p3', 'kids');
  br(CUT('p2'), Math.min(KM_ - 0.06, CUT('p2') + 3.95), 'IMG_7431', 0.0);   // families picnicking (a static shot: its last frame held)
  br(CUT('p2') + 3.95, KM_ - 0.06, 'IMG_7431', 3.95, 0);
  br(KM_ - 0.06, KF_ - 0.06, 'IMG_7430', 4.4);                         // the kite
  br(KF_ - 0.06, KK_ - 0.06, 'IMG_7437', 0.0);                         // the football field
  br(KK_ - 0.06, CUT('p4'), 'IMG_7404', 0.0);                          // a girl on roller skates, helmet on
  br(CUT('p4'), CUT('p5'), 'IMG_7447', 0.3);                           // food trucks
  seq(CUT('p5'), CUT('p6'), [['IMG_7433', 0.0, 3.45], ['IMG_7437', 1.5]]);   // the flag in the breeze, the field
  seq(CUT('p6'), CUT('p7'), [['IMG_7412', 0.0, 5.65], ['IMG_7413', 5.8]]);   // the junction, a lorry passing the narrow path
  br(CUT('p7'), CUT('o1'), 'IMG_7414', 3.3);                           // dark path: blinkers on
  br(CUT('o1'), CUT('o2'), 'IMG_7437', 4.6);                           // the dataran by night
  const OEND = Math.min(TOTAL, CUT('o2') + 3.0);
  br(CUT('o2'), OEND, 'IMG_7403', 6.1);                                // frosted end card over the arch
  if (OEND < TOTAL) br(OEND, TOTAL, 'IMG_7403', 9.1, 0);             // then held still (never slow motion)
  const CARD = [40, 640, 1000, 563];                                   // landscape card (x, y, w, h)
  T.pip = [[CUT('a2'), CUT('p1'), 'IMG_7424_sq', 0.0, ...CARD, 'pop', 0, 0]];
  T.fe = { t0: 0, t1: HC, frame: false, from: 1, zoom: 1, d: 0.01, anchor: [540, 1920] };   // titles behind her (no zoom)
  T.bumps = []; T.shakes = [];                                         // phone's view: no zoom pulses, no shakes
  T.broll = BR; T.lines = L;

  // ---------------------------------------------------------------- frosted panels (mask pass blurs the footage under .gl)
  add(`<div class="gl" id="fz" style="left:0;top:0;width:1080px;height:1920px;border-radius:0;border:0;padding:0;box-shadow:none;background:rgba(6,10,28,.38)"></div>`);
  const FZ = [[CUT('r3'), CUT('r5')], [CUT('r15'), CUT('fin')], [CUT('o2'), TOTAL + 1]];
  function renderFrost(t) {
    let o = 0;
    FZ.forEach(([a, b]) => { if (t >= a - 0.01 && t < b) o = Math.max(o, E.outCubic(P(t, a, 0.25)) * (1 - P(t, b - 0.12, 0.12))); });
    show($('fz'), o);
  }

  // =====================================================================
  // HOOK
  // =====================================================================
  const H1 = 0.12, LN = WF('h2', 'lain'), TK = WF('hx', 'tak'), SP = WF('h3', 'meh'), FAM = WF('h3', 'famous'), PG = WF('h3', 'pasir'), H4 = LS('h4');
  add(`<div id="hk" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div id="topg" style="position:absolute;left:0;right:0;top:120px;height:640px;background:linear-gradient(180deg,rgba(6,10,28,0) 0%,rgba(6,10,28,.42) 30%,rgba(6,10,28,.42) 72%,rgba(6,10,28,0) 100%)"></div>
    <div class="behindonly abs" style="left:0;top:0;width:1080px;height:1920px">
      ${center(`<span class="ke" style="font-size:92px" id="h_a1" data-rr="inline-block">korang</span>`, 140, 'h_a1w')}
      ${center(`<span class="kb l" style="font-size:132px" id="h_a2" data-rr="inline-block">RUNNER BARU</span>`, 236, 'h_a2w')}
      ${center(`<span class="kb" style="font-size:132px" id="h_a3" data-rr="inline-block">KAT JB?</span>`, 366, 'h_a3w')}
    </div>
    ${center(`<span class="ke" style="font-size:92px" id="h_b1" data-rr="inline-block">kali ni</span>`, 300, 'h_b1w')}
    ${center(`<span class="kb l" style="font-size:130px" id="h_b2" data-rr="inline-block">LAIN SIKIT! <span class="emo" style="-webkit-text-stroke:0">😎</span></span>`, 400, 'h_b2w')}
    ${center(`<span class="ke" style="font-size:88px" id="h_x1" data-rr="inline-block">sebab I</span>`, 300, 'h_x1w')}
    ${center(`<span class="kb l" style="font-size:130px" id="h_x2" data-rr="inline-block">TAK PERNAH</span>`, 396, 'h_x2w')}
    ${center(`<span class="ke" style="font-size:84px" id="h_x3" data-rr="inline-block">lari route ni langsung! <span class="emo">🙈</span></span>`, 548, 'h_x3w')}
    ${center(`<span class="ke" style="font-size:88px" id="h_c1" data-rr="inline-block">famous route di</span>`, 300, 'h_c1w')}
    ${center(`<span class="kb" style="font-size:120px" id="h_c2" data-rr="inline-block">PASIR GUDANG <span class="emo" style="-webkit-text-stroke:0">📍</span></span>`, 402, 'h_c2w')}
    <div class="stk white" id="h_sp" data-rr="inline-flex" style="left:600px;top:600px">meh I spill <span class="emo">👇</span></div>
    ${center(`<span class="ke" style="font-size:90px" id="h_d1" data-rr="inline-block">route</span>`, 250, 'h_d1w')}
    ${center(`<span class="kb l" style="font-size:146px" id="h_d2" data-rr="inline-block">DATARAN</span>`, 344, 'h_d2w')}
    ${center(`<span class="kb l" style="font-size:146px" id="h_d3" data-rr="inline-block">MAHKOTA! <span class="emo" style="-webkit-text-stroke:0">👑</span></span>`, 498, 'h_d3w')}
    <div class="stk dark" id="h_pg" data-rr="inline-flex" style="left:330px;top:690px;font-size:36px"><span class="emo">📍</span>Pasir Gudang, Johor</div>
  </div>`);
  function renderHook(t) {
    const on = t < CUT('i3') + 0.05;
    $('hk').style.display = on ? '' : 'none';
    if (!on) return;
    $('topg').style.opacity = (E.outCubic(P(t, HK1, 0.3)) * (1 - P(t, CUT('i3') - 0.15, 0.15))).toFixed(3);   // not over her face
    const A_OUT = HC - 0.2;
    ee($('h_a1'), t, H1, A_OUT, { dy: 26, din: 0.4, dout: 0.2 });
    pop($('h_a2'), t, H1 + 0.12, { from: 1.45, d: 0.42, rot: -4, tout: A_OUT, dout: 0.2 });
    pop($('h_a3'), t, WF('h1', 'jb') - 0.1, { from: 1.45, d: 0.42, rot: 3, tout: A_OUT, dout: 0.2 });
    ee($('h_b1'), t, LS('h2'), CUT('hx') - 0.16, { dy: 26, din: 0.35, dout: 0.16 });
    pop($('h_b2'), t, LN, { from: 1.6, d: 0.4, rot: -6, tout: CUT('hx') - 0.16, dout: 0.16 });
    ee($('h_x1'), t, LS('hx'), CUT('h3') - 0.16, { dy: 26, din: 0.35, dout: 0.16 });
    pop($('h_x2'), t, TK, { from: 1.6, d: 0.4, rot: -5, tout: CUT('h3') - 0.16, dout: 0.16 });
    ee($('h_x3'), t, WF('hx', 'lari') - 0.05, CUT('h3') - 0.16, { dy: 24, din: 0.35, dout: 0.16 });
    pop($('h_sp'), t, SP, { from: 0.4, d: 0.36, rot: 10, tout: CUT('h4') - 0.16, dout: 0.16, base: 'rotate(4deg)' });
    ee($('h_c1'), t, FAM - 0.05, CUT('h4') - 0.16, { dy: 26, din: 0.35, dout: 0.16 });
    pop($('h_c2'), t, PG, { from: 1.5, d: 0.4, rot: -4, tout: CUT('h4') - 0.16, dout: 0.16 });
    ee($('h_d1'), t, H4, CUT('i3') - 0.18, { dy: 24, din: 0.3, dout: 0.18 });
    pop($('h_d2'), t, WF('h4', 'dataran'), { from: 1.9, d: 0.42, rot: -5, tout: CUT('i3') - 0.18, dout: 0.18 });
    pop($('h_d3'), t, WF('h4', 'mahkota'), { from: 1.9, d: 0.42, rot: 4, tout: CUT('i3') - 0.18, dout: 0.18 });
    pop($('h_pg'), t, WF('h4', 'pasir'), { from: 0.4, d: 0.36, rot: -8, tout: CUT('i3') - 0.18, dout: 0.16 });
  }

  // =====================================================================
  // INTRO + ROUTE stickers / place pills
  // =====================================================================
  const STK = [                                                        // [id, html, class, x, y, t_in, t_out, rot]
    ['s_th', 'organized run! <span class="emo">🙌</span>', 'white', 300, 600, WF('i3', 'organize'), CUT('r1') - 0.15, 3],
    ['s_pk', '<span class="emo">🅿️</span> park your vehicles', 'white', 70, 380, LS('r2'), CUT('r3') - 0.15, -3],
    ['s_ev', 'elevation? <span class="emo">🤷‍♀️</span>', 'white', 80, 1470, WF('r4', 'elevation'), CUT('r5') - 0.15, -4],
    ['s_ez', 'easy pace je <span class="emo">🐢</span>', 'lime', 520, 1490, WF('r4', 'easy'), CUT('r5') - 0.15, 3],
    ['s_st', '<span class="emo">📍</span> START · sebelah Arc', 'lime', 40, 170, LS('r5'), CUT('r6') - 0.08, -2],
    ['s_lp', '<span class="emo">🔁</span> loop keliling taman', 'white', 40, 170, LS('r6'), CUT('r7') - 0.08, 2],
    ['s_cw', 'ikut arah jam <span class="emo">🔃</span>', 'lime', 300, 600, WF('r6', 'ikut'), CUT('r7') - 0.1, 3],
    ['s_lx', '<span class="emo">🛹</span> tepi Laman Xtreme', 'white', 40, 170, LS('r7'), CUT('r8') - 0.08, -2],
    ['s_kn', '<span class="emo">↪️</span> belok kanan', 'white', 40, 170, LS('r8'), CUT('r9') - 0.08, 2],
    ['s_dh', '<span class="emo">⬇️</span> DOWNHILL', 'white', 40, 170, LS('r9'), CUT('r10') - 0.08, -2],
    ['s_pb', 'kejar PB! <span class="emo">⚡</span>', 'lime', 330, 600, WF('r9', 'kejar'), CUT('r10') - 0.1, 4],
    ['s_bus', '<span class="emo">🚌</span> bus terminal · on your left', 'white', 40, 170, LS('r10'), CUT('r11') - 0.08, 2],
    ['s_jb', '<span class="emo">🛣️</span> tepi Jalan Bandar', 'white', 40, 170, LS('r11'), CUT('r12') - 0.08, -2],
    ['s_el', 'elevation gain <span class="emo">⛰️</span>', 'lime', 330, 600, WF('r11', 'elevation'), CUT('r12') - 0.1, -3],
    ['s_gpx', '<span class="emo">🧭</span> ikut GPX', 'white', 40, 170, LS('r12'), CUT('r13') - 0.08, 2],
    ['s_bk', 'balik ke dataran <span class="emo">🏁</span>', 'lime', 330, 600, WF('r12', 'pusing'), CUT('r13') - 0.1, 3],
    ['s_cd', 'cooldown sama-sama <span class="emo">🧘‍♀️</span>', 'white', 70, 380, WF('a1', 'cooldown'), CUT('a2') - 0.12, -3],
    ['s_gp', 'wajib GROUP PHOTO <span class="emo">📸</span>', 'lime', 60, 380, WF('a2', 'wajib'), CUT('p1') - 0.12, -3],
    ['s_lap', 'lapar? <span class="emo">🤤</span>', 'white', 80, 650, WF('p4', 'lapar'), CUT('p5') - 0.12, -5],
    ['s_ps', 'paling suka <span class="emo">💜</span>', 'white', 80, 200, WF('p5', 'paling'), CUT('p6') - 0.12, -3],
    ['s_tp', 'lari tak penat <span class="emo">😌</span>', 'lime', 330, 600, WF('p5', 'tak'), CUT('p6') - 0.12, 3],
    ['s_cs', 'coming soon <span class="emo">👀</span>', 'white', 560, 690, WF('o1', 'pula'), CUT('o2') - 0.12, 5],
  ];
  add(`<div id="stks" class="abs" style="left:0;top:0;width:1080px;height:1920px">${STK.map(s =>
    `<div class="stk ${s[2]}" id="${s[0]}" data-rr="inline-flex" style="left:${s[3]}px;top:${s[4]}px">${s[1]}</div>`).join('')}</div>`);
  function renderStk(t) {
    STK.forEach(s => pop($(s[0]), t, s[5], { from: 0.45, d: 0.36, rot: s[7] * 2.5, tout: s[6], dout: 0.16, base: `rotate(${s[7]}deg)` }));
  }

  // 'thanks to @theknightrunners'
  add(`<div id="it" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    ${center(`<span class="ke" style="font-size:84px" id="i_b1" data-rr="inline-block">thanks to</span>`, 300, 'i_b1w')}
    <div class="abs" style="left:0;right:0;top:400px;display:flex;justify-content:center"><div class="stk lime mot" id="i_b2" data-rr="inline-flex" style="position:relative;font-size:56px"><span class="emo" style="font-size:58px">🛡️</span>@theknightrunners</div></div>
  </div>`);
  function renderIntro(t) {
    const on = t >= CUT('i3') && t < CUT('r1');
    $('it').style.display = on ? '' : 'none';
    if (!on) return;
    ee($('i_b1'), t, LS('i3') + 0.02, CUT('r1') - 0.15, { dy: 24, din: 0.35, dout: 0.15 });
    pop($('i_b2'), t, WF('i3', 'the'), { from: 0.5, d: 0.4, rot: -6, tout: CUT('r1') - 0.15, dout: 0.15, base: 'rotate(-2deg)' });
  }

  // location card: Waze / Google Maps (her pinned link)
  add(`<div id="lc" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    ${center(`<span class="ke" style="font-size:84px" id="lc_k" data-rr="inline-block">first, set location</span>`, 420, 'lc_kw')}
    <div class="loc" id="lc_c" data-rr="block" style="top:560px">
      <div class="lt"><div class="lp"><span class="emo">📍</span></div><div><div class="ln">Dataran Mahkota</div><div class="la">Jalan Mawar 7, Taman Mawar, Pasir Gudang</div></div></div>
      <div class="lc"><div id="lc_w"><span class="emo">🚗</span>Waze</div><div id="lc_g"><span class="emo">🗺️</span>Google Maps</div></div>
    </div>
  </div>`);
  function renderLoc(t) {
    const on = t >= CUT('r1') && t < CUT('r2');
    $('lc').style.display = on ? '' : 'none';
    if (!on) return;
    ee($('lc_k'), t, LS('r1'), CUT('r2') - 0.18, { dy: 24, din: 0.35, dout: 0.16 });
    pop($('lc_c'), t, LS('r1') + 0.1, { from: 0.6, d: 0.45, rot: -3, tout: CUT('r2') - 0.18, dout: 0.16 });
    $('lc_w').classList.toggle('on', t >= WF('r1', 'waze'));
    $('lc_g').classList.toggle('on', t >= WF('r1', 'google'));
  }

  // FREE parking stamp
  add(`<div id="fr" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div class="abs" style="left:0;right:0;top:560px;display:flex;justify-content:center"><div class="stampS" id="fr_s" data-rr="flex" style="position:relative"><b>FREE!</b><i>parking <span class="emo">🎉</span></i></div></div>
  </div>`);
  function renderFree(t) {
    const on = t >= CUT('r2') && t < CUT('r3');
    $('fr').style.display = on ? '' : 'none';
    if (!on) return;
    pop($('fr_s'), t, WF('r2', 'free'), { from: 2.3, d: 0.32, rot: -12, tout: CUT('r3') - 0.15, dout: 0.15, base: 'rotate(-5deg)' });
  }

  // =====================================================================
  // MAP — her Strava loop (frosted footage behind). r3-r4: one loop, PR medals light up; r15: 2 more loops, loop counter.
  // =====================================================================
  const M = D.map;
  const mapPts = M.path.map(p => [p[0] - M.ox, p[1] - M.oy]);
  const segL = [0];
  for (let i = 1; i < mapPts.length; i++) segL.push(segL[i - 1] + Math.hypot(mapPts[i][0] - mapPts[i - 1][0], mapPts[i][1] - mapPts[i - 1][1]));
  const LEN = segL[segL.length - 1];
  const uOf = node => segL[node] / LEN;
  function ptAt(u) {
    const d = (((u % 1) + 1) % 1 || (u >= 1 ? 1 : 0)) * LEN;
    let i = 1; while (i < segL.length - 1 && segL[i] < d) i++;
    const f = (d - segL[i - 1]) / Math.max(1e-6, segL[i] - segL[i - 1]);
    return [lerp(mapPts[i - 1][0], mapPts[i][0], f), lerp(mapPts[i - 1][1], mapPts[i][1], f)];
  }
  const PR = [[9, 260, 1034], [13, 332, 878], [46, 686, 1728], [54, 344, 1728], [62, 266, 1384]];   // her PR medals [node, x, y]
  const pathD = mapPts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
  const mapSvg = (id, sc) => `<svg id="${id}" class="abs" style="left:0;top:0;overflow:visible" width="${M.w * sc}" height="${M.h * sc}" viewBox="0 0 ${M.w} ${M.h}">
      <path id="${id}_tu" d="${pathD}" class="rline" stroke="#0A1230" stroke-width="${(15 / sc * 0.9).toFixed(1)}" stroke-dasharray="${LEN.toFixed(1)}" stroke-dashoffset="${LEN.toFixed(1)}"/>
      <path id="${id}_tr" d="${pathD}" class="rline" stroke="#D17BFF" stroke-width="${(9 / sc * 0.9).toFixed(1)}" stroke-dasharray="${LEN.toFixed(1)}" stroke-dashoffset="${LEN.toFixed(1)}" opacity=".95"/>
      ${PR.map((k, j) => `<circle id="${id}_k${j}" cx="${(k[1] - M.ox).toFixed(1)}" cy="${(k[2] - M.oy).toFixed(1)}" r="${(30 / Math.sqrt(sc)).toFixed(1)}" fill="none" stroke="#D17BFF" stroke-width="${(7 / Math.sqrt(sc)).toFixed(1)}" opacity="0"/>`).join('')}
      <g id="${id}_dot"><circle r="${(20 / Math.sqrt(sc)).toFixed(1)}" fill="#D17BFF" opacity=".4"/><circle r="${(12 / Math.sqrt(sc)).toFixed(1)}" fill="#fff" stroke="#0A1230" stroke-width="${(6 / Math.sqrt(sc)).toFixed(1)}"/></g>
    </svg>`;
  const MS = 900 / M.w, MH = M.h * MS;                                 // big card scale
  add(`<div id="rmap" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    ${center(`<span class="ke" style="font-size:80px" id="m_k" data-rr="inline-block">route dia</span>`, 250, 'm_kw')}
    ${center(`<span class="kb l" style="font-size:118px" id="m_t" data-rr="inline-block">2 KM / LOOP</span>`, 340, 'm_tw')}
    ${center(`<span class="ke" style="font-size:80px" id="m_k2" data-rr="inline-block">repeat je lagi</span>`, 250, 'm_k2w')}
    ${center(`<span class="kb l" style="font-size:118px" id="m_t2" data-rr="inline-block">+2 LOOP <span class="emo" style="-webkit-text-stroke:0">🔁</span></span>`, 340, 'm_t2w')}
    <div id="mcard" class="abs" data-rr="block" style="left:90px;top:500px;width:900px;height:${MH.toFixed(0)}px;border-radius:34px;overflow:hidden;border:6px solid #fff;box-shadow:0 24px 60px rgba(0,0,0,.45)">
      <img src="${M.img}" style="position:absolute;left:0;top:0;width:900px;height:${MH.toFixed(0)}px">
      ${mapSvg('mb', MS)}
      <div class="ptag" style="left:16px;top:16px;font-size:22px;padding:8px 14px 8px 10px"><span class="emo">🧡</span>my strava</div>
      <div class="chip8" id="m_km" style="left:18px;top:${(MH - 86).toFixed(0)}px"><span class="emo">🏃‍♀️</span><b id="m_kmn">0.0</b> km</div>
    </div>
    <div class="lps abs" id="m_lps" data-rr="flex" style="left:0;right:0;top:${(500 + MH + 30).toFixed(0)}px">
      <div id="m_l0"><b>1</b>LOOP</div><div id="m_l1"><b>2</b>LOOP</div><div id="m_l2"><b>3</b>LOOP</div>
    </div>
  </div>`);
  const invInOut = y => { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (E.inOut(m) < y) a = m; else b = m; } return (a + b) / 2; };
  const MAPDOT0 = LS('r3') + 0.15, MAPDOT1 = Math.min(CUT('r5') - 0.3, LS('r4') + 2.6);   // one loop
  const LP0 = LS('r15') + 0.05, LP1 = Math.max(LP0 + 1.6, LE('r15') - 0.05);              // two more loops
  function setDot(id, u, sc, trail = true) {
    const [x, y] = ptAt(u);
    $(id + '_dot').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    const f = u >= 1 ? 1 : clamp(u % 1);
    const off = trail ? (LEN * (1 - f)).toFixed(1) : LEN.toFixed(1);
    $(id + '_tr').setAttribute('stroke-dashoffset', off);
    $(id + '_tu').setAttribute('stroke-dashoffset', off);
  }
  function setPR(id, u, sc, show_) {
    PR.forEach((k, j) => {
      const uk = uOf(k[0]), on = show_ && u >= uk - 1e-4;
      const c = $(id + '_k' + j);
      c.setAttribute('opacity', on ? '1' : '0');
      const a = on ? bell(clamp((u - uk) / 0.08)) : 0;
      c.setAttribute('r', ((30 + 16 * a) / Math.sqrt(sc)).toFixed(1));
    });
  }
  function renderMap(t) {
    const s1 = t >= CUT('r3') - 0.01 && t < CUT('r5'), s2 = t >= CUT('r15') - 0.01 && t < CUT('fin');
    if (!(s1 || s2)) { $('rmap').style.display = 'none'; return; }
    $('rmap').style.display = '';
    if (s1) {
      ee($('m_k'), t, LS('r3'), CUT('r5') - 0.2, { dy: 22, din: 0.35, dout: 0.18 });
      pop($('m_t'), t, WF('r3', '2'), { from: 1.8, d: 0.42, rot: -5, tout: CUT('r5') - 0.2, dout: 0.18 });
      show($('m_k2'), 0); show($('m_t2'), 0); show($('m_lps'), 0);
      pop($('mcard'), t, LS('r3') - 0.02, { from: 0.6, d: 0.5, rot: 3, tout: CUT('r5') - 0.2, dout: 0.18 });
      const u = E.inOut(P(t, MAPDOT0, MAPDOT1 - MAPDOT0));
      setDot('mb', u, MS); setPR('mb', u, MS, true);
      $('m_kmn').textContent = (2 * u).toFixed(1);
    } else {
      show($('m_k'), 0); show($('m_t'), 0);
      ee($('m_k2'), t, LS('r15'), CUT('fin') - 0.2, { dy: 22, din: 0.35, dout: 0.18 });
      pop($('m_t2'), t, WF('r15', 'lagi'), { from: 1.8, d: 0.42, rot: -5, tout: CUT('fin') - 0.2, dout: 0.18 });
      pop($('mcard'), t, CUT('r15') + 0.02, { from: 0.6, d: 0.45, rot: -3, tout: CUT('fin') - 0.2, dout: 0.18 });
      const u = 2 * E.inOut(P(t, LP0, LP1 - LP0));                    // 0..2 = two laps
      setDot('mb', u, MS, true); setPR('mb', 0, MS, false);
      $('m_kmn').textContent = (2 + 2 * u).toFixed(1);
      ee($('m_lps'), t, CUT('r15') + 0.15, CUT('fin') - 0.2, { dy: 30, din: 0.35, dout: 0.18, blur: 0 });
      $('m_l0').classList.add('on');
      $('m_l1').classList.toggle('on', u >= 1);
      $('m_l2').classList.toggle('on', u >= 2 - 1e-4);
    }
  }

  // =====================================================================
  // PiP MINI-MAP (route section): her Strava loop in the top-right corner, the dot moves to each place as she names it
  // =====================================================================
  const PS = 380 / M.w, PH = M.h * PS;
  add(`<div id="pip" class="abs" data-rr="block" style="left:660px;top:150px;width:380px;height:${PH.toFixed(0)}px;border-radius:24px;overflow:hidden;border:5px solid #fff;box-shadow:0 14px 34px rgba(0,0,0,.45)">
    <img src="${M.img}" style="position:absolute;left:0;top:0;width:380px;height:${PH.toFixed(0)}px">
    ${mapSvg('pm', PS)}
    <div class="ptag"><span class="emo">📍</span>dataran mahkota</div>
    <div class="stk lime" id="pp_l1" data-rr="inline-flex" style="left:96px;top:${(PH / 2 - 30).toFixed(0)}px;font-size:28px;padding:8px 16px 8px 12px;border-width:2px"><span class="emo" style="font-size:30px">✅</span>LOOP 1</div>
  </div>`);
  const N = M.node;
  const PMOV = [                                                       // [t0, t1, from node, to node]
    [LS('r7') - 0.1, LE('r7') - 0.05, N.start, N.lamanx],
    [LS('r8') - 0.1, LE('r8') - 0.05, N.lamanx, 16],
    [LS('r9'), LE('r9') - 0.3, 16, 28],
    [LS('r10') - 0.1, LS('r10') + 0.9, 28, N.ne],
    [LS('r11'), WF('r11', 'masuk') - 0.1, N.ne, 44],
    [WF('r11', 'masuk'), LE('r11') - 0.2, 44, N.zink + 1],
    [LS('r12'), LE('r12') - 0.1, N.zink + 1, N.fin],
  ];
  const PIPON = [[LS('r5') - 0.05, CUT('r15')]];
  function renderPip(t) {
    const w = PIPON.find(([a, b]) => t >= a - 0.01 && t < b);
    if (!w) { $('pip').style.display = 'none'; return; }
    pop($('pip'), t, w[0], { from: 0.5, d: 0.4, tout: w[1] - 0.2, dout: 0.18 });
    let u = 0;
    PMOV.forEach(([a, b, n0, n1]) => { if (t >= a) u = lerp(uOf(n0), uOf(n1), E.inOut(P(t, a, Math.max(0.01, b - a)))); });
    setDot('pm', u, PS); setPR('pm', 0, PS, false);
    pop($('pp_l1'), t, WF('r13', 'first'), { from: 0.4, d: 0.36, rot: -8 });
  }

  // DAH SAMPAI + LOOP 1, '2 more?! 😭'
  add(`<div id="ds" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    ${center(`<span class="kb l" style="font-size:112px" id="ds_t" data-rr="inline-block">DAH SAMPAI! <span class="emo" style="-webkit-text-stroke:0">🏁</span></span>`, 620, 'ds_tw')}
    <div class="abs" style="left:0;right:0;top:770px;display:flex;justify-content:center"><div class="stampS" id="ds_s" data-rr="flex" style="position:relative"><b>LOOP 1</b><i>done! <span class="emo">✅</span></i></div></div>
    <div class="abs" style="left:0;right:0;top:620px;display:flex;justify-content:center"><div class="stk white mot" id="ds_m" data-rr="inline-flex" style="position:relative;font-size:84px;padding:20px 38px">2 more?! <span class="emo" style="font-size:88px">😭</span></div></div>
  </div>`);
  function renderDs(t) {
    const on = t >= CUT('r13') && t < CUT('r15');
    $('ds').style.display = on ? '' : 'none';
    if (!on) return;
    pop($('ds_t'), t, LS('r13') + 0.02, { from: 1.8, d: 0.4, rot: -5, tout: CUT('r14') - 0.15, dout: 0.14 });
    pop($('ds_s'), t, WF('r13', 'first'), { from: 2.2, d: 0.32, rot: -12, tout: CUT('r14') - 0.15, dout: 0.14, base: 'rotate(-4deg)' });
    pop($('ds_m'), t, WF('r14', '2'), { from: 2.0, d: 0.34, rot: 14, tout: CUT('r15') - 0.12, dout: 0.14, base: 'rotate(3deg)' });
  }

  // FINISH! + 6.0 KM counter
  add(`<div id="fn" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div id="fn_g" style="position:absolute;left:0;right:0;top:110px;height:540px;background:linear-gradient(180deg,rgba(6,10,28,0) 0%,rgba(6,10,28,.42) 30%,rgba(6,10,28,.42) 72%,rgba(6,10,28,0) 100%)"></div>
    <div class="abs" style="left:0;right:0;top:200px;display:flex;justify-content:center"><div class="stampS" id="fn_k" data-rr="flex" style="position:relative"><b id="fn_n">0.0 KM</b><i>total, 3 loop <span class="emo">🔁</span></i></div></div>
    ${center(`<span class="kb l" style="font-size:128px" id="fn_t" data-rr="inline-block">FINISH! <span class="emo" style="-webkit-text-stroke:0">🏁</span></span>`, 440, 'fn_tw')}
  </div>`);
  const KM0 = LS('fin') - 0.05, KM1 = WF('fin', 'km') + 0.15, FIN = WF('fin', 'finish');
  function renderFin(t) {
    const on = t >= CUT('fin') && t < CUT('a1');
    $('fn').style.display = on ? '' : 'none';
    if (!on) return;
    $('fn_g').style.opacity = (E.outCubic(P(t, CUT('fin'), 0.3)) * (1 - P(t, CUT('a1') - 0.2, 0.2))).toFixed(3);
    pop($('fn_k'), t, KM0, { from: 0.5, d: 0.4, rot: 6, tout: CUT('a1') - 0.18, dout: 0.16, base: 'rotate(-3deg)' });
    $('fn_n').textContent = (6 * E.outCubic(P(t, KM0 + 0.1, KM1 - KM0))).toFixed(1) + ' KM';
    pop($('fn_t'), t, FIN, { from: 1.9, d: 0.4, rot: -5, tout: CUT('a1') - 0.18, dout: 0.16 });
  }

  // group photo: SAY CHEESE (white flash), the landscape card sits on its blurred fill under a dark scrim
  add(`<div id="gp" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div id="g_scr" class="abs" style="left:${CARD[0]}px;top:${CARD[1]}px;width:${CARD[2]}px;height:${CARD[3]}px;border-radius:34px;box-shadow:0 0 0 2400px rgba(6,10,28,.6)"></div>
    <div id="flash" class="abs" style="left:0;top:0;width:1080px;height:1920px;background:#fff"></div>
    <div class="abs" style="left:0;right:0;top:1270px;display:flex;justify-content:center"><div class="stk white mot" id="ch_s" data-rr="inline-flex" style="position:relative;font-size:80px;padding:20px 38px">SAY CHEESE! <span class="emo" style="font-size:80px">🧀</span></div></div>
  </div>`);
  const CH = WF('a2', 'cheese');
  function renderGp(t) {
    const on = t >= CUT('a2') && t < CUT('p1');
    $('gp').style.display = on ? '' : 'none';
    if (!on) return;
    show($('g_scr'), E.outCubic(P(t, CUT('a2'), 0.3)) * (1 - P(t, CUT('p1') - 0.2, 0.2)));
    show($('flash'), 0.85 * (1 - E.outCubic(P(t, CH + 0.12, 0.35))) * (t >= CH + 0.12 ? 1 : 0));
    pop($('ch_s'), t, WF('a2', 'say'), { from: 1.8, d: 0.32, rot: 10, tout: CUT('p1') - 0.12, dout: 0.14, base: 'rotate(3deg)' });
  }

  // =====================================================================
  // REVIEW: 8.5/10, checklist, food truck, BREEZY, safety card, blinkers ON
  // =====================================================================
  add(`<div id="rv" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div class="card14" id="rv_c" data-rr="block" style="top:1060px">
      <div class="xk2">MY REVIEW <i>Dataran Mahkota</i></div>
      <div class="rate"><b id="rv_n">0.0</b><i>/ 10</i><span class="emo">⭐</span></div>
      <div class="rbar">${Array.from({ length: 10 }, (_, k) => `<i><b id="rv_b${k}"></b></i>`).join('')}</div>
    </div>
  </div>`);
  const RV0 = WF('p1', 'bagi'), RV1 = WF('p1', '8.5') + 0.35;
  function renderRv(t) {
    const on = t >= CUT('p1') && t < CUT('p2');
    $('rv').style.display = on ? '' : 'none';
    if (!on) return;
    pop($('rv_c'), t, LS('p1') + 0.05, { from: 0.6, d: 0.45, rot: -3, tout: CUT('p2') - 0.18, dout: 0.16 });
    const v = 8.5 * E.outCubic(P(t, RV0, RV1 - RV0));
    $('rv_n').textContent = v.toFixed(1);
    for (let k = 0; k < 10; k++) $('rv_b' + k).style.width = (100 * clamp(v - k)).toFixed(1) + '%';
  }
  const CK = [['🧺', 'picnic', WF('p3', 'picnic')], ['🪁', 'main layang-layang', WF('p3', 'layang')], ['⚽', 'main football', WF('p3', 'football')],
              ['🛼', 'kasut roda, with safety', WF('p3', 'kasut')]];
  add(`<div id="ck" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    ${center(`<span class="ke" style="font-size:84px" id="ck_k" data-rr="inline-block">bukan untuk</span>`, 300, 'ck_kw')}
    ${center(`<span class="kb l" style="font-size:118px" id="ck_t" data-rr="inline-block">RUNNERS JE! <span class="emo" style="-webkit-text-stroke:0">👀</span></span>`, 396, 'ck_tw')}
    <div class="card14" id="ck_c" data-rr="block" style="top:1010px;padding:30px 36px 32px">
      <div class="xk2">FAMILY-FRIENDLY <i>untuk semua</i></div>
      ${CK.map((c, k) => `<div class="ck8" id="ck_${k}" style="font-size:40px"><span class="emo" style="font-size:46px">${c[0]}</span>${c[1]}<span class="bx" id="ck_b${k}">✓</span></div>`).join('')}
    </div>
  </div>`);
  function renderCk(t) {
    const on = t >= CUT('p2') && t < CUT('p4');
    $('ck').style.display = on ? '' : 'none';
    if (!on) return;
    ee($('ck_k'), t, LS('p2') + 0.05, CUT('p3') - 0.15, { dy: 24, din: 0.35, dout: 0.15 });
    pop($('ck_t'), t, WF('p2', 'runners'), { from: 1.6, d: 0.4, rot: -5, tout: CUT('p3') - 0.15, dout: 0.15 });
    ee($('ck_c'), t, CUT('p3') + 0.02, CUT('p4') - 0.2, { dy: 60, din: 0.32, dout: 0.18, blur: 0 });
    CK.forEach((c, k) => {
      const lit = t >= c[2] - 0.05;
      $('ck_' + k).style.opacity = lit ? '1' : '0.45';
      $('ck_b' + k).classList.toggle('on', lit);
      const pk = bell(P(t, c[2] - 0.05, 0.3));
      $('ck_' + k).style.transform = `scale(${(1 + 0.04 * pk).toFixed(4)})`;
    });
  }
  // FOOD TRUCK, BREEZY (+ drifting leaves)
  add(`<div id="fb" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    ${center(`<span class="kb l" style="font-size:124px" id="ft_t" data-rr="inline-block">FOOD TRUCK</span>`, 330, 'ft_tw')}
    ${center(`<span class="ke" style="font-size:92px" id="ft_k" data-rr="inline-block">kan ada! <span class="emo">🌮</span></span>`, 470, 'ft_kw')}
    ${center(`<span class="kb l" style="font-size:136px" id="bz_t" data-rr="inline-block">BREEZY <span class="emo" style="-webkit-text-stroke:0">🍃</span></span>`, 340, 'bz_tw')}
  </div>`);
  function renderFb(t) {
    const on = t >= CUT('p4') && t < CUT('p6');
    $('fb').style.display = on ? '' : 'none';
    if (!on) return;
    pop($('ft_t'), t, WF('p4', 'food'), { from: 1.7, d: 0.4, rot: -5, tout: CUT('p5') - 0.15, dout: 0.15 });
    ee($('ft_k'), t, WF('p4', 'kan') - 0.05, CUT('p5') - 0.15, { dy: 24, din: 0.3, dout: 0.15 });
    pop($('bz_t'), t, WF('p5', 'breezy'), { from: 1.7, d: 0.42, rot: -6, tout: CUT('p6') - 0.15, dout: 0.15 });
  }
  // safety card: after the bus terminal the road is narrow
  add(`<div id="sf" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div class="card14" id="sf_c" data-rr="block" style="top:960px;border-color:rgba(255,176,32,.8)">
      <div class="xk2" style="color:#FFB020">⚠️ CAREFUL <i>lepas bus terminal</i></div>
      <div class="ck8" id="sf_1" style="font-size:40px"><span class="emo" style="font-size:46px">🚶‍♀️</span>track pejalan kaki ada<span class="bx on">✓</span></div>
      <div class="ck8" id="sf_2" style="font-size:40px"><span class="emo" style="font-size:46px">🛣️</span>cuma road kecil<span class="bx wn">!</span></div>
      <div class="ck8" id="sf_3" style="font-size:40px;background:rgba(255,176,32,.16)"><span class="emo" style="font-size:46px">🚗</span>careful dengan kereta<span class="bx wn">!</span></div>
    </div>
    <div class="abs" style="left:0;right:0;top:360px;display:flex;justify-content:center"><div class="stampS" id="sf_s" data-rr="flex" style="position:relative"><b>SAFETY FIRST!</b><i>blinkers kena on <span class="emo">🚨</span></i></div></div>
    <div class="led" id="led0" style="left:440px;top:270px"></div><div class="led" id="led1" style="left:582px;top:270px"></div>
  </div>`);
  const BL0 = WF('p7', 'blinkers') - 0.05;
  function renderSf(t) {
    const on = t >= CUT('p6') && t < CUT('o1');
    $('sf').style.display = on ? '' : 'none';
    if (!on) return;
    ee($('sf_c'), t, CUT('p6') + 0.05, CUT('p7') - 0.2, { dy: 60, din: 0.32, dout: 0.18, blur: 0 });
    [['sf_1', 'track'], ['sf_2', 'road'], ['sf_3', 'careful']].forEach(([id, w]) => {   // rows shown faintly, lit up on her word
      const t0 = WF('p6', w) - 0.05, lit = t >= t0, pk = bell(P(t, t0, 0.3));
      $(id).style.opacity = lit ? '1' : '0.35';
      $(id).style.transform = `scale(${(1 + 0.04 * pk).toFixed(4)})`;
    });
    pop($('sf_s'), t, LS('p7') + 0.02, { from: 2.2, d: 0.32, rot: -10, tout: CUT('o1') - 0.15, dout: 0.15, base: 'rotate(-3deg)' });
    [0, 1].forEach(k => {                                              // blinking lights from 'blinkers'
      const el = $('led' + k);
      if (t < BL0 || t >= CUT('o1') - 0.15) { el.style.display = 'none'; return; }
      const ph = Math.floor((t - BL0) * 6 + k) % 2 === 0;
      el.style.display = '';
      el.style.background = ph ? (k ? '#FF3355' : '#FFFFFF') : 'rgba(255,255,255,.08)';
      el.style.boxShadow = ph ? `0 0 30px 12px ${k ? 'rgba(255,51,85,.85)' : 'rgba(255,255,255,.85)'}` : 'none';
    });
  }

  // =====================================================================
  // OUTRO — next: Iskandar Puteri -> comment CTA -> sharing is caring + name tag
  // =====================================================================
  add(`<div id="ou" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div id="o_g" style="position:absolute;left:0;right:0;top:160px;height:700px;background:linear-gradient(180deg,rgba(6,10,28,0) 0%,rgba(6,10,28,.42) 30%,rgba(6,10,28,.42) 72%,rgba(6,10,28,0) 100%)"></div>
    ${center(`<span class="ke" style="font-size:84px" id="o_a1" data-rr="inline-block">next video <span class="emo">👉</span></span>`, 250, 'o_a1w')}
    ${center(`<span class="kb l" style="font-size:132px" id="o_a2" data-rr="inline-block">ISKANDAR</span>`, 348, 'o_a2w')}
    ${center(`<span class="kb l" style="font-size:132px" id="o_a3" data-rr="inline-block">PUTERI <span class="emo" style="-webkit-text-stroke:0">📍</span></span>`, 492, 'o_a3w')}
    ${center(`<span class="ke" style="font-size:84px" id="o_b1" data-rr="inline-block">runners</span>`, 300, 'o_b1w')}
    ${center(`<span class="kb l" style="font-size:118px" id="o_b2" data-rr="inline-block">PASIR GUDANG,</span>`, 396, 'o_b2w')}
    ${center(`<span class="kb" style="font-size:78px" id="o_b3" data-rr="inline-block">mana lagi spot best? <span class="emo" style="-webkit-text-stroke:0">🤔</span></span>`, 556, 'o_b3w')}
    <div class="abs" style="left:0;right:0;top:760px;display:flex;justify-content:center"><div class="stk lime" id="o_cm" data-rr="inline-flex" style="position:relative;font-size:50px"><span class="emo">💬</span>comment kat bawah <span class="emo">👇</span></div></div>
    ${center(`<span class="ke" style="font-size:96px" id="o_c1" data-rr="inline-block">sharing is caring</span>`, 1000, 'o_c1w')}
    <div class="abs" style="left:0;right:0;top:1120px;display:flex;justify-content:center"><div class="emo" id="o_ht" data-rr="block" style="position:relative;font-size:150px;line-height:1">❤️</div></div>
    <div class="abs" style="left:0;right:0;top:1770px;display:flex;justify-content:center"><div class="stk dark" id="o_nm" data-rr="inline-flex" style="position:relative;font-size:38px"><span class="emo">🏃‍♀️</span>Amalina Ilias</div></div>
  </div>`);
  function renderOut(t) {
    const on = t >= CUT('o1');
    $('ou').style.display = on ? '' : 'none';
    if (!on) return;
    $('o_g').style.opacity = (E.outCubic(P(t, CUT('o1'), 0.3)) * (1 - P(t, CUT('o2') - 0.2, 0.2))).toFixed(3);
    ee($('o_a1'), t, LS('o1') + 0.02, CUT('o2') - 0.15, { dy: 24, din: 0.35, dout: 0.15 });
    pop($('o_a2'), t, WF('o1', 'iskandar'), { from: 1.7, d: 0.4, rot: -5, tout: CUT('o2') - 0.15, dout: 0.15 });
    pop($('o_a3'), t, WF('o1', 'puteri'), { from: 1.7, d: 0.4, rot: 4, tout: CUT('o2') - 0.15, dout: 0.15 });
    ee($('o_b1'), t, LS('o2') + 0.02, 1e9, { dy: 24, din: 0.35 });
    pop($('o_b2'), t, WF('o2', 'pasir'), { from: 1.6, d: 0.4, rot: -4 });
    ee($('o_b3'), t, WF('o2', 'mana') - 0.05, 1e9, { dy: 24, din: 0.35 });
    pop($('o_cm'), t, WF('o2', 'comment'), { from: 0.4, d: 0.36, rot: -8, base: 'rotate(-2deg)' });
    ee($('o_c1'), t, LS('o3') - 0.02, 1e9, { dy: 24, din: 0.35 });
    pop($('o_ht'), t, WF('o3', 'caring'), { from: 0.2, d: 0.45, rot: -12 });
    if (t >= WF('o3', 'caring') + 0.45) $('o_ht').style.transform = `scale(${(1 + 0.08 * Math.pow(Math.max(0, Math.sin((t - WF('o3', 'caring')) * 6.5)), 6)).toFixed(4)})`;
    ee($('o_nm'), t, LE('o3') - 0.1, 1e9, { dy: 24, din: 0.4 });
  }

  // floating emojis: tears on '2 more', leaves in the breeze, hearts at the end (seeded, drawn from t only)
  let sd = 20261226; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const FLW = [[WF('r14', '2') + 0.1, CUT('r15'), '💧', 6, 'cry'], [WF('p5', 'breezy') - 0.2, CUT('p6'), '🍃', 9, 'wind'],
               [WF('o3', 'caring'), TOTAL + 1, '💜', 10, 'rise']];
  const FLP = [];
  FLW.forEach((w, j) => { for (let k = 0; k < w[3]; k++) FLP.push({ w: j, x: rnd(), y: rnd(), sp: 0.6 + rnd() * 0.8, ph: rnd() * 6.28, sz: 0.7 + rnd() * 0.6, del: rnd() * 0.5 }); });
  add(`<div id="fl" class="abs" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden">${FLP.map((p, k) =>
    `<div class="flo emo" id="fl${k}" data-rr="block" style="font-size:${(62 * p.sz).toFixed(0)}px">${FLW[p.w][2]}</div>`).join('')}</div>`);
  function renderFl(t) {
    let any = false;
    FLP.forEach((p, k) => {
      const w = FLW[p.w], el = $('fl' + k), tau = t - w[0] - p.del;
      if (tau <= 0 || t >= w[1]) { el.style.display = 'none'; return; }
      any = true;
      let x, y, r = 0;
      if (w[4] === 'cry') { x = 400 + 280 * p.x + 30 * Math.sin(p.ph + tau * 3); y = 720 + 520 * p.sp * tau * (1 + tau); }
      else if (w[4] === 'wind') { x = -120 + ((p.x * 1300 + 700 * p.sp * tau) % 1340); y = 200 + 900 * p.y + 60 * Math.sin(p.ph + tau * 2.4); r = 200 * tau * p.sp + p.ph * 50; }
      else { x = 120 + 840 * p.x + 40 * Math.sin(p.ph + tau * 2); y = 1500 - 320 * p.sp * tau; }
      el.style.display = '';
      el.style.opacity = (Math.min(1, tau * 4) * (1 - P(t, w[1] - 0.25, 0.25)) * (w[4] === 'rise' ? 1 - P(tau, 2.2, 0.8) : 1)).toFixed(3);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg)`;
    });
    $('fl').style.display = any ? '' : 'none';
  }

  // confetti (LOOP 1, FINISH)
  const NCF = 70, CFC = ['#D17BFF', '#FFFFFF', '#FF7A00', '#3FD0C9', '#FF4FA3', '#0A1230', '#D17BFF'];
  const CFP = Array.from({ length: NCF }, (_, k) => ({ side: k % 2, ang: rnd(), sp: rnd(), spin: (rnd() - 0.5) * 1500, fl: 5 + rnd() * 9,
    ph: rnd() * 6.28, del: rnd() * 0.14, w: 12 + rnd() * 8, h: 20 + rnd() * 12, col: CFC[k % CFC.length] }));
  add(`<div id="cf" class="abs" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden;z-index:5">${CFP.map((p, k) =>
    `<i class="cf" id="cf${k}" data-rr="block" style="width:${p.w.toFixed(1)}px;height:${p.h.toFixed(1)}px;margin:${(-p.h / 2).toFixed(1)}px 0 0 ${(-p.w / 2).toFixed(1)}px;background:${p.col}"></i>`).join('')}</div>`);
  const CFB = [[WF('r13', 'first'), 'pop', 540, 840], [FIN, 'cannon', 1400]];
  const CFD = 2.3, KD = 2.4, GT = 260;
  function renderConfetti(t) {
    let b = null; CFB.forEach(x => { if (t >= x[0] && t < x[0] + CFD) b = x; });
    if (!b) { $('cf').style.display = 'none'; return; }
    $('cf').style.display = '';
    CFP.forEach((p, k) => {
      const el = $('cf' + k), tau = t - b[0] - p.del;
      if (tau <= 0) { el.style.display = 'none'; return; }
      let x0, y0, vx, vy;
      if (b[1] === 'pop') { const a = p.ang * 2 * Math.PI, v = 650 + 1000 * p.sp; x0 = b[2]; y0 = b[3]; vx = Math.cos(a) * v; vy = Math.sin(a) * v * 0.85 - 500; }
      else { const a = (58 + 24 * p.ang) * Math.PI / 180, v = 1700 + 1100 * p.sp; x0 = p.side ? 1100 : -20; y0 = b[2]; vx = (p.side ? -1 : 1) * Math.cos(a) * v; vy = -Math.sin(a) * v; }
      const f = (1 - Math.exp(-KD * tau)) / KD;
      const x = x0 + vx * f + 22 * Math.sin(p.fl * tau + p.ph) * Math.min(1, tau * 2);
      const y = y0 + (vy - GT) * f + GT * tau;
      el.style.display = '';
      el.style.opacity = (1 - E.inCubic(P(tau, CFD - 0.6, 0.45))).toFixed(3);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(p.spin * tau).toFixed(1)}deg) scaleY(${Math.cos(p.fl * tau + p.ph).toFixed(3)})`;
    });
  }

  // ---------------------------------------------------------------- captions (word by word; position per section)
  const cap = add(`<div id="cap"></div>`);
  const CAPOFF = [[0, CUT('i3')]];                                     // hook: kinetic text instead
  const capTop = l => (['r3', 'r4', 'r15'].includes(l) ? 1690 : l === 'a2' ? 1420 : ['p1'].includes(l) ? 1560 : ['p3'].includes(l) ? 1640
    : ['p6'].includes(l) ? 1660 : ['o2', 'o3'].includes(l) ? 1560 : l === 'r1' ? 1400 : 1400);
  let curChunk = -1, spans = [];
  function renderCaps(t) {
    const off = CAPOFF.some(([a, b]) => t >= a && t < b);
    let k = -1;
    if (!off) for (let i = 0; i < WD.chunks.length; i++) if (t >= WD.chunks[i].s && t < WD.chunks[i].e) { k = i; break; }
    if (k < 0) { cap.style.display = 'none'; return; }
    cap.style.display = '';
    const c = WD.chunks[k];
    if (k !== curChunk) {
      cap.innerHTML = c.w.map(w => `<span class="w ${w.c}" data-rr="inline-block">${w.t}</span>`).join('');
      spans = [...cap.children];
      curChunk = k;
    }
    cap.style.top = capTop(c.w[0].l) + 'px';
    const a = E.outExpo(P(t, c.s, 0.2)), b = P(t, c.e - 0.08, 0.08);
    cap.style.opacity = (a * (1 - b)).toFixed(3);
    cap.style.transform = `translateY(${((1 - a) * 18).toFixed(2)}px)`;
    c.w.forEach((w, i) => {
      const s = spans[i], on = t >= w.s - 0.03;
      s.classList.toggle('on', on);
      s.style.opacity = on ? '1' : '0.72';
      const pk = bell(P(t, w.s - 0.03, 0.28));
      s.style.transform = `scale(${(1 + 0.05 * pk).toFixed(4)}) translateY(${(-6 * pk).toFixed(2)}px)`;
    });
  }

  function renderBody(t) {
    renderFrost(t); renderStk(t); renderIntro(t); renderLoc(t); renderFree(t); renderMap(t); renderPip(t); renderDs(t); renderFin(t);
    renderGp(t); renderRv(t); renderCk(t); renderFb(t); renderSf(t); renderOut(t); renderFl(t); renderConfetti(t); renderCaps(t);
  }
