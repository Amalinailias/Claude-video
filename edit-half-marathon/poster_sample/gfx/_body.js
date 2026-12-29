  // =====================================================================
  // VIDEO 15 — style sample after her reference reel ("Nak claude cmni"): halftone cut-out posters.
  // Cream paper / red / black posters, one per sentence, swapped with a whip-pan (motion blur added in poster15.py);
  // her cut-out (or a photo card of the route) is a mono halftone print laid in by poster15.py between the two passes:
  //   behind pass (.behindonly): poster colour, circles, blocks, the giant word   |   main pass: words, chips, ornaments.
  // Words appear one by one on her (estimated) word times. Same timeline as the Video 15 preview (data_words.js).
  // =====================================================================
  const T = {};
  const WD = window.WORDS;
  D.words = WD.words;
  const L = WD.lines;
  const LS = id => L[id][0];
  const WL = {};
  WD.words.forEach(w => { (WL[w.l] = WL[w.l] || []).push(w); });
  const norm = s => s.replace(/[^\w.]/g, '').toLowerCase();
  const WF = (id, txt) => { const w = WL[id].find(x => norm(x.t).startsWith(txt.toLowerCase())); return w ? w.s : LS(id); };
  const CUT = id => LS(id) - 0.07;
  const HC = CUT('t1'), T2 = CUT('t2'), END = CUT('d1');
  const C0 = WF('t1', 'taman') + 0.3, C1 = WF('t1', '21') + 0.12, HM = WF('t2', 'half');
  D.total = +(END + 0.02).toFixed(3);
  const PST = [[0, HC], [HC, T2], [T2, END]];
  const WIN = 0.18, WOUT = 0.14;                                     // whip in / out (s); poster15.py uses the same curve
  const ox = (i, t) => {
    const [a, b] = PST[i];
    if (i > 0 && t < a + WIN) return 1080 * (1 - E.outCubic(P(t, a, WIN)));
    if (i < PST.length - 1 && t >= b - WOUT) return -1080 * E.inCubic(P(t, b - WOUT, WOUT));
    return 0;
  };
  const SHOWAS = { 'know,': 'know?', 'Merdeka': 'Merdeka.' };          // the poster reads as a question / a full stop
  const words = (id, from, to, cls, style = '') => {
    const ws = WL[id].slice(from, to);
    return `<div class="${cls}" style="${style}">${ws.map((w, k) => `<span class="w" data-s="${w.s}" data-rr="inline-block">${SHOWAS[w.t] || w.t}</span>`).join('')}</div>`;
  };
  const chips = (x, y, txt, col = 'var(--ink)') => `<div class="chiprow" style="left:${x}px;top:${y}px"><i class="d" style="background:${col}"></i><i class="s" style="border-color:${col}"></i><span class="c" style="color:${col};border-color:${col}">${txt}</span></div>`;

  // ---------------- poster 1: 'Did you know?' — her halftone cut-out over the red sun, giant LOOP behind her
  add(`<div class="pst" id="p0">
    <div class="behindonly"><div class="bgp" style="background:var(--paper)"><div class="grain"></div><div class="fib"></div></div>
      <div class="circ" id="p0c" style="left:140px;top:760px;width:800px;height:800px;background:var(--red)"></div>
      <div class="circ" style="left:96px;top:930px;width:44px;height:44px;background:var(--ink)"></div>
      <div class="giant" id="p0g" style="top:1585px">LOOP</div></div>
    ${chips(90, 170, '21.1 KM')}
    ${words('h1', 0, 2, 'lead abs', 'left:90px;top:262px;color:var(--ink);font-size:80px')}
    ${words('h1', 2, 3, 'ttl abs', 'left:84px;top:350px;color:var(--ink);font-size:170px')}
    <div class="xo" style="left:930px;top:300px"></div>
    <div class="reg" style="left:990px;top:1832px"></div>
    <div class="credit" style="left:60px;top:1840px">Amalina Ilias</div>
  </div>`);
  // ---------------- poster 2: 'kalau you run loop Taman Merdeka 21 kali' — red, black sun, halftone photo card, giant counter
  add(`<div class="pst" id="p1">
    <div class="behindonly"><div class="bgp" style="background:var(--red)"><div class="grain"></div><div class="fib"></div></div>
      <div class="circ" id="p1c" style="left:150px;top:720px;width:780px;height:780px;background:var(--ink)"></div></div>
    ${chips(90, 150, 'LOOP 01 / 04')}
    ${words('t1', 0, 4, 'lead abs', 'left:90px;top:240px;color:#fff')}
    ${words('t1', 4, 6, 'ttl abs', 'left:84px;top:318px;color:#fff;font-size:112px')}
    <div class="circ" style="left:930px;top:180px;width:40px;height:40px;background:#fff"></div>
    <div class="giant" id="p1n" data-rr="block" style="top:1570px;color:var(--ink)">0×</div>
    <div class="reg" style="left:990px;top:1832px;border-color:#fff"></div>
  </div>`);
  // ---------------- poster 3: 'you actually doing Half Marathon!' — cream, red block, giant 21.1KM, her cut-out (arms out)
  add(`<div class="pst" id="p2">
    <div class="behindonly"><div class="bgp" style="background:var(--paper)"><div class="grain"></div><div class="fib"></div></div>
      <div class="blk" id="p2b" style="left:70px;top:330px;width:740px;height:690px;background:var(--red)"></div>
      <div class="blk" style="left:70px;top:250px;width:110px;height:80px;background:var(--red);opacity:.75"></div>
      <div class="giant" style="top:1640px;font-size:250px">21.1KM</div></div>
    ${chips(90, 150, 'HALF MARATHON')}
    ${words('t2', 0, 3, 'lead abs', 'left:120px;top:400px;color:#fff;font-size:60px')}
    ${words('t2', 3, 4, 'ttl abs', 'left:112px;top:480px;color:#fff')}
    ${words('t2', 4, 5, 'ttl abs', 'left:112px;top:600px;color:#fff')}
    <div class="xo" style="left:930px;top:250px"></div>
    <div class="circ" style="left:960px;top:1060px;width:40px;height:40px;background:var(--red)"></div>
    <div class="reg" style="left:990px;top:1832px"></div>
    <div class="credit" style="left:60px;top:1840px">Amalina Ilias</div>
  </div>`);

  function renderPosters(t) {
    PST.forEach(([a, b], i) => {
      const el = $('p' + i), on = t >= a - 1e-6 && t < b;
      el.style.display = on ? 'block' : 'none';
      if (!on) return;
      el.style.transform = `translateX(${ox(i, t).toFixed(1)}px)`;
      el.querySelectorAll('.w').forEach(s => {
        const ws = +s.dataset.s - 0.04, k = E.outCubic(P(t, ws, 0.16));
        s.style.opacity = k.toFixed(3);
        s.style.transform = `translateY(${((1 - k) * 18).toFixed(1)}px)`;
        s.style.filter = k < 1 ? `blur(${((1 - k) * 6).toFixed(1)}px)` : 'none';
      });
    });
    // sun grows in under her, the giant word rises
    $('p0c').style.transform = `scale(${(0.86 + 0.14 * E.outCubic(P(t, 0, 0.5))).toFixed(4)})`;
    $('p0g').style.transform = `translateY(${((1 - E.outCubic(P(t, 0.1, 0.5))) * 120).toFixed(1)}px)`;
    $('p1c').style.transform = `scale(${(0.9 + 0.1 * E.outCubic(P(t, HC, 0.5))).toFixed(4)})`;
    // the lap counter counts to 21 and lands on her '21'
    const x = P(t, C0, C1 - C0), n = Math.floor(21 * (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2) + 1e-6);
    const nEl = $('p1n'), txt = `${n}×`;
    if (nEl.textContent !== txt) nEl.textContent = txt;
    const pk = bell(P(t, C1 - 0.02, 0.35));
    nEl.style.transform = `scale(${(1 + 0.08 * pk).toFixed(4)})`;
    nEl.style.color = t >= C1 ? '#fff' : 'var(--ink)';
    nEl.style.opacity = E.outCubic(P(t, C0 - 0.12, 0.15)).toFixed(3);          // appears as the count starts
    $('p2b').style.transform = `scaleY(${(0.2 + 0.8 * E.outCubic(P(t, T2, 0.4))).toFixed(4)})`;
    $('p2b').style.transformOrigin = '50% 0%';
  }

  // halftone layers laid in by poster15.py between the passes (source times are raw clip times)
  T.cuts = [
    { t0: 0, t1: HC, clip: 'IMG_7438', src: 2.0, kind: 'person', s: 0.80, cx: 560, bottom: 1960, p: 0 },
    { t0: HC, t1: T2, clip: 'IMG_6563', src: 0.0, kind: 'card', crop: [540, 1000, 960, 1215], w: 600, h: 760, cx: 540, cy: 1110, rot: -4, p: 1 },
    { t0: T2, t1: END, clip: 'IMG_7438', src: 7.3, kind: 'person', s: 0.70, cx: 690, bottom: 1990, p: 2 },
  ];
  T.posters = PST; T.whip = [WIN, WOUT];
  T.broll = [];
  T.c = [C0, C1, HM];
