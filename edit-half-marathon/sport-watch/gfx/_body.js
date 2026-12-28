  // =====================================================================
  // VIDEO 15 — design 3 'SPORT WATCH' (she asked for 2 new design styles after the casual + elegant ones). Her clips play full
  // frame in colour (phone's view, HLG passthrough in compose8.py) with a running-watch display on top:
  //   status bar ('● OUTDOOR RUN', GPS bars) -> route title (serif kicker + bold name + 📍 chip)
  //   watch face = her route picture in a squircle, the runner dot doing the real loops on her traced line, a lap ring round it
  //   LOOP counter landing on the number she says, DISTANCE odometer rolling to 21.10 km, a bar to the 🏅 medal
  //   'HALF MARATHON' = a watch notification (achievement toast) + the title swaps to the result
  // Twist: 'But…' = the watch pauses (black screen, ⏸), Route Kucing 4 loops: odometer to 42.20 km, the bar doubles (🏅 halfway,
  // 🏆 at the end), 'MARATHONER! 🏆' in gold + toast + gold flash + confetti. CTA: a 'workout history' list of her 4 routes.
  // No sound effects (her call on the last two designs); the song only.
  // =====================================================================
  const T = {};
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
  const CUT = id => LS(id) - 0.07;
  const NAVY = '#0A1230', GOLD = '#FFD23A';
  const BR = [];
  const br = (t0, t1, clip, src, rate = 1) => { if (t1 - t0 > 0.01) BR.push([+t0.toFixed(3), +t1.toFixed(3), clip, +src.toFixed(3), +rate.toFixed(4)]); };
  const seq = (t0, t1, list) => {
    let t = t0;
    list.forEach(([c, s, mx], i) => { const e = i === list.length - 1 ? t1 : Math.min(t1, t + mx); br(t, e, c, s); t = e; });
  };
  const center = (html, top, id) => `<div class="abs" style="left:0;right:0;top:${top}px;display:flex;justify-content:center"><div id="${id}" style="position:relative">${html}</div></div>`;
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  // ---------------------------------------------------------------- routes (as she says them)
  const R = [
    { id: 't', l1: 't1', l2: 't2', name: 'TAMAN MERDEKA', sub: 'Johor Bahru', subW: 'taman', emo: '🌳', col: '#FF2DAA', n: 21, placeW: 'taman', numW: '21', suf: '', k: 'tm' },
    { id: 'd', l1: 'd1', l2: 'd2', name: 'DATARAN MAHKOTA', sub: 'Pasir Gudang', subW: 'pasir', emo: '👑', col: '#D17BFF', n: 10.5, placeW: 'dataran', numW: '10.5', suf: '', k: 'dm' },
    { id: 'o', l1: 'o1', l2: 'o2', name: 'ORANG LIDI', sub: 'Iskandar Puteri', subW: 'iskandar', emo: '🧍', col: '#FF7A00', n: 4, placeW: 'orang', numW: '4', suf: 'je', k: 'ol' },
    { id: 'k', l1: 'k1', l2: 'k2', name: 'ROUTE KUCING', sub: 'Johor Bahru', subW: 'jb', emo: '🐱', col: '#C8FF3D', n: 2, placeW: 'route', numW: '2', suf: 'sahaja', k: 'rk' },
  ];
  const NEXT = ['d1', 'o1', 'k1', 'b0'];
  R.forEach((r, i) => {
    r.t0 = CUT(r.l1); r.t1 = CUT(NEXT[i]);
    r.c1 = WF(r.l1, r.numW) + 0.12;
    r.c0 = Math.max(WF(r.l1, 'loop'), Math.min(WF(r.l1, r.placeW) + 0.3, r.c1 - 0.9));
    r.hm = WF(r.l2, 'half');
    r.res = WL[r.l2].slice(0, WL[r.l2].findIndex(w => norm(w.t).startsWith('half'))).map(w => w.t).join(' ');   // as she says it: 'you ALSO are actually doing'
  });
  const TW0 = CUT('b0'), TW1 = CUT('b1'), TW2 = CUT('c1');
  const TC0 = WF('b1', 'loop') - 0.05, TC1 = WF('b1', '4') + 0.12;
  const MAR = WF('b2', 'marathoner');
  const easeCount = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const countAt = (r, t) => r.n * easeCount(P(t, r.c0, r.c1 - r.c0));
  T.routes = R.map(r => ({ id: r.id, n: r.n, c0: r.c0, c1: r.c1 }));
  T.tw = { c0: TC0, c1: TC1 };

  // ---------------------------------------------------------------- her footage (same clips / in-points as the other designs)
  const HC = CUT('t1');
  br(0, HC, 'IMG_7312', 2.05);
  const TME = Math.min(R[0].t1, R[0].t0 + 4.2);                        // 6559 held at 4.2 s (from 4.5 s it turns to a parked car)
  br(R[0].t0, TME, 'IMG_6559', 0.0); br(TME, R[0].t1, 'IMG_6559', 4.2, 0);
  seq(R[1].t0, R[1].t1, [['IMG_7403', 0.4, 2.7], ['IMG_7410', 5.2]]);
  const OLE = Math.min(R[2].t1, R[2].t0 + 6.05);
  br(R[2].t0, OLE, 'IMG_6021', 1.0); br(OLE, R[2].t1, 'IMG_6021', 7.05, 0);
  const RKE = Math.min(R[3].t1, R[3].t0 + 3.6 + 3.3);
  seq(R[3].t0, RKE, [['IMG_5087', 0.0, 3.6], ['IMG_5087', 7.6]]);
  if (RKE < R[3].t1 - 0.01) br(RKE, R[3].t1, 'IMG_5087', 10.9, 0);
  br(TW1, CUT('b2'), 'IMG_5087', 11.0);
  br(CUT('b2'), TW2, 'IMG_5080', 1.75);
  const FOOT = [[0, TW0], [TW1, TW2]];                                // footage windows; the black watch screen elsewhere
  const onFoot = t => FOOT.some(([a, b]) => t >= a && t < b);

  // =====================================================================
  // BACKGROUND (pause + CTA screens), shades over the footage
  // =====================================================================
  add(`<div id="bg"><div class="grid"></div></div>`);
  add(`<div id="topg"></div>`);
  add(`<div id="botg"></div>`);
  function routeAt(t) {
    for (const r of R) if (t >= r.t0 && t < r.t1) return r;
    if (t >= TW1 && t < TW2) return R[3];
    return null;
  }
  function colAt(t) {
    if (t >= MAR - 0.1 && t < TW2) return GOLD;
    const r = routeAt(t);
    return r ? r.col : (t < HC ? R[0].col : '#FFFFFF');
  }
  function renderBg(t) {
    const fo = onFoot(t);
    show($('bg'), fo ? 0 : 1);
    const hookIn = E.outCubic(P(t, HC - 0.2, 0.3));
    show($('topg'), fo ? (t < HC ? 0.55 + 0.45 * hookIn : 1) : 0);
    show($('botg'), fo ? (t < HC ? hookIn : 1) : 0);
    document.documentElement.style.setProperty('--ac', colAt(t));
  }

  // =====================================================================
  // STATUS BAR + ACHIEVEMENT TOAST (top)
  // =====================================================================
  add(`<div id="sb" class="abs" style="left:0;top:0;width:1080px;height:200px">
    <div class="pill" id="sb_l" style="left:70px;top:92px"><i class="dot" id="sb_d"></i>OUTDOOR RUN</div>
    <div class="pill" id="sb_r" style="right:70px;top:92px"><span class="emo" style="font-size:26px">📍</span>GPS<span class="bars">${[8, 13, 18, 22].map((h, k) => `<i id="sb_b${k}" style="height:${h}px"></i>`).join('')}</span></div>
  </div>`);
  add(`<div id="toast" data-rr="flex"><div class="ic"><span class="emo" id="to_e">🏅</span></div><div class="tx"><b id="to_b">HALF MARATHON</b><span id="to_s">21.1 KM · DONE ✓</span></div></div>`);
  const TOASTS = R.map(r => [r.hm - 0.05, r.t1 - 0.2, '🏅', 'HALF MARATHON', '21.1 KM · DONE ✓'])
    .concat([[MAR - 0.05, LS('cg') - 0.08, '🏆', 'FULL MARATHON', '42.2 KM · MARATHONER ✓'],
      [LS('cg') - 0.06, TW2 - 0.2, '🎉', 'CONGRATULATIONS!', 'NEW BADGE · MARATHONER 🏆']]);       // voiceover 2: 'Congratulations!'
  function renderTop(t) {
    let tst = null; TOASTS.forEach(x => { if (t >= x[0] && t < x[1]) tst = x; });
    const fo = onFoot(t);
    const ta = tst ? E.outBack(P(t, tst[0], 0.5)) : 0, tb = tst ? E.inCubic(P(t, tst[1] - 0.22, 0.22)) : 0;
    const sbo = fo && t >= 0.25 ? (1 - (tst ? Math.min(1, P(t, tst[0], 0.2)) * (1 - tb) : 0)) * E.outCubic(P(t, 0.25, 0.35)) : 0;
    if (show($('sb'), sbo)) {
      $('sb_d').style.opacity = (0.55 + 0.45 * Math.abs(Math.cos(t * 3.2))).toFixed(3);
      for (let k = 0; k < 4; k++) $('sb_b' + k).style.opacity = k < 3 || Math.sin(t * 2.1) > -0.6 ? '1' : '0.3';
    }
    const to = $('toast');
    if (!tst || !show(to, Math.min(1, P(t, tst[0], 0.15)) * (1 - tb))) { to.style.display = 'none'; return; }
    to.style.transform = `translateY(${((1 - ta) * -170 - tb * 40).toFixed(1)}px) scale(${(0.96 + 0.04 * Math.min(1, ta)).toFixed(4)})`;
    if ($('to_e').textContent !== tst[2]) { $('to_e').textContent = tst[2]; $('to_b').textContent = tst[3]; $('to_s').textContent = tst[4]; }
  }

  // =====================================================================
  // HOOK — voiceover 2: 'tak rasa PELIK KE? 🤔' behind her (was 'did you KNOW?')
  // =====================================================================
  add(`<div id="hk" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div class="behindonly abs" style="left:0;top:0;width:1080px;height:1920px">
      ${center(`<span class="ke" style="font-size:100px" id="h_a1" data-rr="inline-block">tak rasa</span>`, 380, 'h_a1w')}
      ${center(`<span class="kb" style="font-size:132px;color:${R[0].col};-webkit-text-stroke:5px ${NAVY}" id="h_a2" data-rr="inline-block">PELIK KE? <span class="emo" style="-webkit-text-stroke:0">🤔</span></span>`, 490, 'h_a2w')}
    </div>
  </div>`);
  function renderHook(t) {
    const on = t < HC + 0.05;
    $('hk').style.display = on ? '' : 'none';
    if (!on) return;
    ee($('h_a1'), t, WF('h1', 'tak') - 0.05, HC - 0.16, { dy: 26, din: 0.35, dout: 0.16 });
    pop($('h_a2'), t, WF('h1', 'pelik') - 0.04, { from: 1.55, d: 0.42, rot: -5, tout: HC - 0.16, dout: 0.16 });
  }

  // =====================================================================
  // ROUTE TITLE (line 1) -> RESULT (line 2), one set per route + the twist
  // =====================================================================
  const nameFs = s => Math.min(104, Math.floor(940 / (s.length * 0.7)));
  const TT = R.map(r => ({ id: r.id, l1: r.l1, l2: r.l2, t0: r.t0, t1: r.t1, kick: 'kalau you run loop', name: r.name, nameT: WF(r.l1, r.placeW),
    chip: `<span class="emo">📍</span>${r.sub}`, chipT: WF(r.l1, r.subW), res: r.res, resT: LS(r.l2), big: 'HALF MARATHON!', bigT: r.hm, col: r.col }));
  TT.push({ id: 'w', l1: 'b1', l2: 'b2', t0: TW1, t1: TW2, kick: 'kalau you run loop', name: 'ROUTE KUCING', nameT: WF('b1', 'route'),
    chip: `4 kali?! <span class="emo">😳</span>`, chipT: WF('b1', '4'), res: 'you sebenarnya dah', resT: LS('b2'), big: 'MARATHONER!', bigT: MAR, col: R[3].col,
    mid: 'ENTITLED AS A', midT: WF('b2', 'entitled') });
  add(`<div id="rt" class="abs" style="left:0;top:0;width:1080px;height:1920px">${TT.map(q => `
    ${center(`<span class="ke" id="q_k${q.id}" data-rr="inline-block">${q.kick}</span>`, 236, `q_k${q.id}w`)}
    ${center(`<span class="kb" style="font-size:${nameFs(q.name)}px" id="q_n${q.id}" data-rr="inline-block">${q.name}</span>`, 300, `q_n${q.id}w`)}
    ${center(`<span class="chip" id="q_c${q.id}" data-rr="inline-flex">${q.chip}</span>`, 422, `q_c${q.id}w`)}
    ${center(`<span class="ke" id="q_r${q.id}" data-rr="inline-block">${q.res}</span>`, 236, `q_r${q.id}w`)}
    ${q.mid ? center(`<span class="kb" style="font-size:74px" id="q_m${q.id}" data-rr="inline-block">${q.mid}</span>`, 302, `q_m${q.id}w`) : ''}
    ${q.id === 'k' ? center(`<span class="stk ac" id="q_too" data-rr="inline-flex" style="--ac:${q.col};font-size:52px"><i style="font:italic 400 60px/1 'ISerif'">too!</i> <span class="emo">🙌</span></span>`, 420, 'tooWrap') : ''}
    ${center(`<span class="kb" style="font-size:${q.mid ? 104 : 100}px;color:${q.mid ? GOLD : q.col};-webkit-text-stroke:5px ${NAVY}" id="q_h${q.id}" data-rr="inline-block">${q.big}${q.mid ? ' <span class="emo" style="-webkit-text-stroke:0">🏆</span>' : ''}</span>`, q.mid ? 392 : 300, `q_h${q.id}w`)}`).join('')}
  </div>`);
  function renderRt(t) {
    const on = (t >= R[0].t0 - 0.01 && t < TW0) || (t >= TW1 && t < TW2);
    $('rt').style.display = on ? '' : 'none';
    if (!on) return;
    TT.forEach(q => {
      const out1 = q.resT - 0.12, out = q.t1 - 0.18;
      if (t < q.t0 - 0.05 || t >= q.t1 + 0.05) {
        ['k', 'n', 'c', 'r', 'h', 'm'].forEach(s => { const e = $('q_' + s + q.id); if (e) e.style.display = 'none'; });
        if (q.id === 'k') $('q_too').style.display = 'none';            // set on every frame (out-of-order workers)
        return;
      }
      ee($('q_k' + q.id), t, q.t0 + 0.04, out1, { dy: 24, din: 0.35, dout: 0.14 });
      pop($('q_n' + q.id), t, q.nameT - 0.04, { from: 1.45, d: 0.42, rot: -3, tout: out1, dout: 0.14 });
      pop($('q_c' + q.id), t, q.chipT - 0.03, { from: 0.4, d: 0.36, rot: -6, tout: out1, dout: 0.14 });
      ee($('q_r' + q.id), t, q.resT - 0.02, out, { dy: 24, din: 0.35, dout: 0.16 });
      if (q.mid) pop($('q_m' + q.id), t, q.midT - 0.04, { from: 1.4, d: 0.4, rot: -2, tout: out, dout: 0.16 });
      const h = pop($('q_h' + q.id), t, q.bigT - 0.04, { from: q.mid ? 2.0 : 1.6, d: 0.45, rot: -4, tout: out, dout: 0.16 });
      if (q.id === 'k') pop($('q_too'), t, WF('k2', 'too') - 0.03, { from: 0.3, d: 0.38, rot: 12, tout: out, dout: 0.16, base: 'rotate(-3deg)' });
      if (h && q.mid && t > MAR + 0.5) $('q_h' + q.id).style.transform = `scale(${(1 + 0.05 * Math.pow(Math.max(0, Math.sin((t - MAR) * 7)), 8)).toFixed(4)})`;
    });
  }

  // =====================================================================
  // WATCH FACE + DATA + BAR (bottom)
  // =====================================================================
  const RT = window.ROUTES15, MK = ['tm', 'dm', 'ol', 'rk'];
  const mPath = (k, sc = 1) => RT.routes[k].pts.map((q, i) => (i ? 'L' : 'M') + (q[0] * sc).toFixed(1) + ' ' + (q[1] * sc).toFixed(1)).join(' ') + (k === 'ol' ? '' : ' Z');
  const RW = 304 + 28, RH = 368 + 28, RR = 76;                         // lap ring: a rounded rect 14 px round the face
  const ringD = `M ${RR} 3 H ${RW - RR} A ${RR - 3} ${RR - 3} 0 0 1 ${RW - 3} ${RR} V ${RH - RR} A ${RR - 3} ${RR - 3} 0 0 1 ${RW - RR} ${RH - 3} H ${RR} A ${RR - 3} ${RR - 3} 0 0 1 3 ${RH - RR} V ${RR} A ${RR - 3} ${RR - 3} 0 0 1 ${RR} 3 Z`;
  add(`<div id="hud" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div id="wf" data-rr="block">
      <svg class="ring" width="${RW}" height="${RH}" viewBox="0 0 ${RW} ${RH}"><path d="${ringD}" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="7"/>
        <path id="rg_p" d="${ringD}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>
      <div class="face">${MK.map((k, i) => `<div class="tile" id="wt${i}"><img src="${RT.routes[k].img}">
        <svg viewBox="0 0 ${RT.tw} ${RT.th}" width="${RT.tw}" height="${RT.th}">
          <path d="${mPath(k)}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
          <path id="wt_p${i}" d="${mPath(k)}" fill="none" stroke="${R[i].col}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          <circle id="wt_h${i}" r="26" fill="${R[i].col}" fill-opacity=".3"/><circle id="wt_d${i}" r="13" fill="${R[i].col}" stroke="#fff" stroke-width="4"/></svg></div>`).join('')}
        <div class="gps">MY ROUTE · GPS</div></div>
    </div>
    <div id="dt">
      <div class="lbl">LOOP</div>
      <div class="cn"><b class="num" id="d_n" data-rr="inline-block">0</b><i id="d_k">kali</i></div>
      <div class="lbl" style="margin-top:26px">DISTANCE</div>
      <div class="km num"><span id="d_km">0.00</span><small>km</small></div>
    </div>
    <div id="pb"><div class="tr"><div class="f" id="pb_f"></div><div id="pb_tk"></div></div>
      <div class="md" id="pb_m1" data-rr="flex"><span class="emo">🏅</span>21.1</div>
      <div class="md" id="pb_m2" data-rr="flex"><span class="emo">🏆</span>42.2</div></div>
  </div>`);
  const WP = MK.map((k, i) => $('wt_p' + i)), WLn = WP.map(p => p.getTotalLength());
  const RG = $('rg_p'), RGL = RG.getTotalLength();
  RG.style.strokeDasharray = `${RGL} ${RGL}`;
  WP.forEach((p, i) => { p.style.strokeDasharray = `${WLn[i]} ${WLn[i]}`; });
  const PB_W = 760;
  let tkFor = null;
  function renderHud(t) {
    const r = routeAt(t);
    const hud = $('hud');
    const vis = E.outCubic(P(t, R[0].t0 + 0.1, 0.45)) * (1 - E.inCubic(P(t, TW2 - 0.25, 0.25)));
    if (!r || !show(hud, vis)) { hud.style.display = 'none'; return; }
    const ri = R.indexOf(r), twist = t >= TW1;
    const col = colAt(t);
    // between routes the face flips: out (scale down) at the end of one route, in at the start of the next
    let a = 1, b = 0;
    if (!twist) { a = ri === 0 ? E.outBack(P(t, r.t0 + 0.1, 0.45)) : E.outBack(P(t, r.t0, 0.4)); b = ri === 3 ? 0 : E.inCubic(P(t, r.t1 - 0.22, 0.22)); }
    else a = E.outBack(P(t, TW1, 0.4));
    const sc = (0.82 + 0.18 * a) * (1 - 0.15 * b);
    $('wf').style.transform = `scale(${sc.toFixed(4)})`; $('wf').style.opacity = Math.min(1, a * 1.5 * (1 - b)).toFixed(3);
    MK.forEach((k, i) => { $('wt' + i).style.display = i === ri ? 'block' : 'none'; });
    let c, N;
    if (twist) { c = 2 + 2 * easeCount(P(t, TC0, TC1 - TC0)); N = 4; } else { c = countAt(r, t); N = r.n; }
    const full = c >= N - 1e-6, lapF = c - Math.floor(c);
    const along = full ? (N % 1 ? 0.5 : 0) : lapF;
    const p = WP[ri], Lp = WLn[ri];
    const trail = full ? (N % 1 ? 0.5 : 1) * Lp : along * Lp;
    p.setAttribute('stroke', col);
    p.style.strokeDashoffset = (Lp - (c >= 1 ? Lp : trail)).toFixed(2);      // after the first loop the whole line stays lit
    p.style.opacity = c > 0.001 ? '1' : '0';
    const q = p.getPointAtLength((along * Lp) % Lp);
    const d = $('wt_d' + ri), h = $('wt_h' + ri);
    d.setAttribute('cx', q.x.toFixed(1)); d.setAttribute('cy', q.y.toFixed(1)); d.setAttribute('fill', col);
    h.setAttribute('cx', q.x.toFixed(1)); h.setAttribute('cy', q.y.toFixed(1)); h.setAttribute('fill', col);
    h.setAttribute('r', (20 + 10 * Math.abs(Math.sin(t * 4))).toFixed(1));
    // the lap ring fills once per loop
    RG.setAttribute('stroke', col);
    RG.style.strokeDashoffset = (RGL * (1 - (full ? 1 : lapF))).toFixed(2);
    // LOOP counter + odometer
    const shown = full ? N : Math.floor(c);
    const n = $('d_n'), txt = String(shown);
    if (n.textContent !== txt) n.textContent = txt;
    const landT = twist ? TC1 : r.c1;
    n.style.transform = `scale(${(1 + 0.1 * bell(P(t, landT - 0.02, 0.35))).toFixed(4)})`;
    n.style.fontSize = (!twist && N % 1 ? 156 : 196) + 'px';             // '10.5' is wide: smaller, so 'kali' never sits under it
    n.style.color = full ? col : '#fff';
    const kt = !twist && r.suf ? 'kali ' + r.suf : 'kali';
    if ($('d_k').textContent !== kt) $('d_k').textContent = kt;
    const km = full ? (twist ? 42.2 : 21.1) : 21.1 * c / (twist ? 2 : N);
    const kmT = km.toFixed(2);
    if ($('d_km').textContent !== kmT) $('d_km').textContent = kmT;
    $('d_km').style.color = full ? col : '#fff';
    // the bar: to 🏅 21.1 km; in the twist it doubles: 🏅 halfway, 🏆 at the end
    const sc2 = twist ? E.inOut(P(t, TW1, 0.5)) : 0;
    const scaleMax = twist ? 2 + 2 * sc2 : N;
    $('pb_f').style.width = (PB_W * Math.min(1, c / scaleMax)).toFixed(1) + 'px';
    const key = twist ? 'tw' + Math.round(sc2 * 20) : r.id;
    if (tkFor !== key) {
      tkFor = key;
      const m = scaleMax, nn = Math.ceil(m);
      let hh = '';
      for (let k = 1; k < nn; k++) hh += `<i class="tk" style="left:${(PB_W * k / m).toFixed(1)}px"></i>`;
      $('pb_tk').innerHTML = hh;
    }
    const m1 = $('pb_m1'), m2 = $('pb_m2');
    const m1x = twist ? PB_W * 2 / scaleMax - 60 * sc2 + 20 * (1 - sc2) : PB_W + 20;
    m1.style.left = m1x.toFixed(1) + 'px';
    m1.style.top = '0px';                                                // in the twist 🏅 is a checkpoint on the bar
    m1.classList.toggle('on', full || twist);
    m1.style.transform = `scale(${(0.9 + (full || twist ? 0.1 : 0) + 0.2 * bell(P(t, twist ? 1e9 : r.hm - 0.05, 0.4))).toFixed(4)})`;
    if (twist) {
      m2.style.display = 'flex';
      m2.style.left = (PB_W + 20) + 'px'; m2.style.top = '0px';
      m2.classList.toggle('on', c >= 4 - 1e-6);
      m2.style.opacity = Math.min(1, P(t, TW1 + 0.25, 0.15)).toFixed(3);
      m2.style.transform = `scale(${(Math.max(0, E.outBack(P(t, TW1 + 0.25, 0.4))) * (0.95 + 0.25 * bell(P(t, MAR - 0.05, 0.5)))).toFixed(4)})`;
    } else m2.style.display = 'none';
  }

  // =====================================================================
  // 'But…' — the watch pauses
  // =====================================================================
  add(`<div id="pz" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div class="ringp" id="pz_r" data-rr="flex"><i></i><i></i></div>
    ${center(`<span class="lbl" id="pz_l" style="font-size:26px;letter-spacing:.4em">PAUSED</span>`, 846, 'pz_lw')}
    ${center(`<span class="ke" style="font-size:170px" id="pz_b" data-rr="inline-block">But…</span>`, 930, 'pz_bw')}
  </div>`);
  function renderPz(t) {
    const on = t >= TW0 - 0.01 && t < TW1 + 0.05;
    $('pz').style.display = on ? '' : 'none';
    if (!on) return;
    pop($('pz_r'), t, TW0, { from: 0.6, d: 0.35, tout: TW1 - 0.1, dout: 0.12 });
    ee($('pz_l'), t, TW0 + 0.05, TW1 - 0.1, { dy: 12, din: 0.25, dout: 0.12 });
    pop($('pz_b'), t, LS('b0') - 0.03, { from: 1.5, d: 0.4, rot: -5, tout: TW1 - 0.1, dout: 0.12 });
  }

  // =====================================================================
  // CTA — 'Ha! mana satu route yang korang suka untuk complete korang punya LSD training?' + her 4 routes as a workout history
  // =====================================================================
  const rowT = k => LS('c1') + 0.55 + 0.3 * k;
  const KM = ['1.0 km / loop', '2.0 km / loop', '5.3 km / loop', '10.5 km / loop'];
  add(`<div id="ct" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    ${center(`<span class="lbl" id="c_l" style="font-size:24px;letter-spacing:.34em">WORKOUT HISTORY</span>`, 150, 'c_lw')}
    <div class="abs" style="left:70px;top:118px"><div class="stk ac" id="c_ha" data-rr="inline-flex" style="--ac:#FFFFFF;font-size:46px">Ha! <span class="emo">😆</span></div></div>
    ${center(`<span class="ke" style="font-size:60px" id="c_k1" data-rr="inline-block">mana satu route yang korang suka</span>`, 220, 'c_k1w')}
    ${center(`<span class="ke" style="font-size:60px" id="c_k2" data-rr="inline-block">untuk complete korang punya</span>`, 292, 'c_k2w')}
    ${center(`<span class="kb" style="font-size:96px;color:${R[3].col};-webkit-text-stroke:5px ${NAVY}" id="c_t" data-rr="inline-block">LSD TRAINING? <span class="emo" style="-webkit-text-stroke:0">🤔</span></span>`, 374, 'c_tw')}
    ${R.map((r, k) => `<div class="row" id="c_r${k}" data-rr="flex" style="top:${560 + k * 190}px">
      <div class="mm"><img src="${RT.routes[r.k].img}"><svg width="110" height="133" viewBox="0 0 ${RT.tw} ${RT.th}" preserveAspectRatio="none">
        <path d="${mPath(r.k)}" fill="none" stroke="${r.col}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <div class="nm">${r.name.replace('ROUTE KUCING', 'ROUTE KUCING')}<small>${r.sub} · ${KM[k]}</small></div>
      <div class="x"><b class="num" style="color:${r.col}">${r.n}×</b><span>21.1 KM</span></div></div>`).join('')}
    <div class="abs" style="left:0;right:0;top:1360px;display:flex;justify-content:center"><div class="stk ac" id="c_cm" data-rr="inline-flex" style="--ac:${R[3].col}"><span class="emo">💬</span>comment dekat bawah <span class="emo">👇</span></div></div>
    <div class="abs" style="left:0;right:0;top:1780px;display:flex;justify-content:center"><div class="stk dark" id="c_nm" data-rr="inline-flex"><span class="emo">🏃‍♀️</span>Amalina Ilias</div></div>
  </div>`);
  function renderCt(t) {
    const on = t >= TW2;
    $('ct').style.display = on ? '' : 'none';
    if (!on) return;
    ee($('c_l'), t, TW2 + 0.05, 1e9, { dy: 14, din: 0.35 });
    pop($('c_ha'), t, WF('c1', 'ha') - 0.02, { from: 0.3, d: 0.4, rot: -14, base: 'rotate(-5deg)' });
    ee($('c_k1'), t, WF('c1', 'mana') - 0.05, 1e9, { dy: 24, din: 0.35 });
    ee($('c_k2'), t, WF('c1', 'untuk') - 0.05, 1e9, { dy: 24, din: 0.35 });
    pop($('c_t'), t, WF('c1', 'lsd') - 0.04, { from: 1.6, d: 0.42, rot: -4 });
    const hl = t >= LS('c2') ? Math.floor((t - LS('c2')) / 0.42) % 4 : -1;
    R.forEach((r, k) => {
      const el = $('c_r' + k), a = E.outCubic(P(t, rowT(k), 0.45));
      if (!show(el, Math.min(1, a * 1.4))) return;
      const lit = hl === k;
      el.style.background = lit ? hexA(r.col, 0.24) : 'rgba(255,255,255,.07)';
      el.style.borderColor = lit ? r.col : 'rgba(255,255,255,.14)';
      el.style.transform = `translateX(${((1 - a) * 140).toFixed(1)}px) scale(${lit ? 1.03 : 1})`;
    });
    pop($('c_cm'), t, WF('c2', 'comment') - 0.03, { from: 0.4, d: 0.38, rot: -8, base: 'rotate(-2deg)' });
    if (t >= WF('c2', 'comment') + 0.5) $('c_cm').style.transform = `rotate(-2deg) translateY(${(-10 * Math.abs(Math.sin((t - WF('c2', 'comment')) * 4.2))).toFixed(1)}px)`;
    ee($('c_nm'), t, LE('c2') - 0.1, 1e9, { dy: 24, din: 0.4 });
  }

  // gold flash + confetti on MARATHONER!
  let sd = 20261227; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  add(`<div class="flash" id="w_fl"></div>`);
  const NCF = 80, CFC = [GOLD, '#FFFFFF', '#FF2DAA', '#D17BFF', '#FF7A00', '#C8FF3D', '#3FD0C9'];
  const CFP = Array.from({ length: NCF }, (_, k) => ({ side: k % 2, ang: rnd(), sp: rnd(), spin: (rnd() - 0.5) * 1500, fl: 5 + rnd() * 9,
    ph: rnd() * 6.28, del: rnd() * 0.14, w: 12 + rnd() * 8, h: 20 + rnd() * 12, col: CFC[k % CFC.length] }));
  add(`<div id="cf" class="abs" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden;z-index:5">${CFP.map((p, k) =>
    `<i class="cf" id="cf${k}" data-rr="block" style="width:${p.w.toFixed(1)}px;height:${p.h.toFixed(1)}px;margin:${(-p.h / 2).toFixed(1)}px 0 0 ${(-p.w / 2).toFixed(1)}px;background:${p.col}"></i>`).join('')}</div>`);
  const CFD = 2.4, KD = 2.4, GT = 260;
  function renderFx(t) {
    show($('w_fl'), 0.5 * (1 - P(t, MAR, 0.25)) * (t >= MAR && t < TW2 ? 1 : 0));
    if (!(t >= MAR && t < MAR + CFD)) { $('cf').style.display = 'none'; return; }
    $('cf').style.display = '';
    CFP.forEach((p, k) => {
      const el = $('cf' + k), tau = t - MAR - p.del;
      if (tau <= 0) { el.style.display = 'none'; return; }
      const a = (58 + 24 * p.ang) * Math.PI / 180, v = 1700 + 1100 * p.sp;
      const x0 = p.side ? 1100 : -20, y0 = 1500, vx = (p.side ? -1 : 1) * Math.cos(a) * v, vy = -Math.sin(a) * v;
      const f = (1 - Math.exp(-KD * tau)) / KD;
      const x = x0 + vx * f + 22 * Math.sin(p.fl * tau + p.ph) * Math.min(1, tau * 2);
      const y = y0 + (vy - GT) * f + GT * tau;
      el.style.display = '';
      el.style.opacity = (1 - E.inCubic(P(tau, CFD - 0.6, 0.45))).toFixed(3);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(p.spin * tau).toFixed(1)}deg) scaleY(${Math.cos(p.fl * tau + p.ph).toFixed(3)})`;
    });
  }

  // ---------------------------------------------------------------- captions (word by word)
  const cap = add(`<div id="cap"></div>`);
  const CAPOFF = [[0, HC], [TW0, TW1], [LS('b2') - 0.1, TW2]];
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
    cap.style.top = (c.w[0].l === 'c1' || c.w[0].l === 'c2' ? 1520 : 1676) + 'px';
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
    renderBg(t); renderTop(t); renderRt(t); renderHud(t); renderPz(t); renderCt(t); renderFx(t); renderCaps(t);
  }
  T.fe = { t0: 0, t1: HC, frame: false, from: 1, zoom: 1, d: 0.01, anchor: [540, 1920] };   // 'tak rasa PELIK KE?' behind her
  T.bumps = []; T.shakes = []; T.gray = [];                           // her footage as filmed, in colour
  T.broll = BR; T.lines = L;
