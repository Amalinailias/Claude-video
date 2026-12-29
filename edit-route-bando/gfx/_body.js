  // =====================================================================
  // VIDEO 13 — Route Bando: JB's iconic night run. Neon YELLOW #FFE600 + black-blue outline (matches the yellow route line on her map).
  // Every shot exactly as filmed (full frame, no zoom, no push-in, no shake). Times come from her voiceover's word timeline (WORDS,
  // tools/vo13.py).
  // Hook: 'korang RUNNER BARU KAT JB?' (one statement) -> 'meh I spill' -> 'JB's iconic NIGHT RUN' (drumroll) ->
  //       ROUTE BANDO! slams over her Route Bando map (frosted), a dot runs the loop and lights the km markers.
  // Intro: stretching, Oppo goodies (landscape card), rain, 'NO JOKE!' stamp. Route: a PiP mini-map follows the dot to each place
  // she names, a pill per place; her Strava card for the extra km; U-turn; group photo flash; JOTIC card (covers her top);
  // the full map back to the dataran; DAH SAMPAI + 7.3 km counter + confetti. Outro: 'route BORING?' -> 'Kan ROUTE BANDO ada!',
  // next-route poll (Kapak / Adda Heights / UTM), comment CTA, name tag.
  // =====================================================================
  const T = {};
  const BR = [];
  const br = (t0, t1, clip, src, rate = 1) => BR.push([+t0.toFixed(3), +t1.toFixed(3), clip, +src.toFixed(3), +rate.toFixed(4)]);
  const center = (html, top, id) => `<div class="abs" style="left:0;right:0;top:${top}px;display:flex;justify-content:center"><div id="${id}" style="position:relative">${html}</div></div>`;
  const WD = window.WORDS;
  D.words = WD.words;
  const L = WD.lines, TOTAL = WD.total;
  D.total = TOTAL;
  const LS = id => L[id][0], LE = id => L[id][1];
  const WL = {};
  WD.words.forEach(w => { (WL[w.l] = WL[w.l] || []).push(w); });
  const WT = (id, k) => WL[id][k].s;                                   // start of word k of a line
  const WF = (id, txt) => { const w = WL[id].find(x => x.t.replace(/[^\w.]/g, '').toLowerCase().startsWith(txt.toLowerCase())); return w ? w.s : LS(id); };
  const CUT = id => LS(id) - 0.07;                                     // cut just before the line

  // ---------------------------------------------------------------- B-roll plan
  const MAP0 = LS('h4') - 0.08;                                        // 'Route Bando!' -> the map
  const HC = CUT('h2');                                                // opening: her face (IMG_7268 9-11 s, her pick), landscape card
  br(0, HC, 'IMG_7268_bg', 9.0);
  br(HC, MAP0, 'IMG_7248', 0.0);                                      // the big crowd from 'Meh I spill…'
  br(MAP0, CUT('str'), 'IMG_7257', 11.0);                              // frosted under the map card (street lights)
  br(CUT('str'), CUT('opp'), 'IMG_7233', 0.5);                         // her warm-up
  br(CUT('opp'), CUT('rain'), 'OPPO', 0.0);                            // her Oppo clip: the 'oppo | RUN TOGETHER' towel (introduces Oppo)
  br(CUT('rain'), CUT('r2'), 'IMG_7246', 1.6);                         // 'Hujan?' looking up into the rain, then the crowd, off they go from the dataran
  br(CUT('r2'), CUT('r3'), 'IMG_7249', 0.3);                           // tepi hospital
  br(CUT('r3'), CUT('r4'), 'IMG_7250', 4.6);                           // Masjid Sultan Abu Bakar (her selfie)
  br(CUT('r4'), CUT('r5'), 'IMG_7251', 0.3);                           // tepi zoo
  br(CUT('r5'), CUT('r6'), 'IMG_7252', 0.3);                           // the hill by the zoo
  br(CUT('r6'), CUT('r7'), 'IMG_7253', 0.0);                           // Jalan Ayer Molek
  br(CUT('r7'), CUT('r8'), 'IMG_7255', 3.5);                           // centre JB
  br(CUT('r8'), CUT('r9'), 'IMG_7257', 0.0);                           // following the runners (extra km)
  br(CUT('r9'), CUT('r10'), 'IMG_7257', 8.6);                          // the shoplots
  br(CUT('r10'), CUT('r11'), 'IMG_7258', 0.0);                         // after her U-turn (runners coming her way)
  br(CUT('r11'), CUT('r12'), 'IMG_7261', 6.2);                         // back at centre JB
  br(CUT('r12'), CUT('r13'), 'IMG_7262', 3.0);                         // gathering for the group photo
  br(CUT('r13'), CUT('r14'), 'IMG_7263', 0.0);                         // say cheese!
  br(CUT('r14'), LS('r15') - 0.12, 'IMG_7265', 1.0);                  // run back by JOTIC / Tabung Haji (card covers her top)
  br(LS('r15') - 0.12, CUT('fin'), 'IMG_7251', 2.0);                  // frosted under the map: same lane back to the zoo
  br(CUT('fin'), CUT('fin') + 1.5, 'IMG_7267', 0.0);                 // dah sampai: the clock tower at the dataran
  br(CUT('fin') + 1.5, CUT('o1'), 'IMG_7267', 6.5);
  const OSRC = 0.3, PEND = Math.min(TOTAL, CUT('o1') + 14.08 - OSRC); // outro: her at the finish (landscape card) until the clip ends,
  br(CUT('o1'), PEND, 'IMG_7268_bg', OSRC);                            // then the end card on the dark scrim (blurred fill held still)
  if (PEND < TOTAL) br(PEND, TOTAL, 'IMG_7268_bg', 14.0, 0);
  const CARD = [40, 640, 1000, 563];                                   // landscape card (x, y, w, h)
  const HCARD = [40, 760, 1000, 563];
  T.pip = [[-0.42, HC, 'IMG_7268_sq', 8.58, ...HCARD, 'pop', 0, 0],    // already in at t = 0
           [CUT('o1'), PEND, 'IMG_7268_sq', OSRC, ...CARD, 'pop', 0, 0]];
  T.bumps = []; T.shakes = [];                                         // phone's view: no zoom pulses, no shakes
  T.broll = BR; T.lines = L;

  // ---------------------------------------------------------------- frosted panels (mask pass blurs the footage under .gl)
  add(`<div class="gl" id="fz" style="left:0;top:0;width:1080px;height:1920px;border-radius:0;border:0;padding:0;box-shadow:none;background:rgba(6,10,28,.38)"></div>`);
  const FZ = [[MAP0, CUT('str')], [LS('r15') - 0.12, CUT('fin')]];
  function renderFrost(t) {
    let o = 0;
    FZ.forEach(([a, b]) => { if (t >= a - 0.01 && t < b) o = Math.max(o, E.outCubic(P(t, a, 0.25)) * (1 - P(t, b - 0.12, 0.12))); });
    show($('fz'), o);
  }

  // =====================================================================
  // HOOK — 'korang RUNNER BARU KAT JB?' then 'meh I spill' / 'JB's iconic NIGHT RUN' / 'nama dia…'
  // =====================================================================
  const H1 = 0.12, SP = WF('h2', 'meh'), ICO = WF('h2', 'iconic'), NM = WF('h2', 'run');
  add(`<div id="hk" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div id="h_scr" class="abs" style="left:${HCARD[0]}px;top:${HCARD[1]}px;width:${HCARD[2]}px;height:${HCARD[3]}px;border-radius:34px;box-shadow:0 0 0 2400px rgba(6,10,28,.6)"></div>
    <div id="topg" style="position:absolute;left:0;right:0;top:140px;height:720px;background:linear-gradient(180deg,rgba(6,10,28,0) 0%,rgba(6,10,28,.45) 30%,rgba(6,10,28,.45) 72%,rgba(6,10,28,0) 100%)"></div>
    ${center(`<span class="ke" style="font-size:96px" id="h_a1" data-rr="inline-block">korang</span>`, 290, 'h_a1w')}
    ${center(`<span class="kb l" style="font-size:132px" id="h_a2" data-rr="inline-block">RUNNER BARU</span>`, 392, 'h_a2w')}
    ${center(`<span class="kb" style="font-size:132px" id="h_a3" data-rr="inline-block">KAT JB?</span>`, 534, 'h_a3w')}
    ${center(`<span class="ke" style="font-size:92px" id="h_b1" data-rr="inline-block">JB's iconic</span>`, 330, 'h_b1w')}
    ${center(`<span class="kb l" style="font-size:136px" id="h_b2" data-rr="inline-block">NIGHT RUN <span class="emo" style="-webkit-text-stroke:0">🌙</span></span>`, 438, 'h_b2w')}
    <div class="stk white" id="h_sp" data-rr="inline-flex" style="left:610px;top:760px">meh I spill <span class="emo">👇</span></div>
  </div>`);
  function renderHook(t) {
    const on = t < MAP0 + 0.05;
    $('hk').style.display = on ? '' : 'none';
    if (!on) return;
    show($('h_scr'), t < HC - 0.2 ? 1 : 1 - P(t, HC - 0.2, 0.2));      // dark scrim around the opening card (bright blurred fill)
    $('topg').style.opacity = (E.outCubic(P(t, 0, 0.3)) * (1 - P(t, MAP0 - 0.15, 0.15))).toFixed(3);
    const A_OUT = HC - 0.2;
    ee($('h_a1'), t, H1, A_OUT, { dy: 26, din: 0.4, dout: 0.2 });
    pop($('h_a2'), t, H1 + 0.12, { from: 1.45, d: 0.42, rot: -4, tout: A_OUT, dout: 0.2 });
    pop($('h_a3'), t, H1 + 0.3, { from: 1.45, d: 0.42, rot: 3, tout: A_OUT, dout: 0.2 });
    pop($('h_sp'), t, SP, { from: 0.4, d: 0.36, rot: 10, tout: ICO - 0.1, dout: 0.18, base: 'rotate(4deg)' });
    ee($('h_b1'), t, ICO - 0.05, MAP0 - 0.18, { dy: 26, din: 0.35, dout: 0.18 });
    pop($('h_b2'), t, WF('h2', 'night'), { from: 1.5, d: 0.4, rot: -4, tout: MAP0 - 0.18, dout: 0.18 });
  }

  // =====================================================================
  // MAP — her Route Bando map (frosted footage behind): ROUTE BANDO slams in, a dot runs the whole loop and lights each km marker
  // =====================================================================
  const M = D.map;
  const mapPts = M.path.map(p => [p[0] - M.ox, p[1] - M.oy]);
  const segL = [0];
  for (let i = 1; i < mapPts.length; i++) segL.push(segL[i - 1] + Math.hypot(mapPts[i][0] - mapPts[i - 1][0], mapPts[i][1] - mapPts[i - 1][1]));
  const LEN = segL[segL.length - 1];
  const uOf = node => segL[node] / LEN;
  function ptAt(u) {
    const d = clamp(u) * LEN;
    let i = 1; while (i < segL.length - 1 && segL[i] < d) i++;
    const f = (d - segL[i - 1]) / Math.max(1e-6, segL[i] - segL[i - 1]);
    return [lerp(mapPts[i - 1][0], mapPts[i][0], f), lerp(mapPts[i - 1][1], mapPts[i][1], f)];
  }
  const pathD = mapPts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
  const mapSvg = (id, sc) => `<svg id="${id}" class="abs" style="left:0;top:0;overflow:visible" width="${M.w * sc}" height="${M.h * sc}" viewBox="0 0 ${M.w} ${M.h}">
      <path id="${id}_tu" d="${pathD}" class="rline" stroke="#0A1230" stroke-width="${(15 / sc * 0.9).toFixed(1)}" stroke-dasharray="${LEN.toFixed(1)}" stroke-dashoffset="${LEN.toFixed(1)}"/>
      <path id="${id}_tr" d="${pathD}" class="rline" stroke="#FFE600" stroke-width="${(9 / sc * 0.9).toFixed(1)}" stroke-dasharray="${LEN.toFixed(1)}" stroke-dashoffset="${LEN.toFixed(1)}" opacity=".92"/>
      ${M.km.map((k, j) => `<circle id="${id}_k${j}" cx="${(k[1] - M.ox).toFixed(1)}" cy="${(k[2] - M.oy).toFixed(1)}" r="${(15 / Math.sqrt(sc)).toFixed(1)}" fill="none" stroke="#FFE600" stroke-width="${(6 / Math.sqrt(sc)).toFixed(1)}" opacity="0"/>`).join('')}
      <g id="${id}_dot"><circle r="${(17 / Math.sqrt(sc)).toFixed(1)}" fill="#FFE600" opacity=".35"/><circle r="${(10 / Math.sqrt(sc)).toFixed(1)}" fill="#fff" stroke="#0A1230" stroke-width="${(5 / Math.sqrt(sc)).toFixed(1)}"/></g>
    </svg>`;
  const MS = 960 / M.w;                                                // big card scale
  add(`<div id="rmap" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    ${center(`<span class="ke" style="font-size:80px" id="m_k" data-rr="inline-block">JB's iconic night run</span>`, 300, 'm_kw')}
    ${center(`<span class="kb l" style="font-size:126px" id="m_t" data-rr="inline-block">ROUTE BANDO!</span>`, 396, 'm_tw')}
    ${center(`<span class="ke" style="font-size:72px" id="m_k2" data-rr="inline-block">same lane, balik ke dataran <span class="emo">🏁</span></span>`, 420, 'm_k2w')}
    <div id="mcard" class="abs" data-rr="block" style="left:60px;top:660px;width:960px;height:${(M.h * MS).toFixed(0)}px;border-radius:34px;overflow:hidden;border:6px solid #fff;box-shadow:0 24px 60px rgba(0,0,0,.45)">
      <img src="${M.img}" style="position:absolute;left:0;top:0;width:960px;height:${(M.h * MS).toFixed(0)}px">
      ${mapSvg('mb', MS)}
      <div class="abs" style="right:14px;bottom:12px;padding:6px 12px;border-radius:10px;background:rgba(255,255,255,.85);font:700 20px/1 'PJS';color:#0A1230">Google Maps</div>
    </div>
    <div class="plab" id="m_l1" style="left:120px;top:1230px"><span class="emo">🦁</span>zoo</div>
    <div class="plab on" id="m_l2" style="left:120px;top:1230px"><span class="emo">🏁</span>dataran</div>
  </div>`);
  const invInOut = y => { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (E.inOut(m) < y) a = m; else b = m; } return (a + b) / 2; };
  const MAPDOT0 = LS('map') + 0.1, MAPDOT1 = CUT('str') - 0.25;       // 'Ni route dia' -> the dot runs the loop
  const R15A = LS('r15') + 0.05, R15B = LE('r15') - 0.05;             // back over the top, down the zoo road, along the seafront
  function setDot(id, u, sc) {
    const [x, y] = ptAt(u);
    $(id + '_dot').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    $(id + '_tr').setAttribute('stroke-dashoffset', (LEN * (1 - clamp(u))).toFixed(1));
    $(id + '_tu').setAttribute('stroke-dashoffset', (LEN * (1 - clamp(u))).toFixed(1));
    M.km.forEach((k, j) => {
      const uk = uOf(k[0]), on = u >= uk - 1e-4;
      const c = $(id + '_k' + j);
      c.setAttribute('opacity', on ? '1' : '0');
      const a = on ? bell(clamp((u - uk) / 0.06)) : 0;
      c.setAttribute('r', ((15 + 10 * a) / Math.sqrt(sc)).toFixed(1));
    });
  }
  function renderMap(t) {
    const s1 = t >= MAP0 - 0.01 && t < CUT('str'), s2 = t >= LS('r15') - 0.12 && t < CUT('fin');
    if (!(s1 || s2)) { $('rmap').style.display = 'none'; return; }
    $('rmap').style.display = '';
    if (s1) {
      ee($('m_k'), t, MAP0 + 0.25, CUT('str') - 0.2, { dy: 22, din: 0.35, dout: 0.18 });
      pop($('m_t'), t, MAP0 + 0.06, { from: 1.9, d: 0.42, rot: -5, tout: CUT('str') - 0.2, dout: 0.18 });
      show($('m_k2'), 0); show($('m_l1'), 0); show($('m_l2'), 0);
      pop($('mcard'), t, MAP0 + 0.35, { from: 0.6, d: 0.5, rot: 3, tout: CUT('str') - 0.2, dout: 0.18 });
      setDot('mb', E.inOut(P(t, MAPDOT0, MAPDOT1 - MAPDOT0)), MS);
    } else {
      show($('m_k'), 0); show($('m_t'), 0);
      ee($('m_k2'), t, LS('r15') - 0.02, CUT('fin') - 0.2, { dy: 22, din: 0.35, dout: 0.18 });
      pop($('mcard'), t, LS('r15') - 0.05, { from: 0.6, d: 0.45, rot: -3, tout: CUT('fin') - 0.2, dout: 0.18 });
      setDot('mb', lerp(uOf(M.node.top2), 1, E.inOut(P(t, R15A, R15B - R15A))), MS);
      pop($('m_l1'), t, WF('r15', 'zoo'), { from: 0.4, d: 0.35, rot: -8, tout: WF('r15', 'terus') - 0.05, dout: 0.15 });
      pop($('m_l2'), t, WF('r15', 'dataran'), { from: 0.4, d: 0.35, rot: 8, tout: CUT('fin') - 0.2, dout: 0.15 });
    }
  }

  // =====================================================================
  // PiP MINI-MAP (route section): her map in the top-right corner, the dot moves to each place as she names it
  // =====================================================================
  const PS = 380 / M.w;
  add(`<div id="pip" class="abs" data-rr="block" style="left:660px;top:150px;width:380px;height:${(M.h * PS).toFixed(0)}px;border-radius:24px;overflow:hidden;border:5px solid #fff;box-shadow:0 14px 34px rgba(0,0,0,.45)">
    <img src="${M.img}" style="position:absolute;left:0;top:0;width:380px;height:${(M.h * PS).toFixed(0)}px">
    ${mapSvg('pm', PS)}
    <div class="ptag"><span class="emo">📍</span>route bando</div>
  </div>`);
  const N = M.node;
  const PMOV = [                                                       // [t0, t1, from node, to node]
    [LS('r1'), LS('r1') + 0.01, N.start, N.start],
    [LS('r2') - 0.1, LS('r2') + 0.6, N.start, N.hosp],
    [LS('r3') - 0.1, LS('r3') + 0.6, N.hosp, N.masjid],
    [LS('r4') - 0.1, LS('r4') + 0.6, N.masjid, N.zoo],
    [LS('r5') + 0.1, LE('r5') - 0.2, N.zoo, N.top],
    [LS('r6') - 0.1, LE('r6') - 0.6, N.top, N.km3],
    [LS('r7') - 0.1, LS('r7') + 0.8, N.km3, N.corner],
    [LS('r14') + 0.1, LE('r14') - 0.2, N.corner, N.top2],
  ];
  const PIPON = [[LS('r1') - 0.05, CUT('r8')], [LS('r14') - 0.05, LS('r15') - 0.12]];
  function renderPip(t) {
    const w = PIPON.find(([a, b]) => t >= a - 0.01 && t < b);
    if (!w) { $('pip').style.display = 'none'; return; }
    pop($('pip'), t, w[0], { from: 0.5, d: 0.4, tout: w[1] - 0.2, dout: 0.18 });
    let u = uOf(N.start);
    PMOV.forEach(([a, b, n0, n1]) => { if (t >= a) u = lerp(uOf(n0), uOf(n1), E.inOut(P(t, a, Math.max(0.01, b - a)))); });
    setDot('pm', u, PS);
  }

  // =====================================================================
  // INTRO + ROUTE stickers / place pills
  // =====================================================================
  const STK = [                                                        // [id, html, class, x, y, t_in, t_out, rot]
    ['s_str', 'stretching dulu <span class="emo">🧘‍♀️</span>', 'white', 70, 560, WF('str', 'stretching'), CUT('opp') - 0.15, -4],
    ['s_bon', '<span class="emo">🎁</span> BONUS malam ni!', 'white', 70, 150, LS('opp'), CUT('rain') - 0.15, -3],
    ['s_opp', 'free goodies by team OPPO <span class="emo">💚</span>', 'lime', 60, 590, WF('opp', 'free'), CUT('rain') - 0.15, 2],
    ['s_rain', 'hujan? <span class="emo">🌧️</span>', 'white', 80, 400, WF('rain', 'hujan'), CUT('com') - 0.15, -5],
    ['s_sem', 'tetap SEMANGAT! <span class="emo">🔥</span>', 'lime', 330, 560, WF('rain', 'semangat'), CUT('com') - 0.15, 3],
    ['s_dat', '<span class="emo">📍</span> START · dataran', 'lime', 40, 170, LS('r1'), CUT('r2') - 0.08, -2],
    ['s_hos', '<span class="emo">🏥</span> tepi hospital', 'white', 40, 170, LS('r2'), CUT('r3') - 0.08, 2],
    ['s_mas', '<span class="emo">🕌</span> Masjid Sultan Abu Bakar', 'white', 40, 170, LS('r3'), CUT('r4') - 0.08, -2],
    ['s_zoo', '<span class="emo">🦁</span> tepi zoo', 'white', 40, 170, LS('r4'), CUT('r5') - 0.08, 2],
    ['s_buk', '<span class="emo">⛰️</span> bukit sikit tau!', 'white', 40, 170, WF('r5', 'bukit'), CUT('r6') - 0.1, -2],
    ['s_bet', 'calf ready? <span class="emo">🦵</span>', 'lime', 300, 560, WF('r5', 'calf'), CUT('r6') - 0.1, 4],
    ['s_aym', '<span class="emo">🏛️</span> Jalan Ayer Molek', 'white', 40, 170, LS('r6'), CUT('r7') - 0.08, -2],
    ['s_gov', 'deretan bangunan kerajaan', 'dark', 40, 290, WF('r6', 'deretan'), CUT('r7') - 0.1, 0],
    ['s_ct', 'city tour pulak! <span class="emo">📸</span>', 'lime', 300, 560, WF('r6', 'city'), CUT('r7') - 0.1, 4],
    ['s_cjb', '<span class="emo">🏙️</span> centre JB', 'white', 40, 170, LS('r7'), CUT('r8') - 0.08, 2],
    ['s_end', '<span class="emo">✅</span> boleh END sini', 'lime', 330, 560, WF('r7', 'end'), CUT('r8') - 0.1, -3],
    ['s_shp', 'cruising tepi shoplots <span class="emo">🏮</span>', 'white', 60, 360, LS('r9'), CUT('r10') - 0.08, -3],
    ['s_cj2', '<span class="emo">🏙️</span> balik centre JB', 'white', 60, 360, LS('r11'), CUT('r12') - 0.08, 2],
    ['s_grp', 'wajib GROUP PHOTO <span class="emo">📸</span>', 'lime', 60, 360, WF('r12', 'wajib'), CUT('r13') - 0.05, -3],
  ];
  add(`<div id="stks" class="abs" style="left:0;top:0;width:1080px;height:1920px">${STK.map(s =>
    `<div class="stk ${s[2]}" id="${s[0]}" data-rr="inline-flex" style="left:${s[3]}px;top:${s[4]}px">${s[1]}</div>`).join('')}</div>`);
  function renderStk(t) {
    STK.forEach(s => pop($(s[0]), t, s[5], { from: 0.45, d: 0.36, rot: s[7] * 2.5, tout: s[6], dout: 0.16, base: `rotate(${s[7]}deg)` }));
  }

  // rain streaks ('Hujan?'): seeded streaks falling, drawn from t only (deterministic across workers)
  let sd = 20261222; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const RN = Array.from({ length: 90 }, () => ({ x: rnd() * 1180 - 50, y: rnd() * 1920, v: 1500 + rnd() * 900, l: 50 + rnd() * 80, o: 0.25 + rnd() * 0.4, w: 2 + rnd() * 2 }));
  add(`<div id="rain" class="abs" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden">${RN.map((r, k) =>
    `<i id="rn${k}" style="position:absolute;left:0;top:0;width:${r.w.toFixed(1)}px;height:${r.l.toFixed(0)}px;border-radius:2px;background:linear-gradient(180deg,rgba(220,235,255,0),rgba(220,235,255,${r.o.toFixed(2)}))"></i>`).join('')}</div>`);
  const RA = WF('rain', 'hujan') - 0.25, RB = WF('rain', 'runners') + 0.9;
  function renderRain(t) {
    const o = E.outCubic(P(t, RA, 0.3)) * (1 - P(t, RB, 0.5));
    if (!show($('rain'), o)) return;
    RN.forEach((r, k) => {
      const y = ((r.y + r.v * t) % 2100) - 120, x = r.x - 0.18 * ((r.y + r.v * t) % 2100);
      $('rn' + k).style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(10deg)`;
    });
  }

  // 'JB running community? NO JOKE!'
  add(`<div id="cm" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    ${center(`<span class="ke" style="font-size:82px" id="cm_k" data-rr="inline-block">JB running community?</span>`, 320, 'cm_kw')}
    <div class="abs" style="left:0;right:0;top:450px;display:flex;justify-content:center"><div class="stampS" id="cm_s" data-rr="flex" style="position:relative"><b>NO JOKE!</b><i>ramai gila <span class="emo">🔥</span></i></div></div>
  </div>`);
  function renderCom(t) {
    const on = t >= CUT('com') && t < CUT('r1');
    $('cm').style.display = on ? '' : 'none';
    if (!on) return;
    ee($('cm_k'), t, WF('com', 'jb') - 0.05, CUT('r1') - 0.18, { dy: 24, din: 0.35, dout: 0.18 });
    pop($('cm_s'), t, WF('com', 'no'), { from: 2.3, d: 0.32, rot: -12, tout: CUT('r1') - 0.18, dout: 0.18, base: 'rotate(-5deg)' });
  }

  // her Strava card for the extra km (the line leaves the screenshot on the right)
  const SV = D.strava, SVS = 960 / SV.w;
  add(`<div id="sv" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div id="svc" class="abs" data-rr="block" style="left:60px;top:330px;width:960px;height:${(SV.h * SVS).toFixed(0)}px;border-radius:34px;overflow:hidden;border:6px solid #fff;box-shadow:0 24px 60px rgba(0,0,0,.45)">
      <img src="${SV.img}" style="width:960px;height:${(SV.h * SVS).toFixed(0)}px;display:block">
      <div class="ptag" style="left:16px;top:16px;font-size:22px;padding:8px 14px 8px 10px"><span class="emo">🧡</span>my strava</div>
      <div id="sv_ar" class="abs" style="left:${(SV.exit[0] * SVS - 150).toFixed(0)}px;top:${(SV.exit[1] * SVS - 40).toFixed(0)}px;font:800 64px/1 'PJS';color:#FFE600;-webkit-text-stroke:4px #0A1230;paint-order:stroke fill">➜</div>
    </div>
    <div class="stk lime" id="sv_t" data-rr="inline-flex" style="left:470px;top:${(330 + SV.h * SVS + 30).toFixed(0)}px">+ extra km <span class="emo">🏃‍♀️</span></div>
  </div>`);
  function renderStrava(t) {
    const on = t >= CUT('r8') && t < CUT('r9');
    $('sv').style.display = on ? '' : 'none';
    if (!on) return;
    pop($('svc'), t, LS('r8') + 0.05, { from: 0.6, d: 0.45, rot: -3, tout: CUT('r9') - 0.18, dout: 0.16 });
    $('sv_ar').style.transform = `translateX(${(14 * Math.sin((t - LS('r8')) * 9)).toFixed(1)}px)`;
    pop($('sv_t'), t, WF('r8', 'tambah'), { from: 0.4, d: 0.36, rot: 10, tout: CUT('r9') - 0.18, dout: 0.16, base: 'rotate(3deg)' });
  }

  // U-TURN, SAY CHEESE (white flash)
  add(`<div id="ut" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div class="abs" style="left:0;right:0;top:520px;display:flex;justify-content:center"><div class="stk lime mot" id="ut_s" data-rr="inline-flex" style="position:relative;font-size:84px;padding:20px 38px">U-TURN! <span class="emo" style="font-size:84px">↩️</span></div></div>
    <div id="flash" class="abs" style="left:0;top:0;width:1080px;height:1920px;background:#fff"></div>
    <div class="abs" style="left:0;right:0;top:420px;display:flex;justify-content:center"><div class="stk white mot" id="ch_s" data-rr="inline-flex" style="position:relative;font-size:80px;padding:20px 38px">SAY CHEESE! <span class="emo" style="font-size:80px">🧀</span></div></div>
  </div>`);
  const CH = WF('r13', 'cheese');
  function renderUt(t) {
    pop($('ut_s'), t, LS('r10') + 0.02, { from: 2.0, d: 0.32, rot: -14, tout: CUT('r11') - 0.1, dout: 0.14, base: 'rotate(-4deg)' });
    show($('flash'), 0.85 * (1 - E.outCubic(P(t, CH + 0.12, 0.35))) * (t >= CH + 0.12 ? 1 : 0));
    pop($('ch_s'), t, WF('r13', 'say'), { from: 1.8, d: 0.32, rot: 10, tout: CUT('r14') - 0.12, dout: 0.14, base: 'rotate(3deg)' });
  }

  // run back by JOTIC / Tabung Haji: an opaque card over the lower half (covers her top in this selfie)
  add(`<div id="jt" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div id="jt_c" class="abs" data-rr="block" style="left:50px;top:1240px;width:980px;height:760px;border-radius:40px;background:#0A1230;border:3px solid rgba(255,230,0,.75);box-shadow:0 24px 60px rgba(0,0,0,.45);padding:40px 44px">
      <div class="xk"><span>RUN BACK <span class="emo">🏃‍♀️</span></span><i>ikut jalan belakang</i></div>
      <div class="ck8" id="jt_1" style="margin-top:30px;font-size:46px"><span class="emo" style="font-size:52px">🏢</span>JOTIC<span class="bx on">1</span></div>
      <div class="ck8" id="jt_2" style="font-size:46px"><span class="emo" style="font-size:52px">🕋</span>Tabung Haji<span class="bx on">2</span></div>
      <div class="ck8" id="jt_3" style="font-size:40px;background:rgba(255,230,0,.16)"><span class="emo" style="font-size:46px">↩️</span>lane sama, balik ke zoo<span class="bx on">3</span></div>
    </div>
  </div>`);
  function renderJt(t) {
    const on = t >= CUT('r14') && t < LS('r15') - 0.1;
    $('jt').style.display = on ? '' : 'none';
    if (!on) return;
    ee($('jt_c'), t, CUT('r14') + 0.02, LS('r15') - 0.3, { dy: 60, din: 0.3, dout: 0.18, blur: 0 });
    ee($('jt_1'), t, WF('r14', 'jotic') - 0.05, 1e9, { dy: 20, din: 0.3, blur: 4 });
    ee($('jt_2'), t, WF('r14', 'tabung') - 0.05, 1e9, { dy: 20, din: 0.3, blur: 4 });
    ee($('jt_3'), t, LE('r14') - 0.25, 1e9, { dy: 20, din: 0.3, blur: 4 });
  }

  // DAH SAMPAI! + 7.3 km counter + confetti
  add(`<div id="fn" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div id="fn_g" style="position:absolute;left:0;right:0;top:160px;height:700px;background:linear-gradient(180deg,rgba(6,10,28,0) 0%,rgba(6,10,28,.42) 30%,rgba(6,10,28,.42) 72%,rgba(6,10,28,0) 100%)"></div>
    ${center(`<span class="kb l" style="font-size:112px" id="fn_t" data-rr="inline-block">DAH SAMPAI! <span class="emo" style="-webkit-text-stroke:0">🏁</span></span>`, 300, 'fn_tw')}
    <div class="abs" style="left:0;right:0;top:500px;display:flex;justify-content:center"><div class="stampS" id="fn_k" data-rr="flex" style="position:relative"><b id="fn_n">0.0 KM</b><i>total, settle! <span class="emo">✅</span></i></div></div>
  </div>`);
  const KM0 = WF('fin', 'total') - 0.1, KM1 = WF('fin', 'km') + 0.15;
  function renderFin(t) {
    const on = t >= CUT('fin') && t < CUT('o1');
    $('fn').style.display = on ? '' : 'none';
    if (!on) return;
    $('fn_g').style.opacity = (E.outCubic(P(t, CUT('fin'), 0.3)) * (1 - P(t, CUT('o1') - 0.2, 0.2))).toFixed(3);
    pop($('fn_t'), t, LS('fin') + 0.02, { from: 1.8, d: 0.4, rot: -5, tout: CUT('o1') - 0.18, dout: 0.16 });
    pop($('fn_k'), t, KM0, { from: 0.5, d: 0.4, rot: 6, tout: CUT('o1') - 0.18, dout: 0.16, base: 'rotate(-3deg)' });
    $('fn_n').textContent = (7.3 * E.outCubic(P(t, KM0 + 0.1, KM1 - KM0))).toFixed(1) + ' KM';
  }

  // =====================================================================
  // OUTRO — 'siapa cakap running kena guna route BORING?' -> 'Kan ROUTE BANDO ada!' -> next-route poll -> comment CTA + name
  // =====================================================================
  const OPTS = [['🪓', 'Route Kapak', 'kapak'], ['⛰️', 'Adda Heights', 'adda'], ['🎓', 'UTM', 'utm']];
  add(`<div id="ou" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div id="o_scr" class="abs" style="left:${CARD[0]}px;top:${CARD[1]}px;width:${CARD[2]}px;height:${CARD[3]}px;border-radius:34px;box-shadow:0 0 0 2400px rgba(6,10,28,.62)"></div>
    ${center(`<span class="ke" style="font-size:80px" id="o_a1" data-rr="inline-block">siapa cakap running</span>`, 250, 'o_a1w')}
    ${center(`<span class="kb" style="font-size:96px" id="o_a2" data-rr="inline-block">kena guna route</span>`, 350, 'o_a2w')}
    ${center(`<span class="kb l" style="font-size:118px" id="o_a3" data-rr="inline-block">BORING? <span class="emo" style="-webkit-text-stroke:0">😴</span></span>`, 460, 'o_a3w')}
    ${center(`<span class="ke" style="font-size:96px" id="o_b1" data-rr="inline-block">kan</span>`, 270, 'o_b1w')}
    ${center(`<span class="kb l" style="font-size:124px" id="o_b2" data-rr="inline-block">ROUTE BANDO</span>`, 360, 'o_b2w')}
    ${center(`<span class="kb" style="font-size:104px" id="o_b3" data-rr="inline-block">ada! <span class="emo" style="-webkit-text-stroke:0">🌙</span></span>`, 498, 'o_b3w')}
    ${center(`<span class="ke" style="font-size:84px" id="o_c1" data-rr="inline-block">next nak route mana? <span class="emo">👀</span></span>`, 420, 'o_c1w')}
    <div id="o_poll" class="abs" data-rr="flex" style="left:60px;top:1236px;width:960px;display:flex;gap:22px">
      ${OPTS.map((o, k) => `<div style="flex:1;display:flex"><div class="opt" id="o_o${k}" data-rr="flex"><span class="emo">${o[0]}</span><b>${o[1]}</b></div></div>`).join('')}
    </div>
    <div class="abs" style="left:0;right:0;top:1452px;display:flex;justify-content:center"><div class="stk lime" id="o_cm" data-rr="inline-flex" style="position:relative;font-size:46px"><span class="emo">💬</span>drop kat comment now! <span class="emo">👇</span></div></div>
    <div class="stk white" id="o_bye" data-rr="inline-flex" style="left:600px;top:1090px;font-size:52px">bye-bye! <span class="emo">👋</span></div>
    <div class="abs" style="left:0;right:0;top:1770px;display:flex;justify-content:center"><div class="stk dark" id="o_nm" data-rr="inline-flex" style="position:relative;font-size:38px"><span class="emo">🏃‍♀️</span>Amalina Ilias</div></div>
  </div>`);
  const OB = LS('o2'), OC = LS('o3');
  function renderOut(t) {
    const on = t >= CUT('o1');
    $('ou').style.display = on ? '' : 'none';
    if (!on) return;
    show($('o_scr'), E.outCubic(P(t, CUT('o1'), 0.3)));                // dark scrim around the card: her blurred fill is bright
    $('o_scr').style.background = `rgba(6,10,28,${(0.62 * E.inOut(P(t, PEND - 0.24, 0.24))).toFixed(3)})`;   // fills in as the card leaves
    ee($('o_a1'), t, LS('o1') + 0.05, OB - 0.12, { dy: 24, din: 0.35, dout: 0.16 });
    ee($('o_a2'), t, WF('o1', 'kena') - 0.05, OB - 0.12, { dy: 24, din: 0.35, dout: 0.16 });
    pop($('o_a3'), t, WF('o1', 'boring'), { from: 1.6, d: 0.38, rot: -5, tout: OB - 0.12, dout: 0.16 });
    ee($('o_b1'), t, OB - 0.02, OC - 0.12, { dy: 24, din: 0.3, dout: 0.16 });
    pop($('o_b2'), t, WF('o2', 'route'), { from: 1.7, d: 0.4, rot: -4, tout: OC - 0.12, dout: 0.16 });
    pop($('o_b3'), t, WF('o2', 'ada'), { from: 1.6, d: 0.38, rot: 4, tout: OC - 0.12, dout: 0.16 });
    ee($('o_c1'), t, OC, 1e9, { dy: 24, din: 0.35 });
    show($('o_poll'), t >= LS('o4') - 0.1 ? 1 : 0);
    OPTS.forEach((o, k) => {
      pop($('o_o' + k), t, WF('o4', o[2]), { from: 0.4, d: 0.36, rot: (k - 1) * 8 });
      $('o_o' + k).classList.toggle('hl', t >= WF('o4', o[2]) && t < WF('o4', o[2]) + 0.6);
    });
    pop($('o_cm'), t, WF('o5', 'drop'), { from: 0.4, d: 0.36, rot: -8, base: 'rotate(-2deg)' });
    ee($('o_nm'), t, LE('o5') - 0.1, 1e9, { dy: 24, din: 0.4 });
    pop($('o_bye'), t, WF('bye', 'bye'), { from: 0.4, d: 0.36, rot: 10, base: 'rotate(5deg)' });
  }

  // confetti (DAH SAMPAI and the end)
  const NCF = 70, CFC = ['#FFE600', '#FFFFFF', '#FF7A00', '#3FD0C9', '#FF4FA3', '#0A1230', '#FFE600'];
  const CFP = Array.from({ length: NCF }, (_, k) => ({ side: k % 2, ang: rnd(), sp: rnd(), spin: (rnd() - 0.5) * 1500, fl: 5 + rnd() * 9,
    ph: rnd() * 6.28, del: rnd() * 0.14, w: 12 + rnd() * 8, h: 20 + rnd() * 12, col: CFC[k % CFC.length] }));
  add(`<div id="cf" class="abs" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden;z-index:5">${CFP.map((p, k) =>
    `<i class="cf" id="cf${k}" data-rr="block" style="width:${p.w.toFixed(1)}px;height:${p.h.toFixed(1)}px;margin:${(-p.h / 2).toFixed(1)}px 0 0 ${(-p.w / 2).toFixed(1)}px;background:${p.col}"></i>`).join('')}</div>`);
  const CFB = [[LS('fin') + 0.02, 'cannon', 1400], [KM1, 'pop', 540, 640], [WF('o2', 'ada'), 'cannon', 1350]];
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
  const CAPOFF = [[0, MAP0 + 0.0], [MAP0, CUT('str')]];               // hook + map title: kinetic text instead
  const capTop = l => (l === 'opp' ? 1700 : l === 'r14' ? 1760 : ['o3', 'o4', 'o5', 'bye'].includes(l) ? 1590 : ['r15'].includes(l) ? 1300 : 1400);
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
    renderFrost(t); renderMap(t); renderPip(t); renderStk(t); renderRain(t); renderCom(t); renderStrava(t); renderUt(t); renderJt(t);
    renderFin(t); renderOut(t); renderConfetti(t); renderCaps(t);
  }
