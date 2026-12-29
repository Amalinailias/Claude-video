  // =====================================================================
  // VIDEO 15 — 'Did you know…': how many loops of her routes make a HALF MARATHON (her script). Pre-voiceover preview: word times
  // from gen_data.py (data_words.js); re-timed to her voice when she records it.
  // Hook: her bright selfie (v4: IMG_7312 2.05 s; v1-v3: IMG_7438) with 'did you KNOW? 🤔' just above / behind her head.
  // Then ONE persistent card whose content slides between the 4 routes: route dots 1-2-3-4, her route picture (v3; v1/v2: a stadium
  // track) where the runner does the real number of loops on her line (10.5 ends halfway round), a lap counter and a progress bar to the 🏅 medal, then 'HALF MARATHON! 🏅'.
  // Taman Merdeka 21x (pink), Dataran Mahkota 10.5x (purple, her real footage behind), Orang Lidi 4x (orange), Route Kucing 2x (lime).
  // Twist: 'But…' (record scratch, the song breaks down), Route Kucing 4x: the bar doubles (🏅 halfway, 🏆 at the end), drumroll,
  // 'ENTITLED AS A MARATHONER! 🏆' (shock stab + boom + airhorn + confetti). CTA: 'LSD TRAINING?' + the 4 routes + comment + name tag.
  // v2: her clips for every route (6563 Taman Merdeka, 7403/7410 Dataran Mahkota, 6021 Orang Lidi, 5087 Route Kucing) under a scrim;
  // the graphic background stays for 'but…', the MARATHONER punchline and the CTA.
  // =====================================================================
  const T = {};
  const BR = [];
  const br = (t0, t1, clip, src, rate = 1) => { if (t1 - t0 > 0.01) BR.push([+t0.toFixed(3), +t1.toFixed(3), clip, +src.toFixed(3), +rate.toFixed(4)]); };
  const seq = (t0, t1, list) => {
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
  const CUT = id => LS(id) - 0.07;
  const NAVY = '#0A1230', GOLD = '#FFD23A';

  // ---------------------------------------------------------------- routes
  const R = [
    // the result lines and the 'kali …' word as she says them (voiceover 2: 'you ALSO are actually doing', Orang Lidi without 'also',
    // '2 kali sahaja' + 'Half Marathon too!')
    { id: 't', l1: 't1', l2: 't2', name: 'TAMAN MERDEKA', sub: 'JB', subW: 'taman', emo: '🌳', col: '#FF2DAA', n: 21, placeW: 'taman', numW: '21',
      res: 'you are actually doing', suf: '' },
    { id: 'd', l1: 'd1', l2: 'd2', name: 'DATARAN MAHKOTA', sub: 'Pasir Gudang', subW: 'pasir', emo: '👑', col: '#D17BFF', n: 10.5, placeW: 'dataran', numW: '10.5',
      res: 'you <b style="font:800 64px/1 PJS;font-style:normal;letter-spacing:-.02em">ALSO</b> are actually doing', suf: '' },
    { id: 'o', l1: 'o1', l2: 'o2', name: 'ORANG LIDI', sub: 'Iskandar Puteri', subW: 'iskandar', emo: '🧍', col: '#FF7A00', n: 4, placeW: 'orang', numW: '4',
      res: 'you are actually doing', suf: 'je' },
    { id: 'k', l1: 'k1', l2: 'k2', name: 'ROUTE KUCING', sub: 'JB', subW: 'jb', emo: '🐱', col: '#C8FF3D', n: 2, placeW: 'route', numW: '2',
      res: 'you are actually doing', suf: 'sahaja' },
  ];
  const NEXT = ['d1', 'o1', 'k1', 'b0'];
  R.forEach((r, i) => {
    r.t0 = CUT(r.l1); r.t1 = CUT(NEXT[i]);
    r.c1 = WF(r.l1, r.numW) + 0.12;                                    // the runner lands on the number she says
    r.c0 = Math.max(WF(r.l1, 'loop'), Math.min(WF(r.l1, r.placeW) + 0.3, r.c1 - 0.9));   // and starts once the place name is up (>= 0.9 s of laps)
    r.hm = WF(r.l2, 'half');
  });
  const TW0 = CUT('b0'), TW1 = CUT('b1'), TW2 = CUT('c1');           // twist: 'But…' / Route Kucing 4x / (CTA)
  const TC0 = WF('b1', 'loop') - 0.05, TC1 = WF('b1', '4') + 0.12;  // counter 2 -> 4 under the drumroll
  const MAR = WF('b2', 'marathoner');
  const easeCount = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const countAt = (r, t) => r.n * easeCount(P(t, r.c0, r.c1 - r.c0));
  T.routes = R.map(r => ({ id: r.id, n: r.n, c0: r.c0, c1: r.c1 }));
  T.tw = { c0: TC0, c1: TC1 };

  // ---------------------------------------------------------------- B-roll plan (clip, in-point = raw time)
  const HC = CUT('t1');
  // v4: 'Use video 7312 utk intro' (night selfie under the lamp, phone's framing): 2.05 s = sharp, smiling at the camera
  br(0, HC, 'IMG_7312', 2.05);
  // v2: her clip for each route ('Insert this video: 5087 route kucing, 6021 route org lidi, 6563 route taman merdeka')
  // v4: 'Utk video tmn merdeka: tukar ke 6559' (5.7 s long: its last frame is held to the cut, no slow motion; plates edge-on/far, backs only)
  const TME = Math.min(R[0].t1, R[0].t0 + 4.2);                        // v6: held at 4.2 s (from 4.5 s the clip turns to a parked car)
  br(R[0].t0, TME, 'IMG_6559', 0.0); br(TME, R[0].t1, 'IMG_6559', 4.2, 0);
  seq(R[1].t0, R[1].t1, [['IMG_7403', 0.4, 2.7], ['IMG_7410', 5.2]]);  // Dataran Mahkota: the arch, then the run with the group
  const OLE = Math.min(R[2].t1, R[2].t0 + 6.05);                       // Orang Lidi at night: from 1.0 s (the camera swings before),
  br(R[2].t0, OLE, 'IMG_6021', 1.0); br(OLE, R[2].t1, 'IMG_6021', 7.05, 0);   // then its last frame held (no slow motion)
  const RKE = Math.min(R[3].t1, R[3].t0 + 3.6 + 3.3);                  // Route Kucing JB skyline (4-7 s points at her shoes: skipped);
  seq(R[3].t0, RKE, [['IMG_5087', 0.0, 3.6], ['IMG_5087', 7.6]]);      // v6: 7.6-10.9 then held, so the twist's 11.0 s is not shown twice
  if (RKE < R[3].t1 - 0.01) br(RKE, R[3].t1, 'IMG_5087', 10.9, 0);
  br(TW1, CUT('b2'), 'IMG_5087', 11.0);                                // 'kalau run loop Route Kucing 4 kali'
  br(CUT('b2'), TW2, 'IMG_5080', 1.75);                                // v4 'utk marathon pakai video 5080': the night run (after her watch)
  const FOOT = [[HC, TW0], [TW1, TW2]];                          // footage windows; the graphic background is on elsewhere
  T.gray = FOOT.map(([a, b]) => [+a.toFixed(3), +b.toFixed(3)]);    // v5: her footage behind the card in black & white (compose8.py); the hook stays in colour

  // =====================================================================
  // BACKGROUND (graphics sections) + scrim over her footage
  // =====================================================================
  add(`<div id="bg"><div class="blob" id="bg_b1"></div><div class="blob" id="bg_b2"></div><div class="lanes" id="bg_ln"></div></div>`);
  add(`<div id="scrim"></div>`);
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  function routeAt(t) {                                                // the route the card shows at t (twist + CTA: Route Kucing / none)
    for (const r of R) if (t >= r.t0 && t < r.t1) return r;
    if (t >= TW0 && t < TW2) return R[3];
    return null;
  }
  function renderBg(t) {
    const on = t >= HC - 0.001;
    const bg = $('bg'), sc = $('scrim');
    if (!on) { bg.style.display = 'none'; sc.style.display = 'none'; return; }
    let fo = 0;                                                        // her footage under a scrim; graphics on 'but…', the punchline, the CTA
    FOOT.forEach(([a, b], i) => { fo = Math.max(fo, (i ? E.outCubic(P(t, a, 0.15)) : (t >= a ? 1 : 0)) * (1 - E.inCubic(P(t, b - 0.12, 0.12)))); });
    const sca = fo * E.outCubic(P(t, HC, 0.25));
    bg.style.display = fo < 0.999 ? '' : 'none'; bg.style.opacity = (1 - fo).toFixed(3);
    sc.style.display = sca > 0.001 ? '' : 'none'; sc.style.opacity = sca.toFixed(3);
    // v5 ('background jadikan black white tone, same mcm design 2'): the graphic background is black / warm white, no colour tint
    const gold = t >= MAR - 0.1 && t < TW2 ? 1 : 0;
    bg.style.background = `radial-gradient(120% 80% at 50% 45%, rgba(238,230,214,${gold ? 0.24 : 0.14}) 0%, #171614 48%, #0A0A09 100%)`;
    $('bg_b1').style.background = hexA('#EEE6D6', gold ? 0.34 : 0.22);
    $('bg_b2').style.background = hexA('#FFFFFF', 0.1);
    $('bg_b1').style.transform = `translate(${(300 + 160 * Math.sin(t * 0.45)).toFixed(1)}px, ${(560 + 120 * Math.cos(t * 0.37)).toFixed(1)}px)`;
    $('bg_b2').style.transform = `translate(${(820 + 140 * Math.cos(t * 0.33)).toFixed(1)}px, ${(1500 + 160 * Math.sin(t * 0.41)).toFixed(1)}px)`;
    $('bg_ln').style.transform = `translate(${((t * 60) % 150).toFixed(1)}px, 0px)`;
  }

  // =====================================================================
  // HOOK — voiceover 2: 'tak rasa PELIK KE? 🤔' behind her (was 'did you KNOW?')
  // =====================================================================
  add(`<div id="hk" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div id="topg" style="position:absolute;left:0;right:0;top:300px;height:500px;background:linear-gradient(180deg,rgba(10,10,9,0) 0%,rgba(10,10,9,.4) 30%,rgba(10,10,9,.4) 72%,rgba(10,10,9,0) 100%)"></div>
    <div class="behindonly abs" style="left:0;top:0;width:1080px;height:1920px">
      ${center(`<span class="ke" style="font-size:100px" id="h_a1" data-rr="inline-block">tak rasa</span>`, 380, 'h_a1w')}
      ${center(`<span class="kb l" style="font-size:132px" id="h_a2" data-rr="inline-block">PELIK KE? <span class="emo" style="-webkit-text-stroke:0">🤔</span></span>`, 490, 'h_a2w')}
    </div>
  </div>`);
  function renderHook(t) {
    const on = t < HC + 0.05;
    $('hk').style.display = on ? '' : 'none';
    if (!on) return;
    $('topg').style.opacity = (E.outCubic(P(t, 0, 0.3)) * (1 - P(t, HC - 0.15, 0.15))).toFixed(3);
    ee($('h_a1'), t, WF('h1', 'tak') - 0.05, HC - 0.16, { dy: 26, din: 0.35, dout: 0.16 });
    pop($('h_a2'), t, WF('h1', 'pelik') - 0.04, { from: 1.55, d: 0.42, rot: -5, tout: HC - 0.16, dout: 0.16 });
  }

  // =====================================================================
  // ROUTE TITLES (above the card) + RESULT (below it), one set per route
  // =====================================================================
  const nameFs = s => Math.min(112, Math.floor(930 / (s.length * 0.7)));
  add(`<div id="rt" class="abs" style="left:0;top:0;width:1080px;height:1920px">${R.map(r => `
    ${center(`<span class="ke" style="font-size:80px" id="r_k${r.id}" data-rr="inline-block">kalau you run loop</span>`, 236, `r_k${r.id}w`)}
    ${center(`<span class="kb" style="font-size:${nameFs(r.name)}px;color:${r.col};-webkit-text-stroke:5px ${NAVY}" id="r_n${r.id}" data-rr="inline-block">${r.name}</span>`, 334, `r_n${r.id}w`)}
    ${center(`<span class="plc" id="r_s${r.id}" data-rr="inline-flex"><span class="emo">📍</span>${r.sub}</span>`, 478, `r_s${r.id}w`)}
    ${center(`<span class="ke" style="font-size:70px" id="r_r${r.id}" data-rr="inline-block">${r.res}</span>`, 1290, `r_r${r.id}w`)}
    ${center(`<span class="res15" id="r_h${r.id}" data-rr="inline-flex" style="background:${r.col}">HALF MARATHON! <span class="emo">🏅</span></span>`, 1372, `r_h${r.id}w`)}`).join('')}
    <div class="stk white" id="r_too" data-rr="inline-flex" style="left:746px;top:1470px;font-size:56px;padding:14px 26px 14px 24px"><i style="font-size:64px">too!</i> <span class="emo" style="font-size:58px">🙌</span></div>
  </div>`);
  function renderRt(t) {
    const on = t >= R[0].t0 - 0.01 && t < TW0;
    $('rt').style.display = on ? '' : 'none';
    if (!on) return;
    R.forEach(r => {
      const out = r.t1 - 0.18;
      ee($('r_k' + r.id), t, r.t0 + 0.04, out, { dy: 24, din: 0.35, dout: 0.16 });
      pop($('r_n' + r.id), t, WF(r.l1, r.placeW) - 0.04, { from: 1.5, d: 0.42, rot: -4, tout: out, dout: 0.16 });
      pop($('r_s' + r.id), t, WF(r.l1, r.subW) - 0.02, { from: 0.4, d: 0.36, rot: -6, tout: out, dout: 0.16, base: 'rotate(-2deg)' });
      ee($('r_r' + r.id), t, LS(r.l2) - 0.04, out, { dy: 24, din: 0.35, dout: 0.16 });
      pop($('r_h' + r.id), t, r.hm - 0.03, { from: 1.7, d: 0.42, rot: -5, tout: out, dout: 0.16, base: 'rotate(-1.5deg)' });
    });
    pop($('r_too'), t, WF('k2', 'too') - 0.03, { from: 0.3, d: 0.38, rot: 14, tout: R[3].t1 - 0.18, dout: 0.16, base: 'rotate(5deg)' });
  }

  // =====================================================================
  // THE CARD — route dots, stadium lap track + counter, progress bar to the medal
  // =====================================================================
  // v3: her real route pictures ('Letak sekali gambar route utk gpx') replace the stadium track: one map tile per route (her
  // screenshot cropped round the route, tools/trace15.py), the runner does the loops on her traced line, the trail draws in the route colour
  const RT = window.ROUTES15, MK = ['tm', 'dm', 'ol', 'rk'], MW = RT.tw, MH = RT.th, MX = 66, MY = 124;
  const mPath = k => RT.routes[k].pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ') + (k === 'ol' ? '' : ' Z');
  add(`<div id="cd" class="card15" data-rr="block">
    <div class="glow" id="cd_g"></div>
    <div class="rdots" id="cd_dots">${R.map((r, i) => `${i ? '<div class="rlink"></div>' : ''}<div class="rdot" id="cd_d${i}"><span class="emo">${r.emo}</span><div class="ok" id="cd_o${i}">✓</div></div>`).join('')}</div>
    <div id="mapt">${MK.map((k, i) => `<div class="mt" id="mt${i}"><img src="${RT.routes[k].img}">
      <svg viewBox="0 0 ${MW} ${MH}" width="${MW}" height="${MH}">
        <path id="mt_o${i}" d="${mPath(k)}" fill="none" stroke="${NAVY}" stroke-opacity=".75" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
        <path id="mt_p${i}" d="${mPath(k)}" fill="none" stroke="${R[i].col}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg><div class="gps">📍 MY ROUTE</div></div>`).join('')}</div>
    <div id="trk_c"><div class="lk">LOOP</div><div class="cn"><b id="cd_n" data-rr="inline-block">0</b><i id="cd_k">kali</i></div></div>
    <div id="run" class="emo" data-rr="block">🏃‍♀️</div>
    <div id="pbar"><div class="f" id="pb_f"></div><div id="pb_tk"></div></div>
    <div class="mdl" id="pb_m1" data-rr="flex">🏅<span>HALF MARATHON</span></div>
    <div class="mdl" id="pb_m2" data-rr="flex">🏆<span>MARATHON</span></div>
  </div>`);
  const MP = MK.map((k, i) => $('mt_p' + i)), MO = MK.map((k, i) => $('mt_o' + i)), ML = MP.map(p => p.getTotalLength());
  MP.forEach((p, i) => { p.style.strokeDasharray = MO[i].style.strokeDasharray = `${ML[i]} ${ML[i]}`; });
  const PB_X = 70, PB_W = 700, PB_Y = 616 + 12;
  let tkFor = null;
  function renderCard(t) {
    const r = routeAt(t);
    const cd = $('cd');
    const vis = E.outCubic(P(t, R[0].t0, 0.4)) * (1 - E.inCubic(P(t, TW2 - 0.25, 0.25)));
    if (!r || vis <= 0.001) { cd.style.display = 'none'; return; }
    cd.style.display = 'block';
    const ri = R.indexOf(r), twist = t >= TW0;
    // slide between routes: out to the left before the next one, in from the right
    let a = 1, b = 0;
    if (!twist) { a = E.outCubic(P(t, r.t0, 0.35)); b = E.inCubic(P(t, r.t1 - 0.24, 0.24)); if (ri === 0) a = 1; if (ri === 3) b = 0; }
    const dim = twist ? 1 - 0.45 * bell(P(t, TW0, TW1 - TW0 + 0.2)) : 1;
    cd.style.opacity = (vis * dim).toFixed(3);
    cd.style.transformOrigin = '50% 0';                                 // v4 'kecikkan box map sikit': the card at 0.88
    cd.style.transform = `translateY(${((1 - E.outCubic(P(t, R[0].t0, 0.4))) * 80).toFixed(1)}px) scale(0.88)`;
    const gold = twist && t >= MAR - 0.1;
    const col = gold ? GOLD : r.col;
    cd.style.setProperty('--rc', col);
    $('cd_g').style.opacity = (0.45 + 0.4 * bell(P(t, gold ? MAR : r.hm, 0.6))).toFixed(3);
    R.forEach((q, i) => {
      const d = $('cd_d' + i), cur = i === ri, done = i < ri || (i === ri && t >= q.hm);
      d.style.background = cur ? hexA(q.col, 0.28) : 'rgba(255,255,255,.07)';
      d.style.borderColor = cur ? q.col : (i < ri ? hexA(q.col, 0.7) : 'rgba(255,255,255,.18)');
      d.style.opacity = i <= ri ? '1' : '0.38';
      const pk = cur ? bell(P(t, twist ? TW1 : r.t0, 0.4)) : 0;
      d.style.transform = `scale(${(cur ? 1.12 + 0.12 * pk : 1).toFixed(4)})`;
      $('cd_o' + i).style.display = done ? 'block' : 'none';
    });
    // the content group (track, counter, bar) slides
    const sx = (1 - a) * 160 - b * 160, so = a * (1 - b);
    ['mapt', 'trk_c', 'run', 'pbar', 'pb_m1', 'pb_m2'].forEach(id => { $(id).style.opacity = so.toFixed(3); });
    const tf = `translateX(${sx.toFixed(1)}px)`;
    $('mapt').style.transform = tf; $('trk_c').style.transform = tf; $('pbar').style.transform = tf;
    MK.forEach((k, i) => { $('mt' + i).style.display = i === ri ? 'block' : 'none'; });
    const trkP = MP[ri], trkO = MO[ri], TLEN = ML[ri];
    // laps
    let c, N, nmax;
    if (twist) { c = 2 + 2 * easeCount(P(t, TC0, TC1 - TC0)); N = 4; nmax = 4; }
    else { c = countAt(r, t); N = r.n; nmax = r.n; }
    const lapF = c - Math.floor(c), full = c >= N - 1e-6;
    const along = full && N % 1 !== 0 ? 0.5 : (full ? 0 : lapF);
    const sLen = along * TLEN;
    trkP.setAttribute('stroke', col);
    const trail = full ? (N % 1 ? 0.5 : 1) * TLEN : sLen;               // her whole line lit once the loops are done (half on 10.5)
    trkP.style.strokeDashoffset = trkO.style.strokeDashoffset = (TLEN - trail).toFixed(2);
    trkP.style.opacity = trkO.style.opacity = c > 0.001 ? '1' : '0';
    const p0 = trkP.getPointAtLength(sLen % TLEN), p1 = trkP.getPointAtLength((sLen + 2) % TLEN);
    const right = p1.x - p0.x > 0.05;
    const bob = Math.abs(Math.sin(t * 14)) * 4;
    $('run').style.transform = `translate(${(MX + p0.x + sx).toFixed(1)}px, ${(MY + p0.y - bob).toFixed(1)}px) scaleX(${right ? -1 : 1})`;
    // counter: whole loops done (10.5 shows its half at the end)
    const shown = full ? N : Math.floor(c);
    const nEl = $('cd_n');
    const txt = String(shown);
    if (nEl.textContent !== txt) nEl.textContent = txt;
    $('cd_k').textContent = !twist && r.suf ? 'kali ' + r.suf : 'kali';
    const landT = twist ? TC1 : r.c1;
    const pk = bell(P(t, landT - 0.02, 0.35));
    nEl.style.transform = `scale(${(1 + 0.16 * pk).toFixed(4)})`;
    nEl.style.color = full ? col : '#fff';
    // progress bar: 0 -> the medal; in the twist the bar doubles: 🏅 halfway (2 loops), 🏆 at the end (4)
    const sc2 = twist ? E.inOut(P(t, TW1, 0.5)) : 0;                      // bar rescale as the twist starts
    const scaleMax = twist ? 2 + 2 * sc2 : nmax;
    const frac = Math.min(1, c / scaleMax);
    $('pb_f').style.width = (PB_W * frac).toFixed(1) + 'px';
    const key = (twist ? 'tw' : r.id) + (twist ? Math.round(sc2 * 20) : '');
    if (tkFor !== key) {                                               // tick per loop
      tkFor = key;
      const n = Math.ceil(twist ? scaleMax : nmax), m = twist ? scaleMax : nmax;
      let h = '';
      for (let k = 1; k < n; k++) h += `<i class="tk" style="left:${(PB_W * k / m).toFixed(1)}px"></i>`;
      $('pb_tk').innerHTML = h;
    }
    const m1x = twist ? PB_X + PB_W * 2 / scaleMax + 70 * (1 - sc2) : PB_X + PB_W + 70;   // 🏅 slides to halfway in the twist
    const m1 = $('pb_m1'), m2 = $('pb_m2');
    m1.style.left = (m1x + sx).toFixed(1) + 'px'; m1.style.top = PB_Y + 'px';
    m1.classList.toggle('on', full || twist);
    const mp = bell(P(t, twist ? 1e9 : r.hm - 0.05, 0.4));
    m1.style.transform = `scale(${(0.86 + (full || twist ? 0.14 : 0) + 0.18 * mp).toFixed(4)})`;
    if (twist) {
      const m2a = E.outBack(P(t, TW1 + 0.25, 0.4));
      m2.style.display = 'flex';
      m2.style.left = (PB_X + PB_W + 70).toFixed(1) + 'px'; m2.style.top = PB_Y + 'px';
      m2.classList.toggle('on', c >= 4 - 1e-6);
      const m2p = bell(P(t, MAR - 0.05, 0.5));
      m2.style.opacity = Math.min(1, P(t, TW1 + 0.25, 0.15)).toFixed(3);
      m2.style.transform = `scale(${(Math.max(0, m2a) * (0.95 + 0.3 * m2p)).toFixed(4)})`;
      m2.style.borderColor = c >= 4 - 1e-6 ? GOLD : 'rgba(255,255,255,.3)';
    } else m2.style.display = 'none';
  }

  // =====================================================================
  // TWIST — 'but…' / 'kalau run loop ROUTE KUCING 4 kali?!' / 'you sebenarnya dah ENTITLED AS A MARATHONER! 🏆'
  // =====================================================================
  add(`<div id="tw" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    ${center(`<span class="ke" style="font-size:150px" id="w_but" data-rr="inline-block">but…</span>`, 300, 'w_butw')}
    ${center(`<span class="ke" style="font-size:80px" id="w_k" data-rr="inline-block">kalau run loop</span>`, 236, 'w_kw')}
    ${center(`<span class="kb" style="font-size:${nameFs('ROUTE KUCING')}px;color:#C8FF3D;-webkit-text-stroke:5px ${NAVY}" id="w_n" data-rr="inline-block">ROUTE KUCING</span>`, 334, 'w_nw')}
    <div class="stk white" id="w_4" data-rr="inline-flex" style="left:640px;top:478px;font-size:44px">4 kali?! <span class="emo">😳</span></div>
    ${center(`<span class="ke" style="font-size:72px" id="w_r1" data-rr="inline-block">you sebenarnya dah</span>`, 1300, 'w_r1w')}
    ${center(`<span class="kb" style="font-size:92px" id="w_r2" data-rr="inline-block">ENTITLED AS A</span>`, 1390, 'w_r2w')}
    ${center(`<span class="kb gold" style="font-size:100px;-webkit-text-stroke:4px ${NAVY}" id="w_r3" data-rr="inline-block">MARATHONER! <span class="emo" style="-webkit-text-stroke:0">🏆</span></span>`, 1496, 'w_r3w')}
    <div class="abs" style="left:0;right:0;top:1640px;display:flex;justify-content:center"><div class="stk mot white" id="w_cg" data-rr="inline-flex" style="position:relative">CONGRATULATIONS! <span class="emo">🎉</span></div></div>
    <div class="flash" id="w_fl"></div>
  </div>`);
  function renderTw(t) {
    const on = t >= TW0 - 0.01 && t < TW2;
    $('tw').style.display = on ? '' : 'none';
    if (!on) return;
    const out = TW2 - 0.2;
    pop($('w_but'), t, LS('b0') - 0.03, { from: 1.6, d: 0.45, rot: -6, tout: TW1 - 0.14, dout: 0.14 });
    ee($('w_k'), t, TW1 + 0.04, out, { dy: 24, din: 0.35, dout: 0.18 });
    pop($('w_n'), t, WF('b1', 'route') - 0.04, { from: 1.5, d: 0.42, rot: -4, tout: out, dout: 0.18 });
    pop($('w_4'), t, WF('b1', '4') - 0.03, { from: 0.4, d: 0.36, rot: 10, tout: out, dout: 0.16, base: 'rotate(4deg)' });
    ee($('w_r1'), t, LS('b2') - 0.04, out, { dy: 24, din: 0.35, dout: 0.18 });
    pop($('w_r2'), t, WF('b2', 'entitled') - 0.04, { from: 1.6, d: 0.42, rot: -3, tout: out, dout: 0.18 });
    const r3 = pop($('w_r3'), t, MAR - 0.03, { from: 2.1, d: 0.5, rot: -6, tout: out, dout: 0.18 });
    if (r3 && t > MAR + 0.5) {                                          // a little heartbeat on the title
      const hb = Math.pow(Math.max(0, Math.sin((t - MAR) * 7)), 8);
      $('w_r3').style.transform = `scale(${(1 + 0.05 * hb).toFixed(4)})`;
    }
    pop($('w_cg'), t, LS('cg') - 0.03, { from: 0.3, d: 0.42, rot: -10, tout: out, dout: 0.18, base: 'rotate(-2deg)' });   // voiceover 2: 'Congratulations!'
    const fl = 0.55 * (1 - P(t, MAR, 0.22)) * (t >= MAR ? 1 : 0);
    show($('w_fl'), fl);
  }

  // =====================================================================
  // CTA — 'Ha! mana satu route yang korang suka untuk complete korang punya LSD TRAINING? 🤔' + the 4 routes + comment + name tag
  // =====================================================================
  const CH = [[R[0], 75, 720], [R[1], 555, 720], [R[2], 75, 920], [R[3], 555, 920]];
  const chipT = k => LS('c1') + 0.55 + 0.3 * k;
  add(`<div id="ct" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div class="stk white" id="c_ha" data-rr="inline-flex" style="left:90px;top:150px;font-size:54px">Ha! <span class="emo">😆</span></div>
    ${center(`<span class="ke" style="font-size:70px" id="c_k1" data-rr="inline-block">mana satu route yang korang suka</span>`, 290, 'c_k1w')}
    ${center(`<span class="ke" style="font-size:70px" id="c_k2" data-rr="inline-block">untuk complete korang punya</span>`, 378, 'c_k2w')}
    ${center(`<span class="kb l" style="font-size:100px" id="c_t" data-rr="inline-block">LSD TRAINING? <span class="emo" style="-webkit-text-stroke:0">🤔</span></span>`, 470, 'c_tw')}
    ${CH.map(([r, x, y], k) => `<div class="chip15" id="c_c${k}" data-rr="flex" style="left:${x}px;top:${y}px;border-color:${hexA(r.col, 0.75)}">
      <span class="e emo">${r.emo}</span><div class="nm">${r.name.replace(' ', '<br>')}</div><div class="x" style="color:${r.col}">${r.n}×</div></div>`).join('')}
    <div class="abs" style="left:0;right:0;top:1170px;display:flex;justify-content:center"><div class="stk lime" id="c_cm" data-rr="inline-flex" style="position:relative;font-size:52px"><span class="emo">💬</span>comment dekat bawah <span class="emo">👇</span></div></div>
    <div class="abs" style="left:0;right:0;top:1770px;display:flex;justify-content:center"><div class="stk dark" id="c_nm" data-rr="inline-flex" style="position:relative;font-size:38px"><span class="emo">🏃‍♀️</span>Amalina Ilias</div></div>
  </div>`);
  function renderCt(t) {
    const on = t >= TW2;
    $('ct').style.display = on ? '' : 'none';
    if (!on) return;
    pop($('c_ha'), t, WF('c1', 'ha') - 0.02, { from: 0.3, d: 0.4, rot: -14, base: 'rotate(-5deg)' });
    ee($('c_k1'), t, WF('c1', 'mana') - 0.05, 1e9, { dy: 24, din: 0.35 });
    ee($('c_k2'), t, WF('c1', 'untuk') - 0.05, 1e9, { dy: 24, din: 0.35 });
    pop($('c_t'), t, WF('c1', 'lsd') - 0.04, { from: 1.6, d: 0.42, rot: -4 });
    const hl = t >= LS('c2') ? Math.floor((t - LS('c2')) / 0.42) % 4 : -1;   // the highlight hops between the routes ('which one?')
    CH.forEach(([r], k) => {
      const el = $('c_c' + k);
      const o = pop(el, t, chipT(k), { from: 0.5, d: 0.4, rot: k % 2 ? 4 : -4 });
      if (!o) return;
      const lit = hl === k;
      el.style.background = lit ? hexA(r.col, 0.3) : 'rgba(10,18,48,.86)';
      if (t >= chipT(k) + 0.4) el.style.transform = `scale(${lit ? 1.06 : 1})`;
    });
    pop($('c_cm'), t, WF('c2', 'comment') - 0.03, { from: 0.4, d: 0.38, rot: -8, base: 'rotate(-2deg)' });
    if (t >= WF('c2', 'comment') + 0.5) $('c_cm').style.transform = `rotate(-2deg) translateY(${(-10 * Math.abs(Math.sin((t - WF('c2', 'comment')) * 4.2))).toFixed(1)}px)`;
    ee($('c_nm'), t, LE('c2') - 0.1, 1e9, { dy: 24, din: 0.4 });
  }

  // =====================================================================
  // floating emojis: pigeons over Taman Merdeka, paw prints on Route Kucing (seeded, drawn from t only)
  // =====================================================================
  let sd = 20261226; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const FLW = [[WF('t1', 'taman') + 0.2, R[0].t1, '🕊️', 3, 'fly'], [WF('k1', 'kucing') - 0.1, R[3].t1, '🐾', 7, 'paws'],
               [WF('b1', 'kucing') - 0.1, TW2, '🐾', 5, 'paws']];
  const FLP = [];
  FLW.forEach((w, j) => { for (let k = 0; k < w[3]; k++) FLP.push({ w: j, k, x: rnd(), y: rnd(), sp: 0.7 + rnd() * 0.6, ph: rnd() * 6.28, sz: 0.7 + rnd() * 0.5 }); });
  add(`<div id="fl" class="abs" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden">${FLP.map((p, k) =>
    `<div class="flo emo" id="fl${k}" data-rr="block" style="font-size:${(64 * p.sz).toFixed(0)}px">${FLW[p.w][2]}</div>`).join('')}</div>`);
  function renderFl(t) {
    let any = false;
    FLP.forEach((p, k) => {
      const w = FLW[p.w], el = $('fl' + k);
      const tau = t - w[0] - (w[4] === 'paws' ? p.k * 0.16 : p.k * 0.25);
      if (tau <= 0 || t >= w[1]) { el.style.display = 'none'; return; }
      any = true;
      let x, y, r = 0, o;
      if (w[4] === 'fly') { x = -120 + 520 * p.sp * tau; y = 150 + 260 * p.y - 40 * tau + 18 * Math.sin(p.ph + tau * 9); o = 1 - P(tau, 2.3, 0.4); }
      else { x = 120 + p.k * 130; y = 1800 + (p.k % 2 ? -30 : 30) - 10 * p.y; r = 72; o = Math.min(1, tau * 6) * (1 - P(tau, 0.9, 0.35)); }
      el.style.display = '';
      el.style.opacity = (o * (1 - P(t, w[1] - 0.2, 0.2))).toFixed(3);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg)`;
    });
    $('fl').style.display = any ? '' : 'none';
  }

  // confetti on MARATHONER!
  const NCF = 80, CFC = [GOLD, '#FFFFFF', '#FF2DAA', '#D17BFF', '#FF7A00', '#C8FF3D', '#3FD0C9'];
  const CFP = Array.from({ length: NCF }, (_, k) => ({ side: k % 2, ang: rnd(), sp: rnd(), spin: (rnd() - 0.5) * 1500, fl: 5 + rnd() * 9,
    ph: rnd() * 6.28, del: rnd() * 0.14, w: 12 + rnd() * 8, h: 20 + rnd() * 12, col: CFC[k % CFC.length] }));
  add(`<div id="cf" class="abs" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden;z-index:5">${CFP.map((p, k) =>
    `<i class="cf" id="cf${k}" data-rr="block" style="width:${p.w.toFixed(1)}px;height:${p.h.toFixed(1)}px;margin:${(-p.h / 2).toFixed(1)}px 0 0 ${(-p.w / 2).toFixed(1)}px;background:${p.col}"></i>`).join('')}</div>`);
  const CFB = [[MAR, 'cannon', 1500]];
  const CFD = 2.4, KD = 2.4, GT = 260;
  function renderConfetti(t) {
    let b = null; CFB.forEach(x => { if (t >= x[0] && t < x[0] + CFD) b = x; });
    if (!b) { $('cf').style.display = 'none'; return; }
    $('cf').style.display = '';
    CFP.forEach((p, k) => {
      const el = $('cf' + k), tau = t - b[0] - p.del;
      if (tau <= 0) { el.style.display = 'none'; return; }
      const a = (58 + 24 * p.ang) * Math.PI / 180, v = 1700 + 1100 * p.sp;
      const x0 = p.side ? 1100 : -20, y0 = b[2], vx = (p.side ? -1 : 1) * Math.cos(a) * v, vy = -Math.sin(a) * v;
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
  const CAPOFF = [[0, HC], [TW0, TW1], [LS('b2') - 0.1, TW2]];        // hook / 'but…' / MARATHONER: kinetic text instead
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
    cap.style.top = (c.w[0].l === 'c1' || c.w[0].l === 'c2' ? 1380 : 1600) + 'px';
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
    renderBg(t); renderRt(t); renderCard(t); renderTw(t); renderCt(t); renderFl(t); renderConfetti(t); renderCaps(t);
  }
  T.fe = { t0: 0, t1: HC, frame: false, from: 1, zoom: 1, d: 0.01, anchor: [540, 1920] };   // 'tak rasa PELIK KE?' behind her
  T.bumps = []; T.shakes = [];                                         // her footage as filmed: no zoom, no shake
  T.broll = BR; T.lines = L;
