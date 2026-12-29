  // =====================================================================
  // VIDEO 15 — ELEGANT version ('Buat yg usual dan swiss poster halftone collage… the background make it elegance… professional
  // like mahal'). Same words / timing as the casual version (data_words.js), one poster per spoken line, pushed sideways like a
  // carousel (no whip). Palette: ink black / warm ivory paper / champagne gold; Instrument Serif display type + Plus Jakarta Sans
  // small caps labels; her clips as mono halftone photo prints (poster15e.py lays them in between the two passes), her route pictures
  // as toned map prints with the runner (a gold dot) doing the real number of loops on her traced line, a gold counter.
  //   behind pass (.behindonly): paper / ink background, gold sun, giant words that sit behind her cut-out
  //   main pass: words (revealed word by word from a mask), labels, hairlines, map prints, counters, seals, flecks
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
  const RT = window.ROUTES15, MK = ['tm', 'dm', 'ol', 'rk'];

  // ---------------------------------------------------------------- posters (one per line) + the push between them
  const ORDER = ['h1', 't1', 't2', 'd1', 'd2', 'o1', 'o2', 'k1', 'k2', 'b0', 'b1', 'b2', 'c1', 'c2'];
  const PST = ORDER.map((id, i) => [i ? +CUT(id).toFixed(3) : 0, i < ORDER.length - 1 ? +CUT(ORDER[i + 1]).toFixed(3) : TOTAL]);
  const TD = 0.4;                                                     // push duration, centred on each cut (poster15e.py: same curve)
  const ox = (i, t) => {
    const [a, b] = PST[i];
    if (i > 0 && t < a + TD / 2) return 1080 * (1 - E.inOut(P(t, a - TD / 2, TD)));
    if (i < PST.length - 1 && t > b - TD / 2) return -1080 * E.inOut(P(t, b - TD / 2, TD));
    return 0;
  };
  const onP = (i, t) => t >= (i ? PST[i][0] - TD / 2 : 0) && t < (i < PST.length - 1 ? PST[i][1] + TD / 2 : TOTAL + 1);
  const PI = id => ORDER.indexOf(id);

  const R = [
    { id: 't', l1: 't1', l2: 't2', name: 'Taman Merdeka,', sub: 'Johor Bahru', n: 21, placeW: 'taman', numW: '21', je: false },
    { id: 'd', l1: 'd1', l2: 'd2', name: 'Dataran Mahkota', name2: 'pasir', sub: 'Pasir Gudang', n: 10.5, placeW: 'dataran', numW: '10.5', je: false },
    { id: 'o', l1: 'o1', l2: 'o2', name: 'Orang Lidi,', name2: 'iskandar', sub: 'Iskandar Puteri', n: 4, placeW: 'orang', numW: '4', je: true },
    { id: 'k', l1: 'k1', l2: 'k2', name: 'Route Kucing JB,', sub: 'Johor Bahru', n: 2, placeW: 'route', numW: '2', je: true },
  ];
  R.forEach(r => {
    r.c1 = WF(r.l1, r.numW) + 0.12; r.hm = WF(r.l2, 'half');
    r.c0 = Math.max(WF(r.l1, 'loop'), Math.min(WF(r.l1, r.placeW) + 0.3, r.c1 - 0.9));   // v3 (her voice): >= 0.9 s of laps
  });
  const TC0 = WF('b1', 'loop') - 0.05, TC1 = WF('b1', '4') + 0.12;     // 2 -> 4 on the twist
  const MAR = WF('b2', 'marathoner');
  const easeCount = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  // ---------------------------------------------------------------- building blocks
  // how a spoken word is printed on the poster (line:word, or *:word for every line)
  const SHOW = { 'h1:know,': 'know?', 'k2:Marathon': 'Marathon', 'k2:too!': '<i>too.</i>', 'cg:Tahniah!': 'Tahniah.', 't1:Merdeka': 'Merdeka,', 'd1:PG': 'PG,', 'b1:Kucing': 'Kucing,', '*:kali,': 'kali', '*:je,': 'je', '*:sahaja,': 'sahaja',
    '*:Marathon!': 'Marathon.', 'b2:MARATHONER!': 'Marathoner.', 'b2:dah': 'dah…' };
  const shown = w => { const a = SHOW[w.l + ':' + w.t], b = SHOW['*:' + w.t]; return a !== undefined ? a : (b !== undefined ? b : w.t); };
  const wspan = (w, cls = '') => `<span class="wm"><span class="w ${cls}" data-s="${w.s}" data-rr="inline-block">${shown(w)}</span></span>`;
  const words = (id, from, to, cls, style = '', wcls = '', opt = {}) => {
    const ws = WL[id].slice(from, to);
    return `<div class="${cls}" style="position:absolute;${style}">${ws.map(w => wspan(w, typeof wcls === 'function' ? wcls(w) : wcls)).join('<span class="sp"></span>')}</div>`;
  };
  const wIdx = (id, txt) => WL[id].findIndex(x => norm(x.t).startsWith(txt.toLowerCase()));
  const lab = (x, y, txt, right = false) => `<div class="lab" style="${right ? 'right' : 'left'}:${x}px;top:${y}px">${txt}</div>`;
  const rule = (x, y, w, id) => `<div class="rule" id="${id}" style="left:${x}px;top:${y}px;width:${w}px"></div>`;
  const pathD = (k, sc = 1) => RT.routes[k].pts.map((q, i) => (i ? 'L' : 'M') + (q[0] * sc).toFixed(1) + ' ' + (q[1] * sc).toFixed(1)).join(' ') + (k === 'ol' ? '' : ' Z');
  const MS = 0.72;                                                   // map prints scaled down ('besarkan video'): the clip is the big print
  const mapPrint = (k, id, x, y, rot, label) => `<div class="mapc" id="${id}" data-rr="block" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg) scale(${MS})">
      <img src="${RT.routes[k].img}"><svg viewBox="0 0 ${RT.tw} ${RT.th}" width="${RT.tw}" height="${RT.th}">
      <path id="${id}_o" d="${pathD(k)}" fill="none" stroke="#11100E" stroke-opacity=".55" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path id="${id}_p" d="${pathD(k)}" fill="none" stroke="#C9A664" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle id="${id}_d" r="11" fill="#E8D197" stroke="#11100E" stroke-width="3"/></svg><div class="ml">${label}</div></div>`;
  const ring = (id, txt) => {
    const rr = 150, C = 2 * Math.PI * rr;
    return `<div class="seal" id="${id}" data-rr="block"><svg width="340" height="340" viewBox="0 0 340 340">
      <circle cx="170" cy="170" r="168" fill="rgba(201,166,100,.08)" stroke="#C9A664" stroke-width="2"/>
      <circle cx="170" cy="170" r="122" fill="none" stroke="#C9A664" stroke-width="1.2" stroke-opacity=".7"/>
      <defs><path id="${id}_a" d="M 170 170 m -${rr} 0 a ${rr} ${rr} 0 1 1 ${2 * rr} 0 a ${rr} ${rr} 0 1 1 -${2 * rr} 0"/></defs>
      <g id="${id}_g"><text font-family="PJS" font-weight="600" font-size="19" letter-spacing="7" fill="#C9A664"><textPath href="#${id}_a" textLength="${(C - 8).toFixed(0)}">${txt}</textPath></text></g></svg>
      <div class="c" id="${id}_c"></div></div>`;
  };

  // =====================================================================
  // POSTERS
  // =====================================================================
  const HC = PST[1][0];
  // P0 hook — ink, gold sun, voiceover 3: 'Did you' + 'know?' behind her cut-out (IMG_7312, in colour)
  add(`<div class="pst dark" id="p0">
    <div class="behindonly"><div class="bgp"></div><div class="grain"></div>
      <div class="abs" id="h_sun" data-rr="block" style="left:130px;top:700px;width:820px;height:820px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#F1DEAA 0%,#C9A664 46%,#8E6B34 100%)"></div>
      <div class="ht dk" style="left:560px;top:1180px;width:560px;height:560px"></div>
      ${words('h1', 2, 3, 'big', 'left:0;right:0;text-align:center;top:596px;font-size:176px;font-style:italic', 'gold')}</div>
    ${lab(80, 120, 'Amalina Ilias')}${lab(80, 120, '21.1 KM', true)}${rule(80, 160, 920, 'h_r')}
    ${words('h1', 0, 2, 'it', 'left:0;right:0;text-align:center;top:524px;font-size:62px')}
  </div>`);
  // route posters (light) + their result posters (dark)
  R.forEach((r, i) => {
    const pi = PI(r.l1), pj = PI(r.l2), k = MK[i];
    const ws = WL[r.l1], iP = wIdx(r.l1, r.placeW), iN = wIdx(r.l1, r.numW);
    const nameEnd = r.name2 ? wIdx(r.l1, r.name2) : iN;           // name2: the word the second (smaller) line starts on
    const fs = Math.min(86, 900 / (r.name.length * 0.42));
    add(`<div class="pst light" id="p${pi}">
      <div class="behindonly"><div class="bgp"></div><div class="grain"></div>
        <div class="abs" id="sun${pi}" data-rr="block" style="left:600px;top:250px;width:440px;height:440px;border-radius:50%;background:radial-gradient(circle at 40% 34%,#EAD49C 0%,#C9A664 55%,#A07B3D 100%);opacity:.9"></div>
        <div class="ht" style="left:-120px;top:1250px;width:620px;height:620px"></div></div>
      ${lab(80, 120, `N°0${i + 1} / 04`)}${lab(80, 120, r.sub, true)}${rule(80, 160, 920, 'rl' + pi)}
      ${words(r.l1, 0, iP, 'it', 'left:84px;top:196px')}
      ${words(r.l1, iP, nameEnd, 'sf', `left:80px;top:252px;font-size:${fs.toFixed(0)}px`)}
      ${r.name2 ? words(r.l1, nameEnd, iN, 'it', 'left:84px;top:346px;font-size:44px') : ''}
      ${mapPrint(k, 'mp' + pi, 712, 1176, 4, 'MY ROUTE · GPS')}
      <div class="cnt" id="cn${pi}" style="left:76px;top:1500px"><b class="gold" id="cn${pi}_n" data-rr="inline-block">0</b>${words(r.l1, iN + 1, ws.length, 'it', 'position:relative;font-size:56px').replace('position:absolute;', '')}</div>
      ${lab(80, 1840, 'Amalina Ilias')}${lab(80, 1840, `0${i + 1}`, true)}
    </div>`);
    const wr = WL[r.l2], iH = wIdx(r.l2, 'half');
    add(`<div class="pst dark" id="p${pj}">
      <div class="behindonly"><div class="bgp"></div><div class="grain"></div>
        <div class="abs" style="left:-260px;top:1180px;width:720px;height:720px;border-radius:50%;border:1.5px solid rgba(201,166,100,.35)"></div>
        <div class="ht dk" style="left:640px;top:300px;width:520px;height:520px"></div></div>
      ${lab(80, 120, `N°0${i + 1} — Half Marathon`)}${lab(80, 120, '21.1 KM', true)}${rule(80, 160, 920, 'rl' + pj)}
      ${words(r.l2, 0, iH, 'it', 'left:84px;top:196px', w => (w.t === 'ALSO' ? 'caps' : ''))}
      ${words(r.l2, iH, wr.length, 'big', 'left:76px;top:262px;font-size:120px', 'gold')}
      <div class="abs" style="left:700px;top:1462px">${ring('sl' + pj, 'HALF MARATHON · 21.1 KM · HALF MARATHON · 21.1 KM · ')}</div>
      ${lab(80, 1840, 'Amalina Ilias')}${lab(80, 1840, `0${i + 1}`, true)}
    </div>`);
  });
  // P9 'But…' — black, one word
  add(`<div class="pst dark" id="p9"><div class="behindonly"><div class="bgp"></div><div class="grain"></div></div>
    ${words('b0', 0, 1, 'big', 'left:0;right:0;top:820px;text-align:center;font-style:italic;font-size:170px')}
    ${rule(420, 1030, 240, 'b_r')}</div>`);
  // P10 'kalau run loop Route Kucing 4 kali' — light, the Route Kucing print again, counter 2 -> 4
  {
    const iP = wIdx('b1', 'route'), iN = wIdx('b1', '4'), n = WL['b1'].length;
    add(`<div class="pst light" id="p10">
      <div class="behindonly"><div class="bgp"></div><div class="grain"></div>
        <div class="abs" style="left:600px;top:250px;width:440px;height:440px;border-radius:50%;background:radial-gradient(circle at 40% 34%,#EAD49C 0%,#C9A664 55%,#A07B3D 100%);opacity:.9"></div>
        <div class="ht" style="left:-120px;top:1250px;width:620px;height:620px"></div></div>
      ${lab(80, 120, 'N°04 / 04')}${lab(80, 120, 'Full Marathon?', true)}${rule(80, 160, 920, 'rl10')}
      ${words('b1', 0, iP, 'it', 'left:84px;top:196px')}
      ${words('b1', iP, iN, 'sf', 'left:80px;top:252px;font-size:86px')}
      ${mapPrint('rk', 'mp10', 712, 1176, 4, 'MY ROUTE · GPS')}
      <div class="cnt" style="left:76px;top:1500px"><b class="gold" id="cn10_n" data-rr="inline-block">2</b>${words('b1', iN + 1, n, 'it', 'position:relative;font-size:56px').replace('position:absolute;', '')}</div>
      ${lab(80, 1840, 'Amalina Ilias')}${lab(80, 1840, '04', true)}</div>`);
  }
  // P11 'you sebenarnya dah ENTITLED AS A MARATHONER!' — ink + gold, the night run (IMG_5080) as a big print, seal on MARATHONER
  {
    const iE = wIdx('b2', 'entitled'), iM = wIdx('b2', 'marathoner');
    add(`<div class="pst dark" id="p11"><div class="behindonly"><div class="bgp"></div><div class="grain"></div></div>
      ${lab(80, 120, 'The Twist')}${lab(80, 120, '42.2 KM', true)}${rule(80, 160, 920, 'rl11')}
      ${words('b2', 0, iE, 'it', 'left:84px;top:1290px;font-size:50px')}
      ${words('b2', iE, iM, 'caps', 'left:88px;top:1374px;font-size:28px')}
      ${words('b2', iM, iM + 1, 'big', 'left:74px;top:1420px;font-size:136px', 'gold')}
      ${words('cg', 0, 1, 'it', 'left:84px;top:1600px;font-size:66px')}
      <div class="abs" style="left:700px;top:150px">${ring('sl11', 'FULL MARATHON · 42.2 KM · FULL MARATHON · 42.2 KM · ')}</div>
      <div class="flash" id="flash"></div>
      <div class="abs" id="flk" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden"></div>
      ${lab(80, 1840, 'Amalina Ilias')}</div>`);
  }
  // P12 CTA — 'Ha! Mana satu route yang korang suka untuk buat LSD training?' (voiceover 3) + her 4 route prints
  {
    const ws = WL['c1'], iM = wIdx('c1', 'mana'), iU = wIdx('c1', 'untuk'), iL = wIdx('c1', 'lsd');
    const MINI = [['tm', 'Taman Merdeka', '21×'], ['dm', 'Dataran Mahkota', '10.5×'], ['ol', 'Orang Lidi', '4×'], ['rk', 'Route Kucing', '2×']];
    const XY = [[118, 596], [590, 596], [118, 1176], [590, 1176]];
    add(`<div class="pst light" id="p12"><div class="behindonly"><div class="bgp"></div><div class="grain"></div></div>
      ${lab(80, 120, 'LSD Training')}${lab(80, 120, '04 Routes', true)}${rule(80, 160, 920, 'rl12')}
      ${words('c1', 0, iM, 'big', 'left:76px;top:192px;font-style:italic;font-size:100px')}
      ${words('c1', iM, iU, 'it', 'left:84px;top:300px;font-size:44px')}
      ${words('c1', iU, iL, 'it', 'left:84px;top:352px;font-size:44px')}
      ${words('c1', iL, ws.length, 'big', 'left:76px;top:410px;font-size:104px', 'gold')}
      ${MINI.map(([k, nm, c], j) => `<div class="mini" id="mn${j}" data-rr="block" style="left:${XY[j][0]}px;top:${XY[j][1]}px">
        <div class="p"><img src="${RT.routes[k].img}"><svg viewBox="0 0 ${RT.tw} ${RT.th}" width="354" height="${(354 * RT.th / RT.tw).toFixed(1)}" preserveAspectRatio="none">
        <path d="${pathD(k)}" fill="none" stroke="#C9A664" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <div class="t"><span>N°0${j + 1}<br>${nm}</span><b class="gold">${c}</b></div></div>`).join('')}
      ${lab(80, 1840, 'Amalina Ilias')}</div>`);
  }
  // P13 'Comment kat bawah!' — ink, the signature
  add(`<div class="pst dark" id="p13"><div class="behindonly"><div class="bgp"></div><div class="grain"></div></div>
    <svg class="abs" id="bub" style="left:487px;top:620px;overflow:visible" width="106" height="91" viewBox="0 0 140 120">
      <path id="bub_p" d="M 20 10 H 120 Q 130 10 130 20 V 74 Q 130 84 120 84 H 62 L 36 108 L 40 84 H 20 Q 10 84 10 74 V 20 Q 10 10 20 10 Z" fill="none" stroke="#C9A664" stroke-width="3" stroke-linejoin="round"/></svg>
    ${words('c2', 0, 1, 'big', 'left:0;right:0;top:760px;text-align:center;font-size:150px')}
    ${words('c2', 1, 3, 'big', 'left:0;right:0;top:906px;text-align:center;font-style:italic;font-size:112px', 'gold')}
    ${rule(420, 1080, 240, 'e_r')}
    <div class="it abs" id="sig" style="left:0;right:0;top:1112px;text-align:center;font-size:50px">Amalina Ilias</div></div>`);

  // flecks of gold leaf on MARATHONER (deterministic)
  const FL = Array.from({ length: 70 }, (_, k) => {
    const h = x => { const s = Math.sin(x * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
    return { x: 60 + 960 * h(1), y0: -60 - 500 * h(2), vy: 380 + 420 * h(3), sw: 30 + 60 * h(4), ph: 6.28 * h(5), rot: 360 * h(6), vr: 200 + 400 * h(7),
      w: 8 + 10 * h(8), c: ['#E8D197', '#C9A664', '#F4E3B4', '#A57E3C'][Math.floor(h(9) * 4)] };
  });
  $('flk').innerHTML = FL.map((f, k) => `<i class="flk" id="fl${k}" data-rr="block" style="width:${f.w.toFixed(0)}px;background:${f.c}"></i>`).join('');

  // =====================================================================
  // RENDER
  // =====================================================================
  const reveal = (el, t, i) => {
    el.querySelectorAll('.w').forEach(s => {
      const k = E.outExpo(P(t, +s.dataset.s - 0.06, 0.5));
      s.style.transform = `translateY(${((1 - k) * 1.08).toFixed(3)}em)`;
      s.style.opacity = Math.min(1, k * 1.6).toFixed(3);
    });
  };
  const shimmer = (el, t) => el.querySelectorAll('.gold').forEach(g => { g.style.backgroundPosition = `${(((t * 18) % 220) - 10).toFixed(1)}% 0`; });
  const trail = (id, k, c, N, t) => {                                // map print: the gold dot runs c loops of N on her line
    const p = $(id + '_p'), o = $(id + '_o'), dot = $(id + '_d'), Lp = p.getTotalLength();
    const full = c >= N - 1e-6, lapF = c - Math.floor(c);
    const along = full ? (N % 1 ? 0.5 : 0) : lapF;
    const tr = full ? (N % 1 ? 0.5 : 1) * Lp : along * Lp;
    p.style.strokeDasharray = o.style.strokeDasharray = `${Lp} ${Lp}`;
    p.style.strokeDashoffset = o.style.strokeDashoffset = (Lp - tr).toFixed(2);
    p.style.opacity = o.style.opacity = c > 0.001 ? '1' : '0';
    const q = p.getPointAtLength((along * Lp) % Lp);
    dot.setAttribute('cx', q.x.toFixed(1)); dot.setAttribute('cy', q.y.toFixed(1));
    dot.style.opacity = c > 0.001 || t > 0 ? '1' : '0';
  };
  const ruleDraw = (id, t, t0) => { const e = $(id); if (e) e.style.transform = `scaleX(${E.outCubic(P(t, t0, 0.7)).toFixed(4)})`; };
  const sealAt = (id, t, t0, center) => {
    const el = $(id), a = E.outBack(P(t, t0, 0.55));
    el.style.opacity = Math.min(1, P(t, t0, 0.2)).toFixed(3);
    el.style.transform = `scale(${(0.55 + 0.45 * a).toFixed(4)})`;
    $(id + '_g').setAttribute('transform', `rotate(${((t - t0) * 14).toFixed(2)} 170 170)`);
    const c = $(id + '_c'); if (c.innerHTML !== center) c.innerHTML = center;
  };

  function renderPosters(t) {
    ORDER.forEach((id, i) => {
      const el = $('p' + i), on = onP(i, t);
      el.style.display = on ? 'block' : 'none';
      if (!on) return;
      el.style.transform = `translateX(${ox(i, t).toFixed(1)}px)`;
      reveal(el, t, i); shimmer(el, t);
      const r0 = el.querySelector('.rule'); if (r0) ruleDraw(r0.id, t, PST[i][0] + 0.05);
    });
    // hook: the sun rises a little under her, the giant word floats
    if (onP(0, t)) {
      $('h_sun').style.transform = `translateY(${((1 - E.outCubic(P(t, 0, 0.9))) * 70).toFixed(1)}px) scale(${(0.94 + 0.06 * E.outCubic(P(t, 0, 0.9))).toFixed(4)})`;
    }
    R.forEach((r, i) => {
      const pi = PI(r.l1), pj = PI(r.l2);
      if (onP(pi, t)) {
        const c = r.n * easeCount(P(t, r.c0, r.c1 - r.c0)), full = c >= r.n - 1e-6;
        trail('mp' + pi, MK[i], c, r.n, t);
        const n = $('cn' + pi + '_n'), txt = full ? String(r.n) : String(Math.floor(c));
        if (n.textContent !== txt) n.textContent = txt;
        n.style.transform = `scale(${(1 + 0.08 * bell(P(t, r.c1 - 0.02, 0.4))).toFixed(4)})`;
        n.style.opacity = E.outCubic(P(t, r.c0 - 0.15, 0.25)).toFixed(3);
        const mp = $('mp' + pi), a = E.outCubic(P(t, PST[pi][0] + 0.1, 0.6));
        mp.style.transform = `translateY(${((1 - a) * 60).toFixed(1)}px) rotate(4deg) scale(${MS})`; mp.style.opacity = a.toFixed(3);
        $('sun' + pi).style.transform = `scale(${(0.92 + 0.08 * E.outCubic(P(t, PST[pi][0], 0.8))).toFixed(4)})`;
      }
      if (onP(pj, t)) sealAt('sl' + pj, t, r.hm + 0.1, '<b class="gold">21.1</b><span>KM</span>');
    });
    if (onP(9, t)) ruleDraw('b_r', t, LS('b0') + 0.1);
    if (onP(10, t)) {
      const c = 2 + 2 * easeCount(P(t, TC0, TC1 - TC0));
      trail('mp10', 'rk', c, 4, t);
      const n = $('cn10_n'), txt = String(c >= 4 - 1e-6 ? 4 : Math.floor(c));
      if (n.textContent !== txt) n.textContent = txt;
      n.style.transform = `scale(${(1 + 0.1 * bell(P(t, TC1 - 0.02, 0.4))).toFixed(4)})`;
      const mp = $('mp10'), a = E.outCubic(P(t, PST[10][0] + 0.1, 0.6));
      mp.style.transform = `translateY(${((1 - a) * 60).toFixed(1)}px) rotate(4deg) scale(${MS})`; mp.style.opacity = a.toFixed(3);
    }
    if (onP(11, t)) {
      sealAt('sl11', t, MAR + 0.05, '<b class="gold">42.2</b><span>KM</span>');
      const fo = bell(P(t, MAR - 0.04, 0.5)) * 0.55;
      show($('flash'), fo);
      const ft = t - MAR;
      FL.forEach((f, k) => {
        const e = $('fl' + k);
        if (ft < 0 || ft > 4) { e.style.display = 'none'; return; }
        e.style.display = 'block';
        const y = f.y0 + f.vy * ft, x = f.x + Math.sin(f.ph + ft * 2.4) * f.sw;
        e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(f.rot + f.vr * ft).toFixed(1)}deg) scaleX(${Math.cos(f.ph + ft * 5).toFixed(3)})`;
        e.style.opacity = (1 - P(ft, 3.2, 0.8)).toFixed(3);
      });
    } else FL.forEach((f, k) => { $('fl' + k).style.display = 'none'; });
    if (onP(12, t)) {
      for (let j = 0; j < 4; j++) {
        const e = $('mn' + j), a = E.outCubic(P(t, LS('c1') + 0.55 + 0.32 * j, 0.55));
        e.style.opacity = a.toFixed(3);
        e.style.transform = `translateY(${((1 - a) * 70).toFixed(1)}px) rotate(${(j % 2 ? 2 : -2) * a}deg)`;
      }
    }
    if (onP(13, t)) {
      const bp = $('bub_p'), bl = bp.getTotalLength(), a = E.outCubic(P(t, PST[13][0] + 0.05, 0.8));
      bp.style.strokeDasharray = `${bl} ${bl}`; bp.style.strokeDashoffset = (bl * (1 - a)).toFixed(2);
      ruleDraw('e_r', t, LE('c2') + 0.05);
      const sa = E.outCubic(P(t, LE('c2') + 0.25, 0.7));
      $('sig').style.opacity = sa.toFixed(3); $('sig').style.transform = `translateY(${((1 - sa) * 24).toFixed(1)}px)`;
    }
  }

  // ---------------------------------------------------------------- her footage, laid in by poster15e.py (raw clip times)
  // person: cut-out (scale s, centre x, bottom) | card: halftone photo print (crop cx,cy,cw,ch of the 1080x1920 frame -> w x h, rotated)
  const CUTS = [];
  // a print is visible for its poster's whole window (+ the push either side); src = the clip time at the poster's cut.
  // split: [seconds after the cut, clip, src] switches the print to another clip (a cut inside the print)
  const card = (id, clip, src, o, split) => {
    const i = PI(id), a = i ? PST[i][0] - TD / 2 : 0, b = i < PST.length - 1 ? PST[i][1] + TD / 2 : TOTAL;
    const m = split ? PST[i][0] + split[0] : b;
    CUTS.push(Object.assign({ t0: +a.toFixed(3), t1: +m.toFixed(3), clip, src: +Math.max(0, src - (i ? TD / 2 : 0)).toFixed(3), p: i }, o));
    if (split) CUTS.push(Object.assign({ t0: +m.toFixed(3), t1: +b.toFixed(3), clip: split[1], src: split[2], p: i }, o, split[3] || {}));
  };
  // v2 ('Semua video berwarna. Besarkan video, kecikkan tulisan, kecuali nombor'): colour prints (HLG passthrough), much bigger
  const PRINT = { kind: 'card', crop: [540, 1000, 1080, 1368], w: 760, h: 963, cx: 462, cy: 935, rot: -2.5 };
  const SMALL = { kind: 'card', crop: [540, 1000, 1080, 1368], w: 800, h: 1013, cx: 540, cy: 1010, rot: 2 };
  card('h1', 'IMG_7312', 2.05, { kind: 'person', s: 1.05, cx: 540, bottom: 1990 });
  const dur = id => PST[PI(id)][1] - PST[PI(id)][0];
  card('t1', 'IMG_6559', 0.0, Object.assign({}, PRINT, { crop: [540, 1060, 1080, 1368] }));
  card('t2', 'IMG_6559', 3.45 + TD / 2, Object.assign({}, SMALL, { crop: [540, 1060, 1080, 1368], still: true }));   // a still photo of the group
                                                                     // (from 4.5 s the clip turns to a parked car)
  card('d1', 'IMG_7403', 0.4, Object.assign({}, PRINT, { crop: [540, 1080, 1080, 1368] }), [2.2, 'IMG_7410', 5.2]);   // the arch, then the run
  card('d2', 'IMG_7410', 5.2 + dur('d1') - 2.2 + TD / 2, SMALL);
  card('o1', 'IMG_6021', 1.0, PRINT);
  // voiceover 3: Orang Lidi runs 8.2 s and the clip only 7.05 s, so the second print is a still photo (no frozen frame mid-play)
  card('o2', 'IMG_6021', 1.0 + dur('o1'), Object.assign({}, SMALL, { still: true }));
  // Route Kucing: 0-3.6 s skyline, 4-7.6 s points at her shoes (skipped), 7.6-10.9 skyline + road, 11-14.3 the twist's part
  // v6 (1.15x): the line is only 3.24 s, so no cut inside the print when it would land in the push-out (a 1-frame flash)
  card('k1', 'IMG_5087', 0.0, PRINT, dur('k1') > 3.5 ? [3.4, 'IMG_5087', 7.6] : undefined);
  const k2s = 7.6 + dur('k1') - 3.4 + TD / 2;
  card('k2', 'IMG_5087', k2s + TD / 2, SMALL, [Math.max(0.5, 10.85 - k2s - TD / 2), 'IMG_5087', 10.85, { still: true }]);
  card('b1', 'IMG_5087', 10.6, PRINT);                               // ends by 14.27 s (the clip's end) as the poster pushes out
  card('b2', 'IMG_5080', 1.95, { kind: 'card', crop: [540, 960, 1080, 1100], w: 940, h: 958, cx: 540, cy: 730, rot: -1.5 });
  T.cuts = CUTS; T.posters = PST; T.td = TD; T.broll = [];
  T.routes = R.map(r => ({ id: r.id, n: r.n, c0: r.c0, c1: r.c1 }));
