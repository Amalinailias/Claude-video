  // =====================================================================
  // VIDEO 15 — design 4 'RUNNING JOURNAL' (she asked for 2 new design styles after the casual + elegant ones). A top-bound dot-grid
  // notebook, one page per route, the pages flip UP (vertical push; the elegant design pushes sideways). On each page:
  //   her words written as she says them (Instrument Serif italic + bold Plus Jakarta Sans, a highlighter swipe on the place name)
  //   her clip as a taped photo print in full colour (journal15.py lays it in between the two passes; a 2nd print drops on top when
  //   the clip changes), her route picture as a die-cut sticker where the runner dot does the real loops on her traced line,
  //   the number she says + TALLY MARKS drawn one per loop, then 'Half Marathon!' + a red rubber stamp '21.1 KM' + a 🏅 sticker.
  // 'But…' = a yellow sticky note slapped on the Route Kucing page. Twist page: 2 more tallies in red (2 -> 4), stamp '42.2 KM',
  // MARATHONER highlighted in gold + paper confetti. CTA page: her 4 route stickers + 'Comment dekat bawah!' with a drawn arrow.
  //   behind pass (.behindonly): the paper, the spiral, 'know?' behind her cut-out on the hook page
  //   main pass: everything else (words, tapes, stickers, tallies, stamps, notes)
  // No sound effects (her call on the casual + elegant versions); the song only.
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
  const wIdx = (id, txt) => WL[id].findIndex(x => norm(x.t).startsWith(txt.toLowerCase()));
  const CUT = id => LS(id) - 0.07;
  const RT = window.ROUTES15;
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const GOLD = '#F2B705', RED = '#D8463C';

  // ---------------------------------------------------------------- pages + the flip (vertical push) between them
  const PG = [[0, 'h1'], [1, 't1'], [2, 'd1'], [3, 'o1'], [4, 'k1'], [5, 'b1'], [6, 'c1']];
  const PB = PG.map(([i, id], k) => [k ? +CUT(id).toFixed(3) : 0, k < PG.length - 1 ? +CUT(PG[k + 1][1]).toFixed(3) : TOTAL]);
  const TD = 0.5;                                                     // flip duration, centred on each cut (journal15.py: same curve)
  const oy = (i, t) => {
    const [a, b] = PB[i];
    if (i > 0 && t < a + TD / 2) return 1920 * (1 - E.inOut(P(t, a - TD / 2, TD)));
    if (i < PB.length - 1 && t > b - TD / 2) return -1920 * E.inOut(P(t, b - TD / 2, TD));
    return 0;
  };
  const onP = (i, t) => t >= (i ? PB[i][0] - TD / 2 : 0) && t < (i < PB.length - 1 ? PB[i][1] + TD / 2 : TOTAL + 1);

  const R = [
    { id: 't', l1: 't1', l2: 't2', n: 21, placeW: 'taman', numW: '21', col: '#FF2DAA', k: 'tm', sub: 'Johor Bahru', name2: null, emo: '🌳' },
    { id: 'd', l1: 'd1', l2: 'd2', n: 10.5, placeW: 'dataran', numW: '10.5', col: '#B86BFF', k: 'dm', sub: 'Pasir Gudang', name2: 'pasir', emo: '👑' },
    { id: 'o', l1: 'o1', l2: 'o2', n: 4, placeW: 'orang', numW: '4', col: '#FF7A00', k: 'ol', sub: 'Iskandar Puteri', name2: 'iskandar', emo: '🧍' },
    { id: 'k', l1: 'k1', l2: 'k2', n: 2, placeW: 'route', numW: '2', col: '#7BC800', k: 'rk', sub: 'Johor Bahru', name2: null, emo: '🐱' },
  ];
  R.forEach((r, i) => {
    r.p = i + 1;
    r.c1 = WF(r.l1, r.numW) + 0.12; r.hm = WF(r.l2, 'half');
    r.c0 = Math.max(WF(r.l1, 'loop'), Math.min(WF(r.l1, r.placeW) + 0.3, r.c1 - 0.9));
  });
  const TC0 = WF('b1', 'loop') - 0.05, TC1 = WF('b1', '4') + 0.12;
  const MAR = WF('b2', 'marathoner');
  const easeCount = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  // ---------------------------------------------------------------- word blocks (each word appears as she says it)
  const SHOW = { 't1:Merdeka,': 'Merdeka', 'd1:Mahkota': 'Mahkota', 'd1:Gudang,': 'Gudang', 'o1:Lidi,': 'Lidi', 'o1:Puteri,': 'Puteri',
    'k1:JB,': 'JB', 'b1:Kucing,': 'Kucing', '*:kali,': 'kali', '*:je,': 'je', '*:sahaja,': 'sahaja', 'b2:dah': 'dah…' };
  const shown = w => { const a = SHOW[w.l + ':' + w.t], b = SHOW['*:' + w.t]; return a !== undefined ? a : (b !== undefined ? b : w.t); };
  const wspan = (w, cls = '') => `<span class="wm"><span class="w ${cls}" data-s="${w.s}" data-rr="inline-block">${shown(w)}</span></span>`;
  const words = (id, from, to, cls, style = '', wid = '') => {
    const ws = WL[id].slice(from, to);
    return `<div class="${cls}" ${wid ? `id="${wid}"` : ''} style="position:absolute;${style}">${ws.map(w => wspan(w)).join('<span class="sp"></span>')}</div>`;
  };
  const spiral = () => `<div class="spiral">${Array.from({ length: 13 }, (_, k) => `<i style="left:${62 + k * 78}px"></i><b style="left:${68 + k * 78}px"></b>`).join('')}</div>`;
  const hd = (x, y, txt, right = false) => `<div class="hd" style="${right ? 'right' : 'left'}:${x}px;top:${y}px">${txt}</div>`;
  const pathD = (k, sc = 1) => RT.routes[k].pts.map((q, i) => (i ? 'L' : 'M') + (q[0] * sc).toFixed(1) + ' ' + (q[1] * sc).toFixed(1)).join(' ') + (k === 'ol' ? '' : ' Z');
  // die-cut route sticker: her route picture, the runner dot doing the loops
  const STK = 0.62;
  const sticker = (k, id, col, cx, cy, rot) => `<div class="stkr" id="${id}" data-rr="block" style="left:${cx - 202}px;top:${cy - 242}px;transform:rotate(${rot}deg) scale(${STK})">
    <div class="in"><img src="${RT.routes[k].img}"><svg viewBox="0 0 ${RT.tw} ${RT.th}" width="${RT.tw}" height="${RT.th}">
      <path d="${pathD(k)}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
      <path id="${id}_p" d="${pathD(k)}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <circle id="${id}_d" r="15" fill="${col}" stroke="#fff" stroke-width="5"/></svg></div><div class="lb">MY ROUTE</div></div>`;
  // tally marks: 4 strokes + a 5th across, per group; a .5 loop is a half stroke
  const tally = (id, N, x, y, col0 = '#1B2340', from = 0, colN = RED) => {
    const n = Math.ceil(N), S = [];
    for (let k = 0; k < n; k++) {
      const g = Math.floor(k / 5), j = k % 5, gx = g * 128;
      const half = k === n - 1 && N % 1 !== 0;
      const wob = ((k * 37) % 7 - 3) * 0.8;
      let d;
      if (j < 4) d = `M ${gx + j * 24 + wob * 0.5} ${half ? 40 : 6} L ${gx + j * 24 - wob * 0.4} 74`;
      else d = `M ${gx - 12} 60 L ${gx + 86} 16`;
      S.push(`<path id="${id}_${k}" d="${d}" fill="none" stroke="${k >= from && from ? colN : col0}" stroke-width="9" stroke-linecap="round"/>`);
    }
    return `<svg class="abs" style="left:${x}px;top:${y}px;overflow:visible" width="640" height="80">${S.join('')}</svg>`;
  };
  const squig = (id, x, y, w, col) => {
    let d = `M 0 10`; for (let k = 1; k <= Math.round(w / 34); k++) d += ` Q ${(k - 0.5) * 34} ${k % 2 ? 22 : -2} ${k * 34} 10`;
    return `<svg class="abs" style="left:${x}px;top:${y}px;overflow:visible" width="${w}" height="24"><path id="${id}" d="${d}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round"/></svg>`;
  };
  const star = (x, y, s, col, id) => `<svg class="abs" id="${id}" style="left:${x}px;top:${y}px;overflow:visible" width="${s}" height="${s}" viewBox="-50 -50 100 100">
    <path d="M 0 -46 C 6 -10 10 -6 46 0 C 10 6 6 10 0 46 C -6 10 -10 6 -46 0 C -10 -6 -6 -10 0 -46 Z" fill="${col}"/></svg>`;

  // ---------------------------------------------------------------- photos (her clips), laid in by journal15.py
  // print = polaroid: crop (cx,cy,cw,ch of the 1080x1920 frame) -> w x h, white border (sides/top 20, bottom 66), centre (cx,cy) on the
  // page, rotated; it drops in at tin (scale 1.14 -> 1, +8° -> rot, lifted 30 px) — the same curve in journal15.py; tape lands after
  const CUTS = [];
  const PH1 = { crop: [540, 1000, 1080, 1350], w: 600, h: 750, cx: 440, cy: 850, rot: -3 };
  const PH2 = { crop: [540, 1000, 1080, 1350], w: 540, h: 675, cx: 650, cy: 960, rot: 4 };
  const photo = (p, clip, src, o, tin, extra = {}) => {
    const a = p ? PB[p][0] - TD / 2 : 0, b = p < PB.length - 1 ? PB[p][1] + TD / 2 : TOTAL;
    const t0 = Math.max(a, tin - 0.02);
    CUTS.push(Object.assign({ t0: +t0.toFixed(3), t1: +b.toFixed(3), clip, src: +src.toFixed(3), p, tin: +tin.toFixed(3), kind: 'card' }, o, extra));
  };
  photo(0, 'IMG_7312', 2.05, { kind: 'person', s: 1.02, cx: 540, bottom: 1990 }, -1);
  photo(1, 'IMG_6559', 0.0, PH1, PB[1][0] + 0.05, { hold: 4.2 });                 // from 4.5 s it turns to a parked car
  photo(2, 'IMG_7403', 0.4, PH1, PB[2][0] + 0.05);
  photo(2, 'IMG_7410', 5.2, PH2, LS('d2') - 0.04);                              // the run with the group drops on top on 'you ALSO'
  photo(3, 'IMG_6021', 1.0, PH1, PB[3][0] + 0.05, { hold: 7.05 });              // its last frame holds (no slow motion)
  photo(4, 'IMG_5087', 0.0, PH1, PB[4][0] + 0.05, { hold: 3.5 });               // skyline (4-7.6 s points at her shoes)
  photo(4, 'IMG_5087', 7.6, PH2, LS('k2') - 0.04, { hold: 10.85 });
  photo(5, 'IMG_5087', 11.0, PH1, PB[5][0] + 0.05);
  photo(5, 'IMG_5080', 1.75, PH2, LS('b2') - 0.04);                             // the night run on 'you sebenarnya dah'
  CUTS.forEach(c => { if (c.kind === 'card') { c.bs = 20; c.bb = 66; } });
  const dropK = (c, t) => {                                             // the drop-in transform (journal15.py: same)
    const a = P(t, c.tin, 0.42), k = E.outCubic(a);
    return { s: 1 + 0.14 * (1 - k), r: c.rot + 8 * (1 - k), dy: -30 * (1 - k), al: Math.min(1, a * 5) };
  };
  // where a point of a print (dx, dy from its centre, unscaled) is on the page at t
  const onPrint = (c, t, dx, dy) => {
    const q = dropK(c, t), th = q.r * Math.PI / 180;
    const x = dx * q.s, y = dy * q.s;
    return [c.cx + x * Math.cos(th) - y * Math.sin(th), c.cy + q.dy + x * Math.sin(th) + y * Math.cos(th), q];
  };

  // =====================================================================
  // PAGES
  // =====================================================================
  const HC = PB[1][0];
  const TAPES = ['#F7A8C8', '#BFD7FF', '#FFE07A', '#B9EBC8', '#FFC69A', '#D9C6FF'];
  const tapeEl = (id, col) => `<div class="tape" id="${id}" data-rr="block" style="background-color:${col}"></div>`;
  const tapesFor = (p, i) => CUTS.map((c, j) => (c.p === p && c.kind === 'card' ? tapeEl(`tp${j}a`, TAPES[(i + j) % 6]) + tapeEl(`tp${j}b`, TAPES[(i + j + 2) % 6]) : '')).join('');
  // P0 hook — voiceover 2: 'Tak rasa' + 'pelik ke?' (behind her cut-out sticker); was 'Did you know?'
  add(`<div class="pg" id="g0">
    <div class="behindonly"><div class="paper"></div>${spiral()}
      ${words('h1', 2, 4, 'bigs', 'left:0;right:0;text-align:center;top:540px;font-size:220px;font-style:italic')}</div>
    ${hd(80, 140, 'Running journal')}${hd(80, 140, 'Amalina Ilias', true)}
    ${words('h1', 0, 2, 'it', 'left:0;right:0;text-align:center;top:420px;font-size:78px')}
    ${star(150, 520, 70, '#FF2DAA', 'h_s1')}${star(880, 470, 54, '#7BC800', 'h_s2')}${star(905, 780, 40, '#B86BFF', 'h_s3')}
  </div>`);
  // route pages
  R.forEach((r, i) => {
    const ws = WL[r.l1], iP = wIdx(r.l1, r.placeW), iN = wIdx(r.l1, r.numW);
    const nameEnd = r.name2 ? wIdx(r.l1, r.name2) : iN;
    const wr = WL[r.l2], iH = wIdx(r.l2, 'half');
    add(`<div class="pg" id="g${r.p}">
      <div class="behindonly"><div class="paper"></div>${spiral()}</div>
      ${hd(80, 140, `Loop log · N°0${i + 1}`)}${hd(80, 140, `<span class="emo">📍</span> ${r.sub}`, true)}
      ${words(r.l1, 0, iP, 'it', 'left:80px;top:178px')}
      <div class="hl" id="hl${r.p}" style="left:70px;top:262px;height:62px;background:${hexA(r.col, 0.42)}"></div>
      ${words(r.l1, iP, nameEnd, 'nm', 'left:80px;top:240px', 'nm' + r.p)}
      ${r.name2 ? words(r.l1, nameEnd, iN, 'it', 'left:82px;top:336px;font-size:46px') : ''}
      ${tapesFor(r.p, i)}
      ${sticker(r.k, 'sk' + r.p, r.col, 830, 1400, 6)}
      <div class="abs" style="left:70px;top:1318px;display:flex;align-items:baseline;gap:22px;white-space:nowrap">
        <b class="bigs" id="cn${r.p}" data-rr="inline-block" style="color:${r.col}">0</b>${words(r.l1, iN + 1, ws.length, 'it', 'position:relative;font-size:60px').replace('position:absolute;', '')}</div>
      ${tally('ty' + r.p, r.n, 92, 1530)}
      ${words(r.l2, 0, iH, 'it', 'left:80px;top:1650px;font-size:52px')}
      <div class="hl" id="hh${r.p}" style="left:70px;top:1742px;height:64px;background:${hexA(r.col, 0.42)}"></div>
      ${words(r.l2, iH, iH + 2, 'nm', 'left:80px;top:1716px;font-size:92px', 'hm' + r.p)}
      ${wr.length > iH + 2 ? words(r.l2, iH + 2, wr.length, 'bigs', `left:600px;top:1572px;font-size:104px;font-style:italic;color:${RED};transform:rotate(-8deg);transform-origin:0 100%`) : ''}
      <div class="abs emo" id="md${r.p}" data-rr="block" style="left:880px;top:1640px;font-size:140px;filter:drop-shadow(0 8px 10px rgba(0,0,0,.22))">🏅</div>
      <div class="stamp" id="st${r.p}" data-rr="block" style="left:600px;top:420px"><b>21.1 KM</b><span>HALF MARATHON ✓</span></div>
      ${i === 3 ? `<div class="note" id="note" data-rr="flex" style="left:260px;top:620px">${words('b0', 0, 1, 'bigs', 'position:relative;font-style:italic;font-size:180px').replace('position:absolute;', '')}</div>` : ''}
    </div>`);
  });
  // P5 twist — 'kalau you run loop Route Kucing, 4 kali' / 'you sebenarnya dah ENTITLED AS A MARATHONER!'
  {
    const ws = WL['b1'], iP = wIdx('b1', 'route'), iN = wIdx('b1', '4');
    const w2 = WL['b2'], iE = wIdx('b2', 'entitled'), iM = wIdx('b2', 'marathoner');
    add(`<div class="pg" id="g5">
      <div class="behindonly"><div class="paper"></div>${spiral()}</div>
      ${hd(80, 140, 'Loop log · the twist')}${hd(80, 140, '<span class="emo">📍</span> Johor Bahru', true)}
      ${words('b1', 0, iP, 'it', 'left:80px;top:178px')}
      <div class="hl" id="hl5" style="left:70px;top:262px;height:62px;background:${hexA(R[3].col, 0.42)}"></div>
      ${words('b1', iP, iN, 'nm', 'left:80px;top:240px', 'nm5')}
      ${tapesFor(5, 3)}
      ${sticker('rk', 'sk5', R[3].col, 830, 1400, 6)}
      <div class="abs" style="left:70px;top:1318px;display:flex;align-items:baseline;gap:22px;white-space:nowrap">
        <b class="bigs" id="cn5" data-rr="inline-block" style="color:${RED}">2</b>${words('b1', iN + 1, ws.length, 'it', 'position:relative;font-size:60px').replace('position:absolute;', '')}</div>
      ${tally('ty5', 4, 92, 1530, '#1B2340', 2)}
      ${words('b2', 0, iE, 'it', 'left:80px;top:1610px;font-size:52px')}
      ${words('b2', iE, iM, 'nm', 'left:80px;top:1676px;font-size:50px;letter-spacing:.02em')}
      <div class="hl" id="hh5" style="left:70px;top:1762px;height:70px;background:${hexA(GOLD, 0.55)}"></div>
      ${words('b2', iM, iM + 1, 'nm', 'left:80px;top:1736px;font-size:100px', 'hm5')}
      <div class="abs emo" id="md5" data-rr="block" style="left:880px;top:1630px;font-size:140px;filter:drop-shadow(0 8px 10px rgba(0,0,0,.22))">🏆</div>
      <div class="stamp" id="st5" data-rr="block" style="left:560px;top:420px"><b>42.2 KM</b><span>FULL MARATHON ✓</span></div>
      <div class="note" id="note2" data-rr="flex" style="left:220px;top:1000px;width:680px;height:250px">${words('cg', 0, 1, 'bigs', 'position:relative;font-style:italic;font-size:80px').replace('position:absolute;', '')}<span class="emo" style="font-size:70px;margin-left:14px">🎉</span></div>
      <div class="abs" id="cfw" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden"></div>
    </div>`);
  }
  // P6 CTA — 'Ha! Mana satu route yang korang suka untuk complete korang punya LSD training?' + her 4 route stickers / 'Comment dekat bawah!'
  const MXY = [[90, 560, -2], [570, 560, 2], [90, 900, 1.5], [570, 900, -2]];
  const NMS = ['Taman Merdeka', 'Dataran Mahkota', 'Orang Lidi', 'Route Kucing'];
  {
    const ws = WL['c1'], iU = wIdx('c1', 'untuk'), iL = wIdx('c1', 'lsd');
    add(`<div class="pg" id="g6">
      <div class="behindonly"><div class="paper"></div>${spiral()}</div>
      ${hd(80, 140, 'LSD training')}${hd(80, 140, '4 routes', true)}
      ${words('c1', 0, iU, 'it', 'left:80px;top:190px;font-size:58px')}
      ${words('c1', iU, iL, 'it', 'left:80px;top:258px;font-size:58px')}
      <div class="hl" id="hl6" style="left:70px;top:358px;height:66px;background:${hexA('#7BC800', 0.42)}"></div>
      ${words('c1', iL, ws.length, 'nm', 'left:80px;top:332px;font-size:96px', 'nm6')}
      ${R.map((r, j) => `<div class="mini" id="mn${j}" data-rr="block" style="left:${MXY[j][0]}px;top:${MXY[j][1]}px">
        <div class="in"><img src="${RT.routes[r.k].img}"><svg viewBox="0 0 ${RT.tw} ${RT.th}" width="200" height="242" preserveAspectRatio="none">
        <path d="${pathD(r.k)}" fill="none" stroke="${r.col}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <div class="tx"><b style="color:${r.col}">${r.n}×</b><span>${NMS[j]}</span><small>${r.sub}</small></div>
        ${tapeEl('mt' + j, TAPES[j]).replace('class="tape"', `class="tape" style="left:210px;top:0;transform:rotate(${j % 2 ? 6 : -5}deg);background-color:${TAPES[j]}"`).replace(/style="background-color:[^"]*"/, '')}</div>`).join('')}
      ${words('c2', 0, 1, 'nm', 'left:90px;top:1300px;font-size:110px')}
      ${words('c2', 1, 3, 'it', 'left:96px;top:1420px;font-size:96px')}
      <svg class="abs" style="left:700px;top:1300px;overflow:visible" width="260" height="380"><path id="arw" d="M 40 10 C 160 40 200 160 130 300 M 88 262 L 130 304 L 178 262" fill="none" stroke="${RED}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <div class="it abs" id="sig" style="left:96px;top:1640px;font-size:56px">Amalina Ilias</div>
      ${squig('sig_u', 96, 1712, 330, '#FF2DAA')}
    </div>`);
  }


  // paper confetti on MARATHONER (deterministic)
  const CF = Array.from({ length: 64 }, (_, k) => {
    const h = x => { const s = Math.sin(x * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
    return { x: 40 + 1000 * h(1), y0: -80 - 600 * h(2), vy: 420 + 420 * h(3), sw: 30 + 60 * h(4), ph: 6.28 * h(5), rot: 360 * h(6), vr: 200 + 400 * h(7),
      w: 14 + 12 * h(8), hh: 8 + 8 * h(10), c: ['#FF2DAA', '#B86BFF', '#FF7A00', '#7BC800', GOLD, '#3FB6E8'][Math.floor(h(9) * 6)] };
  });
  $('cfw').innerHTML = CF.map((f, k) => `<i class="cf" id="cf${k}" data-rr="block" style="width:${f.w.toFixed(0)}px;height:${f.hh.toFixed(0)}px;background:${f.c}"></i>`).join('');

  // =====================================================================
  // RENDER
  // =====================================================================
  const reveal = el => (t => el.querySelectorAll('.w').forEach(s => {
    const k = E.outExpo(P(t, +s.dataset.s - 0.06, 0.45));
    s.style.transform = `translateY(${((1 - k) * 1.05).toFixed(3)}em)`;
    s.style.opacity = Math.min(1, k * 1.6).toFixed(3);
  }));
  const draw = (id, t, t0, d = 0.5) => { const p = $(id); if (!p) return; const l = p.getTotalLength(); p.style.strokeDasharray = `${l} ${l}`; p.style.strokeDashoffset = (l * (1 - E.outCubic(P(t, t0, d)))).toFixed(2); };
  const swipe = (id, t, t0, d = 0.35) => { const h = $(id); if (h) h.style.transform = `scaleX(${E.outCubic(P(t, t0, d)).toFixed(4)}) rotate(-1deg)`; };
  const stampAt = (id, t, t0, rot) => {
    const el = $(id), a = P(t, t0, 0.22);
    if (!show(el, a > 0 ? Math.min(1, a * 4) * 0.92 : 0)) return;
    const s = 1 + 0.5 * (1 - E.outCubic(a));
    el.style.transform = `rotate(${rot}deg) scale(${s.toFixed(4)})`;
  };
  const stick = (el, t, t0, base) => {                                 // a sticker / tape lands: pop + settle
    const a = P(t, t0, 0.32);
    if (!show(el, Math.min(1, a * 4))) return;
    el.style.transform = `${base} scale(${(0.6 + 0.4 * E.outBack(a)).toFixed(4)})`;
  };
  const trail = (id, c, N) => {
    const p = $(id + '_p'), dot = $(id + '_d'), Lp = p.getTotalLength();
    const full = c >= N - 1e-6, lapF = c - Math.floor(c);
    const along = full ? (N % 1 ? 0.5 : 0) : lapF;
    const tr = c >= 1 ? Lp : along * Lp;
    p.style.strokeDasharray = `${Lp} ${Lp}`; p.style.strokeDashoffset = (Lp - tr).toFixed(2);
    p.style.opacity = c > 0.001 ? '1' : '0';
    const q = p.getPointAtLength((along * Lp) % Lp);
    dot.setAttribute('cx', q.x.toFixed(1)); dot.setAttribute('cy', q.y.toFixed(1));
  };
  const tallyAt = (id, c, N, from = 0) => {
    for (let k = 0; k < Math.ceil(N); k++) {
      const p = $(id + '_' + k), l = p.getTotalLength();
      const f = k < from ? 1 : Math.min(1, Math.max(0, (c - k) / (k === Math.ceil(N) - 1 && N % 1 ? 0.5 : 1)));
      p.style.strokeDasharray = `${l} ${l}`; p.style.strokeDashoffset = (l * (1 - f)).toFixed(2);
      p.style.opacity = f > 0.001 ? '1' : '0';
    }
  };
  const tapes = (p, t, c, ida, idb) => {                              // two tapes across the top corners of a print
    [[ida, -c.w / 2 + 30, -18], [idb, c.w / 2 - 30, 18]].forEach(([id, dx, rr]) => {
      const el = $(id); if (!el) return;
      const [x, y, q] = onPrint(c, t, dx, -(c.h + c.bs + c.bb) / 2 + 6);
      const a = P(t, c.tin + 0.3, 0.25);
      if (!show(el, Math.min(1, a * 4) * q.al)) return;
      el.style.left = x.toFixed(1) + 'px'; el.style.top = y.toFixed(1) + 'px';
      el.style.transform = `rotate(${(q.r + rr).toFixed(2)}deg) scale(${(0.7 + 0.3 * E.outBack(a)).toFixed(4)})`;
    });
  };
  const tapesPage = (p, t) => CUTS.forEach((c, j) => {
    if (c.p !== p || c.kind !== 'card') return;
    if (t < c.t0) { ['a', 'b'].forEach(s => { $(`tp${j}${s}`).style.display = 'none'; }); return; }
    tapes(p, t, c, `tp${j}a`, `tp${j}b`);
  });
  let measured = false;
  const measure = () => {                                             // highlighter widths (after the fonts are in)
    if (measured) return; measured = true;
    const fitHl = (hlId, wordsId) => { const h = $(hlId), w = $(wordsId); if (h && w) h.style.width = (w.offsetWidth + 20) + 'px'; };
    [1, 2, 3, 4, 5].forEach(p => { fitHl('hl' + p, 'nm' + p); fitHl('hh' + p, 'hm' + p); });
    fitHl('hl6', 'nm6');
    [1, 2, 3, 4, 5].forEach(p => { const m = $('md' + p), w = $('hm' + p); if (m && w) m.style.left = Math.min(900, 80 + w.offsetWidth + 18) + 'px'; });
  };

  function renderPages(t) {
    measure();
    PG.forEach(([i]) => {
      const el = $('g' + i), on = onP(i, t);
      el.style.display = on ? 'block' : 'none';
      if (!on) return;
      el.style.transform = `translateY(${oy(i, t).toFixed(1)}px)`;
      reveal(el)(t);
    });
    if (onP(0, t)) {
      [['h_s1', 0.2], ['h_s2', 0.35], ['h_s3', 0.5]].forEach(([id, d], k) => {
        const e = $(id), a = E.outBack(P(t, WF('h1', 'pelik') + d - 0.3, 0.4));
        e.style.transform = `scale(${Math.max(0, a).toFixed(4)}) rotate(${(t * 40 * (k % 2 ? -1 : 1)).toFixed(1)}deg)`;
      });
    }
    R.forEach(r => {
      const p = r.p; if (!onP(p, t)) return;
      swipe('hl' + p, t, WF(r.l1, r.placeW) + 0.1);
      tapesPage(p, t);
      stick($('sk' + p), t, PB[p][0] + 0.45, `rotate(6deg) scale(${STK})`);
      const c = r.n * easeCount(P(t, r.c0, r.c1 - r.c0)), full = c >= r.n - 1e-6;
      trail('sk' + p, c, r.n);
      tallyAt('ty' + p, c, r.n);
      const n = $('cn' + p), txt = full ? String(r.n) : String(Math.floor(c));
      if (n.textContent !== txt) n.textContent = txt;
      n.style.transform = `scale(${(1 + 0.1 * bell(P(t, r.c1 - 0.02, 0.4))).toFixed(4)})`;
      n.style.opacity = E.outCubic(P(t, r.c0 - 0.2, 0.25)).toFixed(3);
      swipe('hh' + p, t, r.hm + 0.15);
      stampAt('st' + p, t, r.hm + 0.12, -12);
      stick($('md' + p), t, r.hm + 0.3, 'rotate(-8deg)');
      if (r.id === 'k') {                                               // 'But…' sticky note slapped on the page
        const el = $('note'), a = P(t, LS('b0') - 0.06, 0.3);
        if (show(el, a > 0 ? 1 : 0)) el.style.transform = `rotate(${(-5 + 4 * (1 - E.outCubic(a))).toFixed(2)}deg) scale(${(1 + 0.3 * (1 - E.outBack(a))).toFixed(4)})`;
      }
    });
    if (onP(5, t)) {
      swipe('hl5', t, WF('b1', 'route') + 0.1);
      tapesPage(5, t);
      stick($('sk5'), t, PB[5][0] + 0.45, `rotate(6deg) scale(${STK})`);
      const c = 2 + 2 * easeCount(P(t, TC0, TC1 - TC0));
      trail('sk5', c, 4);
      tallyAt('ty5', c, 4, 2);
      const n = $('cn5'), txt = String(c >= 4 - 1e-6 ? 4 : Math.floor(c));
      if (n.textContent !== txt) n.textContent = txt;
      n.style.transform = `scale(${(1 + 0.12 * bell(P(t, TC1 - 0.02, 0.4))).toFixed(4)})`;
      swipe('hh5', t, MAR + 0.1);
      stampAt('st5', t, MAR + 0.1, -12);
      stick($('md5'), t, MAR + 0.3, 'rotate(-8deg)');
      {                                                                  // voiceover 2: 'Congratulations!' sticky note
        const el = $('note2'), a = P(t, LS('cg') - 0.06, 0.3);
        if (show(el, a > 0 ? 1 : 0)) el.style.transform = `rotate(${(4 - 4 * (1 - E.outCubic(a))).toFixed(2)}deg) scale(${(1 + 0.3 * (1 - E.outBack(a))).toFixed(4)})`;
      }
      const ft = t - MAR;
      CF.forEach((f, k) => {
        const e = $('cf' + k);
        if (ft < 0 || ft > 4) { e.style.display = 'none'; return; }
        e.style.display = 'block';
        e.style.transform = `translate(${(f.x + Math.sin(f.ph + ft * 2.4) * f.sw).toFixed(1)}px, ${(f.y0 + f.vy * ft).toFixed(1)}px) rotate(${(f.rot + f.vr * ft).toFixed(1)}deg) scaleX(${Math.cos(f.ph + ft * 5).toFixed(3)})`;
        e.style.opacity = (1 - P(ft, 3.2, 0.8)).toFixed(3);
      });
    }
    if (onP(6, t)) {
      swipe('hl6', t, WF('c1', 'lsd') + 0.1);
      for (let j = 0; j < 4; j++) {
        const e = $('mn' + j), a = P(t, LS('c1') + 0.6 + 0.32 * j, 0.38);
        if (!show(e, Math.min(1, a * 4))) continue;
        e.style.transform = `rotate(${MXY[j][2]}deg) scale(${(0.7 + 0.3 * E.outBack(a)).toFixed(4)})`;
        const hl = t >= LS('c2') ? Math.floor((t - LS('c2')) / 0.42) % 4 : -1;
        e.style.boxShadow = hl === j ? `0 0 0 6px ${R[j].col}, 0 14px 26px rgba(0,0,0,.2)` : '0 14px 26px rgba(0,0,0,.2)';
      }
      draw('arw', t, WF('c2', 'dekat') - 0.05, 0.6);
      const sa = E.outCubic(P(t, LE('c2') + 0.1, 0.6));
      $('sig').style.opacity = sa.toFixed(3); $('sig').style.transform = `translateY(${((1 - sa) * 20).toFixed(1)}px)`;
      draw('sig_u', t, LE('c2') + 0.35, 0.6);
    }
  }
  T.cuts = CUTS; T.pages = PB; T.td = TD; T.broll = [];
  T.routes = R.map(r => ({ id: r.id, n: r.n, c0: r.c0, c1: r.c1 }));
