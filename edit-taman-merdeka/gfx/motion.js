(function () {
  const D = window.DATA;
  const root = document.getElementById('root');
  const IC = n => `<span class="ic">${D.icons[n]}</span>`;
  const RAW = n => D.icons[n];
  const W = i => D.words[i].s, WE = i => D.words[i].e;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const P = (t, s, d) => clamp((t - s) / d);
  const lerp = (a, b, x) => a + (b - a) * x;
  const E = {
    outCubic: x => 1 - Math.pow(1 - x, 3),
    outExpo: x => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
    outBack: x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    inOut: x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    inCubic: x => x * x * x,
  };
  const bell = x => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x));

  function add(html, parent = root) {
    const d = document.createElement('div');
    d.innerHTML = html.trim();
    const el = d.firstElementChild;
    parent.appendChild(el);
    return el;
  }
  const $ = id => document.getElementById(id);
  function show(el, o) {
    if (el.dataset.d === undefined) el.dataset.d = el.style.display === 'none' ? '' : el.style.display;
    if (o <= 0.001) { el.style.display = 'none'; return false; }
    el.style.display = el.dataset.d;
    el.style.opacity = o.toFixed(4);
    return true;
  }
  // enter / exit: fade + rise + de-blur
  function ee(el, t, tin, tout, o = {}) {
    const { din = 0.5, dout = 0.32, dy = 36, sc = 0.04, blur = 10, base = '', xout = 0 } = o;
    const a = E.outExpo(P(t, tin, din)), b = E.inCubic(P(t, tout, dout));
    const op = a * (1 - b);
    if (!show(el, op)) return 0;
    el.style.transform = `${base} translate(${xout * b}px, ${(1 - a) * dy - b * 24}px) scale(${1 - sc + sc * a - b * 0.03})`;
    const bl = (1 - a) * blur + b * 8;
    el.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : 'none';
    return op;
  }
  // springy pop
  function pop(el, t, tin, o = {}) {
    const { d = 0.45, from = 0.55, tout = 1e9, dout = 0.25, base = '', rot = 0 } = o;
    const a = P(t, tin, d), b = E.inCubic(P(t, tout, dout));
    const s = from + (1 - from) * E.outBack(a);
    const op = clamp(a * 3.5) * (1 - b);
    if (!show(el, op)) return 0;
    el.style.transform = `${base} scale(${(s * (1 - 0.08 * b)).toFixed(4)}) rotate(${(rot * (1 - E.outCubic(a))).toFixed(2)}deg)`;
    return op;
  }
  const fmt = n => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  // =====================================================================
  // VIDEO 11 — Taman Merdeka JB (best weekend morning route): voiceover over her B-roll, neon PINK + black-blue outline
  // same style as Route Crown: no background song, sounds that act out the words, her real COROS map; other people's faces blurred
  // =====================================================================
  const HOOK = D.hook;
  const S1 = D.segments[0].out_out;                // end of the hook ('Route Taman Merdeka!')
  const T = {};
  const BR = [];                                   // B-roll plan for the compositor: [t0, t1, clip, srcIn, rate]
  const br = (t0, t1, clip, src, rate = 1) => BR.push([+t0.toFixed(3), +t1.toFixed(3), clip, +src.toFixed(3), +rate.toFixed(4)]);
  const center = (html, top, id) => `<div class="abs" style="left:0;right:0;top:${top}px;display:flex;justify-content:center"><div id="${id}" style="position:relative">${html}</div></div>`;
  const WS = i => { const w = D.words.find(x => x.src === i); if (!w) throw new Error('word ' + i); return w.s; };
  const END = D.total + 0.5;

  // ---------------------------------------------------------------- scene boundaries (output seconds)
  const HF = WS(5) - 0.06;                         // end of the statement 'korang runners baru dekat JB?'
  const R0 = WS(15) - 0.06;                        // reveal 'Route TAMAN MERDEKA!'
  const S2 = D.segments[1].out_in;                 // 'Route ni sesuai untuk semua lapisan masyarakat'
  const S3 = WS(37) - 0.06, S4 = WS(50) - 0.06, S5 = WS(71) - 0.06, S6 = WS(92) - 0.06;   // First / 2 jenis route / route larian (map) / route santai
  const C1 = WS(103) - 0.06, C2 = WS(112) - 0.06, C3 = WS(137) - 0.06;                    // cafe 1 Richiamo / 2 viral scone / 3 shawarma
  const S7 = WS(157) - 0.06, GY = WS(174) - 0.06, KD = WS(186) - 0.06, PD = WS(196) - 0.06;   // zipline / simple gym / kids / padang
  const MP = WS(211) - 0.06, BK = WS(230) - 0.06, GM = WS(238) - 0.06, YP = WS(245) - 0.06, SS = WS(255) - 0.06, CT = WS(263) - 0.06;
  const CAFE = [WS(103), WS(112), WS(138)];        // 'Satu' / 'Kedua' / 'ketiga' (step sounds land here)
  T.sc = { HF, R0, S1, S2, S3, S4, S5, S6, C1, C2, C3, S7, GY, KD, PD, MP, BK, GM, YP, SS, CT };

  // ---------------------------------------------------------------- B-roll (her clips, all at normal speed; rate 0 = still frame)
  br(0, HF, 'IMG_6587', 2.0);                      // HOOK: her smile at the camera on the bamboo path — text behind her
  br(HF, WS(8) - 0.06, 'IMG_6556', 3.15);          // 'Meh I spill': her wide selfie at Gimnasium Maju Johor, the morning crowd behind
  br(WS(8) - 0.06, R0, 'IMG_6565', 1.0);           // 'the best weekend morning route in JB': a runner on the tree-lined path
  br(R0, S2, 'IMG_6554', 6.6);                     // 'Route TAMAN MERDEKA!': the Taman Merdeka sign at the entrance
  br(S2, WS(26) - 0.06, 'IMG_6559', 0.3);          // semua lapisan masyarakat: kids walking in together
  br(WS(26) - 0.06, WS(31) - 0.06, 'IMG_6555', 0.4);   // jangan terkejut tau! Taman Merdeka: the new park board
  br(WS(31) - 0.06, S3, 'IMG_6560', 1.3);          // banyak perubahan positif: the new Historical Wall mural
  br(S3, WS(43) - 0.06, 'IMG_6557', 0.3);          // First, start daripada entrance: she starts her watch at the entrance, then the walkway (client: the entrance is IMG_6557)
  br(WS(43) - 0.06, S4, 'IMG_6561', 0.4);          // ikut laluan pejalan kaki: the paved path
  br(S4, WS(62) - 0.06, 'IMG_6564', 5.0);          // 2 jenis route — practice running: runners on the park road
  br(WS(62) - 0.06, S5, 'IMG_6571', 6.5);          // santai dan beraktiviti: the plaza crowd and the aerobics group
  br(S5, S6, 'REC_map', 0, 0);                     // route larian: her COROS map (line drawn live)
  br(S6, C1, 'REC_map', 0, 0);                     // route santai, melintasi 3 cafe: drawn on her map from Richiamo past the green point (scone cafe)
  br(C1, WS(108) - 0.06, 'IMG_6590', 0.2);         // 1 Richiamo at the entrance
  br(WS(108) - 0.06, C2, 'IMG_6591', 0.1);         // inside: sejuk ber-aircond
  br(C2, WS(116) - 0.06, 'IMG_6562', 1.0);         // 2 the viral scone cafe (client: 6562 + 6573 are the way in)
  br(WS(116) - 0.06, WS(121) - 0.06, 'IMG_6573', 4.0);   // sangat-sangat cantik: walking in past the gazebo
  br(WS(121) - 0.06, WS(126) - 0.06, 'IMG_6579', 0.3);   // tenang: the umbrella garden over the field (client: 6579 shows how pretty it is)
  br(WS(126) - 0.06, WS(129) - 0.1, 'IMG_6576', 0.6);    // kembali ke zaman: the vintage coffee-bar window
  br(WS(129) - 0.1, WS(132) - 0.06, 'IMG_6577', 4.0);    // ala-ala British: the tea box
  br(WS(132) - 0.06, C3, 'IMG_6579', 2.4);         // pemandangan yang cantik: back to the garden view
  br(C3, WS(147) - 0.06, 'IMG_6583', 0.2);         // 3 baru buka, shawarma
  br(WS(147) - 0.06, S7, 'IMG_6583', 7.2);         // hangout with friends: customers at the counter
  br(S7, WS(165) - 0.06, 'IMG_6584', 6.2);         // Next, ke depan sikit: the path to the zipline towers (client: zipline = IMG_6584)
  br(WS(165) - 0.06, 53.0, 'IMG_6584', 9.3);       // aktiviti zipline: closer to the towers (walkers' faces blurred)
  br(53.0, 53.9, 'IMG_6584', 0.0);                 // harga berpatutan: the ZIPLINE MAJU JOHOR price board
  br(53.9, GY, 'IMG_6584', 0.9, 0);                //   (held on the board until 'simple gym'; it pans away after 0.9 s)
  br(GY, KD, 'IMG_6586', 4.2);                     // simple gym among the bamboo (client: gym = IMG_6586)
  br(KD, PD, 'IMG_6566', 11.8);                    // tempat kids bermain: the playground tower and the yellow slide (client: playground = IMG_6566; kids' faces blurred)
  br(PD, WS(205) - 0.06, 'IMG_6568', 2.9);         // padang dia besar: the field, then the pan to the amphitheatre (client: padang = IMG_6568; ends before the child walks in at 6.4)
  br(WS(205) - 0.06, MP, 'IMG_6568', 0.0);         // main bola: the kid with the ball on the field
  br(MP, BK, 'IMG_6569', 0.0);                     // the roundabout with the tame pigeons
  br(BK, GM, 'IMG_6557', 5.9);                     // back to the entrance
  br(GM, YP, 'IMG_6589', 0.4);                     // Gimnasium Maju Johor
  br(YP, SS, 'IMG_6555', 2.4);                     // you dah finish one loop of Taman Merdeka: the Taman Merdeka park board (client: no map here, use IMG_6555)
  br(SS, WS(257) - 0.06, 'IMG_6586', 0.4);         // simple, santai: the quiet bamboo path
  br(WS(257) - 0.06, CT, 'IMG_6563', 4.2);         // spend masa with tersayang: a couple strolling together
  br(CT, WS(273) - 0.06, 'IMG_6571', 0.6);         // ramai ke yang bawa family: families arriving at Richiamo
  br(WS(273) - 0.06, END, 'IMG_6587', 1.2);        // CTA: she turns to the camera and smiles (src 1.2-4.02, ends before the wave at 4.1)

  // =====================================================================
  // HOOK
  // =====================================================================
  add(`<div id="topgB" class="behindonly" style="position:absolute;left:0;right:0;top:120px;height:640px;background:linear-gradient(180deg,rgba(6,10,28,0) 0%,rgba(6,10,28,.42) 35%,rgba(6,10,28,.42) 70%,rgba(6,10,28,0) 100%)"></div>`);
  add(`<div id="topg" style="position:absolute;left:0;right:0;top:0;height:820px;background:linear-gradient(180deg,rgba(6,10,28,.6) 0%,rgba(6,10,28,.36) 48%,rgba(6,10,28,0) 100%);opacity:0"></div>`);
  add(`<div id="botg" style="position:absolute;left:0;right:0;bottom:0;height:980px;background:linear-gradient(0deg,rgba(6,10,28,.72) 0%,rgba(6,10,28,.42) 50%,rgba(6,10,28,0) 100%);opacity:0"></div>`);
  // one statement that reads as a question, in the 'behind' pass (between the footage and her cut-out); 'DEKAT JB?' tucks behind her hijab
  add(`<div id="hk1" class="behindonly">
    ${center(`<span class="ke" style="position:relative;font-size:66px" id="h_kor">korang</span>`, 345, 'h_kor_w')}
    ${center(`<span class="kb" style="position:relative;font-size:104px" id="h_run">RUNNERS BARU</span>`, 417, 'h_run_w')}
    ${center(`<span class="kb l" style="position:relative;font-size:146px" id="h_jb">DEKAT JB<span id="h_q" style="display:inline-block;color:#fff">?</span></span>`, 525, 'h_jb_w')}
  </div>`);
  add(`<div id="hk2" style="position:absolute;inset:0;z-index:20">
    ${center(`<span class="stk dark" style="position:relative" id="k_spill">Meh I spill <span class="emo">🤫</span></span>`, 250, 'k_spill_w')}
    ${center(`<span class="ke" style="position:relative;font-size:80px" id="k_best">the best</span>`, 300, 'k_best_w')}
    ${center(`<span style="position:relative;display:inline-flex;align-items:center;gap:14px" id="k_wm"><span class="kb l" style="font-size:112px">WEEKEND</span><span class="emo" style="font-size:84px">☀️</span></span>`, 384, 'k_wm_w')}
    ${center(`<span class="kb" style="position:relative;font-size:96px" id="k_morn">MORNING</span>`, 500, 'k_morn_w')}
    ${center(`<span class="stk lime" style="position:relative;font-size:40px" id="k_rjb">route in JB <span class="emo">🏃‍♀️</span></span>`, 622, 'k_rjb_w')}
    <svg id="k_shk" width="1080" height="1920" style="position:absolute;inset:0;opacity:0"><g stroke="#fff" stroke-width="9" stroke-linecap="round" style="filter:drop-shadow(0 0 4px rgba(0,0,0,.6))">
      ${Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, r0 = 250 + (i % 3) * 16, r1 = r0 + 80 + (i % 4) * 20, cx = 540, cy = 1300;
        return `<line x1="${(cx + Math.cos(a) * r0 * 1.5).toFixed(1)}" y1="${(cy + Math.sin(a) * r0 * 0.6).toFixed(1)}" x2="${(cx + Math.cos(a) * r1 * 1.5).toFixed(1)}" y2="${(cy + Math.sin(a) * r1 * 0.6).toFixed(1)}"/>`; }).join('')}</g></svg>
    <div id="k_flash" style="position:absolute;inset:0;background:#fff;opacity:0"></div>
    ${center(`<span class="ke" style="position:relative;font-size:90px" id="k_route">Route</span>`, 1096, 'k_route_w')}
    ${center(`<span style="position:relative;display:inline-flex;align-items:center;gap:12px" id="k_taman"><span class="kb" style="font-size:146px">TAMAN</span><span class="emo" id="k_tree" style="display:inline-block;font-size:104px">🌳</span></span>`, 1192, 'k_taman_w')}
    ${center(`<span class="kb l" style="position:relative;font-size:150px" id="k_merd">MERDEKA!</span>`, 1340, 'k_merd_w')}
    <div class="abs" id="k_bang" style="left:40px;top:1080px;font:800 104px/1 'PJS';color:#FF2DAA;-webkit-text-stroke:5px #0A1230;paint-order:stroke fill;transform:rotate(-14deg)">!!</div>
    <div class="abs" id="k_bang2" style="left:930px;top:1070px;font:800 104px/1 'PJS';color:#FF2DAA;-webkit-text-stroke:5px #0A1230;paint-order:stroke fill;transform:rotate(12deg)">!!</div>
  </div>`);

  function renderHook(t) {
    const on = t < S2 + 0.3;
    $('hk1').style.display = on ? '' : 'none'; $('hk2').style.display = on ? '' : 'none';
    if (!on) { $('botg').style.opacity = '0'; $('topgB').style.opacity = '0'; return; }   // reset: frames render out of order on 4 workers
    const H1OUT = HF - 0.04;
    $('topgB').style.opacity = (E.outCubic(P(t, 0, 0.3)) * (1 - E.inCubic(P(t, H1OUT, 0.2)))).toFixed(3);
    ee($('h_kor'), t, 0.0, H1OUT, { dy: 26, blur: 10, din: 0.35, dout: 0.14 });
    pop($('h_run'), t, 0.05, { from: 1.6, d: 0.38, tout: H1OUT, dout: 0.14 });
    pop($('h_jb'), t, 0.12, { from: 1.8, d: 0.42, rot: -4, tout: H1OUT, dout: 0.14 });
    const qb = bell(P(t, WS(4) - 0.05, 0.42));
    $('h_q').style.transform = `translateY(${(-34 * qb).toFixed(1)}px) rotate(${(16 * qb).toFixed(1)}deg) scale(${(1 + 0.25 * qb).toFixed(3)})`;
    // 'Meh I spill, the best weekend morning route in JB.'
    const sp = $('k_spill');
    if (pop(sp, t, WS(5) - 0.08, { from: 0.3, d: 0.35, rot: -10, tout: WS(8) - 0.12, dout: 0.1 })) sp.style.transform += ' rotate(-3deg)';
    ee($('k_best'), t, WS(8) - 0.08, R0, { dy: 22, blur: 8, din: 0.3, dout: 0.1 });
    const wm = $('k_wm');
    if (pop(wm, t, WS(10) - 0.08, { from: 1.9, d: 0.34, rot: -5, tout: R0, dout: 0.1 })) wm.style.transform += ` scale(${(1 + 0.05 * bell(P(t, WS(10) + 0.2, 0.4))).toFixed(4)})`;
    pop($('k_morn'), t, WS(11) - 0.08, { from: 1.7, d: 0.32, rot: 4, tout: R0, dout: 0.1 });
    const rj = $('k_rjb');
    if (pop(rj, t, WS(12) - 0.08, { from: 0.3, d: 0.36, rot: 8, tout: R0, dout: 0.1 })) rj.style.transform += ' rotate(-2deg)';
    // REVEAL 'Route TAMAN 🌳 MERDEKA!' over the Taman Merdeka sign — flash, shock lines, the title slams, the tree pops up
    $('botg').style.opacity = (E.outCubic(P(t, R0 - 0.1, 0.2)) * (1 - E.inCubic(P(t, S2 - 0.05, 0.25)))).toFixed(3);
    $('k_flash').style.opacity = (0.85 * Math.exp(-Math.max(0, t - R0) * 9) * (t >= R0)).toFixed(3);
    const sk = $('k_shk');
    if (show(sk, t >= R0 && t < S2 ? (Math.floor(t * 14) % 3 ? 1 : 0.55) * (1 - E.inCubic(P(t, S2 - 0.25, 0.25))) : 0)) {
      sk.style.transformOrigin = '540px 1300px';
      sk.style.transform = `scale(${(0.86 + 0.14 * E.outBack(P(t, R0, 0.3)) + 0.025 * Math.sin(t * 40)).toFixed(4)})`;
    }
    const RT1 = S2 + 0.2;
    ee($('k_route'), t, R0, RT1, { dy: 20, blur: 8, din: 0.3, dout: 0.18 });
    const tm = $('k_taman');
    if (pop(tm, t, WS(16) - 0.08, { from: 2.2, d: 0.32, rot: -5, tout: RT1, dout: 0.18 })) tm.style.transform += ` scale(${(1 + 0.05 * bell(P(t, WS(16), 0.35))).toFixed(4)})`;
    const tr = $('k_tree'), ta = P(t, WS(16) + 0.05, 0.42);
    tr.style.transform = `translateY(${(120 * (1 - E.outBack(ta))).toFixed(1)}px) scale(${(0.3 + 0.7 * E.outBack(ta)).toFixed(3)}) rotate(${(5 * Math.sin(t * 7)).toFixed(1)}deg)`;
    tr.style.opacity = (ta > 0 ? 1 : 0).toString();
    const md = $('k_merd');
    if (pop(md, t, WS(17) - 0.08, { from: 2.4, d: 0.3, rot: 6, tout: RT1, dout: 0.18 })) md.style.transform += ` scale(${(1 + 0.07 * bell(P(t, WS(17) + 0.05, 0.35))).toFixed(4)})`;
    [['k_bang', -14], ['k_bang2', 12]].forEach(([id, r], i) => {
      const bg = $(id);
      if (pop(bg, t, WS(17) + 0.02 + 0.06 * i, { from: 0.2, d: 0.3, rot: r * 2, tout: RT1, dout: 0.15 })) bg.style.transform += ` rotate(${r}deg) translateY(${(-6 * Math.abs(Math.sin(t * 18 + i))).toFixed(1)}px)`;
    });
  }

  // =====================================================================
  // MAP (her COROS route: the satellite map is the B-roll REC_map, the line is redrawn here so it grows as she talks)
  // =====================================================================
  const MAPY = 330;
  // Her COROS line, map coords (1080x1296; screen y = map y + MAPY). Red pin = Richiamo / the entrance (idx 86), green dot = the GPS start.
  // ROUTE LARIAN (client: the loop is right, the direction was the opposite): from the red pin up and across the top (idx 86 -> 0),
  //   through the gap hidden under the green-dot marker, down the left side, round the bottom and up the right side back to the pin (450 -> 86).
  // ROUTE SANTAI (client): start at Richiamo (the pin), across the top to the green point = the viral scone cafe, then the inner path
  //   (480 -> 679): shawarma, zipline, simple gym, playground, padang, merpati, and last the gym at the entrance (back at the pin).
  const MR = window.MERDEKA, A0 = 86, IL = 450, GD = [520, 261];
  const bridge = (a, b, n) => Array.from({ length: n - 1 }, (_, k) => [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n]);
  const TOP = MR.pts.slice(0, A0 + 1).reverse();                                    // pin -> across the top -> near the green dot
  const RUNP = TOP.concat(bridge(MR.pts[0], MR.pts[IL], 16), MR.pts.slice(A0, IL + 1).reverse());
  const SANP = TOP.concat(bridge(MR.pts[0], GD, 4), [GD], bridge(GD, MR.pts[480], 6), MR.pts.slice(480), [MR.pts[A0]]);
  function mkRoute(pts) {
    const p = pts.map(q => [q[0], q[1] + MAPY]), n = p.length - 1, L = [0];
    for (let i = 1; i <= n; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const tot = L[n];
    const at = u => {                                                                // point at arc fraction u (0..1)
      const s = clamp(u, 0, 1) * tot; let lo = 0, hi = n;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= s) lo = m; else hi = m; }
      const k = Math.min(lo, n - 1), w = (s - L[k]) / Math.max(1e-6, L[k + 1] - L[k]);
      return [p[k][0] + (p[k + 1][0] - p[k][0]) * w, p[k][1] + (p[k + 1][1] - p[k][1]) * w];
    };
    const path = dy => pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + (q[1] + dy).toFixed(1)).join(' ');
    return { p, n, L, tot, at, d: path(MAPY), d0: path(0), frac: i => L[i] / tot };
  }
  const RUN = mkRoute(RUNP), SAN = mkRoute(SANP);
  const GI = TOP.length + 3;                                                          // index of the green dot in SANP
  const UG = SAN.frac(GI);                                                            // arc fraction of the scone cafe (green point)
  // santai stops in her order; after the green point they are spread along the inner path in that order (no exact spots on her map)
  const STOPS = [['☕', 0], ['🫖', UG], ...['🌯', '🧗', '💪', '🛝', '⚽', '🕊️'].map((e, k) => [e, UG + (1 - UG) * [0.12, 0.26, 0.4, 0.54, 0.68, 0.84][k]]), ['🏋️', 1]];
  add(`<div id="lm" style="position:absolute;inset:0">
    <div style="position:absolute;left:0;right:0;top:0;height:470px;background:linear-gradient(180deg,rgba(6,10,28,.85) 0%,rgba(6,10,28,.5) 60%,rgba(6,10,28,0) 100%)"></div>
    <svg width="1080" height="1920" style="position:absolute;inset:0;overflow:visible">
      <path id="rb_run" d="${RUN.d}" class="rline" stroke="#fff" stroke-width="7"/>
      <path id="rb_san" d="${SAN.d}" class="rline" stroke="#fff" stroke-width="7"/>
      <path id="rt_o" d="${RUN.d}" pathLength="1000" class="rline" stroke="#0A1230" stroke-width="17"/>
      <path id="rt_y" d="${RUN.d}" pathLength="1000" class="rline" stroke="#FF2DAA" stroke-width="9" style="filter:drop-shadow(0 0 8px rgba(255,45,170,.75))"/>
      <path id="st_o" d="${SAN.d}" pathLength="1000" class="rline" stroke="#0A1230" stroke-width="17"/>
      <path id="st_y" d="${SAN.d}" pathLength="1000" class="rline" stroke="#FF2DAA" stroke-width="9" style="filter:drop-shadow(0 0 8px rgba(255,45,170,.75))"/>
      <path id="lp_g" d="${RUN.d}" class="rline" stroke="#fff" stroke-width="5" stroke-dasharray="2 22" opacity="0"/>
    </svg>
    ${STOPS.map((s, i) => `<div class="mstop" id="ms${i}"><span class="emo">${s[0]}</span></div>`).join('')}
    <div class="mflag" id="mS"><div class="mfp" style="text-align:center;line-height:1;padding:8px 18px 9px">📍 START<br><span style="font:700 22px/1.3 'PJS'">Richiamo</span></div></div>
    <div class="mflag" id="mF"><div class="mfp fin" style="font-size:28px;padding:9px 16px">🏁 FINISH</div></div>
    <div class="mflag" id="mG"><div class="mfp" style="background:#fff;font-size:28px;padding:8px 16px">🫖 cafe viral scone</div></div>
    <div class="dot9" id="mD" style="margin:-20px 0 0 -20px"></div>
    <div class="stk lime" id="m_loop" style="left:0;top:1548px;font-size:40px"><span class="emo">🔁</span>1 loop ≈ <i style="font-size:46px;color:var(--navy)">1 km lebih</i></div>
    <div class="stk dark" id="m_rep" style="left:595px;top:720px;font-size:40px"><span class="emo">🔁</span><span>×<b id="m_rn">2</b></span></div>
    <div style="position:absolute;right:18px;top:1600px;font:600 18px/1 'PJS';color:rgba(255,255,255,.7)">Map: COROS</div>
  </div>`);
  // PiP mini-map (route santai): follows her through the cafes, zipline, gym, playground, padang and the pigeons back to the entrance
  const PV = [430, 10, 400, 820], PW = 204, PS = PW / PV[2], PH = Math.round(PV[3] * PS);
  add(`<div id="pip" style="position:absolute;left:${1080 - 34 - PW - 10}px;top:690px;width:${PW}px;height:${PH}px;border:5px solid #fff;border-radius:30px;overflow:hidden;box-shadow:0 14px 34px rgba(0,0,0,.45);transform-origin:100% 0">
    <svg width="${PW}" height="${PH}" viewBox="${PV.join(' ')}" style="position:absolute;inset:0">
      <image href="assets/merdeka_map.jpg" x="0" y="0" width="1080" height="1296"/>
      <rect x="0" y="0" width="1080" height="1296" fill="rgba(6,10,28,.18)"/>
      <path d="${SAN.d0}" class="rline" stroke="rgba(255,255,255,.75)" stroke-width="7"/>
      <path id="pp_o" d="${SAN.d0}" pathLength="1000" class="rline" stroke="#0A1230" stroke-width="20" stroke-dasharray="1000"/>
      <path id="pp_y" d="${SAN.d0}" pathLength="1000" class="rline" stroke="#FF2DAA" stroke-width="11" stroke-dasharray="1000"/>
      <circle id="pp_d" r="17" fill="#fff" stroke="#0A1230" stroke-width="8"/>
    </svg>
    <div class="ptag"><span class="emo">🌿</span>santai</div>
    <div class="pemo" id="pp_e"><span class="emo" id="pp_et">☕</span></div>
  </div>`);
  const RTP = [[$('rt_o'), $('rt_y')], [$('st_o'), $('st_y')]];
  RTP.flat().forEach(p => { p.style.strokeDasharray = '1000'; });
  function placeAt(id, x, y, ax, ay, dx = 0, dy = 0) {
    const el = $(id);
    el.style.left = clamp(x - el.offsetWidth * ax + dx, 14, 1066 - el.offsetWidth).toFixed(1) + 'px';
    el.style.top = (y - el.offsetHeight * ay + dy).toFixed(1) + 'px';
  }
  // S5: the running loop is drawn as she says 'ikut je arah ni ... 1 km lebih', then the dot laps it again on 'boleh repeat' (×2, ×3, ×4)
  const LD0 = WS(74) - 0.1, LD1 = WS(83) + 0.1;
  const LAP0 = WS(85) - 0.05, LAPD = (S6 - 0.25 - LAP0) / 3;
  const LAPS = [0, 1, 2].map(k => LAP0 + LAPD * (k + 1));      // time each repeat lap completes (SFX + counter)
  const SD0 = S6 + 0.12, SD1 = C1 - 0.2;                        // S6: route santai drawn from Richiamo, past the green point, back to the entrance
  const YD0 = YP + 0.15, YD1 = WS(249);                          // YP: the santai loop drawn again to FINISH
  function renderMap(t) {
    const m = $('lm');
    const sc = (t >= S5 - 0.02 && t < S6 - 0.02) ? 1 : (t >= S6 - 0.02 && t < C1) ? 3 : 0;   // client: no map after the shawarma cafe
    if (!sc) { m.style.display = 'none'; return; }
    m.style.display = '';
    const R = sc === 1 ? RUN : SAN;
    let u, du;
    if (sc === 1) {
      u = E.inOut(P(t, LD0, LD1 - LD0)); du = u;
      if (t >= LAP0) { const w = (t - LAP0) / LAPD; du = t < LAPS[2] ? w - Math.floor(w) : 1; }
    } else { u = E.inOut(sc === 3 ? P(t, SD0, SD1 - SD0) : P(t, YD0, YD1 - YD0)); du = u; }
    RTP[0].forEach(p => { p.style.display = sc === 1 ? '' : 'none'; p.style.strokeDashoffset = (1000 * (1 - u)).toFixed(2); });
    RTP[1].forEach(p => { p.style.display = sc === 1 ? 'none' : ''; p.style.strokeDashoffset = (1000 * (1 - u)).toFixed(2); });
    $('rb_run').style.opacity = (sc === 1 ? 0.2 : 0.22).toFixed(2);              // santai scenes: the running loop stays faint underneath
    $('rb_san').style.opacity = (sc === 1 ? 0 : 0.3).toFixed(2);
    $('lp_g').style.opacity = (sc === 1 ? 0.8 * E.outCubic(P(t, LAP0, 0.3)) : 0).toFixed(3);
    const d = R.at(du);
    const dt = $('mD'); dt.style.left = d[0].toFixed(1) + 'px'; dt.style.top = d[1].toFixed(1) + 'px';
    dt.style.transform = `scale(${(1 + 0.12 * Math.sin(t * 8)).toFixed(3)})`;
    STOPS.forEach((s, i) => {                                       // santai stops pop in as the line reaches them
      const el = $('ms' + i), t0 = sc === 1 || i === 0 || i === STOPS.length - 1 ? 1e9 : sc === 3 ? SD0 + (SD1 - SD0) * invInOut(s[1]) : YD0 + (YD1 - YD0) * invInOut(s[1]);
      if (pop(el, t, t0 - 0.05, { from: 0.2, d: 0.3 })) { const q = SAN.at(s[1]); el.style.left = (q[0] - 30).toFixed(1) + 'px'; el.style.top = (q[1] - 30).toFixed(1) + 'px'; }
    });
    const ms = $('mS');                                    // START on the red pin (Richiamo); each running lap starts there (pulse)
    if (pop(ms, t, sc === 1 ? S5 + 0.15 : sc === 3 ? S6 + 0.05 : YP + 0.05, sc === 2 ? { from: 0.2, d: 0.4, tout: YD1 - 0.12, dout: 0.12 } : { from: 0.2, d: 0.4 })) {
      placeAt('mS', RUN.p[0][0], RUN.p[0][1], 1, 0.5, -30, 0);      // pill just left of the pin (the line runs above and below it)
      if (sc === 1) ms.style.transform += ` scale(${(1 + 0.16 * LAPS.reduce((a, x) => a + bell(P(t, x - 0.08, 0.32)), 0)).toFixed(3)})`;
    }
    if (pop($('mF'), t, sc === 2 ? YD1 - 0.05 : 1e9, { from: 0.2, d: 0.4 })) placeAt('mF', RUN.p[0][0], RUN.p[0][1], 1, 0.5, -22, 0);   // back at the pin: FINISH
    const gt = sc === 3 ? SD0 + (SD1 - SD0) * invInOut(UG) : 1e9;   // S6: label the green point = the viral scone cafe
    if (pop($('mG'), t, gt - 0.05, { from: 0.3, d: 0.35 })) placeAt('mG', GD[0], GD[1] + MAPY, 1, 0.5, -34, 0);
    const lp = $('m_loop');
    if (pop(lp, t, sc === 1 ? WS(82) - 0.1 : 1e9, { from: 0.3, d: 0.4, rot: -6 })) { lp.style.left = ((1080 - lp.offsetWidth) / 2).toFixed(1) + 'px'; lp.style.transform += ' rotate(-2deg)'; }
    const rp = $('m_rep');
    if (pop(rp, t, sc === 1 ? LAPS[0] - 0.05 : 1e9, { from: 0.3, d: 0.35 })) {
      const n = LAPS.reduce((c, x) => (t >= x - 0.05 ? c + 1 : c), 1);
      $('m_rn').textContent = n;
      rp.style.transform += ` scale(${(1 + 0.18 * LAPS.reduce((a, x) => a + bell(P(t, x - 0.05, 0.3)), 0)).toFixed(3)})`;
    }
  }
  // inverse of E.inOut on [0,1] (bisection), so a stop pops exactly when the drawn line reaches it
  function invInOut(y) { let lo = 0, hi = 1; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (E.inOut(m) < y) lo = m; else hi = m; } return (lo + hi) / 2; }
  // PiP: [time the dot leaves, time it arrives, stop index]; the emoji above the dot switches as she names the next place
  const PMOV = [[C2 - 0.45, C2 + 0.55, 1], [C3 - 0.25, C3 + 0.55, 2]];   // Richiamo -> scone cafe (green point) -> shawarma; the map stops after that (client)
  const PIP0 = C1 + 0.02, PIP1 = S7 - 0.12;           // client: stop the map after the shawarma cafe
  function renderPip(t) {
    const el = $('pip');
    const a = E.outBack(P(t, PIP0, 0.4)), z = 1 - E.inCubic(P(t, PIP1, 0.14));
    if (!show(el, t >= PIP0 && t < PIP1 + 0.14 ? clamp(P(t, PIP0, 0.2)) * z : 0)) return;
    el.style.transform = `scale(${(0.6 + 0.4 * a).toFixed(4)})`;
    let u = 0, cur = 0, hop = 0;
    for (const [m0, m1, k] of PMOV) {
      if (t >= m0) { const w = E.inOut(P(t, m0, m1 - m0)); u = STOPS[k - 1][1] + (STOPS[k][1] - STOPS[k - 1][1]) * w; cur = k; hop = P(t, m0, 0.35); }
    }
    const off = (1000 * (1 - u)).toFixed(2);
    $('pp_o').style.strokeDashoffset = off; $('pp_y').style.strokeDashoffset = off;
    const q = SAN.at(u), qx = q[0], qy = q[1] - MAPY;
    const dd = $('pp_d'); dd.setAttribute('cx', qx.toFixed(1)); dd.setAttribute('cy', qy.toFixed(1));
    $('pp_et').textContent = STOPS[cur][0];
    const pe = $('pp_e'), sx = (qx - PV[0]) * PS, sy = (qy - PV[1]) * PS;
    pe.style.left = clamp(sx - 29, 4, PW - 62).toFixed(1) + 'px';
    pe.style.top = clamp(sy - 70, 4, PH - 60).toFixed(1) + 'px';
    pe.style.transform = `scale(${(0.5 + 0.5 * E.outBack(clamp(hop * 1.0))).toFixed(3)}) translateY(${(-4 * Math.abs(Math.sin(t * 5))).toFixed(1)}px)`;
  }

  // =====================================================================
  // BODY overlays
  // =====================================================================
  const CAFES = [['☕', 'Richiamo', 'di entrance · <b>sejuk ber-aircond</b>'], ['🫖', 'Cafe viral scone', 'ala-ala <b>British</b> · cantik, tenang'], ['🌯', 'Cafe shawarma', '<b>baru buka</b> · hangout with friends']];
  const PPL = ['👶', '🧒', '👧', '👩', '👨', '👵', '👴'];
  const ppT = i => WS(22) + i * (WS(25) - WS(22)) / PPL.length;   // people pop in across 'semua lapisan masyarakat'
  add(`<div id="body11">
    <!-- S2 semua lapisan masyarakat / jangan terkejut / banyak perubahan positif -->
    <div class="abs" style="left:60px;top:150px" id="s2_k"><span class="kick"><span class="emo">✅</span>SESUAI UNTUK</span></div>
    <div class="abs" style="left:60px;top:226px" id="s2_t1"><span class="ke" style="font-size:74px">semua lapisan</span></div>
    <div class="abs" style="left:60px;top:306px" id="s2_t2"><span class="kb l" style="font-size:96px">MASYARAKAT</span></div>
    <div class="abs" style="left:60px;top:424px;display:flex;gap:10px" id="s2_ppl">${PPL.map((e, i) => `<span class="emo pplx" id="pp${i}" style="font-size:76px;display:inline-block">${e}</span>`).join('')}</div>
    <div class="stk coral" id="s2_tk" style="left:0;top:560px;font-size:44px"><span class="emo" style="font-size:50px">😱</span>JANGAN TERKEJUT!</div>
    <div class="stk lime" id="s2_gu" style="left:0;top:330px;font-size:52px"><span class="emo" style="font-size:56px">✨</span>GLOW UP!</div>
    <div class="chip8" id="s2_pc" style="left:0;top:450px"><span class="emo">👍</span>banyak <b>perubahan positif</b></div>
    ${[0, 1, 2, 3, 4, 5].map(i => `<div class="spk" id="sp${i}">✦</div>`).join('')}
    <!-- S3 First: start at the entrance, follow the pedestrian walkway -->
    <div class="stk lime" id="s3_f" style="left:60px;top:160px;font-size:48px"><span class="emo" style="font-size:52px">🏁</span>FIRST</div>
    <div class="abs" style="left:60px;top:268px" id="s3_t1"><span class="ke" style="font-size:72px">start daripada</span></div>
    <div class="abs" style="left:60px;top:346px;display:flex;align-items:center;gap:14px" id="s3_t2"><span class="kb l" style="font-size:96px">ENTRANCE</span><span class="emo" style="font-size:76px">📍</span></div>
    <div class="chip8" id="s3_lal" style="left:60px;top:476px"><span class="emo">🚶‍♀️</span>ikut <b>laluan pejalan kaki</b><span class="emo">✅</span></div>
    <!-- S4 two kinds of route -->
    <div class="gl" id="r2" style="top:150px;padding:24px 30px 28px">
      <div style="display:flex;align-items:baseline;gap:14px"><span class="ke" style="font-size:62px">ada</span><span class="kb l" style="font-size:70px">2 JENIS ROUTE</span></div>
      <div style="display:flex;gap:18px;margin-top:22px;align-items:stretch">
        <div class="opt" id="ro0"><span class="emo">🏃‍♀️</span><b>Route<br>LARIAN</b><small>practice running</small></div>
        <div class="opt" id="ro1"><span class="emo">🌿</span><b>Route<br>SANTAI</b><small>santai &amp; beraktiviti</small></div></div>
    </div>
    <!-- S5 map titles -->
    <div class="abs" style="left:60px;top:150px" id="m_k"><span class="kick"><span class="emo">🏃‍♀️</span>ROUTE LARIAN</span></div>
    <div class="abs" style="left:60px;top:222px;display:flex;align-items:baseline;gap:14px" id="m_t"><span class="ke" style="font-size:66px">ikut je</span><span class="kb l" style="font-size:80px">ARAH NI</span><span class="emo" style="font-size:64px">👉</span></div>
    <!-- S6 route santai: 3 cafes, then the persistent cafe card (slides 1 -> 2 -> 3) -->
    <div class="abs" style="left:60px;top:150px" id="s6_k"><span class="kick"><span class="emo">🌿</span>ROUTE SANTAI</span></div>
    <div class="abs" style="left:60px;top:224px;display:flex;align-items:center;gap:16px" id="s6_t"><span class="ke" style="font-size:66px">melintasi</span><span class="kb l" style="font-size:96px">3 CAFE</span></div>
    <div class="abs" style="left:60px;top:344px;display:flex;gap:18px" id="s6_cups">${[0, 1, 2].map(i => `<span class="cup" id="cu${i}"><span class="emo">☕</span><b>${i + 1}</b></span>`).join('')}</div>
    <div class="gl" id="cf" style="top:1492px;padding:22px 30px 16px">
      <div style="display:flex;align-items:center;justify-content:space-between"><span class="kick" style="background:none;border:none;padding:0"><span class="emo">☕</span>3 CAFE · ROUTE SANTAI</span><span style="font:800 30px/1 'PJS';color:rgba(255,255,255,.75)" id="cf_n">1 / 3</span></div>
      <div class="prog">${[0, 1, 2].map(i => `<i><b id="cfb${i}"></b></i>`).join('')}</div>
      <div style="position:relative;height:118px;overflow:hidden;margin-top:8px">
        <div id="cfl" style="position:absolute;left:0;right:0;top:0">
          ${CAFES.map((r, i) => `<div class="srow" id="cfr${i}" style="height:118px"><span class="n">${i + 1}</span><span class="t">${r[1]}<small>${r[2]}</small></span><span class="emo">${r[0]}</span></div>`).join('')}
        </div>
      </div>
    </div>
    <div class="stk white" id="c_ac" style="left:60px;top:520px;font-size:40px"><span class="emo">❄️</span>sejuk <i style="font-size:46px">ber-aircond</i></div>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<div class="snow" id="sn${i}">❄️</div>`).join('')}
    <div class="chip8" id="c_ct" style="left:60px;top:520px"><span class="emo">😍</span>sangat-sangat <b>cantik</b></div>
    <div class="chip8" id="c_tn" style="left:60px;top:616px"><span class="emo">😌</span><b>tenang</b></div>
    <div class="stk lime" id="c_br" style="left:0;top:250px;font-size:44px"><span class="emo" style="font-size:50px">🇬🇧</span>ala-ala <i style="font-size:50px;color:var(--navy)">British</i><span class="emo" style="font-size:50px" id="c_tea">🫖</span></div>
    <div class="chip8" id="c_pm" style="left:60px;top:520px"><span class="emo">🏞️</span>pemandangan <b>cantik</b></div>
    <div class="stk white" id="c_bb" style="left:60px;top:520px;font-size:40px"><span class="emo">✨</span><i style="font-size:46px">baru buka!</i></div>
    <div class="stk lime" id="c_sw" style="left:60px;top:620px;font-size:44px"><span class="emo" style="font-size:52px">🌯</span>SHAWARMA</div>
    <div class="chip8" id="c_hg" style="left:60px;top:520px"><span class="emo">👯‍♀️</span>hangout with <b>friends</b></div>
    <!-- S7 zipline (graphic only: no zipline footage) -->
    <div class="gl" id="zp" style="top:150px;padding:24px 30px 20px">
      <div style="display:flex;align-items:center;justify-content:space-between"><span class="kick" style="background:none;border:none;padding:0"><span class="emo">👉</span>KE DEPAN SIKIT</span></div>
      <div style="display:flex;align-items:baseline;gap:14px;margin-top:12px"><span class="ke" style="font-size:62px">aktiviti</span><span class="kb l" style="font-size:92px">ZIPLINE</span></div>
      <svg width="900" height="230" style="display:block;margin-top:6px;overflow:visible">
        <line x1="10" y1="40" x2="890" y2="190" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
        <rect x="0" y="20" width="22" height="200" rx="6" fill="rgba(255,255,255,.35)"/><rect x="878" y="170" width="22" height="60" rx="6" fill="rgba(255,255,255,.35)"/>
        <g id="zr"><circle r="13" fill="#FF2DAA" stroke="#0A1230" stroke-width="5"/><line x1="0" y1="10" x2="0" y2="44" stroke="#fff" stroke-width="4"/>
          <text x="0" y="104" font-size="72" text-anchor="middle" font-family="Noto Color Emoji">🙋‍♀️</text></g>
      </svg>
      <div class="ck8" id="zp_h" style="margin-top:4px"><span class="emo">💸</span>harga <b style="color:var(--lime)">berpatutan</b><span class="bx on">✓</span></div>
    </div>
    <!-- simple gym / kids / padang -->
    <div class="stk lime" id="g_t" style="left:60px;top:160px;font-size:48px"><span class="emo" style="font-size:54px" id="g_m">💪</span>SIMPLE GYM</div>
    <div class="chip8" id="g_pk" style="left:60px;top:280px"><span class="emo">🤸</span><b>parkour</b></div>
    <div class="chip8" id="g_wt" style="left:60px;top:376px"><span class="emo">🏋️</span><b>weight training</b></div>
    <div class="abs" style="left:60px;top:160px" id="k_t1"><span class="ke" style="font-size:70px">tempat untuk</span></div>
    <div class="abs" style="left:60px;top:236px;display:flex;align-items:center;gap:14px" id="k_t2"><span class="kb l" style="font-size:96px">KIDS MAIN</span><span class="emo" style="font-size:80px" id="k_sl">🛝</span></div>
    <div class="abs" style="left:60px;top:160px" id="p_t1"><span class="ke" style="font-size:70px">padang dia</span></div>
    <div class="abs" style="left:60px;top:236px;display:flex;align-items:center;gap:14px" id="p_t2"><span class="kb l" style="font-size:110px">BESAR</span><span class="kb" style="font-size:60px">tau!</span></div>
    <div class="chip8" id="p_mb" style="left:60px;top:380px"><span class="emo">⚽</span>main <b>bola</b> &amp; sebagainya</div>
    <div class="ball" id="ball">⚽</div>
    <!-- roundabout pigeons -->
    <div class="abs" style="left:60px;top:150px" id="mp_k"><span class="kick"><span class="emo">📍</span>CLOSER TO THE ENTRANCE</span></div>
    <div class="chip8" id="mp_r" style="left:60px;top:232px"><span class="emo">🔄</span>satu <b>roundabout</b></div>
    <div class="stk lime" id="mp_b" style="left:60px;top:336px;font-size:44px"><span class="emo" style="font-size:50px">🕊️</span>burung merpati <i style="font-size:50px;color:var(--navy)">jinak</i></div>
    <div class="stk white" id="mp_m" style="left:60px;top:450px;font-size:40px"><span class="emo">🌾</span>boleh <i style="font-size:46px">bagi makan</i></div>
    ${[0, 1, 2, 3, 4].map(i => `<div class="dove" id="dv${i}">🕊️</div>`).join('')}
    <!-- back to the entrance / Gym Maju Johor -->
    <div class="stk dark" id="bk" style="left:60px;top:170px;font-size:42px"><span class="emo">📍</span>back to the <i style="font-size:48px">entrance</i></div>
    <div class="apin" id="gmj" style="left:0;top:0"><div class="ap"><span class="emo">🏋️</span>Gimnasium Maju Johor</div><div class="as"></div><div class="ad"></div></div>
    <!-- And yup! one loop done (over the map) -->
    <div class="abs" style="left:60px;top:150px" id="y_k"><span class="kick"><span class="emo">✅</span>AND YUP!</span></div>
    <div class="abs" style="left:60px;top:222px;display:flex;align-items:baseline;gap:14px" id="y_t"><span class="ke" style="font-size:66px">dah finish</span><span class="kb l" style="font-size:84px">1 LOOP</span></div>
    <div class="stampS" id="y_st" style="left:0;top:1520px;padding:12px 30px 14px"><b style="font-size:70px">FINISH!</b><i style="font-size:42px">1 loop · Taman Merdeka</i></div>
    <!-- simple, santai, with tersayang -->
    <div class="chip8" id="ss1" style="left:60px;top:200px"><span class="emo">✅</span><b>Simple</b></div>
    <div class="chip8" id="ss2" style="left:60px;top:296px"><span class="emo">😌</span><b>Santai</b></div>
    <div class="stk lime" id="ss3" style="left:60px;top:420px;font-size:42px">spend masa with <i style="font-size:48px;color:var(--navy)">tersayang</i><span class="emo" style="font-size:48px">💕</span></div>
    ${[0, 1, 2, 3, 4].map(i => `<div class="hrt" id="hr${i}">${i % 2 ? '💗' : '🤍'}</div>`).join('')}
    <!-- CTA -->
    <div class="gl" id="cta" style="top:150px;padding:24px 30px 28px">
      <div style="display:flex;align-items:baseline;gap:14px;flex-wrap:wrap"><span class="ke" style="font-size:58px">so runners,</span><span class="kb l" style="font-size:66px">RAMAI KE</span></div>
      <div style="display:flex;align-items:center;gap:16px;margin-top:14px"><span style="font:800 46px/1.1 'PJS'">yang bawa <span style="color:var(--lime)">family</span> bila weekend?</span></div>
      <div style="display:flex;gap:10px;margin-top:16px" id="cta_f">${['👨', '👩', '👧', '👦', '👶'].map((e, i) => `<span class="emo" id="fm${i}" style="font-size:66px;display:inline-block">${e}</span>`).join('')}</div>
    </div>
    <div id="cmt" style="position:absolute;left:60px;top:640px;width:860px;display:flex;gap:18px;align-items:flex-start">
      <div style="width:84px;height:84px;border-radius:50%;flex:none;background:linear-gradient(135deg,#FF2DAA,#FF8AD0);display:flex;align-items:center;justify-content:center;font-size:44px" class="emo">💬</div>
      <div style="padding:22px 28px;border-radius:8px 34px 34px 34px;background:#fff;color:var(--ink);box-shadow:0 14px 34px rgba(0,0,0,.3)">
        <div style="font:800 26px/1 'PJS';color:#1B2A5C;letter-spacing:.06em">RUNNERS JB</div>
        <div style="font:700 40px/1.2 'PJS';margin-top:10px">comment di bawah! <span class="emo">👇</span></div></div>
    </div>
    <div id="nmt" class="abs" style="left:0;right:0;top:810px;display:flex;justify-content:center"><div style="display:inline-flex;align-items:center;gap:14px;padding:14px 30px 14px 16px;border-radius:999px;background:#fff;box-shadow:0 12px 30px rgba(0,0,0,.35)">
      <span style="width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#FF2DAA,#FF8AD0);display:flex;align-items:center;justify-content:center;font-size:30px" class="emo">🏃‍♀️</span>
      <span style="font:800 40px/1 'PJS';color:#0A1230">Amalina Ilias</span></div></div>
  </div>`);
  const centerX = (id, cx) => { const el = $(id); el.style.left = (cx - el.offsetWidth / 2).toFixed(1) + 'px'; };
  centerX('s2_tk', 540); centerX('s2_gu', 540); centerX('s2_pc', 540); centerX('c_br', 540); centerX('y_st', 540);

  function renderBody(t) {
    renderMap(t);
    renderPip(t);
    if (t < S2 - 0.3) {                              // hook: only the top scrim behind 'the best WEEKEND MORNING' (reset every frame: render workers)
      $('body11').style.display = 'none';
      $('topg').style.opacity = (E.outCubic(P(t, HF - 0.05, 0.25)) * (1 - E.inCubic(P(t, R0 - 0.15, 0.15)))).toFixed(3);
      return;
    }
    $('body11').style.display = '';
    const tg = (a, b) => E.outCubic(P(t, a, 0.25)) * (1 - E.inCubic(P(t, b - 0.2, 0.2)));
    $('topg').style.opacity = Math.max(tg(S2, S5), tg(C1, END + 1)).toFixed(3);
    // ---- S2 semua lapisan masyarakat (people pop in one by one), jangan terkejut!, glow up
    const o2 = WS(26) - 0.12;
    ee($('s2_k'), t, S2 + 0.05, o2, { dy: 16, dout: 0.12 });
    ee($('s2_t1'), t, WS(22) - 0.08, o2, { dy: 18, blur: 8, dout: 0.12 });
    pop($('s2_t2'), t, WS(24) - 0.08, { from: 1.6, d: 0.34, rot: -3, tout: o2, dout: 0.12 });
    PPL.forEach((_, i) => {
      const el = $('pp' + i);
      if (pop(el, t, ppT(i) - 0.05, { from: 0.2, d: 0.32, tout: o2, dout: 0.12 })) el.style.transform += ` translateY(${(-8 * Math.abs(Math.sin(t * 6 + i))).toFixed(1)}px)`;
    });
    const tk = $('s2_tk');
    if (pop(tk, t, WS(26) - 0.1, { from: 0.3, d: 0.36, rot: 10, tout: WS(28) - 0.12, dout: 0.12 })) tk.style.transform += ` rotate(${(-2 + 4 * Math.sin(t * 30) * Math.exp(-Math.max(0, t - WS(26)) * 3)).toFixed(2)}deg)`;
    const gu = $('s2_gu');
    if (pop(gu, t, WS(34) - 0.1, { from: 0.2, d: 0.4, rot: -12, tout: S3 - 0.12, dout: 0.12 })) gu.style.transform += ` rotate(-3deg) scale(${(1 + 0.06 * bell(P(t, WS(36), 0.35))).toFixed(3)})`;
    pop($('s2_pc'), t, WS(36) - 0.1, { from: 0.4, d: 0.35, tout: S3 - 0.12, dout: 0.12 });
    [0, 1, 2, 3, 4, 5].forEach(i => {                      // sparkles burst around GLOW UP (set every frame: render workers)
      const el = $('sp' + i), u = P(t, WS(34) + 0.05 + 0.07 * i, 0.7);
      if (show(el, u > 0 && u < 1 ? bell(u) : 0)) {
        const a = i * 1.05 + 0.3, r = 210 + 60 * E.outCubic(u);
        el.style.transform = `translate(${(540 + Math.cos(a) * r * 1.4).toFixed(1)}px, ${(370 + Math.sin(a) * r * 0.55).toFixed(1)}px) scale(${(0.5 + 0.8 * bell(u)).toFixed(3)}) rotate(${(u * 120).toFixed(1)}deg)`;
      }
    });
    // ---- S3 FIRST: start daripada ENTRANCE, laluan pejalan kaki
    const o3 = S4 - 0.12;
    const fs = $('s3_f');
    if (pop(fs, t, WS(37) - 0.08, { from: 0.3, d: 0.38, rot: -8, tout: o3, dout: 0.12 })) fs.style.transform += ' rotate(-3deg)';
    ee($('s3_t1'), t, WS(39) - 0.08, o3, { dy: 18, blur: 8, dout: 0.12 });
    pop($('s3_t2'), t, WS(41) - 0.08, { from: 1.6, d: 0.34, rot: -3, tout: o3, dout: 0.12 });
    pop($('s3_lal'), t, WS(45) - 0.1, { from: 0.4, d: 0.36, tout: o3, dout: 0.12 });
    // ---- S4 2 jenis route: LARIAN lights on 'Satu route', SANTAI on 'satu lagi'
    if (ee($('r2'), t, S4 + 0.05, S5 - 0.12, { dy: 30, dout: 0.14 })) {
      pop($('ro0'), t, WS(54) - 0.1, { from: 0.5 }); pop($('ro1'), t, WS(63) - 0.1, { from: 0.5 });
      $('ro0').classList.toggle('hl', t >= WS(54) - 0.1 && t < WS(63) - 0.1); $('ro1').classList.toggle('hl', t >= WS(63) - 0.1);
    }
    // ---- S5 map titles
    ee($('m_k'), t, S5 + 0.05, S6 - 0.12, { dy: 16, dout: 0.12 });
    const mt = $('m_t');
    if (ee(mt, t, WS(74) - 0.08, S6 - 0.12, { dy: 20, dout: 0.12 })) mt.lastElementChild.style.transform = `translateX(${(14 * Math.sin(t * 9)).toFixed(1)}px)`;
    // ---- S6 route santai: 3 CAFE (cups 1-2-3), then the cafe card
    const o6 = C1 - 0.3;
    ee($('s6_k'), t, S6 + 0.05, o6, { dy: 16, dout: 0.12 });
    ee($('s6_t'), t, WS(100) - 0.08, o6, { dy: 20, dout: 0.12 });
    [0, 1, 2].forEach(i => pop($('cu' + i), t, WS(101) - 0.12 + 0.15 * i, { from: 0.2, d: 0.34, rot: -10, tout: o6, dout: 0.12 }));
    const cf = $('cf');
    if (ee(cf, t, C1 + 0.02, S7 - 0.12, { dy: 30, dout: 0.14 })) {
      const cur = CAFE.reduce((c, x, i) => (t >= x - 0.1 ? i : c), 0);
      const sl = cur === 0 ? 0 : lerp(cur - 1, cur, E.inOut(P(t, CAFE[cur] - 0.1, 0.42)));
      $('cfl').style.transform = `translateY(${(-118 * sl).toFixed(1)}px)`;
      $('cf_n').textContent = `${cur + 1} / 3`;
      CAFE.forEach((x, i) => {
        $('cfb' + i).style.width = (100 * E.outCubic(P(t, x - 0.1, 0.45))).toFixed(1) + '%';
        const r = $('cfr' + i); r.classList.toggle('on', t >= x - 0.1); r.style.opacity = (t >= x - 0.1 ? 1 : 0.35).toFixed(2);
      });
      cf.style.transform += ` scale(${(1 + 0.025 * CAFE.reduce((a, x) => a + bell(P(t, x - 0.1, 0.4)), 0)).toFixed(4)})`;
    }
    pop($('c_ac'), t, WS(110) - 0.1, { from: 0.4, d: 0.36, rot: -6, tout: C2 - 0.12, dout: 0.12 });
    [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => {                // snowflakes drift down on 'sejuk ber-aircond'
      const el = $('sn' + i), u = P(t, WS(110) - 0.05 + 0.09 * i, 1.4);
      if (show(el, u > 0 && u < 1 && t < C2 ? clamp(u * 5) * (1 - E.inCubic(clamp((u - 0.6) / 0.4))) : 0))
        el.style.transform = `translate(${(90 + i * 125 + 30 * Math.sin(u * 6 + i)).toFixed(1)}px, ${(560 + 520 * u).toFixed(1)}px) rotate(${(u * 200 + i * 40).toFixed(1)}deg) scale(${(0.6 + 0.15 * (i % 3)).toFixed(2)})`;
    });
    pop($('c_ct'), t, WS(120) - 0.1, { from: 0.4, d: 0.35, tout: WS(122) - 0.12, dout: 0.12 });
    pop($('c_tn'), t, WS(121) - 0.1, { from: 0.4, d: 0.35, tout: WS(122) - 0.12, dout: 0.12 });
    const cb = $('c_br');
    if (pop(cb, t, WS(129) - 0.1, { from: 0.3, d: 0.4, rot: -10, tout: WS(132) - 0.12, dout: 0.12 })) {
      cb.style.transform += ' rotate(-2deg)';
      $('c_tea').style.transform = `rotate(${(-18 * bell(P(t, WS(130), 0.5)) + 4 * Math.sin(t * 5)).toFixed(1)}deg)`;
    }
    pop($('c_pm'), t, WS(134) - 0.1, { from: 0.4, d: 0.35, tout: C3 - 0.12, dout: 0.12 });
    pop($('c_bb'), t, WS(140) - 0.1, { from: 0.4, d: 0.36, rot: -6, tout: WS(147) - 0.12, dout: 0.12 });
    const sw = $('c_sw');
    if (pop(sw, t, WS(146) - 0.1, { from: 0.2, d: 0.38, rot: 10, tout: WS(147) - 0.12, dout: 0.12 })) sw.style.transform += ` rotate(2deg) translateY(${(-5 * Math.abs(Math.sin(t * 14))).toFixed(1)}px)`;
    pop($('c_hg'), t, WS(154) - 0.1, { from: 0.4, d: 0.36, tout: S7 - 0.12, dout: 0.12 });
    // ---- S7 zipline: the rider slides down the cable on 'zipline', then 'harga berpatutan'
    if (ee($('zp'), t, S7 + 0.05, GY - 0.12, { dy: 30, dout: 0.14 })) {
      const u = E.inOut(P(t, WS(166) - 0.15, 1.2)), x = 10 + 880 * u, y = 40 + 150 * u;
      $('zr').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(8 * Math.sin(t * 9) * (u > 0 && u < 1 ? 1 : 0.3)).toFixed(1)})`);
      const zh = $('zp_h'), a = E.outExpo(P(t, WS(171) - 0.12, 0.45));
      zh.style.opacity = (0.0 + a).toFixed(3); zh.style.transform = `translateX(${(18 * (1 - a)).toFixed(1)}px) scale(${(1 + 0.05 * bell(P(t, WS(173), 0.3))).toFixed(3)})`;
    }
    // ---- simple gym / kids / padang
    const og = KD - 0.12;
    const gt = $('g_t');
    if (pop(gt, t, WS(176) - 0.1, { from: 0.3, d: 0.38, rot: -8, tout: og, dout: 0.12 })) { gt.style.transform += ' rotate(-2deg)'; $('g_m').style.transform = `rotate(${(-15 * bell(P(t, WS(177), 0.4)) - 6 * bell(P(t, WS(184), 0.4))).toFixed(1)}deg) scale(${(1 + 0.25 * bell(P(t, WS(177), 0.4))).toFixed(3)})`; }
    pop($('g_pk'), t, WS(182) - 0.1, { from: 0.4, d: 0.35, tout: og, dout: 0.12 });
    pop($('g_wt'), t, WS(184) - 0.1, { from: 0.4, d: 0.35, tout: og, dout: 0.12 });
    const ok = PD - 0.12;
    ee($('k_t1'), t, WS(192) - 0.08, ok, { dy: 18, blur: 8, dout: 0.12 });
    if (pop($('k_t2'), t, WS(194) - 0.08, { from: 1.6, d: 0.34, rot: -3, tout: ok, dout: 0.12 })) $('k_sl').style.transform = `translateY(${(-10 * Math.abs(Math.sin(t * 7))).toFixed(1)}px) rotate(${(6 * Math.sin(t * 7)).toFixed(1)}deg)`;
    const op = MP - 0.12;
    ee($('p_t1'), t, WS(197) - 0.08, op, { dy: 18, blur: 8, dout: 0.12 });
    const pt2 = $('p_t2');
    if (pop(pt2, t, WS(199) - 0.08, { from: 1.8, d: 0.34, rot: -3, tout: op, dout: 0.12 })) pt2.style.transform += ` scale(${(1 + 0.08 * bell(P(t, WS(199) + 0.1, 0.4))).toFixed(3)})`;
    pop($('p_mb'), t, WS(207) - 0.1, { from: 0.4, d: 0.35, tout: op, dout: 0.12 });
    const bl = $('ball'), bu = P(t, WS(207) - 0.12, 1.6);          // ⚽ kicked across the field, bouncing
    if (show(bl, bu > 0 && bu < 1 ? 1 : 0)) {
      const x = -120 + 1340 * bu, hop = Math.abs(Math.sin(bu * Math.PI * 3.2)) * 260 * (1 - 0.5 * bu);
      bl.style.transform = `translate(${x.toFixed(1)}px, ${(1150 - hop).toFixed(1)}px) rotate(${(bu * 900).toFixed(1)}deg)`;
    }
    // ---- roundabout + tame pigeons (doves flutter up on 'merpati')
    const om = BK - 0.12;
    ee($('mp_k'), t, MP + 0.05, om, { dy: 16, dout: 0.12 });
    pop($('mp_r'), t, WS(217) - 0.1, { from: 0.4, d: 0.35, tout: om, dout: 0.12 });
    const mb = $('mp_b');
    if (pop(mb, t, WS(223) - 0.1, { from: 0.3, d: 0.4, rot: -8, tout: om, dout: 0.12 })) mb.style.transform += ' rotate(-2deg)';
    pop($('mp_m'), t, WS(227) - 0.1, { from: 0.4, d: 0.36, rot: 6, tout: om, dout: 0.12 });
    [0, 1, 2, 3, 4].forEach(i => {
      const el = $('dv' + i), u = P(t, WS(224) - 0.05 + 0.12 * i, 1.6);
      if (show(el, u > 0 && u < 1 && t < BK ? clamp(u * 6) * (1 - E.inCubic(clamp((u - 0.65) / 0.35))) : 0))
        el.style.transform = `translate(${(140 + i * 190 + 260 * u).toFixed(1)}px, ${(1100 - 620 * E.outCubic(u) + 30 * Math.sin(u * 14 + i)).toFixed(1)}px) scale(${(0.8 + 0.2 * Math.sin(u * 30 + i)).toFixed(3)}, 1)`;
    });
    // ---- back to the entrance, Gimnasium Maju Johor
    const bk = $('bk');
    if (pop(bk, t, WS(233) - 0.1, { from: 0.4, d: 0.36, rot: -6, tout: GM - 0.1, dout: 0.12 })) bk.style.transform += ' rotate(-1.5deg)';
    const gp = $('gmj');
    if (pop(gp, t, WS(242) - 0.1, { from: 0.3, d: 0.4, tout: YP - 0.1, dout: 0.12 })) { gp.style.left = (540 - gp.offsetWidth / 2).toFixed(1) + 'px'; gp.style.top = (1000 - 0).toFixed(1) + 'px'; gp.style.transform += ` translateY(${(-6 * Math.abs(Math.sin(t * 5))).toFixed(1)}px)`; }
    // ---- And yup! 1 loop done (map), FINISH stamp
    ee($('y_k'), t, YP + 0.05, SS - 0.12, { dy: 16, dout: 0.12 });
    ee($('y_t'), t, WS(248) - 0.08, SS - 0.12, { dy: 20, dout: 0.12 });
    const ys = $('y_st');
    if (pop(ys, t, WS(253) - 0.05, { from: 2.6, d: 0.28, rot: -18, tout: SS - 0.12, dout: 0.12 })) ys.style.transform += ` rotate(-6deg) scale(${(1 + 0.06 * bell(P(t, WS(254), 0.35))).toFixed(3)})`;
    // ---- simple, santai, spend masa with tersayang (hearts float up)
    const os = CT - 0.12;
    pop($('ss1'), t, WS(255) - 0.1, { from: 0.4, d: 0.35, tout: os, dout: 0.12 });
    pop($('ss2'), t, WS(256) - 0.1, { from: 0.4, d: 0.35, tout: os, dout: 0.12 });
    const s3 = $('ss3');
    if (pop(s3, t, WS(259) - 0.1, { from: 0.3, d: 0.4, rot: -6, tout: os, dout: 0.12 })) s3.style.transform += ' rotate(-2deg)';
    const hx = s3.offsetLeft + s3.offsetWidth - 60, hy = s3.offsetTop - 6;
    [0, 1, 2, 3, 4].forEach(i => {
      const h = $('hr' + i), u = P(t, WS(262) - 0.1 + 0.2 * i, 1.3);
      if (show(h, u > 0 && u < 1 && t < CT ? clamp(u * 6) * (1 - E.inCubic(clamp((u - 0.55) / 0.45))) : 0))
        h.style.transform = `translate(${(hx + [0, 26, -22, 14, -8][i] + 18 * Math.sin(u * 7 + i * 1.7)).toFixed(1)}px, ${(hy - 230 * E.outCubic(u)).toFixed(1)}px) scale(${(0.55 + 0.45 * E.outBack(clamp(u * 3))).toFixed(3)}) rotate(${(12 * Math.sin(u * 9 + i)).toFixed(1)}deg)`;
    });
    // ---- CTA: ramai ke yang bawa family? comment di bawah, name tag
    if (ee($('cta'), t, CT + 0.05, END, { dy: 28 })) {
      ['👨', '👩', '👧', '👦', '👶'].forEach((_, i) => { const el = $('fm' + i); if (pop(el, t, WS(269) - 0.12 + 0.07 * i, { from: 0.2, d: 0.32 })) el.style.transform += ` translateY(${(-6 * Math.abs(Math.sin(t * 6 + i))).toFixed(1)}px)`; });
    }
    const cm = $('cmt');
    if (pop(cm, t, WS(276) - 0.12, { from: 0.5, d: 0.4, rot: -4 })) cm.style.transform += ` translateY(${(-4 * Math.sin(t * 3)).toFixed(1)}px)`;
    pop($('nmt'), t, WS(278) + 0.1, { from: 0.5 });
  }

  // compositor hints: text behind her on the hook selfie, gentle zooms on cuts, shakes on the hits
  T.fe = { t0: 0, t1: HF, frame: false, zoom: 1.0, anchor: [540, 1080], from: 1.08, d: 0.4 };
  T.bumps = [[WS(4) - 0.05, 0.035, 'g'], [WS(5) - 0.06, 0.03, 'g'], [WS(17) - 0.04, 0.045, 'g']].concat(BR.slice(1).filter(b => !b[2].startsWith('REC_') && b[4] !== 0).map(b => [b[0], 0.03, 'g']));
  T.shakes = [[WS(17) - 0.04, 7, 0.32], [WS(26) - 0.05, 4, 0.25], [WS(253) - 0.03, 5, 0.25]];
  T.broll = BR;
  T.blurs = {};
  T.mus = { drop: R0, end: D.endStart };
  // ---------------------------------------------------------------- captions
  const cap = add(`<div id="cap"></div>`);
  let curChunk = -1, spans = [];
  function renderCaps(t) {
    if (t < HOOK - 0.02 || t >= D.endStart) { cap.style.display = 'none'; return; }
    let k = -1;
    for (let i = 0; i < D.chunks.length; i++) if (t >= D.chunks[i].s && t < D.chunks[i].e) { k = i; break; }
    if (k < 0) { cap.style.display = 'none'; return; }
    cap.style.display = '';
    const c = D.chunks[k];
    if (k !== curChunk) {
      cap.innerHTML = c.w.map(w => `<span class="w ${w.c}${w.t.startsWith('-') ? ' join' : ''}">${w.t}</span>`).join('');
      spans = [...cap.children];
      spans.forEach((s, i) => { if (s.classList.contains('join')) { s.style.marginLeft = '-0.13em'; if (spans[i - 1]) spans[i - 1].style.marginRight = '0'; } });
      curChunk = k;
    }
    const a = E.outExpo(P(t, c.s, 0.22));
    const b = P(t, c.e - 0.08, 0.08);
    cap.style.opacity = (a * (1 - b)).toFixed(3);
    cap.style.transform = `translateY(${((1 - a) * 18).toFixed(2)}px)`;
    c.w.forEach((w, i) => {
      const s = spans[i];
      const on = t >= w.s - 0.03;
      s.classList.toggle('on', on);
      s.style.opacity = on ? '1' : '0.72';
      const pk = bell(P(t, w.s - 0.03, 0.28));
      s.style.transform = `scale(${(1 + 0.05 * pk).toFixed(4)}) translateY(${(-6 * pk).toFixed(2)}px)`;
    });
  }
  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free; no background song (same style as video 10).
  // Sounds that act out the words: people popping in, 'jangan terkejut' shock, glow-up sparkle, footsteps on the walkway,
  // count 1-2 on the two routes, a cling per repeat lap, step 1-2-3 on the three cafes, cold air on 'sejuk ber-aircond',
  // teacup clinks on 'British', sizzle on shawarma, a zipline whizz + ka-ching on 'harga berpatutan', weight clanks,
  // a ball kick + coach whistle, pigeon coos + wings, hearts on 'tersayang'. 'name:arg' sets a sound's length.
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g + 2]);
  // ---- HOOK
  q(0.0, 'whoosh_up', -17); q(0.05, 'pop', -13); q(0.12, 'bass_hit', -14); q(WS(4) - 0.04, 'ding', -14); q(WS(4) + 0.05, 'twinkle', -15);
  q(HF - 0.06, 'whoosh', -16); q(WS(5) - 0.08, 'pop', -12); q(WS(6) - 0.02, 'shh', -20); q(WS(8) - 0.08, 'pop_lo', -15);
  q(WS(10) - 0.08, 'impact_soft', -12); q(WS(10) - 0.06, 'sparkle_up', -11); q(WS(11) - 0.08, 'pop', -14); q(WS(12) - 0.08, 'footsteps:0.9', -21);
  q(R0 - 0.42, 'shock_big', -1); q(R0, 'impact', -9); q(R0 + 0.02, 'glitch', -16);            // REVEAL: Route TAMAN MERDEKA!
  q(WS(16) - 0.06, 'impact_soft', -10); q(WS(16) + 0.05, 'boing', -16);                       // the tree pops up
  q(WS(17) - 0.04, 'boom', -6); q(WS(17) - 0.02, 'clap2', -14); q(WS(17) + 0.08, 'harp_gliss', -13); q(WS(17) + 0.3, 'tada', -9);
  q(S2 - 0.2, 'whoosh_long', -14);
  // ---- S2 semua lapisan masyarakat (a rising scale as the people pop in), jangan terkejut!, glow up
  q(S2 + 0.05, 'swipe', -16);
  PPL.forEach((_, i) => q(ppT(i) - 0.05, 'cling' + Math.min(6, i), -19));
  q(WS(26) - 0.12, 'shock', -13); q(WS(26) - 0.05, 'pop_lo', -14);
  q(WS(34) - 0.1, 'sparkle_up', -11); q(WS(34) - 0.05, 'shimmer', -16); q(WS(36) - 0.1, 'ding', -14);
  // ---- S3 FIRST (level-up), entrance, footsteps along the walkway
  q(S3 - 0.08, 'whoosh', -15); q(WS(37) - 0.06, 'step1', -8); q(WS(41) - 0.08, 'pop', -14);
  q(WS(45) - 0.1, 'pop', -15); q(WS(45) - 0.05, 'footsteps:1.4', -21);
  // ---- S4 two kinds of route: count 1 (larian) / 2 (santai)
  q(S4 - 0.05, 'whoosh_long', -15); q(WS(51) - 0.06, 'swipe', -17);
  q(WS(54) - 0.1, 'count1', -10); q(WS(60) - 0.05, 'footsteps:1.0', -22); q(WS(63) - 0.1, 'count2', -10); q(WS(68) - 0.04, 'wind_chime', -18);
  // ---- S5 map: the line draws (riser), 1 km lebih, repeat laps (a rising cling per lap)
  q(S5 - 0.08, 'whoosh_long', -14); q(S5 + 0.15, 'stamp_sm', -14);
  q(LD0, 'riser_short', -19); q(WS(82) - 0.1, 'pop', -13); q(WS(82) - 0.05, 'ding', -14);
  LAPS.forEach((x, k) => { q(x - 0.05, 'cling' + (2 + 2 * k), -13); q(x - 0.06, 'swipe', -20); });
  // ---- S6 route santai: 3 cafes (count 1-2-3 on '3 cafe'), step 1-2-3 on Satu / Kedua / ketiga, and the gags
  q(S6 - 0.08, 'whoosh', -15); q(WS(96) - 0.04, 'wind_chime', -19);
  [0, 1, 2].forEach(i => q(WS(101) - 0.12 + 0.15 * i, 'count' + (i + 1), -12));
  CAFE.forEach((x, i) => q(x - 0.06, 'step' + (i + 1), -9));
  q(WS(110) - 0.08, 'aircon', -14); q(WS(110) - 0.1, 'pop', -16);                            // sejuk ber-aircond: cold air + ice sparkle
  q(WS(120) - 0.1, 'pop', -15); q(WS(120) - 0.05, 'heart', -15); q(WS(121) - 0.08, 'wind_chime', -18);
  q(WS(129) - 0.1, 'pop', -14); q(WS(130) - 0.02, 'teacup', -11);                           // ala-ala British: spoon on a teacup
  q(WS(134) - 0.1, 'pop', -16); q(WS(134) - 0.04, 'harp_gliss', -16);
  q(WS(140) - 0.1, 'notif2', -14);                                                          // baru buka!
  q(WS(146) - 0.1, 'pop', -14); q(WS(146) - 0.02, 'sizzle', -15);                           // shawarma sizzle
  q(WS(154) - 0.1, 'pop', -15); q(WS(156) - 0.02, 'clap2', -16);                            // hangout with friends
  // ---- S7 zipline (whizz + wheee), harga berpatutan (ka-ching)
  q(S7 - 0.08, 'whoosh_long', -15); q(WS(159) - 0.05, 'footsteps:1.0', -22);
  q(WS(166) - 0.15, 'zipline:1.25', -12); q(WS(166) + 0.1, 'whistle_down', -16);
  q(WS(171) - 0.12, 'swipe', -18); q(WS(173) - 0.04, 'chaching', -13);
  // ---- simple gym (clank), kids (boing + twinkle), padang (kick + bounce, coach whistle)
  q(GY - 0.05, 'whoosh', -16); q(WS(176) - 0.1, 'pop', -13); q(WS(177) - 0.02, 'clank', -14);
  q(WS(182) - 0.1, 'boing', -15); q(WS(184) - 0.1, 'pop', -15); q(WS(185) - 0.02, 'clank', -16);
  q(KD - 0.05, 'whoosh', -16); q(WS(194) - 0.1, 'whistle_up', -15); q(WS(194) + 0.05, 'twinkle', -15);
  q(PD - 0.05, 'swipe', -16); q(WS(199) - 0.1, 'impact_soft', -12); q(WS(199) - 0.05, 'whoosh_up', -18);
  q(WS(207) - 0.1, 'kick', -11); q(WS(208) + 0.2, 'coach_whistle', -17);
  // ---- roundabout: pigeons coo, wings flap; bagi makan
  q(MP - 0.08, 'whoosh_long', -15); q(WS(217) - 0.1, 'pop', -15);
  q(WS(223) - 0.1, 'pop', -14); q(WS(224) - 0.05, 'flutter:1.1', -14); q(WS(224) + 0.25, 'coo', -12);
  q(WS(227) - 0.1, 'pop', -15); q(WS(228) + 0.05, 'coo', -15);
  // ---- back to the entrance (footsteps), Gimnasium Maju Johor
  q(BK - 0.05, 'whoosh', -16); q(WS(231) - 0.05, 'footsteps:1.5', -21); q(WS(233) - 0.1, 'pop', -15);
  q(GM - 0.05, 'swipe', -16); q(WS(242) - 0.1, 'pop', -13); q(WS(243) - 0.02, 'clank', -17);
  // ---- And yup! the whole route drawn, FINISH stamp
  q(YP - 0.08, 'whoosh_long', -14); q(YD0, 'riser_short', -18); q(WS(253) - 0.05, 'stamp', -9); q(WS(253) - 0.02, 'tada', -8);
  q(WS(254), 'clap2', -15); q(WS(254) + 0.05, 'sparkle_up', -13); q(YD1 + 0.1, 'ding', -15);
  // ---- simple, santai (ding, ding), with tersayang (hearts)
  q(SS - 0.05, 'whoosh', -16); q(WS(255) - 0.1, 'cling2', -13); q(WS(256) - 0.1, 'cling4', -13);
  q(WS(259) - 0.1, 'pop', -14); q(WS(262) - 0.1, 'heart', -12);
  // ---- CTA: ramai ke? family pops, comment, happy outro tune
  q(CT - 0.1, 'whoosh_long', -15); q(CT + 0.05, 'pop', -14); q(WS(266) - 0.05, 'tick_tock:1.0', -18);
  [0, 1, 2, 3, 4].forEach(i => q(WS(269) - 0.12 + 0.07 * i, 'blip', -20));
  q(WS(276) - 0.12, 'notif', -12); q(WS(278) + 0.1, 'pop', -12); q(WS(278) + 0.13, 'clap2', -16); q(WS(278) + 0.2, 'jingle_end', -9); q(D.endStart - 0.05, 'applause', -22);
  window.CUES = C;
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
    renderCaps(t);
    const cap = $('cap');
    cap.classList.toggle('map', t >= S5 && t < C1);   // map scenes: captions below the map
    cap.classList.toggle('low', false);
    cap.classList.toggle('mid', t >= C1 && t < S7 - 0.1);                   // cafe card sits at the bottom: captions above it
    if (t < HF || (t >= R0 - 0.02 && t < S2 - 0.05)) cap.style.display = 'none';   // the big statement / reveal title say it
  };
  window.READY = document.fonts.ready.then(() => true);
})();
