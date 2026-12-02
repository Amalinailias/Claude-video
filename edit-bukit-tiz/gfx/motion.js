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
  // VIDEO 8 — Route Abang Sado @ Bukit Tiz ("Trail Log" look; voiceover over her trail footage + 3D satellite map)
  // =====================================================================
  const HOOK = D.hook;
  const S1 = D.segments[0].out_out;                // end of the hook ('Route Abang Sado!')
    const NW = D.words.length;
  const T = {};
  const BR = [];                                   // B-roll plan for the compositor: [t0, t1, clip, srcIn, rate]
  const br = (t0, t1, clip, src, rate = 1) => BR.push([+t0.toFixed(3), +t1.toFixed(3), clip, +src.toFixed(3), +rate.toFixed(4)]);
  const brFit = (t0, t1, clip, a, b) => br(t0, t1, clip, a, (b - a) / (t1 - t0));      // play source a..b across the slot
  const center = (html, top, id) => `<div class="abs" style="left:0;right:0;top:${top}px;display:flex;justify-content:center"><div id="${id}" style="position:relative">${html}</div></div>`;
  const WL = k => W(NW - 1 - k);                   // words counted from the end ('ni!' = WL(0))

  // ---------------------------------------------------------------- scene boundaries (output seconds)
  const S2 = W(33) - 0.06, S3 = W(48) - 0.06, S4 = W(72) - 0.06, S5 = W(77) - 0.06, S6 = W(90) - 0.06, S7 = W(107) - 0.06,
    S8 = W(115) - 0.06, S9 = W(136) - 0.06, S10 = W(146) - 0.05, S11 = W(170) - 0.05, S12 = W(195) - 0.05, S13 = W(208) - 0.05,
    P2 = W(221) - 0.06, P3 = W(233) - 0.06, P4 = W(241) - 0.06, S14 = W(254) - 0.06, S14b = W(262) - 0.06, END = D.total + 0.5;
  T.sc = { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, P2, P3, P4, S14, S14b };

  // ---------------------------------------------------------------- B-roll (only clips of the place she is talking about)
  // everything plays at normal speed (no slow motion); *_60 / 5664f = 60 fps proxies (trim offsets: 5672 @28.0 s, 5666 @3.0 s)
  // rate 0 = a still frame (used only where the clip is shorter than the sentence)
  const HA = 0.62, HF = W(6) - 0.06, HC2 = W(17) - 0.06, HC3 = W(22) - 0.12;
  br(0, HA, 'IMG_5667f', 0.17, 1.0);               // HOOK: her trail selfie (4K crop, tighter) — facing the camera (src 16.47)
  br(HA, HF, 'IMG_5667f', 2.45, 1.0);              //   jump cut past the waving to the smiling 3/4 look (src 18.75) — text behind her               // HOOK: her natural selfie in the hut (close-up smile) — text behind her
  const HT = W(15) - 0.04;
  br(HF, HT, 'IMG_5668', 0.15, 1.0);               // trail running ('running tapi baru nak try')
  br(HT, HC2, 'IMG_5660', 1.0, 1.0);               // trail ahead ('trail run.')
  br(HC2, HC3, 'IMG_5666', 5.95, 1.0);             // rocky trail, runner ahead ('Meh I spill route hiking')
  br(HC3, S1, 'IMG_5661', 0.0, 1.0);               // REVEAL on the steep climb: 'Route ABANG SADO!'
  brFit(S3, S4, 'REC_parking', 0.3, 9.6);          // 'jalan terus sampai nampak parking area ... go left' (her 'masuk Bukit Tiz' video)
  br(S4, S5, 'IMG_5675', 10.0, 1.0);               // 'daki lah' — runners going up the trail
  br(S5, S6, 'IMG_5666', 0.4, 1.0);                // the big boulder (penanda aras): starts and ends on the boulder
  br(S7, S8, 'IMG_5672', 18.7, 1.0);               // arriving at the top (Puncak Lunchu)
  brFit(S8, S9, 'IMG_5672', 28.45, 34.35);         // the blue lake from the top (~1.0x)
  const D1 = S10 + 1.15, D2 = D1 + 2.72;
  br(S10, D1, 'IMG_5676_60', 0.0, 0);              // 1: dry ground — still while the step card lands
  br(D1, D2, 'IMG_5676_60', 0.0, 1.0);             //    ... plays at normal speed
  br(D2, S11, 'IMG_5676_60', 2.7, 0);              //    ... still + 'terik' heat graphic
  br(S11, S12, 'IMG_5710', 0.0, 1.0);              // 2: oil-palm area (then her watch in the shade)
  const D3 = S13 - 4.0;
  br(S12, D3, 'IMG_5665_60', 0.0, 0);              // 3: the hut — still while the card slides to step 3
  br(D3, S13, 'IMG_5665_60', 0.0, 1.0);            //    ... plays
  br(S13, P2, 'IMG_5663', 0.0, 1.0);               // pesanan: forest trail
  br(P2, P3, 'IMG_5668', 2.4, 1.0);                // trail run
  br(P3, P4, 'IMG_5675', 4.4, 1.0);                // uphill trail, runner ahead
  br(P4, S14, 'IMG_5660', 3.8, 1.0);               // her shoes on the trail ('don't wear running shoes')
  // CTA: map recap, then the forest canopy on 'Kitorang nak dengar ni!' (client: not her face at the end)
  const CE = WL(3) - 0.06;
  br(CE, Math.min(END, CE + 2.7), 'IMG_5662', 2.45, 1.0);   // ending: looking up at the forest canopy (no faces)
  if (CE + 2.7 < END) br(CE + 2.7, END, 'IMG_5662', 5.1, 0);

  // =====================================================================
  // HOOK
  // =====================================================================
  // H1: one statement that reads as a question, rendered in the 'behind' pass (between the footage and her cut-out)
  add(`<div id="topgB" class="behindonly" style="position:absolute;left:0;right:0;top:0;height:900px;background:linear-gradient(180deg,rgba(6,10,28,.62) 0%,rgba(6,10,28,.42) 45%,rgba(6,10,28,0) 100%)"></div>`);
  add(`<div id="topg" style="position:absolute;left:0;right:0;top:0;height:820px;background:linear-gradient(180deg,rgba(6,10,28,.6) 0%,rgba(6,10,28,.38) 48%,rgba(6,10,28,0) 100%);opacity:0"></div>`);
  add(`<div id="hk1" class="behindonly">
    ${center(`<span class="ke" style="position:relative;font-size:60px" id="h_kor">korang</span>`, 420, 'h_kor_w')}
    ${center(`<span class="kb" style="position:relative;font-size:100px" id="h_baru">BARU NAK TRY</span>`, 482, 'h_baru_w')}
    ${center(`<span class="kb l" style="position:relative;font-size:140px" id="h_trail">TRAIL RUN<span id="h_q" style="display:inline-block;color:#fff">?</span></span>`, 582, 'h_trail_w')}
  </div>`);
  // emotion stickers (front layer, left of her)
  add(`<div id="hk2">
    <div class="stk coral" id="k_putus" style="left:58px;top:1010px"><span class="emo">💔</span>putus cinta</div>
    <div class="stk kraft" id="k_cedok" style="left:92px;top:1120px"><span class="emo">😵</span>tercedok</div>
    <div class="stk lime" id="k_run" style="left:58px;top:1230px"><span class="emo">🏃‍♀️</span>dah lama <i>running</i></div>
    ${center(`<span class="stk dark" style="position:relative" id="k_spill">I spill <span class="emo">🤫</span></span>`, 300, 'k_spill_w')}
    ${center(`<span class="ke" style="position:relative;font-size:84px" id="k_rh">route hiking <span class="emo" style="font-size:66px">🥾</span></span>`, 400, 'k_rh_w')}
    <svg id="k_shk" width="1080" height="1920" style="position:absolute;inset:0;opacity:0"><g stroke="#fff" stroke-width="9" stroke-linecap="round" style="filter:drop-shadow(0 0 4px rgba(0,0,0,.6))">
      ${Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, r0 = 330 + (i % 3) * 16, r1 = r0 + 80 + (i % 4) * 20, cx = 540, cy = 470;
        return `<line x1="${(cx + Math.cos(a) * r0 * 1.25).toFixed(1)}" y1="${(cy + Math.sin(a) * r0 * 0.62).toFixed(1)}" x2="${(cx + Math.cos(a) * r1 * 1.25).toFixed(1)}" y2="${(cy + Math.sin(a) * r1 * 0.62).toFixed(1)}"/>`; }).join('')}</g></svg>
    <div id="k_flash" style="position:absolute;inset:0;background:#fff;opacity:0"></div>
    ${center(`<span class="ke" style="position:relative;font-size:84px" id="k_route">Route</span>`, 330, 'k_route_w')}
    ${center(`<span style="position:relative;display:inline-flex;align-items:center;gap:14px" id="k_sado"><span class="emo" style="font-size:96px" id="k_m1">💪</span><span class="kb l" style="position:relative;font-size:122px">ABANG SADO</span><span class="emo" style="font-size:96px;display:inline-block;transform:scaleX(-1)" id="k_m2">💪</span></span>`, 420, 'k_sado_w')}
    <div class="abs" id="k_bang" style="left:880px;top:330px;font:800 110px/1 'PJS';color:var(--orange);transform:rotate(14deg);text-shadow:0 6px 18px rgba(0,0,0,.35)">!!</div>
  </div>`);

  function renderHook(t) {
    const on = t < S1 + 0.3;
    $('hk1').style.display = on ? '' : 'none'; $('hk2').style.display = on ? '' : 'none';
    if (!on) return;
    const H1OUT = W(17) - 0.1;
    $('topgB').style.opacity = (E.outCubic(P(t, 0, 0.3)) * (1 - E.inCubic(P(t, H1OUT, 0.2)))).toFixed(3);
    // statement lands as one block at the very start (behind her); the '?' bounces on 'trail run'
    ee($('h_kor'), t, 0.0, H1OUT, { dy: 26, blur: 10, din: 0.35, dout: 0.14 });
    pop($('h_baru'), t, 0.05, { from: 1.6, d: 0.38, tout: H1OUT, dout: 0.14 });
    pop($('h_trail'), t, 0.12, { from: 1.8, d: 0.42, rot: -4, tout: H1OUT, dout: 0.14 });
    const pk = bell(P(t, W(15) - 0.06, 0.42));
    $('h_trail').style.transform += ` scale(${(1 + 0.07 * pk).toFixed(4)})`;
    const qb = bell(P(t, W(16) - 0.05, 0.42));
    $('h_q').style.transform = `translateY(${(-34 * qb).toFixed(1)}px) rotate(${(16 * qb).toFixed(1)}deg) scale(${(1 + 0.25 * qb).toFixed(3)})`;
    // emotion stickers, each on its word; they leave together on 'trail run'
    const SOUT = W(15) - 0.05;
    [['k_putus', W(3) - 0.06, -6], ['k_cedok', W(5) - 0.06, 5], ['k_run', W(10) - 0.06, -3]].forEach(([id, t0, r]) => {
      const e = $(id);
      if (pop(e, t, t0, { from: 0.3, d: 0.38, rot: r * 3, tout: SOUT + (id === 'k_run' ? 0.08 : 0), dout: 0.18 })) e.style.transform += ` rotate(${r}deg)`;
    });
    const ce = $('k_cedok');                          // 'tercedok' wobble
    if (t > W(5) && t < SOUT) ce.style.transform += ` rotate(${(7 * Math.sin((t - W(5)) * 16) * Math.exp(-(t - W(5)) * 2.5)).toFixed(2)}deg)`;
    // 'Meh I spill route hiking'
    const R0 = W(22) - 0.06;
    const sp = $('k_spill');
    if (pop(sp, t, W(18) - 0.08, { from: 0.3, d: 0.35, rot: -10, tout: R0, dout: 0.1 })) sp.style.transform += ' rotate(-3deg)';
    ee($('k_rh'), t, W(20) - 0.08, R0, { dy: 22, blur: 8, din: 0.3, dout: 0.1 });
    // REVEAL: 'Route ABANG SADO!' — flash, shock lines, title slams, flexing arms
    $('k_flash').style.opacity = (0.85 * Math.exp(-Math.max(0, t - R0) * 9) * (t >= R0)).toFixed(3);
    const sk = $('k_shk');
    if (show(sk, t >= R0 && t < S1 ? (Math.floor(t * 14) % 3 ? 1 : 0.55) * (1 - E.inCubic(P(t, S1 - 0.25, 0.25))) : 0)) {
      sk.style.transformOrigin = '540px 470px';
      sk.style.transform = `scale(${(0.86 + 0.14 * E.outBack(P(t, R0, 0.3)) + 0.025 * Math.sin(t * 40)).toFixed(4)})`;
    }
    ee($('k_route'), t, R0, S1 - 0.05, { dy: 20, blur: 8, din: 0.3, dout: 0.18 });
    const sd = $('k_sado');
    if (pop(sd, t, W(23) - 0.08, { from: 2.4, d: 0.32, rot: -6, tout: S1 - 0.05, dout: 0.18 })) {
      const fl = bell(P(t, W(24) - 0.04, 0.35));
      sd.style.transform += ` scale(${(1 + 0.08 * fl).toFixed(4)})`;
      const ang = 10 * Math.sin((t - W(23)) * 11);
      $('k_m1').style.transform = `rotate(${(-ang).toFixed(1)}deg) scale(${(1 + 0.25 * fl).toFixed(3)})`;
      $('k_m2').style.transform = `scaleX(-1) rotate(${(-ang).toFixed(1)}deg) scale(${(1 + 0.25 * fl).toFixed(3)})`;
    }
    const bg = $('k_bang');
    if (pop(bg, t, W(24) - 0.04, { from: 0.2, d: 0.3, rot: 30, tout: S1 - 0.05, dout: 0.15 })) bg.style.transform += ` rotate(14deg) translateY(${(-6 * Math.abs(Math.sin(t * 18))).toFixed(1)}px)`;
  }

  // =====================================================================
  // 3D satellite map: her ORIGINAL COROS recording (8.00 km, km markers 1-7 at the COROS positions), redrawn in neon red
  // with a black-blue casing; it starts at the red flag '1' copied from the Abang Sado route (aligned by satellite
  // feature matching) — the same point as the checkpoint on her Google Maps. Used by S1, S9 and the CTA recap.
  // =====================================================================
  const RT = window.ROUTE8;
  const PD = RT.pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  const RCX = 540, RCY = 430;
  const FLAGSVG = `<svg viewBox="0 0 24 24" width="42" height="42"><path d="M6 21V4" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M6.5 4.5h9.5l-2 3.6 2 3.6H6.5z" fill="#fff"/></svg>`;
  add(`<div id="m3">
    <div id="mp" style="width:${RT.w}px;height:${RT.h}px">
      <img src="assets/sat_full.jpg" style="width:${RT.w}px;height:${RT.h}px"><div class="edge"></div>
      <svg width="${RT.w}" height="${RT.h}" viewBox="0 0 ${RT.w} ${RT.h}" style="position:absolute;left:0;top:0;overflow:visible">
        <path id="r8g" class="rline" d="${PD}" stroke="#0A1230" stroke-width="24"/>
        <path id="r8" class="rline" d="${PD}" stroke="#FF2340" stroke-width="12" style="filter:drop-shadow(0 0 10px rgba(255,35,64,.8))"/>
      </svg>
      ${RT.km.map(m => `<div class="km" id="km${m.k}" style="left:${m.x}px;top:${m.y}px;width:58px;height:58px;margin:-29px 0 0 -29px;background:#0A1230;border:5px solid #fff;color:#fff;font:800 30px/48px 'PJS'">${m.k}</div>`).join('')}
      <div class="dot8" id="mdot"></div>
      <div class="flag" id="fStart" style="left:${RT.start[0]}px;top:${RT.start[1]}px">
        <div class="fp" style="padding:10px 20px;font-size:34px;background:#FF2340;color:#fff;border:4px solid #0A1230">START</div>
        <div style="display:flex;align-items:center;gap:8px;margin-top:8px">
          <div style="width:86px;height:86px;border-radius:50%;background:#FF2340;border:6px solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(0,0,0,.45)">${FLAGSVG}</div>
          <div style="font:800 62px/1 'PJS';color:#0A1230;-webkit-text-stroke:8px #fff;paint-order:stroke fill">1</div></div>
      </div>
    </div>
    <div id="fog"></div>
  </div>`);
  const r8 = $('r8'), r8g = $('r8g'), RL = r8.getTotalLength();
  [r8, r8g].forEach(p => { p.style.strokeDasharray = RL; });
  function cam3(tilt, rz, s, cx, cy, sx = 540, sy = 1000) {
    $('mp').style.transform = `translate(${sx}px, ${sy}px) rotateX(${tilt.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${s.toFixed(4)}) translate(${(-cx).toFixed(1)}px, ${(-cy).toFixed(1)}px)`;
    return `rotateZ(${(-rz).toFixed(2)}deg) rotateX(${(-tilt).toFixed(2)}deg) scale(${(1 / s).toFixed(4)})`;   // billboard: flag & km markers face the camera
  }
  function draw8(prog) {
    const off = (RL * (1 - clamp(prog))).toFixed(1);
    r8.style.strokeDashoffset = off; r8g.style.strokeDashoffset = off;
    return r8.getPointAtLength(RL * clamp(prog));
  }
  function kmBadges(bb, t, prog, tAll) {
    RT.km.forEach(m => {
      const e = $('km' + m.k);
      if (!show(e, prog >= m.f - 0.002 ? 1 : 0)) return;
      const a = tAll !== undefined ? E.outBack(P(t, tAll + 0.06 * m.k, 0.3)) : E.outBack(clamp((prog - m.f) * 12));
      e.style.transform = `${bb} scale(${(0.4 + 0.6 * a).toFixed(3)})`;
    });
  }
  const PROG = t => E.inOut(P(t, S1 + 0.35, W(32) + 0.45 - S1 - 0.35));        // route draws until 'approximately 8 km'
  function renderMap(t) {
    const m = $('m3');
    const scene = (t >= S1 - 0.02 && t < S2 + 0.02) ? 1 : (t >= S9 - 0.02 && t < S10 + 0.25) ? 2 : (t >= S14 - 0.02 && t < CE + 0.25) ? 3 : 0;
    if (!scene) { m.style.display = 'none'; return; }
    m.style.display = '';
    const fS = $('fStart'), dot = $('mdot');
    let bb;
    if (scene === 1) {
      m.style.opacity = (E.outCubic(P(t, S1 - 0.02, 0.25)) * (1 - E.inCubic(P(t, S2 - 0.2, 0.22)))).toFixed(3);
      // fly-in: close on START (red flag 1), then out to the whole route while it draws itself
      const a = E.inOut(P(t, S1, 2.8));
      bb = cam3(lerp(24, 50, a), lerp(-20, -8, a), lerp(2.2, 0.92, a), lerp(RT.start[0] - 60, RCX, a), lerp(RT.start[1] + 40, RCY, a), 540, 960);
      const pr = PROG(t), pt = draw8(pr);
      kmBadges(bb, t, pr);
      if (show(dot, pr > 0.002 && pr < 0.995 ? 1 : 0)) { dot.style.left = pt.x.toFixed(1) + 'px'; dot.style.top = pt.y.toFixed(1) + 'px'; dot.style.transform = `${bb} scale(${(1 + 0.12 * Math.sin(t * 20)).toFixed(3)})`; }
    } else {
      // overview (S9 'remember this' + CTA recap): whole route, slow orbit
      show(dot, 0);
      const t0 = scene === 2 ? S9 : S14, t1 = scene === 2 ? S10 : CE;
      m.style.opacity = (E.outCubic(P(t, t0 - 0.02, 0.25)) * (1 - E.inCubic(P(t, t1 - 0.12, 0.2)))).toFixed(3);
      const o = P(t, t0, t1 - t0);
      bb = cam3(lerp(46, 52, o), lerp(-14, 4, o), lerp(0.86, 0.94, o), RCX, RCY, 540, scene === 2 ? 1150 : 1120);
      draw8(1); kmBadges(bb, t, 1, t0);
    }
    if (pop(fS, t, scene === 1 ? S1 + 0.15 : (scene === 2 ? S9 : S14) + 0.2, { from: 0.2, d: 0.4 })) fS.style.transform = `${bb} ${fS.style.transform}`;
  }

  // =====================================================================
  // BODY overlays
  // =====================================================================
  add(`<div id="body8">
    <!-- S1: location -->
    <div class="abs" style="left:60px;top:170px" id="loc_k"><span class="kick"><span class="emo">🧭</span>TRAIL LOG</span></div>
    <div class="abs" style="left:60px;top:250px" id="loc_s"><span class="ke" style="font-size:70px">terletak di</span></div>
    <div class="abs" style="left:60px;top:325px" id="loc_b"><span class="kb l" style="font-size:118px">BUKIT TIZ</span></div>
    <div class="stk white" id="loc_c" style="left:60px;top:470px;font-size:36px"><span class="emo" style="font-size:40px">📍</span>Seri Alam, Johor</div>
    <div class="abs" id="km_c" style="right:60px;top:470px;display:flex;align-items:baseline;gap:8px">
      <span class="kb l" style="font-size:92px" id="km_v">0.0</span><span class="ke" style="font-size:58px">km</span></div>
    <!-- S2: start point on her Google Maps screenshots (wide -> close-up) -->
    <div id="gm" style="position:absolute;inset:0;background:radial-gradient(90% 60% at 50% 55%,#1A2A55 0%,#0A1230 70%)">
      <div id="gmCard" style="position:absolute;left:40px;top:450px;width:1000px;height:1036px;border-radius:34px;overflow:hidden;border:6px solid #0A1230;box-shadow:0 0 0 3px rgba(255,35,64,.85),0 24px 60px rgba(0,0,0,.5);background:#E2F5E8">
        <img id="gmW" src="assets/gmap_wide.png" style="position:absolute;left:0;top:0;width:1206px;height:1250px;transform-origin:0 0">
        <img id="gmC" src="assets/gmap_close.png" style="position:absolute;left:0;top:0;width:1206px;height:790px;transform-origin:0 0;opacity:0">
        <div id="gmRing" style="position:absolute;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;border:6px solid #FF2340;box-shadow:0 0 0 4px #0A1230"></div>
        <div id="gmArea" style="position:absolute;width:440px;height:440px;margin:-220px 0 0 -220px;border-radius:50%;border:6px dashed #FF2340;background:rgba(255,35,64,.14)"></div>
        <div id="gmFlag" style="position:absolute;display:flex;flex-direction:column;align-items:center;transform-origin:50% 100%">
          <div style="display:flex;align-items:center;gap:10px;padding:12px 22px 12px 16px;border-radius:999px;background:#FF2340;color:#fff;border:4px solid #0A1230;font:800 40px/1 'PJS'"><span class="emo" style="font-size:42px">🚩</span>START</div>
          <div style="width:6px;height:70px;background:#0A1230;border-radius:3px"></div></div>
        <div style="position:absolute;right:16px;bottom:12px;padding:5px 12px;border-radius:8px;background:rgba(255,255,255,.85);font:600 20px/1 'PJS';color:#5F6368">Google Maps</div>
      </div>
    </div>
    <!-- S2: start -->
    <div class="abs" style="left:60px;top:170px" id="st_k"><span class="kick"><span class="emo">🚩</span>START</span></div>
    <div class="abs" style="left:60px;top:250px" id="st_s"><span class="ke" style="font-size:66px">berdekatan</span></div>
    <div class="abs" style="left:60px;top:322px" id="st_b"><span class="kb" style="font-size:84px">Bukit Tiz Checkpoint</span></div>
    <div class="stk lime" id="st_any" style="left:70px;top:478px;font-size:36px"><i style="font-size:42px">mana-mana area situ pun boleh</i><span class="emo" style="font-size:42px">👌</span></div>
    <!-- S3: directions card over her 'masuk Bukit Tiz' video -->
    <div class="gl" id="dir" style="top:170px;padding:26px 32px 22px">
      <div style="display:flex;align-items:baseline;gap:14px"><span class="ke" style="font-size:60px">cara</span><span class="kb l" style="font-size:58px;-webkit-text-stroke:0">MASUK</span><span class="emo" style="font-size:46px">🥾</span></div>
      ${[['⬇️', 'Jalan kaki sikit ke bawah'], ['🛕', 'Lepasi temple'], ['🅿️', 'Terus sampai parking area'], ['⬅️', 'Go left, terus daki!']].map((r, i) =>
        `<div class="srow" id="dr${i}" style="padding:10px 0"><span class="n" style="width:56px;height:56px;font-size:28px">${i + 1}</span><span class="t" style="font-size:38px">${r[1]}</span><span class="emo" style="font-size:44px">${r[0]}</span></div>`).join('')}
    </div>
    <!-- S4: daki -->
    ${center(`<span style="position:relative;display:inline-flex;align-items:center;gap:16px" id="dk"><span class="kb l" style="font-size:132px">DAKI!</span><span class="emo" style="font-size:104px">⛰️</span></span>`, 330, 'dk_w')}
    <!-- S5: field note — the boulder -->
    <div class="note" id="nt1" style="left:60px;top:200px;width:720px">
      <div class="nk">FIELD NOTE <span class="emo">📝</span></div>
      <div class="ns">penanda aras</div>
      <div class="nb">BATU BESAR <span class="emo">🪨</span></div>
      <div class="nt">nampak batu ni? korang kena ingat!</div>
      <div class="stamp8" id="nt1s" style="right:-40px;top:-46px">CHECK<b>✓</b>POINT</div>
    </div>
    <!-- S6: many routes -> install GPX -->
    <div id="gpx" style="position:absolute;inset:0;background:radial-gradient(90% 60% at 50% 45%,#1A2A55 0%,#0A1230 70%)">
      <div class="abs" style="left:60px;top:170px" id="gx_k"><span class="kick"><span class="emo">🏞️</span>KE PUNCAK LUNCHU</span></div>
      <div class="abs" style="left:60px;top:250px;display:flex;align-items:baseline;gap:16px" id="gx_t"><span class="ke" style="font-size:80px">banyak</span><span class="kb" style="font-size:96px">ROUTE</span><span class="emo" style="font-size:76px">🔀</span></div>
      <svg id="fork" width="1080" height="900" style="position:absolute;left:0;top:420px;overflow:visible">
        ${[[-330, 80], [-150, -60], [170, -40], [330, 90]].map((d, i) => `<path id="fk${i}" class="rline" d="M540 820 C ${540 + d[0] * 0.2} 640, ${540 + d[0]} ${430 + d[1]}, ${540 + d[0] * 0.55} 130" stroke="rgba(255,255,255,.6)" stroke-width="8" stroke-dasharray="4 22"/>`).join('')}
        <path id="fkL2" class="rline" d="M540 820 C 520 640, 600 420, 540 130" stroke="#0A1230" stroke-width="24"/><path id="fkL" class="rline" d="M540 820 C 520 640, 600 420, 540 130" stroke="#FF2340" stroke-width="13" style="filter:drop-shadow(0 0 12px rgba(255,35,64,.8))"/>
        <circle cx="540" cy="820" r="22" fill="#fff" stroke="#FF8A3D" stroke-width="8"/>
        ${[[-330, 80], [-150, -60], [170, -40], [330, 90]].map((d, i) => `<text id="fq${i}" x="${540 + d[0] * 0.78}" y="${380 + d[1] * 0.6}" text-anchor="middle" font-family="PJS" font-weight="800" font-size="64" fill="rgba(255,255,255,.85)">?</text>`).join('')}
      </svg>
      <div class="flag" id="fkTop" style="left:540px;top:550px"><div class="fp"><span class="emo">🏞️</span>Puncak Lunchu</div><div class="st"></div><div class="bs"></div></div>
      <!-- phone with the GPX route -->
      <div id="phone" style="position:absolute;left:300px;top:640px;width:480px;height:900px;border-radius:64px;background:#0A1230;border:10px solid #1E2A4A;box-shadow:0 30px 80px rgba(0,0,0,.5);overflow:hidden">
        <div style="position:absolute;left:50%;top:16px;width:120px;height:30px;margin-left:-60px;border-radius:16px;background:#000"></div>
        <div style="position:absolute;left:28px;right:28px;top:70px;display:flex;align-items:center;gap:12px;font:800 30px/1 'PJS';color:#fff"><span class="emo" style="font-size:34px">🗺️</span>route_abang_sado<span style="color:var(--lime)">.gpx</span></div>
        <svg width="452" height="${(452 * RT.h / RT.w).toFixed(0)}" viewBox="0 0 ${RT.w} ${RT.h}" style="position:absolute;left:4px;top:240px;overflow:visible"><path id="ph_r2" class="rline" d="${PD}" stroke="#0A1230" stroke-width="40"/><path id="ph_r" class="rline" d="${PD}" stroke="#FF2340" stroke-width="22" style="filter:drop-shadow(0 0 12px rgba(255,35,64,.8))"/></svg>
        <div style="position:absolute;left:28px;right:28px;top:720px;height:14px;border-radius:8px;background:rgba(255,255,255,.15)"><div id="ph_bar" style="width:0;height:100%;border-radius:8px;background:var(--lime)"></div></div>
        <div id="ph_ok" style="position:absolute;left:0;right:0;top:760px;text-align:center;font:800 34px/1 'PJS';color:var(--lime)">✓ Route loaded</div>
      </div>
      <div class="stamp8" id="gx_safe" style="left:700px;top:600px;width:200px;height:200px;font-size:20px;border-width:7px">ROUTE<b style="font-size:46px">SELAMAT</b><span class="emo" style="font-size:40px">🛡️</span></div>
    </div>
    <!-- S7: Puncak Lunchu -->
    <div class="abs" style="left:60px;top:170px" id="pl_k"><span class="kick"><span class="emo">📍</span>LANDMARK BUKIT TIZ</span></div>
    <div class="abs" style="left:60px;top:250px" id="pl_s"><span class="ke" style="font-size:80px">puncak</span></div>
    <div class="abs" style="left:60px;top:330px;display:flex;align-items:center;gap:16px" id="pl_b"><span class="kb l" style="font-size:132px">LUNCHU</span><span class="emo" style="font-size:96px">🏞️</span></div>
    <!-- S8: the lake -->
    <div class="abs" style="left:60px;top:200px;display:flex;align-items:baseline;gap:18px" id="lk_t"><span class="ke" style="font-size:86px">tasik</span><span class="kb" style="font-size:118px;color:#7FF0EA">BIRU</span><span class="emo" style="font-size:84px">💙</span></div>
    <div class="stk dark" id="lk_c" style="left:60px;top:360px;font-size:36px"><span class="emo" style="font-size:40px">☀️</span>tengah hari</div>
    <div class="abs" id="lk_g" style="left:60px;top:460px;width:620px;padding:18px 24px 20px;border-radius:30px;background:rgba(10,18,48,.78);border:1.5px solid rgba(255,255,255,.2)">
      <div style="display:flex;justify-content:space-between;font:800 32px/1 'PJS'"><span>hijau</span><span style="font:italic 400 38px/1 'ISerif'">ke</span><span>biru</span></div>
      <div style="position:relative;margin-top:16px;height:26px;border-radius:14px;background:linear-gradient(90deg,#3FAE6A,#3FD0C9 55%,#2E8BE0)">
        <div id="lk_m" style="position:absolute;top:-9px;left:0;width:44px;height:44px;margin-left:-22px;border-radius:50%;background:#fff;border:6px solid #0A1230;box-shadow:0 4px 12px rgba(0,0,0,.4)"></div></div>
    </div>
    <!-- S9: remember this — 3 highlight tiles -->
    ${center(`<span class="kick" style="position:relative;font-size:32px;padding:14px 26px" id="rm_k"><span class="emo">📍</span>REMEMBER THIS</span>`, 200, 'rm_k_w')}
    ${center(`<span style="position:relative;display:inline-flex;align-items:baseline;gap:16px" id="rm_t"><span class="ke" style="font-size:72px">3 tempat yang</span><span class="kb l" style="font-size:80px">korang lalu</span></span>`, 300, 'rm_t_w')}
    ${[['t1.jpg', '🏜️ Tanah kering'], ['t2.jpg', '🌴 Kawasan sawit'], ['t3.jpg', '🛖 Pondok rehat']].map((x, i) =>
      `<div class="tile" id="tl${i}" style="left:${[45, 390, 735][i]}px;top:${[520, 470, 520][i]}px"><img src="assets/${x[0]}"><div class="tn">${i + 1}</div><div class="tl">${x[1].replace(/^(\S+) /, '<span class="emo">$1</span> ')}</div></div>`).join('')}
    <!-- S10-S12: one persistent step card -->
    <div class="gl" id="stp" style="top:150px;padding:24px 32px 18px">
      <div style="display:flex;align-items:center;justify-content:space-between"><span class="kick" style="background:none;border:none;padding:0"><span class="emo">📍</span>HIGHLIGHT</span><span style="font:800 30px/1 'PJS';color:rgba(255,255,255,.75)" id="stp_n">1 / 3</span></div>
      <div class="prog"><i><b id="pb0"></b></i><i><b id="pb1"></b></i><i><b id="pb2"></b></i></div>
      <div id="sview" style="position:relative;height:236px;overflow:hidden;margin-top:8px">
        <div id="slist" style="position:absolute;left:0;right:0;top:0">
          ${[['🏜️', 'Tanah kering', 'coklat macam desert'], ['🌴', 'Kawasan sawit', 'lebih redup'], ['🛖', 'Pondok kecil', 'untuk berehat']].map((r, i) =>
            `<div class="srow" id="sr${i}" style="height:118px"><span class="n">${i + 1}</span><span class="t">${r[1]}<small>${r[2]}</small></span><span class="emo">${r[0]}</span></div>`).join('')}
        </div>
      </div>
    </div>
    <div id="heat" style="position:absolute;inset:0;background:radial-gradient(80% 55% at 80% 30%,rgba(255,170,60,.42) 0%,rgba(255,120,40,.16) 45%,rgba(255,120,40,0) 75%)">
      <svg id="sunR" width="420" height="420" style="position:absolute;left:640px;top:520px;overflow:visible"><g stroke="#FFD166" stroke-width="12" stroke-linecap="round" opacity=".9">
        ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<line x1="${(210 + Math.cos(a) * 120).toFixed(1)}" y1="${(210 + Math.sin(a) * 120).toFixed(1)}" x2="${(210 + Math.cos(a) * 175).toFixed(1)}" y2="${(210 + Math.sin(a) * 175).toFixed(1)}"/>`; }).join('')}</g></svg>
      <div class="abs emo" id="sun" style="left:770px;top:650px;font-size:160px;line-height:1">☀️</div>
      <div class="abs" id="therm" style="left:690px;top:1000px;display:flex;align-items:center;gap:14px;padding:14px 24px;border-radius:999px;background:rgba(10,18,48,.85);border:1.5px solid rgba(255,255,255,.2)">
        <span class="emo" style="font-size:44px">🌡️</span><div style="width:150px;height:16px;border-radius:9px;background:rgba(255,255,255,.2);overflow:hidden"><div id="thf" style="height:100%;width:0;background:linear-gradient(90deg,#FFD166,#FF6F3D)"></div></div>
        <b style="font:800 36px/1 'PJS';color:#FFB36B">PANAS</b></div>
    </div>
    <div class="chip8" id="c1a" style="left:60px;top:620px"><span class="emo">☀️</span>Tengah hari <b>sangat terik</b></div>
    <div class="chip8" id="c1b" style="left:60px;top:720px"><span class="emo">🌵</span>Tak ada <b>pokok</b></div>
    <div class="chip8" id="c2a" style="left:60px;top:620px"><span class="emo">🐒</span>Banyak <b>monyet</b></div>
    <div class="chip8" id="c2b" style="left:60px;top:720px"><span class="emo">💩</span>Banyak <b>tahi lembu</b></div>
    <div class="chip8" id="c2c" style="left:60px;top:820px"><span class="emo">🌤️</span>Tapi <b>redup</b>, tak terik</div>
    <div class="chip8" id="c3a" style="left:60px;top:620px"><span class="emo">😌</span>Pendaki <b>berehat sekejap</b></div>
    <!-- S13: pesanan checklist -->
    <div class="gl" id="ckl" style="top:150px;padding:24px 30px 28px">
      <div style="display:flex;align-items:baseline;gap:14px"><span class="ke" style="font-size:62px">pesanan</span><span class="kb l" style="font-size:58px;-webkit-text-stroke:0">PENTING</span><span class="emo" style="font-size:48px">✨</span></div>
      ${[['🙏', 'Jaga adab & percakapan'], ['🍫', 'Bawa snack sendiri'], ['🎒', 'Complete hiking gear'], ['👟', 'Running shoes untuk hike']].map((r, i) =>
        `<div class="ck8" id="ck${i}"><span class="emo">${r[0]}</span>${r[1]}<span class="bx" id="ckb${i}">${i === 3 ? '✕' : '✓'}</span></div>`).join('')}
    </div>
    <div class="stk coral" id="slip" style="left:560px;top:820px"><span class="emo">⚠️</span>licin!</div>
    <!-- S14: CTA -->
    <div class="gl" id="poll" style="top:170px;padding:26px 30px 30px">
      <div style="display:flex;align-items:baseline;gap:14px;flex-wrap:wrap"><span class="ke" style="font-size:62px">siapa pernah naik</span><span class="kb l" style="font-size:62px;-webkit-text-stroke:0">BUKIT TIZ?</span></div>
      <div style="display:flex;gap:18px;margin-top:22px">
        <div class="stk white" id="op0" style="position:relative;flex:1;justify-content:center"><span class="emo">🙋</span>Pernah!</div>
        <div class="stk dark" id="op1" style="position:relative;flex:1;justify-content:center"><span class="emo">🙈</span>Belum</div></div>
    </div>
    <div id="cmt" style="position:absolute;left:60px;top:190px;width:860px;display:flex;gap:18px;align-items:flex-start">
      <div style="width:84px;height:84px;border-radius:50%;flex:none;background:linear-gradient(135deg,#FF2340,#D90429);display:flex;align-items:center;justify-content:center;font-size:44px" class="emo">💬</div>
      <div style="padding:22px 28px;border-radius:8px 34px 34px 34px;background:#fff;color:var(--ink);box-shadow:0 14px 34px rgba(0,0,0,.3)">
        <div style="font:800 26px/1 'PJS';color:#1B2A5C;letter-spacing:.06em">KORANG</div>
        <div style="font:700 40px/1.2 'PJS';margin-top:10px">share experience korang kat <span style="color:#FF2340">comment!</span> <span class="emo">⛰️</span></div></div>
    </div>
    <div id="nmt" class="abs" style="left:0;right:0;top:1700px;display:flex;justify-content:center"><div style="display:inline-flex;align-items:center;gap:14px;padding:14px 30px 14px 16px;border-radius:999px;background:#fff;box-shadow:0 12px 30px rgba(0,0,0,.35)">
      <span style="width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#FF2340,#D90429);display:flex;align-items:center;justify-content:center;font-size:30px" class="emo">🏃‍♀️</span>
      <span style="font:800 40px/1 'PJS';color:#0A1230">Amalina Ilias</span></div></div>
  </div>`);
  document.querySelectorAll('.flag').forEach(f => { f.style.marginLeft = (-f.offsetWidth / 2) + 'px'; f.style.marginTop = (-f.offsetHeight) + 'px'; });
  const fkL = $('fkL'), fkL2 = $('fkL2'), FKL = fkL.getTotalLength(); fkL.style.strokeDasharray = FKL; fkL2.style.strokeDasharray = FKL;
  const phR = $('ph_r'), phR2 = $('ph_r2'), PHL = phR.getTotalLength(); [phR, phR2].forEach(p => { p.style.strokeDasharray = PHL; });

  function renderBody(t) {
    renderMap(t);
    const tg = (a, b) => E.outCubic(P(t, a, 0.25)) * (1 - E.inCubic(P(t, b - 0.2, 0.2)));
    $('topg').style.opacity = Math.max(tg(W(17) - 0.12, S1 + 0.05), tg(S4, S5), tg(S7, S9)).toFixed(3);
    if (t < S1 - 0.3) { $('body8').style.display = 'none'; return; }
    $('body8').style.display = '';
    // S1 location + km counter
    const o1 = S2 - 0.12;
    ee($('loc_k'), t, S1 + 0.15, o1, { dy: 16, dout: 0.15 });
    ee($('loc_s'), t, W(25) + 0.05, o1, { dy: 18, blur: 8, dout: 0.15 });
    pop($('loc_b'), t, W(27) - 0.08, { from: 1.8, d: 0.34, rot: -4, tout: o1, dout: 0.15 });
    pop($('loc_c'), t, W(29) - 0.08, { from: 0.4, d: 0.35, tout: o1, dout: 0.15 });
    const kc = $('km_c');
    if (pop(kc, t, S1 + 0.3, { from: 0.6, d: 0.35, tout: o1, dout: 0.15 })) {
      const v = 8 * PROG(t);
      $('km_v').textContent = v.toFixed(1);
      kc.style.transform += ` scale(${(1 + 0.18 * bell(P(t, W(32) + 0.3, 0.35))).toFixed(3)})`;
    }
    // S2 start point on Google Maps: wide view, then the close-up of the checkpoint roundabout
    const gm = $('gm');
    if (show(gm, t >= S2 - 0.2 && t < S3 + 0.05 ? E.outCubic(P(t, S2 - 0.2, 0.25)) * (1 - E.inCubic(P(t, S3 - 0.15, 0.18))) : 0)) {
      const CW = 1000, CH = 1036, xf = E.inOut(P(t, W(39) - 0.15, 0.5));
      const camImg = (el, iw, ih, s, fx, fy) => {               // cover-fit * s, focus point kept on screen, image always covers the card
        const k = Math.max(CW / iw, CH / ih) * s;
        const tx = Math.min(0, Math.max(CW - iw * k, CW / 2 - fx * k)), ty = Math.min(0, Math.max(CH - ih * k, CH * 0.55 - fy * k));
        el.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${k.toFixed(4)})`;
        return [tx, ty, k];
      };
      const [wx, wy, wk] = camImg($('gmW'), 1206, 1250, lerp(1.0, 1.18, E.inOut(P(t, S2, W(39) - S2 + 0.3))), 483, 1191);
      const [cx, cy, ck] = camImg($('gmC'), 1206, 790, lerp(1.0, 1.12, E.inOut(P(t, W(39), S3 - W(39)))), 603, 501);
      $('gmC').style.opacity = xf.toFixed(3); $('gmW').style.opacity = (1 - xf).toFixed(3);
      const px = lerp(wx + 483 * wk, cx + 603 * ck, xf), py = lerp(wy + 1191 * wk, cy + 501 * ck, xf);     // pin tip on screen
      const rg = $('gmRing'); rg.style.left = px.toFixed(1) + 'px'; rg.style.top = (py - 40).toFixed(1) + 'px';
      const ph = ((t - S2) * 1.6) % 1; rg.style.opacity = (1 - ph).toFixed(3); rg.style.transform = `scale(${(0.5 + 1.1 * ph).toFixed(3)})`;
      const fg = $('gmFlag');
      if (pop(fg, t, W(35) - 0.08, { from: 0.2, d: 0.4, rot: -10 })) { fg.style.left = (px - fg.offsetWidth / 2).toFixed(1) + 'px'; fg.style.top = (py - 110 - fg.offsetHeight).toFixed(1) + 'px'; }
      const ar = $('gmArea');
      if (show(ar, t > W(42) - 0.1 ? E.outCubic(P(t, W(42) - 0.1, 0.35)) : 0)) {
        ar.style.left = px.toFixed(1) + 'px'; ar.style.top = (py - 40).toFixed(1) + 'px';
        ar.style.transform = `scale(${(lerp(0.3, 1, E.outBack(P(t, W(42) - 0.1, 0.5))) * (1 + 0.04 * Math.sin(t * 6))).toFixed(4)}) rotate(${(t * 25).toFixed(1)}deg)`;
      }
    }
    const o2 = S3 - 0.12;
    ee($('st_k'), t, S2 + 0.1, o2, { dy: 16, dout: 0.12 });
    ee($('st_s'), t, W(38) - 0.08, o2, { dy: 16, blur: 8, dout: 0.12 });
    pop($('st_b'), t, W(39) - 0.06, { from: 1.5, d: 0.34, tout: o2, dout: 0.12 });
    const sa = $('st_any');
    if (pop(sa, t, W(42) - 0.08, { from: 0.4, d: 0.38, rot: -6, tout: o2, dout: 0.12 })) sa.style.transform += ' rotate(-2deg)';
    // S3 directions card: rows faint until said, then lit
    if (ee($('dir'), t, S3 + 0.05, S4 - 0.12, { dy: 30, dout: 0.12 })) {
      [W(50), W(57), W(61), W(68)].forEach((ti, i) => {
        const r = $('dr' + i), a = E.outExpo(P(t, ti - 0.1, 0.4));
        r.style.opacity = (0.3 + 0.7 * a).toFixed(3); r.classList.toggle('on', t > ti - 0.1);
        r.style.transform = `translateX(${(18 * (1 - a)).toFixed(1)}px) scale(${(1 + 0.04 * bell(P(t, ti - 0.1, 0.35))).toFixed(3)})`;
      });
    }
    // S4 daki
    const dk = $('dk');
    if (pop(dk, t, W(73) - 0.1, { from: 2.2, d: 0.32, rot: -8, tout: S5 - 0.1, dout: 0.12 })) dk.style.transform += ` translateY(${(-10 * Math.abs(Math.sin(t * 9))).toFixed(1)}px)`;
    // S5 field note
    const n1 = $('nt1');
    if (pop(n1, t, W(83) - 0.12, { from: 0.6, d: 0.42, rot: -8, tout: S6 - 0.12, dout: 0.12 })) n1.style.transform += ' rotate(-2.5deg)';
    const ns = $('nt1s');
    if (pop(ns, t, W(87) - 0.08, { from: 2.4, d: 0.28, rot: -40 })) ns.style.transform += ' rotate(12deg)';
    // S6 many routes -> GPX
    const gx = $('gpx');
    if (show(gx, t >= S6 - 0.05 && t < S7 + 0.1 ? clamp(P(t, S6 - 0.05, 0.22)) * (1 - E.inCubic(P(t, S7 - 0.12, 0.2))) : 0)) {
      ee($('gx_k'), t, S6, 1e9, { dy: 16 });
      pop($('gx_t'), t, W(94) - 0.1, { from: 1.5, d: 0.35 });
      const fade = 1 - E.inCubic(P(t, W(99) - 0.1, 0.4));
      [0, 1, 2, 3].forEach(i => {
        const p = $('fk' + i), a = E.outCubic(P(t, W(94) + 0.12 * i, 0.5));
        p.style.opacity = (a * fade).toFixed(3); p.style.strokeDashoffset = (-60 * t).toFixed(1);
        const q = $('fq' + i); q.style.opacity = (E.outBack(P(t, W(95) + 0.12 * i, 0.35)) * fade).toFixed(3);
      });
      fkL.style.strokeDashoffset = fkL2.style.strokeDashoffset = (FKL * (1 - E.inOut(P(t, W(96), 0.8)))).toFixed(1); fkL.style.opacity = fkL2.style.opacity = fade.toFixed(3);
      const ft = $('fkTop');
      pop(ft, t, W(92) - 0.08, { from: 0.3, d: 0.4, tout: W(99) - 0.1, dout: 0.3 });
      const ph = $('phone');
      if (show(ph, t > W(99) - 0.15 ? 1 : 0)) {
        const a = E.outBack(P(t, W(99) - 0.15, 0.5));
        ph.style.transform = `translateY(${((1 - a) * 900).toFixed(1)}px) rotate(${(-6 + 4 * a).toFixed(2)}deg)`;
        const ld = E.inOut(P(t, W(103) - 0.05, W(105) - W(103)));
        $('ph_bar').style.width = (100 * ld).toFixed(1) + '%';
        phR.style.strokeDashoffset = phR2.style.strokeDashoffset = (PHL * (1 - ld)).toFixed(1);
        $('ph_ok').style.opacity = clamp(P(t, W(105), 0.2)).toFixed(3);
      }
      const sf = $('gx_safe');
      if (pop(sf, t, W(106) - 0.08, { from: 2.4, d: 0.3, rot: -40 })) sf.style.transform += ' rotate(10deg)';
    }
    // S7 Puncak Lunchu
    const o7 = S8 - 0.12;
    ee($('pl_k'), t, S7 + 0.05, o7, { dy: 16, dout: 0.12 });
    ee($('pl_s'), t, W(113) - 0.08, o7, { dy: 18, blur: 8, dout: 0.12 });
    pop($('pl_b'), t, W(114) - 0.08, { from: 2.0, d: 0.34, rot: -5, tout: o7, dout: 0.12 });
    // S8 lake
    const o8 = S9 - 0.12;
    pop($('lk_t'), t, W(120) - 0.08, { from: 1.6, d: 0.36, tout: o8, dout: 0.12 });
    pop($('lk_c'), t, W(127) - 0.08, { from: 0.4, d: 0.35, tout: o8, dout: 0.12 });
    if (ee($('lk_g'), t, W(131) - 0.1, o8, { dy: 18, dout: 0.12 })) {
      const x = E.inOut(P(t, W(132) - 0.05, W(135) - W(132) + 0.4));
      $('lk_m').style.left = (lerp(6, 52, x) * 11.4).toFixed(1) + 'px';
    }
    // S9 remember this: 3 tiles
    const o9 = S10 - 0.12;
    pop($('rm_k'), t, W(136) - 0.08, { from: 0.4, d: 0.35, rot: -5, tout: o9, dout: 0.12 });
    ee($('rm_t'), t, W(138) - 0.05, o9, { dy: 16, blur: 8, dout: 0.12 });
    [0, 1, 2].forEach(i => {
      const tl = $('tl' + i), rr = [-5, 2, 6][i];
      if (pop(tl, t, W(142) - 0.1 + 0.3 * i, { from: 0.4, d: 0.42, rot: rr * 3, tout: o9 + 0.04 * i, dout: 0.14 })) tl.style.transform += ` rotate(${rr}deg)`;
    });
    // S10-S12: one persistent step card — the list slides between steps, progress fills, next rows faint until said
    const stp = $('stp');
    if (ee(stp, t, S10, S13 - 0.12, { dy: 30, dout: 0.14 })) {
      const ST = [S10, S11, S12], cur = t < S11 ? 0 : t < S12 ? 1 : 2;
      const sl = cur === 0 ? 0 : lerp(cur - 1, cur, E.inOut(P(t, ST[cur] - 0.05, 0.45)));
      $('slist').style.transform = `translateY(${(-118 * sl).toFixed(1)}px)`;
      $('stp_n').textContent = `${cur + 1} / 3`;
      [0, 1, 2].forEach(i => {
        $('pb' + i).style.width = (100 * E.outCubic(P(t, ST[i], 0.5))).toFixed(1) + '%';
        const r = $('sr' + i); r.classList.toggle('on', t >= ST[i]);
        r.style.opacity = (t >= ST[i] ? 1 : 0.35).toFixed(2);
      });
      stp.style.transform += ` scale(${(1 + 0.025 * (bell(P(t, S11 - 0.05, 0.4)) + bell(P(t, S12 - 0.05, 0.4)))).toFixed(4)})`;
    }
    const ht = $('heat');
    if (show(ht, t >= D2 - 0.1 && t < S11 + 0.05 ? E.outCubic(P(t, D2 - 0.1, 0.4)) * (1 - E.inCubic(P(t, S11 - 0.15, 0.2))) : 0)) {
      $('sunR').style.transformOrigin = '210px 210px'; $('sunR').style.transform = `rotate(${(t * 25).toFixed(1)}deg) scale(${(1 + 0.06 * Math.sin(t * 5)).toFixed(3)})`;
      const su = $('sun'); su.style.transform = `scale(${(E.outBack(P(t, D2, 0.45)) * (1 + 0.05 * Math.sin(t * 5))).toFixed(3)})`;
      pop($('therm'), t, W(164) - 0.1, { from: 0.4, d: 0.35 });
      $('thf').style.width = (100 * E.inOut(P(t, W(164), 0.9))).toFixed(1) + '%';
    }
    [['c1a', W(164), S11], ['c1b', W(167), S11], ['c2a', W(181), S12], ['c2b', W(183), S12], ['c2c', W(190), S12], ['c3a', W(206), S13]].forEach(([id, ti, to]) =>
      pop($(id), t, ti - 0.1, { from: 0.4, d: 0.35, tout: to - 0.12, dout: 0.12 }));
    // S13 pesanan checklist
    const ck = $('ckl');
    if (ee(ck, t, S13 + 0.05, S14 - 0.12, { dy: 30, dout: 0.14 })) {
      [[0, W(213), W(216)], [1, W(223), W(225)], [2, W(234), W(237)], [3, W(243), W(244)]].forEach(([i, ti, tk]) => {
        const r = $('ck' + i), a = E.outExpo(P(t, ti - 0.1, 0.45));
        r.style.opacity = (0.32 + 0.68 * a).toFixed(3); r.style.transform = `translateX(${(16 * (1 - a)).toFixed(1)}px)`;
        const b = $('ckb' + i); b.classList.toggle(i === 3 ? 'no' : 'on', t > tk);
        b.style.transform = `scale(${(1 + 0.4 * bell(P(t, tk, 0.3))).toFixed(3)})`;
        if (i === 3) r.style.background = t > tk ? 'rgba(255,111,111,.22)' : 'rgba(255,255,255,.08)';
      });
      if (t > W(243)) { const x = W(243); $('ck3').style.transform += ` translateX(${(10 * Math.sin((t - x) * 40) * Math.exp(-(t - x) * 5)).toFixed(1)}px)`; }
    }
    const sl8 = $('slip');
    if (pop(sl8, t, W(252) - 0.1, { from: 0.3, d: 0.32, rot: -20, tout: S14 - 0.12, dout: 0.12 })) sl8.style.transform += ` rotate(${(-6 + 4 * Math.sin(t * 10)).toFixed(2)}deg)`;
    // S14 CTA: poll over the map recap, then her face + comment + name
    if (ee($('poll'), t, S14 + 0.05, S14b - 0.1, { dy: 28, dout: 0.12 })) {
      pop($('op0'), t, W(257) - 0.05, { from: 0.5 }); pop($('op1'), t, W(258) - 0.05, { from: 0.5 });
      const hl = t > W(260) ? Math.floor((t - W(260)) * 5) % 2 : -1;
      $('op0').style.boxShadow = hl === 0 ? '0 0 0 6px rgba(255,35,64,.9)' : '0 12px 28px rgba(0,0,0,.28)';
    }
    const cm = $('cmt');
    if (pop(cm, t, W(264) - 0.12, { from: 0.5, d: 0.4, rot: -4 })) cm.style.transform += ` translateY(${(-4 * Math.sin(t * 3)).toFixed(1)}px)`;
    pop($('nmt'), t, WL(0) + 0.15, { from: 0.5 });
  }

  // compositor hints: soft gaussian zooms on cuts (no hard punch-ins), shakes on the hits
  T.fe = { t0: 0, t1: W(17) - 0.06, frame: false, zoom: 1.0, anchor: [540, 960], from: 1.1, d: 0.4 };
  T.bumps = [[W(3) - 0.05, 0.03, 'g'], [W(5) - 0.05, 0.03, 'g'], [W(10) - 0.05, 0.03, 'g'], [W(15) - 0.05, 0.035, 'g'], [W(22) - 0.06, 0.09], [W(24) - 0.04, 0.05]]
    .concat(BR.slice(1).map(b => [b[0], 0.03, 'g']));
  T.shakes = [[W(22) - 0.06, 14, 0.45], [W(24) - 0.04, 18, 0.5], [W(73) - 0.08, 8, 0.3], [W(243), 6, 0.3], [W(252) - 0.05, 8, 0.35]];
  T.broll = BR;
  T.mus = { drop: W(22) - 0.06, build: W(136) - 0.06, r1: W(146) - 0.03, stop: W(208) - 0.04, back: W(209) - 0.06, brk: W(241) - 0.06, cta: W(254) - 0.06, end: D.endStart };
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
      s.style.transform = `scale(${(1 + 0.09 * pk).toFixed(4)}) translateY(${(-6 * pk).toFixed(2)}px)`;
    });
  }
  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g + 2]);
  // ---- HOOK
  q(0.0, 'whoosh_up', -17); q(0.05, 'pop', -13); q(0.12, 'bass_hit', -14);
  q(W(3) - 0.06, 'pop', -12); q(W(4) - 0.02, 'glass', -17);                 // 💔 putus cinta
  q(W(5) - 0.06, 'pop', -12); q(W(5) + 0.02, 'whoosh_down', -16);           // 😵 tercedok
  q(W(10) - 0.08, 'swipe', -15); q(W(10) - 0.05, 'pop', -13);               // 🏃‍♀️ running
  q(W(15) - 0.06, 'shimmer', -16); q(W(16) - 0.04, 'ding', -14);            // TRAIL RUN ?
  q(W(17) - 0.1, 'whoosh', -16); q(W(18) - 0.08, 'pop', -12); q(W(20) - 0.08, 'pop_lo', -15);
  const R0 = W(22) - 0.06;                                                    // REVEAL: Route ABANG SADO!
  q(R0 - 0.42, 'shock_big', -1); q(R0, 'impact', -9); q(R0 + 0.02, 'glitch', -16);
  q(W(23) - 0.08, 'pop', -11); q(W(24) - 0.04, 'boom', -6); q(W(24) - 0.02, 'clap2', -14);
  q(S1 - 0.18, 'whoosh_long', -14);
  // ---- S1/S2 map
  q(W(27) - 0.08, 'pop', -13); q(W(29) - 0.08, 'pop_lo', -15); q(S1 + 0.3, 'counter', -18); q(W(32) + 0.3, 'ding', -13);
  q(S2 - 0.1, 'whoosh', -17); q(W(35) - 0.08, 'stamp_sm', -12); q(W(38) - 0.08, 'pop_lo', -16); q(W(39) - 0.06, 'pop', -14);
  q(W(42) - 0.08, 'pop', -13); q(W(42) - 0.05, 'shimmer', -18);
  // ---- S3 directions, S4 daki, S5 boulder
  q(S3 - 0.05, 'swipe', -15); [W(50), W(57), W(61), W(68)].forEach((x, i) => { q(x - 0.1, 'tick', -14); if (i === 3) q(x - 0.05, 'ding', -17); });
  q(S4 - 0.08, 'whoosh_up', -14); q(W(73) - 0.1, 'impact_soft', -11);
  q(S5 - 0.05, 'whoosh', -17); q(W(83) - 0.12, 'pop', -12); q(W(87) - 0.08, 'stamp', -9);
  // ---- S6 many routes -> GPX
  q(S6 - 0.05, 'whoosh', -16); q(W(92) - 0.08, 'pop_lo', -15); q(W(94) - 0.1, 'pop', -13); [0, 1, 2, 3].forEach(i => q(W(95) + 0.12 * i, 'blip', -19));
  q(W(96), 'whoosh_up', -18); q(W(99) - 0.15, 'whoosh', -15); q(W(102) - 0.05, 'notif', -13); q(W(103) - 0.05, 'counter', -18); q(W(105), 'ding', -15);
  q(W(106) - 0.08, 'stamp', -8); q(W(106) - 0.05, 'shimmer', -17);
  // ---- S7 Puncak Lunchu, S8 lake
  q(S7 - 0.1, 'whoosh_long', -15); q(W(113) - 0.08, 'pop_lo', -15); q(W(114) - 0.08, 'impact_soft', -13); q(W(114) - 0.05, 'shimmer', -15);
  q(W(120) - 0.08, 'pop', -13); q(W(121) - 0.05, 'shimmer', -18); q(W(127) - 0.08, 'pop_lo', -15); q(W(131) - 0.1, 'swipe', -17); q(W(135), 'ding', -17);
  // ---- S9 remember this: 1-2-3 overview
  q(S9 - 0.05, 'whoosh', -15); q(W(136) - 0.08, 'pop', -12);
  [0, 1, 2].forEach(i => q(W(142) - 0.1 + 0.3 * i, 'count' + (i + 1), -8));
  // ---- S10-S12 steps: rising level-up landing on 'pertama' / 'kedua' / the third place
  q(S10 - 0.08, 'whoosh', -19); q(W(147) - 0.22 - 0.02, 'step1', -6);
  q(W(164) - 0.1, 'pop', -15); q(W(167) - 0.1, 'pop', -15);
  q(S11 - 0.08, 'whoosh', -19); q(W(171) - 0.22 - 0.02, 'step2', -6);
  q(W(181) - 0.1, 'pop', -14); q(W(183) - 0.1, 'pop_lo', -14); q(W(190) - 0.1, 'shimmer', -17);
  q(S12 - 0.08, 'whoosh', -19); q(W(196) - 0.22 - 0.02, 'step3', -6); q(W(206) - 0.1, 'pop', -15);
  // ---- S13 pesanan (music stops on 'So,' and comes back on 'make sure')
  q(S13 - 0.02, 'whoosh_down', -15); q(S13 + 0.12, 'pop_lo', -14);
  [W(216), W(225), W(237)].forEach(x => { q(x, 'tick', -13); q(x + 0.03, 'ding', -18); });
  q(W(244), 'stamp_sm', -9); q(W(244) + 0.02, 'pop_lo', -12); q(W(252) - 0.1, 'skid', -15); q(W(252) - 0.05, 'pop', -13);
  // ---- S14 CTA
  q(S14 - 0.1, 'whoosh_long', -15); q(W(257) - 0.05, 'pop', -14); q(W(258) - 0.05, 'pop', -14);
  q(S14b - 0.08, 'whoosh', -16); q(W(264) - 0.12, 'notif', -12); q(WL(3) - 0.08, 'pop_lo', -15);
  q(WL(0) + 0.15, 'pop', -12); q(WL(0) + 0.18, 'clap2', -16); q(D.endStart - 0.05, 'applause', -21);
  window.CUES = C;
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
    renderCaps(t);
    const cap = $('cap');
    cap.classList.toggle('low', t < S1);
    cap.classList.toggle('gm', t >= S2 - 0.05 && t < S3 - 0.05);                  // start point: under the Google Maps card                                          // hook: under the emotion stickers
    if ((t >= W(22) - 0.08 && t < S1) || (t >= S6 - 0.05 && t < W(99) - 0.1)) cap.style.display = 'none';   // the big titles say it
  };
  window.READY = document.fonts.ready.then(() => true);
})();
