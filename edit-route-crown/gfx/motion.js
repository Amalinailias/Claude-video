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
  // VIDEO 10 — Route Crown (Dataran Merdeka JB -> Medan Selera Tepian Tebrau -> pagar Istana -> Royal Crown Arch, 8 km)
  // voiceover over her night group run; neon YELLOW + black-blue (matches the club's yellow-black jerseys and the yellow road lines)
  // =====================================================================
  const HOOK = D.hook;
  const S1 = D.segments[0].out_out;                // end of the hook ('Route Crown.')
  const T = {};
  const BR = [];                                   // B-roll plan for the compositor: [t0, t1, clip, srcIn, rate]
  const br = (t0, t1, clip, src, rate = 1) => BR.push([+t0.toFixed(3), +t1.toFixed(3), clip, +src.toFixed(3), +rate.toFixed(4)]);
  const center = (html, top, id) => `<div class="abs" style="left:0;right:0;top:${top}px;display:flex;justify-content:center"><div id="${id}" style="position:relative">${html}</div></div>`;
  const WS = i => { const w = D.words.find(x => x.src === i); if (!w) throw new Error('word ' + i); return w.s; };
  const END = D.total + 0.5;

  // ---------------------------------------------------------------- scene boundaries (output seconds)
  const HF = WS(5) - 0.06;                         // end of the statement 'korang runner baru dekat JB?'
  const R0 = WS(12) - 0.06;                        // reveal 'Route Crown'
  const S2 = WS(29) - 0.06, S3 = WS(47) - 0.06, S4 = WS(75) - 0.06, S5 = WS(92) - 0.06, S6 = WS(109) - 0.06, S7 = WS(133) - 0.06,
    S8 = WS(156) - 0.06, S9 = WS(171) - 0.06;
  const STOP = [WS(53), WS(64), WS(85), WS(97), WS(138)];   // Dataran Merdeka, Medan Selera Tepian Tebrau, naik bukit, pagar Istana, Laman Mahkota
  T.sc = { HF, R0, S1, S2, S3, S4, S5, S6, S7, S8, S9 };

  // ---------------------------------------------------------------- B-roll (her clips, all at normal speed; rate 0 = still frame)
  const H2 = R0 - 1.3;                             // IMG_6301 turns from her selfie to the arch: arch is settled at src 1.3 = the reveal
  br(0, H2, 'IMG_6295', 0.0, 1.0);                 // HOOK: her smiling running selfie (natural tilt, not zoomed in) — text behind her
  const P1 = D.segments[1].out_in, PZ = S1 - H2;   // 2 s pause after 'Route CROWN!' (client): the arch holds still under the Threads post
  br(H2, S1, 'IMG_6301', 0.0, 1.0);                // 'another JB famous route' -> pans to the Royal Crown Arch on 'Route Crown'
  br(S1, P1, 'IMG_6301', PZ, 0);
  br(P1, WS(21) - 0.06, 'IMG_6301', PZ, 1.0);      // ...and plays on when she speaks again
  br(WS(21) - 0.06, S2, 'IMG_6294', 0.3, 1.0);     // endurance, 8 km, hilly: the uphill road with the arrow
  br(S2, S2 + 5.2, 'IMG_6304', 5.2, 1.0);          // tenang, sunyi, dekat kawasan Istana, gelap: empty dark road by the fence
  br(S2 + 5.2, S3, 'IMG_6305', 0.0, 1.0);
  br(S3, S6, 'REC_map', 0.0, 0);                  // START -> Tepian Tebrau -> bukit -> pagar Istana -> Royal Crown Arch: her COROS route map (line redrawn live)
  br(S6, S6 + 2.9, 'IMG_6304', 21.4, 1.0);         // sunyi dan gelap
  br(S6 + 2.9, WS(123) - 0.06, 'IMG_6305', 4.27, 1.0);   // tak dinasihatkan lari seorang diri: a lone runner ahead
  br(WS(123) - 0.06, WS(128) - 0.06, 'IMG_6304', 0.9, 1.0);   // 'bawa lah kawan macam I ni ha': her + friend in the round mirror
  br(WS(128) - 0.06, S7, 'IMG_6292', 0.0, 1.0);    // 'bawa someone untuk jadi pacer': the pacer beside her
  br(S7, WS(135) - 0.06, 'IMG_6304', 17.6, 1.0);   // 'Yeay!!' her happy selfie
  const A7 = WS(135) - 0.06 + 5.0;                // IMG_6299 holds the arch until src 5.0, then pans away
  const A7S = Math.max(2.9, 5.49 - (S8 - A7));     // IMG_6301 ends on its last frame (5.5 s)
  br(WS(135) - 0.06, A7, 'IMG_6299', 0.0, 1.0);    // Laman Mahkota Istana Bukit Serene: the arch, wide (the arrival plays at 1.0x)
  br(A7, S8, 'IMG_6301', A7S, 1.0);                // Royal Crown Arch, where this route got its name
  br(S8, S8 + 2.1, 'IMG_6299', 7.4, 1.0);          // cukupkan 8 km: checking the watch
  br(S8 + 2.1, WS(168) - 0.06, 'REC_map', 0.0, 0);   // patah balik dengan selamat: the dot runs back home on her map
  br(WS(168) - 0.06, S9, 'IMG_6299', 0.7, 0);      // 'settled Route Crown!': the arch, held still under the stamp
  br(S9, S9 + 1.4, 'IMG_6295', 3.6, 1.0);          // CTA: her smile
  br(S9 + 1.4, END, 'IMG_6299', 0.0, 1.0);         // poll over the arch

  // =====================================================================
  // HOOK
  // =====================================================================
  add(`<div id="topgB" class="behindonly" style="position:absolute;left:0;right:0;top:300px;height:700px;background:linear-gradient(180deg,rgba(6,10,28,0) 0%,rgba(6,10,28,.5) 35%,rgba(6,10,28,.5) 70%,rgba(6,10,28,0) 100%)"></div>`);
  add(`<div id="topg" style="position:absolute;left:0;right:0;top:0;height:820px;background:linear-gradient(180deg,rgba(6,10,28,.62) 0%,rgba(6,10,28,.38) 48%,rgba(6,10,28,0) 100%);opacity:0"></div>`);
  add(`<div id="botg" style="position:absolute;left:0;right:0;bottom:0;height:900px;background:linear-gradient(0deg,rgba(6,10,28,.7) 0%,rgba(6,10,28,.4) 50%,rgba(6,10,28,0) 100%);opacity:0"></div>`);
  // one statement that reads as a question, in the 'behind' pass (between the footage and her cut-out); 'DEKAT JB?' tucks behind her hijab
  add(`<div id="hk1" class="behindonly">
    ${center(`<span class="ke" style="position:relative;font-size:64px" id="h_kor">korang</span>`, 548, 'h_kor_w')}
    ${center(`<span class="kb" style="position:relative;font-size:108px" id="h_run">RUNNER BARU</span>`, 616, 'h_run_w')}
    ${center(`<span class="kb l" style="position:relative;font-size:146px" id="h_jb">DEKAT JB<span id="h_q" style="display:inline-block;color:#fff">?</span></span>`, 726, 'h_jb_w')}
  </div>`);
  add(`<div id="hk2" style="position:absolute;inset:0;z-index:20">
    ${center(`<span class="stk dark" style="position:relative" id="k_spill">Meh I spill <span class="emo">🤫</span></span>`, 210, 'k_spill_w')}
    ${center(`<span class="ke" style="position:relative;font-size:80px" id="k_ano">another JB's</span>`, 312, 'k_ano_w')}
    ${center(`<span style="position:relative;display:inline-flex;align-items:center;gap:14px" id="k_fam"><span class="kb l" style="position:relative;font-size:112px">FAMOUS ROUTE</span><span class="emo" style="font-size:86px">🔥</span></span>`, 398, 'k_fam_w')}
    <svg id="k_shk" width="1080" height="1920" style="position:absolute;inset:0;opacity:0"><g stroke="#fff" stroke-width="9" stroke-linecap="round" style="filter:drop-shadow(0 0 4px rgba(0,0,0,.6))">
      ${Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, r0 = 250 + (i % 3) * 16, r1 = r0 + 80 + (i % 4) * 20, cx = 540, cy = 1290;
        return `<line x1="${(cx + Math.cos(a) * r0 * 1.5).toFixed(1)}" y1="${(cy + Math.sin(a) * r0 * 0.55).toFixed(1)}" x2="${(cx + Math.cos(a) * r1 * 1.5).toFixed(1)}" y2="${(cy + Math.sin(a) * r1 * 0.55).toFixed(1)}"/>`; }).join('')}</g></svg>
    <div id="k_flash" style="position:absolute;inset:0;background:#fff;opacity:0"></div>
    ${center(`<span class="ke" style="position:relative;font-size:90px" id="k_route">Route</span>`, 1146, 'k_route_w')}
    ${center(`<span style="position:relative;display:inline-flex;align-items:center;gap:10px" id="k_crown"><span class="kb l" style="font-size:156px">CROWN</span><span class="emo" id="k_cr" style="display:inline-block;font-size:112px">👑</span></span>`, 1250, 'k_crown_w')}
    <div class="abs" id="k_bang" style="left:100px;top:1190px;font:800 104px/1 'PJS';color:#FFE600;-webkit-text-stroke:5px #0A1230;paint-order:stroke fill;transform:rotate(-14deg)">!!</div>
    <div class="abs" id="k_bang2" style="left:880px;top:1170px;font:800 104px/1 'PJS';color:#FFE600;-webkit-text-stroke:5px #0A1230;paint-order:stroke fill;transform:rotate(12deg)">!!</div>
  </div>`);

  function renderHook(t) {
    const on = t < S1 + 0.3;
    $('hk1').style.display = on ? '' : 'none'; $('hk2').style.display = on ? '' : 'none';
    if (!on) { $('botg').style.opacity = '0'; $('topgB').style.opacity = '0'; return; }   // reset: frames render out of order on 4 workers
    const H1OUT = HF - 0.04;
    $('topgB').style.opacity = (E.outCubic(P(t, 0, 0.3)) * (1 - E.inCubic(P(t, H1OUT, 0.2)))).toFixed(3);
    ee($('h_kor'), t, 0.0, H1OUT, { dy: 26, blur: 10, din: 0.35, dout: 0.14 });
    pop($('h_run'), t, 0.05, { from: 1.6, d: 0.38, tout: H1OUT, dout: 0.14 });
    pop($('h_jb'), t, 0.12, { from: 1.8, d: 0.42, rot: -4, tout: H1OUT, dout: 0.14 });
    const qb = bell(P(t, WS(4) - 0.05, 0.42));
    $('h_q').style.transform = `translateY(${(-34 * qb).toFixed(1)}px) rotate(${(16 * qb).toFixed(1)}deg) scale(${(1 + 0.25 * qb).toFixed(3)})`;
    // 'Meh I spill another JB famous route'
    const sp = $('k_spill');
    if (pop(sp, t, WS(5) - 0.08, { from: 0.3, d: 0.35, rot: -10, tout: R0, dout: 0.1 })) sp.style.transform += ' rotate(-3deg)';
    ee($('k_ano'), t, WS(8) - 0.08, R0, { dy: 22, blur: 8, din: 0.3, dout: 0.1 });
    const fm = $('k_fam');
    if (pop(fm, t, WS(10) - 0.08, { from: 1.9, d: 0.34, rot: -5, tout: R0, dout: 0.1 })) fm.style.transform += ` scale(${(1 + 0.05 * bell(P(t, WS(11), 0.4))).toFixed(4)})`;
    // REVEAL 'Route CROWN 👑' over the Royal Crown Arch — flash, shock lines, the title slams, the crown drops on top
    $('botg').style.opacity = (E.outCubic(P(t, R0 - 0.1, 0.2)) * (1 - E.inCubic(P(t, S1 + 0.05, 0.25)))).toFixed(3);
    $('k_flash').style.opacity = (0.85 * Math.exp(-Math.max(0, t - R0) * 9) * (t >= R0)).toFixed(3);
    const sk = $('k_shk');
    if (show(sk, t >= R0 && t < S1 ? (Math.floor(t * 14) % 3 ? 1 : 0.55) * (1 - E.inCubic(P(t, S1 - 0.25, 0.25))) : 0)) {
      sk.style.transformOrigin = '540px 1290px';
      sk.style.transform = `scale(${(0.86 + 0.14 * E.outBack(P(t, R0, 0.3)) + 0.025 * Math.sin(t * 40)).toFixed(4)})`;
    }
    ee($('k_route'), t, R0, S1 + 0.25, { dy: 20, blur: 8, din: 0.3, dout: 0.18 });
    const cw = $('k_crown');
    if (pop(cw, t, WS(13) - 0.08, { from: 2.4, d: 0.32, rot: -6, tout: S1 + 0.25, dout: 0.18 })) cw.style.transform += ` scale(${(1 + 0.07 * bell(P(t, WS(13) + 0.05, 0.35))).toFixed(4)})`;
    const cr = $('k_cr'), ca = P(t, WS(13) + 0.05, 0.45);
    cr.style.transform = `translateY(${(-260 * (1 - E.outBack(ca))).toFixed(1)}px) rotate(${(-25 * (1 - ca) + 6 * Math.sin(t * 6)).toFixed(1)}deg)`;
    cr.style.opacity = (ca > 0 ? 1 : 0).toString();
    [['k_bang', -14], ['k_bang2', 12]].forEach(([id, r], i) => {
      const bg = $(id);
      if (pop(bg, t, WS(13) + 0.02 + 0.06 * i, { from: 0.2, d: 0.3, rot: r * 2, tout: S1 + 0.25, dout: 0.15 })) bg.style.transform += ` rotate(${r}deg) translateY(${(-6 * Math.abs(Math.sin(t * 18 + i))).toFixed(1)}px)`;
    });
  }

  // =====================================================================
  // MAP (her COROS route: satellite map is the B-roll REC_map, the line is redrawn here so it grows as she talks)
  // =====================================================================
  const CR = window.CROWN, RP = CR.route, RL = CR.len, RN = RP.length - 1;
  const IX = CR.idx;
  const rpath = RP.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  const ptAtI = f => { const i = clamp(f, 0, RN), k = Math.floor(i), u = i - k, a = RP[k], b = RP[Math.min(RN, k + 1)]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
  const lenAtI = f => { const i = clamp(f, 0, RN), k = Math.floor(i); return RL[k] + (RL[Math.min(RN, k + 1)] - RL[k]) * (i - k); };
  const MK = Object.entries(CR.markers);
  const midI = (a, b) => Math.round((a + b) / 2);
  add(`<div id="lm" style="position:absolute;inset:0">
    <div style="position:absolute;left:0;right:0;top:0;height:470px;background:linear-gradient(180deg,rgba(6,10,28,.85) 0%,rgba(6,10,28,.5) 60%,rgba(6,10,28,0) 100%)"></div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:460px;background:linear-gradient(0deg,rgba(6,10,28,.9) 0%,rgba(6,10,28,.55) 50%,rgba(6,10,28,0) 100%)"></div>
    <svg width="1080" height="1920" style="position:absolute;inset:0;overflow:visible">
      <path d="${rpath}" class="rline" stroke="rgba(255,255,255,.22)" stroke-width="7"/>
      <path id="rt_o" d="${rpath}" class="rline" stroke="#0A1230" stroke-width="17"/>
      <path id="rt_y" d="${rpath}" class="rline" stroke="#FFE600" stroke-width="9" style="filter:drop-shadow(0 0 8px rgba(255,230,0,.75))"/>
    </svg>
    ${MK.map(([k, p]) => `<div class="kmk" id="km${k}" style="left:${p[0]}px;top:${p[1]}px">${k}</div>`).join('')}
    <div class="mflag" id="mS"><div class="mfp">🏁 START</div><div class="mfs"></div></div>
    <div class="plab" id="mT"><span class="emo">🍜</span>Tepian Tebrau</div>
    <div class="plab" id="mB"><span class="emo">⛰️</span>naik bukit</div>
    <div class="plab" id="mI"><span class="emo">🏰</span>pagar Istana</div>
    <div class="mpin" id="mA"><div class="mp"><span class="emo">👑</span>Royal Crown Arch</div></div>
    <div class="dot9" id="mD" style="margin:-20px 0 0 -20px"></div>
    <div style="position:absolute;right:18px;top:1452px;font:600 18px/1 'PJS';color:rgba(255,255,255,.7)">Map: COROS</div>
  </div>`);
  const RT = [$('rt_o'), $('rt_y')], RTL = RT[1].getTotalLength();
  RT.forEach(p => { p.style.strokeDasharray = RTL; });
  function placeAt(id, x, y, ax, ay, dx = 0, dy = 0) {
    const el = $(id);
    el.style.left = clamp(x - el.offsetWidth * ax + dx, 14, 1066 - el.offsetWidth).toFixed(1) + 'px';
    el.style.top = (y - el.offsetHeight * ay + dy).toFixed(1) + 'px';
  }
  // route progress (index along her line) as she talks: start -> coast road -> Tepian Tebrau corner -> up the hill -> palace fence -> the arch
  const KF = [[0, 0], [WS(56) - 0.1, 0], [WS(67), IX.corner], [WS(85) - 0.2, IX['1']], [WS(91), IX['2']], [WS(97), midI(IX['6'], IX['3'])], [WS(104), IX['3'] + 20], [WS(108), RN]];
  const progAt = t => { for (let i = 1; i < KF.length; i++) if (t < KF[i][0]) return lerp(KF[i - 1][1], KF[i][1], E.inOut(P(t, KF[i - 1][0], KF[i][0] - KF[i - 1][0]))); return RN; };
  const UT0 = S8 + 2.15, UT1 = WS(168) - 0.1;             // U-turn: the dot runs home
  const KMX = {};                                          // time the dot passes each km marker (SFX blip + marker pops)
  for (let k = 1; k <= 7; k++)
    for (let x = k <= 4 ? S3 : UT0; x < (k <= 4 ? S6 : UT1 + 0.2); x += 1 / 240)
      if (k <= 4 ? progAt(x) >= IX[k] : RN * (1 - E.inOut(P(x, UT0, UT1 - UT0))) <= IX[k]) { KMX[k] = x; break; }
  function renderMap(t) {
    const m = $('lm');
    const sc = (t >= S3 - 0.02 && t < S6) ? 1 : (t >= S8 + 2.1 - 0.02 && t < WS(168) - 0.06) ? 2 : 0;
    if (!sc) { m.style.display = 'none'; return; }
    m.style.display = '';
    let f, back = 0;
    if (sc === 1) f = progAt(t); else { f = RN; back = E.inOut(P(t, UT0, UT1 - UT0)); }
    const off = RTL * (1 - lenAtI(f) / RL[RN]);
    RT.forEach(p => { p.style.strokeDashoffset = off.toFixed(1); });
    const d = ptAtI(sc === 2 ? RN * (1 - back) : f);
    const dt = $('mD'); dt.style.left = d[0].toFixed(1) + 'px'; dt.style.top = d[1].toFixed(1) + 'px';
    dt.style.transform = `scale(${(1 + 0.12 * Math.sin(t * 8)).toFixed(3)})`;
    MK.forEach(([k]) => {                                  // set every frame (out-of-order render workers)
      const el = $('km' + k), x = KMX[k], mine = sc === 1 ? +k <= 4 : +k >= 5;
      el.classList.toggle('on', x !== undefined && (sc === 2 && +k <= 4 || mine && t >= x - 0.02));
      el.style.transform = `scale(${(1 + (mine && x !== undefined ? 0.55 * bell(P(t, x - 0.04, 0.42)) : 0)).toFixed(3)})`;
    });
    if (pop($('mS'), t, sc === 2 ? -1 : WS(51) - 0.1, { from: 0.2, d: 0.4 })) placeAt('mS', CR.start[0], CR.start[1], 0.5, 1, 0, -10);
    const ct = ptAtI(IX.corner);
    if (pop($('mT'), t, sc === 2 ? 1e9 : WS(64) - 0.1, { from: 0.3, d: 0.4 })) placeAt('mT', ct[0], ct[1], 1, 0.5, -40, -6);
    const hb = ptAtI(midI(IX['1'], IX['2']));
    if (pop($('mB'), t, sc === 2 ? 1e9 : WS(85) - 0.1, { from: 0.3, d: 0.38 })) placeAt('mB', hb[0], hb[1], 0, 0.5, 46, 0);
    const ib = ptAtI(midI(IX['6'], IX['3']));
    if (pop($('mI'), t, sc === 2 ? 1e9 : WS(97) - 0.1, { from: 0.3, d: 0.38 })) placeAt('mI', ib[0], ib[1], 0, 0.5, 52, 0);
    const ea = ptAtI(RN), aOn = sc === 2 ? 1 : 0.55 + 0.45 * E.outCubic(P(t, WS(108) - 0.3, 0.4));
    if (pop($('mA'), t, sc === 2 ? -1 : S3 + 0.4, { from: 0.3, d: 0.45 })) {
      placeAt('mA', ea[0], ea[1], 0.5, 1, 0, 6);
      $('mA').style.opacity = (parseFloat($('mA').style.opacity) * aOn).toFixed(3);
      $('mA').style.transform += ` scale(${(0.85 + 0.15 * aOn + 0.08 * bell(P(t, WS(108) - 0.3, 0.45))).toFixed(3)})`;
    }
  }

  // small videos beside the route (her clips at normal speed), each with a different entrance; placed away from the line
  const PIPW = 330, PIPH = 586;
  const PIPS = [[WS(51) + 0.05, WS(64) - 0.3, 'IMG_6291', 0.3, 'pop', 690, 470], [WS(64) - 0.3, S4 + 0.15, 'IMG_6293', 0.3, 'slide', 690, 470],
    [WS(85) - 0.25, S5 + 0.1, 'IMG_6294', 0.6, 'iris', 690, 470], [WS(97) - 0.25, WS(108) - 0.35, 'IMG_6296', 0.2, 'flip', 690, 470],
    [WS(108) - 0.35, S6, 'IMG_6299', 0.6, 'zoom', 690, 470], [UT0 + 0.05, WS(168) - 0.06, 'IMG_6292', 1.9, 'slide', 690, 470]];
  T.pip = PIPS.map(p => { const e = ptAtI(RN); return [+p[0].toFixed(3), +p[1].toFixed(3), p[2], p[3], p[5], p[6], PIPW, PIPH, p[4], Math.round(e[0]), Math.round(e[1])]; });

  // =====================================================================
  // BODY overlays
  // =====================================================================
  const ROWS = [['📍', 'Dataran Merdeka JB', '<b>START</b> di sini'], ['🍜', 'Medan Selera Tepian Tebrau', 'ikut susur jalan'], ['⛰️', 'Naik bukit → landai', 'rasa endurance dia'],
    ['🏰', 'Pagar kawasan Istana', 'ikut laluan pelari'], ['👑', 'Royal Crown Arch', 'Laman Mahkota Istana Bukit Serene']];
  // Threads post card: image 1206x534 (crop of her screenshot), marker boxes [x0, y, x1] in image px (tesseract word boxes)
  const THR_W = 980, THS = THR_W / 1206, THR_H = Math.round(534 * THS), THR_Y = 800;
  const THL = [[392, 93, 992], [177, 156, 509], [603, 156, 1001]];   // 'favourite running route in JB.' / '8km pergi balik,' / 'uphill and downhill,'
  add(`<div id="body10">
    <div class="abs" style="left:60px;top:150px" id="rc_k"><span class="kick"><span class="emo">👑</span>ROUTE CROWN · JB</span></div>
    <div id="thr_s" style="position:absolute;left:0;top:0;width:1080px;height:1920px;background:rgba(6,10,28,.42);opacity:0"></div>
    <!-- S1: a runner's public Threads post (photo + username blurred) = runners love this route; marker highlights follow her words -->
    <div class="stk dark" id="thr_l" style="left:0;top:${THR_Y - 92}px"><i style="font:italic 400 46px/1 'ISerif'">runners JB pun</i><b style="color:var(--lime)">LOVE</b>route ni<span class="emo">💛</span></div>
    ${[0, 1, 2, 3, 4].map(i => `<div class="hrt" id="hr${i}">${i % 2 ? '💛' : '🤍'}</div>`).join('')}
    <div id="thr" style="position:absolute;left:${(1080 - THR_W) / 2}px;top:${THR_Y}px;width:${THR_W}px;height:${THR_H}px;border-radius:30px;overflow:hidden;background:#fff;isolation:isolate;box-shadow:0 0 0 3px var(--navy),0 24px 54px rgba(0,0,0,.5);transform-origin:50% 70%">
      <img src="assets/thread.png" style="position:absolute;left:0;top:0;width:${THR_W}px;height:${THR_H}px">
      ${THL.map((b, i) => `<i class="thl" id="thl${i + 1}" style="left:${(b[0] * THS).toFixed(1)}px;top:${(b[1] * THS).toFixed(1)}px;width:${((b[2] - b[0]) * THS).toFixed(1)}px;height:${(50 * THS).toFixed(1)}px"></i>`).join('')}
    </div>
    <div class="stk lime" id="thr_e" style="left:${1080 - (1080 - THR_W) / 2 - 380}px;top:${THR_Y + THR_H - 10}px;font-size:36px"><span class="emo" style="font-size:40px">⛰️</span>elevation <b>↗ 57 m</b></div>
    <!-- S2: quiet, near the palace, a bit dark -->
    <div class="chip8" id="c_ten" style="left:60px;top:240px"><span class="emo">😌</span>Route yang <b>tenang</b></div>
    <div class="chip8" id="c_sun" style="left:60px;top:340px"><span class="emo">🤫</span>Kadang-kadang <b>sunyi</b></div>
    <div class="chip8" id="c_ist" style="left:60px;top:440px"><span class="emo">🏰</span>Dekat kawasan <b>Istana</b></div>
    <div class="chip8" id="c_gel" style="left:60px;top:540px"><span class="emo">🌙</span>Sedikit <b>gelap</b></div>
    <!-- S3-S5: the persistent route card (slides between stops, progress 1..5, upcoming rows faint) -->
    <div class="stk lime" id="startS" style="left:60px;top:150px;font-size:44px"><span class="emo" style="font-size:48px">🏁</span>START</div>
    <div class="gl" id="rc" style="top:150px;padding:22px 30px 16px">
      <div style="display:flex;align-items:center;justify-content:space-between"><span class="kick" style="background:none;border:none;padding:0"><span class="emo">👑</span>ROUTE CROWN</span><span style="font:800 30px/1 'PJS';color:rgba(255,255,255,.75)" id="rc_n">1 / 5</span></div>
      <div class="prog">${[0, 1, 2, 3, 4].map(i => `<i><b id="rcb${i}"></b></i>`).join('')}</div>
      <div style="position:relative;height:118px;overflow:hidden;margin-top:8px">
        <div id="rcl" style="position:absolute;left:0;right:0;top:0">
          ${ROWS.map((r, i) => `<div class="srow" id="rcr${i}" style="height:118px"><span class="n">${i + 1}</span><span class="t">${r[1]}<small>${r[2]}</small></span><span class="emo">${r[0]}</span></div>`).join('')}
        </div>
      </div>
    </div>
    <div class="stk coral" id="trf" style="left:60px;top:470px;font-size:40px"><span class="emo">⚠️</span>Jaga <i style="font-size:46px;color:#fff">traffic!</i><span class="emo">🚗</span></div>
    <div id="car" style="position:absolute;left:0;top:1488px;white-space:nowrap;line-height:1"><span class="emo" style="font-size:104px">🚗</span><span class="emo" style="font-size:66px;margin-left:-6px">💨</span></div>
    <div class="gl" id="elv" style="top:1478px;padding:16px 26px 12px">
      <div style="display:flex;align-items:center;gap:12px"><span class="emo" style="font-size:34px">⛰️</span><span style="font:700 30px/1 'PJS'">Elevation</span>
        <span style="margin-left:auto;font:800 28px/1 'PJS'">↗ <span style="color:var(--lime)">57 m</span> &nbsp;↘ 58 m &nbsp;<span style="color:rgba(255,255,255,.7);font-weight:700">max 37 m</span></span></div>
      <svg width="908" height="118" style="display:block;margin-top:8px;overflow:visible">
        <path id="elvf" fill="rgba(255,230,0,.16)"/>
        <path id="elvb" class="rline" stroke="rgba(255,255,255,.28)" stroke-width="4"/>
        <path id="elvl" class="rline" stroke="#FFE600" stroke-width="7"/>
        <circle id="elvd" r="12" fill="#fff" stroke="#0A1230" stroke-width="5"/>
        <text id="elv1" font-family="PJS" font-weight="800" font-size="25" fill="#fff" text-anchor="middle">naik bukit ↗</text>
        <text id="elv2" font-family="PJS" font-weight="800" font-size="25" fill="#FFE600" text-anchor="middle">landai →</text>
      </svg>
    </div>
    <div class="stk lime" id="lal" style="left:60px;top:1490px;font-size:38px"><span class="emo" style="font-size:44px">🏃‍♀️</span>Ikut <i style="font-size:44px">laluan pelari</i><span class="emo" style="font-size:44px">✅</span></div>
    <!-- S6: don't run alone -->
    <div class="gl" id="saf" style="top:150px;padding:24px 30px 28px">
      <div style="display:flex;align-items:baseline;gap:14px"><span class="ke" style="font-size:60px">sunyi &amp; gelap,</span><span class="kb l" style="font-size:56px">JANGAN SOLO</span></div>
      <div class="ck8 x" id="sf0"><span class="emo">🙅‍♀️</span>Lari seorang diri<span class="bx no" id="sfb0">✕</span></div>
      <div class="ck8" id="sf1"><span class="emo">👯‍♀️</span>Bawa kawan<span class="bx" id="sfb1">✓</span></div>
      <div class="ck8" id="sf2"><span class="emo">🏃‍♂️</span>Bawa someone jadi <b style="color:var(--lime)">pacer</b><span class="bx" id="sfb2">✓</span></div>
    </div>
    <div class="stk white" id="kwn" style="left:470px;top:760px;font-size:38px"><i style="font-size:44px">kawan macam I ni ha</i><span class="emo" style="font-size:44px">👯‍♀️</span></div>
    <div class="apin" id="pcr" style="left:24px;top:850px"><div class="ap"><span class="emo">🏃‍♂️</span>PACER</div><div class="as"></div><div class="ad"></div></div>
    <!-- S7: arrived -->
    <div class="stk lime" id="yay" style="left:0;top:330px;font-size:64px"><span class="emo" style="font-size:66px">🎉</span>YEAY!!</div>
    <div class="abs" style="left:60px;top:150px" id="ar_k"><span class="kick"><span class="emo">📍</span>DAH SAMPAI!</span></div>
    <div class="abs" style="left:60px;top:228px" id="ar_s"><span class="ke" style="font-size:72px">Laman Mahkota</span></div>
    <div class="abs" style="left:60px;top:312px" id="ar_b"><span class="kb l" style="font-size:84px">ISTANA BUKIT SERENE</span></div>
    <div class="apin" id="arch" style="left:0;top:0"><div class="ap"><span class="emo">👑</span>Royal Crown Arch</div><div class="as"></div><div class="ad"></div></div>
    <div class="stk dark" id="nm" style="left:0;top:1110px;font-size:38px"><i style="font-size:44px">where this route got its name</i><span class="emo" style="font-size:44px">✨</span></div>
    <!-- S8: back to 8 km, settled -->
    <div class="abs" style="left:60px;top:150px" id="km_k"><span class="kick"><span class="emo">⌚</span>CUKUPKAN</span></div>
    <div class="abs" style="left:60px;top:220px;display:flex;align-items:baseline;gap:12px" id="km_t"><span class="kb l" style="font-size:136px" id="km_v">0.0</span><span class="ke" style="font-size:76px">km</span></div>
    <div class="stk white" id="uturn" style="left:60px;top:380px;font-size:40px"><span class="emo">↩️</span>Patah balik <i style="font-size:46px">dengan selamat</i></div>
    <div class="stampS" id="stl" style="left:0;top:560px"><b>SETTLED!</b><i>Route Crown 👑</i></div>
    <!-- S9: CTA poll -->
    <div class="gl" id="poll" style="top:150px;padding:24px 30px 28px">
      <div style="display:flex;align-items:baseline;gap:14px;flex-wrap:wrap"><span class="ke" style="font-size:58px">runners JB,</span><span class="kb l" style="font-size:62px">MANA BEST?</span></div>
      <div style="display:flex;gap:16px;margin-top:22px;align-items:stretch">
        <div class="opt" id="op0"><span class="emo">🐱</span><b>Route<br>Kucing</b></div>
        <span class="vs" id="opv">vs</span>
        <div class="opt" id="op1"><span class="emo">👑</span><b>Route<br>Crown</b></div></div>
    </div>
    <div id="cmt" style="position:absolute;left:60px;top:640px;width:860px;display:flex;gap:18px;align-items:flex-start">
      <div style="width:84px;height:84px;border-radius:50%;flex:none;background:linear-gradient(135deg,#FFE600,#FFB800);display:flex;align-items:center;justify-content:center;font-size:44px" class="emo">💬</div>
      <div style="padding:22px 28px;border-radius:8px 34px 34px 34px;background:#fff;color:var(--ink);box-shadow:0 14px 34px rgba(0,0,0,.3)">
        <div style="font:800 26px/1 'PJS';color:#1B2A5C;letter-spacing:.06em">RUNNERS JB</div>
        <div style="font:700 40px/1.2 'PJS';margin-top:10px">comment di bawah! <span class="emo">👇</span></div></div>
    </div>
    <div id="nmt" class="abs" style="left:0;right:0;top:810px;display:flex;justify-content:center"><div style="display:inline-flex;align-items:center;gap:14px;padding:14px 30px 14px 16px;border-radius:999px;background:#fff;box-shadow:0 12px 30px rgba(0,0,0,.35)">
      <span style="width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#FFE600,#FFB800);display:flex;align-items:center;justify-content:center;font-size:30px" class="emo">🏃‍♀️</span>
      <span style="font:800 40px/1 'PJS';color:#0A1230">Amalina Ilias</span></div></div>
  </div>`);
  // elevation: her COROS profile (76 min out-and-back, turnaround ~37 min); x = minutes, y = metres (17-37 m)
  const EV = CR.elev, EVn = EV.length - 1, ex = i => (908 * i / EVn), ey = m => (104 - (m - 14) * 4.1);
  const evd = EV.map((m, i) => (i ? 'L' : 'M') + ex(i).toFixed(1) + ' ' + ey(m).toFixed(1)).join(' ');
  $('elvb').setAttribute('d', evd); $('elvl').setAttribute('d', evd);
  const EL = $('elvl'), ELL = EL.getTotalLength(); EL.style.strokeDasharray = ELL;
  const evAt = mn => { const i = clamp(mn / CR.elevT, 0, 1) * EVn; return [ex(i), ey(EV[Math.round(i)])]; };
  const b1 = evAt(10), b2 = evAt(26.5);
  $('elv1').setAttribute('x', b1[0].toFixed(1)); $('elv1').setAttribute('y', (b1[1] - 18).toFixed(1));
  $('elv2').setAttribute('x', b2[0].toFixed(1)); $('elv2').setAttribute('y', (b2[1] - 18).toFixed(1));
  const centerX = (id, cx) => { const el = $(id); el.style.left = (cx - el.offsetWidth / 2).toFixed(1) + 'px'; };
  centerX('yay', 540); centerX('stl', 540); centerX('nm', 540); centerX('thr_l', 540);
  // crown of the arch on IMG_6301 (tracked: brightest blob, smoothed) -> the pin follows the camera
  const CTRK = [[2.8,773,416],[2.9,756,441],[3.0,737,472],[3.1,717,508],[3.2,702,538],[3.3,690,560],[3.4,680,577],[3.5,670,590],[3.6,660,599],[3.7,651,602],[3.8,640,603],[3.9,627,602],[4.0,616,597],[4.1,601,594],[4.2,584,594],[4.3,566,597],[4.4,558,600],[4.5,550,602],[4.6,549,597],[4.7,550,591],[4.8,557,583],[4.9,560,581],[5.0,568,582],[5.1,577,584],[5.2,588,584],[5.3,599,583],[5.4,609,576]];
  const archAt = t => {
    const st = A7S + (t - A7); let i = 0;
    while (i < CTRK.length - 2 && CTRK[i + 1][0] < st) i++;
    const a = CTRK[i], b = CTRK[i + 1], u = Math.min(1, Math.max(0, (st - a[0]) / (b[0] - a[0])));
    return [a[1] + (b[1] - a[1]) * u, Math.max(520, a[2] + (b[2] - a[2]) * u + 20)];
  };

  function renderBody(t) {
    renderMap(t);
    if (t < S1 - 0.3) { $('body10').style.display = 'none'; $('topg').style.opacity = '0'; return; }
    $('body10').style.display = '';
    const tg = (a, b) => E.outCubic(P(t, a, 0.25)) * (1 - E.inCubic(P(t, b - 0.2, 0.2)));
    $('topg').style.opacity = Math.max(tg(S1, S3), tg(S3, S6), tg(S6, S7), tg(S7, S9), tg(S9, END + 1)).toFixed(3);
    // S1-S2 kicker + chips
    ee($('rc_k'), t, S1 + 0.05, S3 - 0.12, { dy: 16, dout: 0.12 });
    const o1 = S2 - 0.12, o2 = S3 - 0.12;
    // S1 the Threads post: label, card springs up, marker highlights on 'Route ni' / '8 km' / 'hilly', elevation sticker
    const oT = S2 + 0.45;                            // the post stays a beat into S2 (the S2 chips start at 'tenang')
    show($('thr_s'), E.outCubic(P(t, S1 + 0.1, 0.35)) * (1 - E.inOut(P(t, P1 - 0.15, 0.5))));   // soft scrim during the pause
    pop($('thr_l'), t, S1 + 0.2, { from: 0.4, d: 0.4, rot: -6, tout: oT, dout: 0.12, base: 'rotate(-2deg)' });
    const L = $('thr_l'), hx = L.offsetLeft + L.offsetWidth - 58, hy = L.offsetTop - 6;
    [0, 1, 2, 3, 4].forEach(i => {                         // little hearts float up from the 💛 (every frame: render workers)
      const h = $('hr' + i), u = P(t, S1 + 0.42 + 0.26 * i, 1.35);
      if (show(h, u > 0 && u < 1 ? clamp(u * 6) * (1 - E.inCubic(clamp((u - 0.55) / 0.45))) : 0))
        h.style.transform = `translate(${(hx + [0, 26, -22, 14, -8][i] + 18 * Math.sin(u * 7 + i * 1.7)).toFixed(1)}px, ${(hy - 230 * E.outCubic(u)).toFixed(1)}px) scale(${(0.55 + 0.45 * E.outBack(clamp(u * 3))).toFixed(3)}) rotate(${(12 * Math.sin(u * 9 + i)).toFixed(1)}deg)`;
    });
    const th = $('thr'), tha = E.outBack(P(t, S1 + 0.28, 0.55)), thb = E.inCubic(P(t, oT, 0.14));
    if (show(th, clamp(P(t, S1 + 0.28, 0.14)) * (1 - thb)))
      th.style.transform = `translateY(${((1 - tha) * 260 + thb * 40).toFixed(1)}px) rotate(${(-1.2 - 5 * (1 - tha)).toFixed(2)}deg) scale(${(0.9 + 0.1 * tha - 0.04 * thb).toFixed(4)})`;
    [['thl1', S1 + 0.85], ['thl2', WS(24) - 0.12], ['thl3', WS(27) - 0.12]].forEach(([id, t0]) => { $(id).style.transform = `scaleX(${E.inOut(P(t, t0, 0.36)).toFixed(4)})`; });
    pop($('thr_e'), t, WS(27) + 0.08, { from: 0.3, d: 0.4, rot: 12, tout: oT, dout: 0.12, base: 'rotate(3deg)' });
    [['c_ten', WS(31)], ['c_sun', WS(34)], ['c_ist', WS(41)], ['c_gel', WS(45)]].forEach(([id, t0]) => pop($(id), t, t0 - 0.1, { from: 0.4, d: 0.35, tout: o2, dout: 0.12 }));
    // S3 START sticker, then the route card
    const ss = $('startS');
    if (pop(ss, t, WS(51) - 0.1, { from: 0.3, d: 0.38, rot: -8, tout: STOP[0] - 0.35, dout: 0.15 })) ss.style.transform += ' rotate(-3deg)';
    const rc = $('rc');
    const rcOn = Math.max(ee(rc, t, STOP[0] - 0.35, S6 - 0.12, { dy: 30, dout: 0.14 }) ? 1 : 0, 0);
    if (rcOn) {
      const cur = Math.max(0, STOP.reduce((c, x, i) => (t >= x - 0.1 ? i : c), 0));
      const sl = cur === 0 ? 0 : lerp(cur - 1, cur, E.inOut(P(t, STOP[cur] - 0.1, 0.42)));
      $('rcl').style.transform = `translateY(${(-118 * sl).toFixed(1)}px)`;
      $('rc_n').textContent = `${cur + 1} / 5`;
      STOP.forEach((x, i) => {
        $('rcb' + i).style.width = (100 * E.outCubic(P(t, x - 0.1, 0.45))).toFixed(1) + '%';
        const r = $('rcr' + i); r.classList.toggle('on', t >= x - 0.1); r.style.opacity = (t >= x - 0.1 ? 1 : 0.35).toFixed(2);
      });
      rc.style.transform += ` scale(${(1 + 0.025 * STOP.slice(1).reduce((a, x) => a + bell(P(t, x - 0.1, 0.4)), 0)).toFixed(4)})`;
    }
    const car = $('car'), cu = P(t, WS(74) - 0.75, 1.5);   // 🚗💨 drives across under the map with the car_by SFX
    if (show(car, cu > 0 && cu < 1 ? 1 : 0)) car.style.transform = `translate(${(1100 - 1500 * cu).toFixed(1)}px, ${(-5 * Math.abs(Math.sin(t * 26))).toFixed(1)}px) rotate(${(-2 * Math.abs(Math.sin(t * 13))).toFixed(1)}deg)`;
    const tf = $('trf');
    if (pop(tf, t, WS(70) - 0.1, { from: 0.3, d: 0.4, rot: 10, tout: S4 - 0.12, dout: 0.12 })) tf.style.transform += ` rotate(${(3 * Math.sin(t * 16) * Math.exp(-Math.max(0, t - WS(70)) * 2)).toFixed(2)}deg)`;
    // S4 elevation: the dot follows the runner on the map (out leg 0-37 min of her 76-min profile)
    if (ee($('elv'), t, WS(82) - 0.1, S5 - 0.12, { dy: 20, dout: 0.12 })) {
      const mn = CR.turn * progAt(t) / RN, f = mn / CR.elevT;
      EL.style.strokeDashoffset = (ELL * (1 - f)).toFixed(1);
      const pt = evAt(mn); $('elvd').setAttribute('cx', pt[0].toFixed(1)); $('elvd').setAttribute('cy', pt[1].toFixed(1));
      const k = Math.round(clamp(f, 0, 1) * EVn);
      $('elvf').setAttribute('d', EV.slice(0, k + 1).map((m, i) => (i ? 'L' : 'M') + ex(i).toFixed(1) + ' ' + ey(m).toFixed(1)).join(' ') + ` L${ex(k).toFixed(1)} 112 L0 112 Z`);
      $('elv1').style.opacity = E.outCubic(P(t, WS(85), 0.3)).toFixed(3); $('elv2').style.opacity = E.outCubic(P(t, WS(91) - 0.1, 0.3)).toFixed(3);
    }
    const la = $('lal');
    if (pop(la, t, WS(104) - 0.1, { from: 0.4, d: 0.38, rot: -6, tout: S6 - 0.12, dout: 0.12 })) la.style.transform += ' rotate(-2deg)';
    // S6 safety card: ✕ solo, ✓ kawan, ✓ pacer
    if (ee($('saf'), t, S6 + 0.05, S7 - 0.12, { dy: 30, dout: 0.14 })) {
      [[0, WS(119)], [1, WS(123)], [2, WS(131)]].forEach(([i, ti]) => {
        const r = $('sf' + i), a = E.outExpo(P(t, ti - 0.12, 0.45));
        r.style.opacity = (0.32 + 0.68 * a).toFixed(3); r.style.transform = `translateX(${(16 * (1 - a)).toFixed(1)}px)`;
        const b = $('sfb' + i); if (i) b.classList.toggle('on', t > ti); b.style.transform = `scale(${(1 + 0.4 * bell(P(t, ti, 0.3))).toFixed(3)})`;
      });
    }
    const kw = $('kwn');
    if (pop(kw, t, WS(126) - 0.1, { from: 0.4, d: 0.38, rot: 6, tout: WS(128) - 0.1, dout: 0.12 })) kw.style.transform += ' rotate(2deg)';
    const pc = $('pcr');
    if (pop(pc, t, WS(131) - 0.15, { from: 0.3, d: 0.4, tout: S7 - 0.1, dout: 0.12 })) pc.style.transform += ` translateY(${(-6 * Math.abs(Math.sin(t * 6))).toFixed(1)}px)`;
    // S7 arrived: YEAY, place title, the arch pin, the name
    const yy = $('yay');
    if (pop(yy, t, WS(133) - 0.08, { from: 0.2, d: 0.4, rot: -12, tout: WS(135) - 0.1, dout: 0.12 })) yy.style.transform += ` rotate(-4deg) translateY(${(-8 * Math.abs(Math.sin(t * 12))).toFixed(1)}px)`;
    const o7 = S8 - 0.12;
    ee($('ar_k'), t, WS(135) - 0.05, o7, { dy: 16, dout: 0.12 });
    ee($('ar_s'), t, WS(138) - 0.08, o7, { dy: 18, blur: 8, dout: 0.12 });
    pop($('ar_b'), t, WS(140) - 0.08, { from: 1.6, d: 0.34, rot: -3, tout: o7, dout: 0.12 });
    const ap = $('arch');
    if (pop(ap, t, Math.max(WS(147) - 0.1, A7 + 0.04), { from: 0.3, d: 0.4, tout: S8 - 0.12, dout: 0.12 })) {
      const ARCH = archAt(t);
      ap.style.left = (ARCH[0] - ap.offsetWidth / 2).toFixed(1) + 'px'; ap.style.top = (ARCH[1] - ap.offsetHeight + 10).toFixed(1) + 'px';
    }
    const nm = $('nm');
    if (pop(nm, t, WS(150) - 0.08, { from: 0.4, d: 0.38, rot: -5, tout: o7, dout: 0.12 })) nm.style.transform += ' rotate(-1.5deg)';
    // S8 km counter on the watch, U-turn, SETTLED stamp
    const o8 = S9 - 0.12;
    ee($('km_k'), t, S8 + 0.05, o8, { dy: 16, dout: 0.12 });
    const kt = $('km_t');
    if (ee(kt, t, WS(157) - 0.1, o8, { dy: 20, dout: 0.12 })) {
      $('km_v').textContent = (8 * E.inOut(P(t, WS(157), WS(159) + 0.25 - WS(157)))).toFixed(1).replace(/\.0$/, '');
      kt.style.transform += ` scale(${(1 + 0.12 * bell(P(t, WS(159) + 0.2, 0.35))).toFixed(3)})`;
    }
    const ut = $('uturn');
    if (pop(ut, t, WS(160) - 0.1, { from: 0.4, d: 0.38, rot: -8, tout: o8, dout: 0.12 })) ut.style.transform += ' rotate(-2deg)';
    const st = $('stl');
    if (pop(st, t, WS(168) - 0.05, { from: 2.6, d: 0.28, rot: -18, tout: o8, dout: 0.12 })) st.style.transform += ` rotate(-6deg) scale(${(1 + 0.06 * bell(P(t, WS(170), 0.35))).toFixed(3)})`;
    // S9 CTA: Route Kucing vs Route Crown
    if (ee($('poll'), t, WS(173) - 0.1, END, { dy: 28 })) {
      pop($('op0'), t, WS(181) - 0.1, { from: 0.5 }); pop($('op1'), t, WS(184) - 0.1, { from: 0.5 }); pop($('opv'), t, WS(182) - 0.05, { from: 0.3 });
      const hl = t > WS(184) + 0.2 ? Math.floor((t - WS(184)) * 3) % 2 : (t > WS(184) - 0.1 ? 1 : (t > WS(181) - 0.1 ? 0 : -1));
      $('op0').classList.toggle('hl', hl === 0); $('op1').classList.toggle('hl', hl === 1);
    }
    const cm = $('cmt');
    if (pop(cm, t, WS(185) - 0.12, { from: 0.5, d: 0.4, rot: -4 })) cm.style.transform += ` translateY(${(-4 * Math.sin(t * 3)).toFixed(1)}px)`;
    pop($('nmt'), t, WS(188) + 0.1, { from: 0.5 });
  }

  // compositor hints: text behind her on the hook selfie, gentle zooms on cuts, shakes on the hits, the number plate blurred
  T.fe = { t0: 0, t1: H2, frame: false, zoom: 1.0, anchor: [540, 1080], from: 1.08, d: 0.4 };
  T.bumps = [[WS(4) - 0.05, 0.035, 'g'], [WS(5) - 0.06, 0.03, 'g'], [WS(13) - 0.04, 0.045, 'g']].concat(BR.slice(1).filter(b => !b[2].startsWith('REC_') && b[0] !== +P1.toFixed(3)).map(b => [b[0], 0.03, 'g']));
  T.shakes = [[WS(13) - 0.04, 7, 0.32], [WS(70) - 0.05, 4, 0.25], [WS(168) - 0.05, 5, 0.25]];
  T.broll = BR;
  T.blurs = { IMG_6291: window.PLATE6291 };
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
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free; no background song (as video 9).
  // Video 10 'make it entertaining': sounds that act out the words — hearts on LOVE, running feet, shh + crickets on 'sunyi',
  // a royal fanfare on every 'Istana' (running gag), lights-off click + owl on 'gelap', a car + horn on 'traffic', slide whistle
  // up the hill / down to 'landai', km blips as the dot passes each marker, dun-dun-DUNNN on 'seorang diri', coach whistle on
  // 'pacer', a drum roll into 8 km, tape rewind on 'patah balik', tick-tock on 'mana best?'. 'name:arg' sets a sound's length.
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g + 2]);
  // ---- HOOK
  q(0.0, 'whoosh_up', -17); q(0.05, 'pop', -13); q(0.12, 'bass_hit', -14); q(WS(4) - 0.04, 'ding', -14); q(WS(4) + 0.05, 'twinkle', -15);
  q(HF - 0.06, 'whoosh', -16); q(WS(5) - 0.08, 'pop', -12); q(WS(5) - 0.05, 'cling2', -16); q(WS(8) - 0.08, 'pop_lo', -15);
  q(WS(10) - 0.08, 'impact_soft', -12); q(WS(10) - 0.06, 'sparkle_up', -11);
  q(R0 - 0.42, 'shock_big', -1); q(R0, 'impact', -9); q(R0 + 0.02, 'glitch', -16);            // REVEAL: Route CROWN!
  q(WS(13) - 0.04, 'boom', -6); q(WS(13) - 0.02, 'clap2', -14); q(WS(13) + 0.08, 'harp_gliss', -13); q(WS(13) + 0.3, 'tada', -9);   // the crown drops on: ta-da!
  q(S1 - 0.18, 'whoosh_long', -14);
  // ---- S1 a runner's Threads post: LOVE (hearts float up), notif, marker strokes cling up a scale, elevation sticker
  q(S1 + 0.18, 'heart', -11); q(S1 + 0.26, 'notif', -13); q(S1 + 0.28, 'whoosh_up', -18); q(S1 + 0.55, 'twinkle', -19);
  [[S1 + 0.85, 0], [WS(24) - 0.12, 2], [WS(27) - 0.12, 4]].forEach(([x, k]) => { q(x, 'swipe', -18); q(x + 0.02, 'cling' + k, -13); });   // marker strokes
  q(WS(21) - 0.04, 'footsteps:1.3', -21);                                            // 'endurance': running feet
  q(WS(27) - 0.05, 'whistle_up', -17); q(WS(27) + 0.08, 'pop', -14);                // hilly ↗ / elevation sticker
  // ---- S2 tenang (chimes) / sunyi (shh + crickets) / Istana (fanfare) / gelap (lights off + owl)
  q(S2 - 0.08, 'whoosh', -16);
  q(WS(31) - 0.1, 'pop', -15); q(WS(31) - 0.04, 'wind_chime', -16);
  q(WS(34) - 0.1, 'pop', -16); q(WS(34) - 0.04, 'shh', -14); q(WS(34) + 0.25, 'crickets:4.6', -22);
  q(WS(41) - 0.1, 'pop', -15); q(WS(41) - 0.04, 'fanfare', -15);
  q(WS(45) - 0.1, 'pop', -16); q(WS(46) - 0.02, 'light_switch', -10); q(WS(46) + 0.12, 'owl', -19);
  // ---- S3 START + the route card (a rising level-up on every stop), feet along the coast road, km blips, traffic!
  q(S3 - 0.08, 'whoosh_long', -15); q(WS(51) - 0.1, 'stamp_sm', -11); q(WS(51) - 0.06, 'whistle_up', -12);
  STOP.forEach((x, i) => q(x - 0.24, 'part' + (i + 1), -7));
  q(WS(56) - 0.05, 'footsteps', -18);                                                // ikut susur jalan
  Object.entries(KMX).forEach(([k, x]) => { if (k >= 3) q(x - 0.03, 'cling' + (k - 1), -16); });   // dot passes km 3..7: a rising scale (km 1/2 land on the hill level-up + slide whistle)
  q(WS(70) - 0.12, 'skid', -17); q(WS(70) - 0.08, 'pop', -15);                       // Jaga traffic! sticker
  q(WS(74) - 0.75, 'car_by', -14); q(WS(74) - 0.02, 'horn', -15);                    // 🚗💨 drives past: beep beep
  // ---- S4 endurance (heart pounding), naik bukit (slide up), landai (slide down)
  q(S4 - 0.05, 'whoosh', -16); q(WS(82) - 0.1, 'swipe', -16); q(WS(82) - 0.02, 'heartbeat', -13); q(WS(82) + 0.5, 'heartbeat', -14);
  q(WS(85) - 0.05, 'whistle_up', -12); q(WS(91) - 0.12, 'whistle_down', -11);
  // ---- S5 teruskan larian (feet), pagar Istana (fanfare), laluan pelari
  q(S5 - 0.05, 'whoosh', -15); q(WS(93) - 0.05, 'footsteps', -18); q(WS(99) - 0.04, 'fanfare', -16);
  q(WS(104) - 0.1, 'pop', -14); q(WS(104) - 0.08, 'ding', -14); q(WS(108) - 0.35, 'whoosh_up', -19);
  // ---- S6 sunyi dan gelap (crickets, click) — jangan lari seorang diri (dun dun DUNNN) — ✓ kawan, ✓ pacer (coach whistle)
  q(S6 - 0.08, 'whoosh_down', -15); q(WS(113) - 0.05, 'crickets:2.4', -22); q(WS(115) - 0.02, 'light_switch', -11);
  q(WS(119) - 0.12, 'pop_lo', -13); q(WS(120) - 0.25, 'dun_dun', -12);
  q(WS(123) - 0.06, 'cling2', -12); q(WS(126) - 0.1, 'boing', -14); q(WS(126) - 0.06, 'twinkle', -15);
  q(WS(131) - 0.15, 'pop', -13); q(WS(131) - 0.02, 'cling5', -13); q(WS(132) + 0.06, 'coach_whistle', -15);
  // ---- S7 YEAY!! dah sampai (cheers): Laman Mahkota Istana Bukit Serene (fanfare), Royal Crown Arch (snap!)
  q(WS(133) - 0.08, 'tada', -7); q(WS(133) - 0.06, 'clap2', -14); q(WS(133), 'sparkle_up', -12); q(WS(133) + 0.12, 'applause', -18);
  q(WS(135) - 0.08, 'whoosh', -16); q(WS(140) - 0.08, 'impact_soft', -15); q(WS(140) - 0.04, 'fanfare', -14);
  q(WS(147) - 0.12, 'harp_gliss', -11); q(WS(148) - 0.02, 'twinkle', -12); q(WS(149) + 0.12, 'shutter', -12);
  q(WS(150) - 0.08, 'chime2', -14); q(WS(150), 'wind_chime', -16);
  // ---- S8 drum roll into 8 km, patah balik (rewind), km blips home, SETTLED!
  q(S8 - 0.05, 'swipe', -15);
  q(WS(157) - 0.05, 'drumroll:' + (WS(159) + 0.2 - (WS(157) - 0.05)).toFixed(2), -14); q(WS(159) + 0.15, 'ding', -13);
  q(WS(160) - 0.06, 'rewind', -13);
  q(WS(168) - 0.06, 'stamp', -9); q(WS(168) - 0.02, 'tada', -8); q(WS(170) - 0.02, 'clap2', -14); q(WS(170), 'sparkle_up', -12);
  // ---- S9 CTA: mana best? (tick-tock), Route Kucing (meow) vs Route Crown, comment, happy outro tune
  q(S9 - 0.1, 'whoosh_long', -15); q(WS(173) - 0.1, 'pop', -14); q(WS(178) - 0.05, 'tick_tock:1.0', -15);
  q(WS(181) - 0.1, 'meow', -14); q(WS(184) - 0.1, 'cling5', -12); q(WS(184) - 0.05, 'twinkle', -14);
  q(WS(185) - 0.12, 'notif', -12); q(WS(188) + 0.1, 'pop', -12); q(WS(188) + 0.13, 'clap2', -16); q(WS(188) + 0.2, 'jingle_end', -9); q(D.endStart - 0.05, 'applause', -22);
  window.CUES = C;
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
    renderCaps(t);
    const cap = $('cap');
    cap.classList.toggle('map', (t >= S3 && t < S6) || (t >= S8 + 2.1 && t < WS(168) - 0.06));   // map scenes: captions below the map
    if (t < HF || (t >= R0 - 0.02 && t < P1 - 0.05)) cap.style.display = 'none';   // the big statement / reveal title say it; no caption in the 2 s pause
  };
  window.READY = document.fonts.ready.then(() => true);
})();
