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
  // VIDEO 7 — Route Kucing (voiceover over night-run B-roll + route map)
  // =====================================================================
  const HOOK = D.hook;
  const HK_END = D.segments[0].out_out;            // 8.06: end of 'Route Kucing Mengandung.'
  const RT = window.ROUTE, CO = window.COROS;
  const T = {};
  const BR = [];                                   // B-roll plan for the compositor: [t0, t1, clip, srcIn, rate]
  const br = (t0, t1, clip, src, rate = 1) => BR.push([+t0.toFixed(3), +t1.toFixed(3), clip, src, rate]);
  const center = (html, top, id) => `<div class="abs" style="left:0;right:0;top:${top}px;display:flex;justify-content:center"><div id="${id}" style="position:relative">${html}</div></div>`;

  // ---------------------------------------------------------------- HOOK timing
  const H2 = W(5) - 0.08, H3 = W(11) - 0.06, H4 = W(13) - 0.04;
  br(0, H2, 'IMG_5081', 5.25, 0.85);              // selfie ✌️ — text behind her (compose7: T.fe)
  br(H2, H3, 'IMG_5081', 0.2);                     // running under the neon flyover
  T.fe = { t0: 0, t1: H2, frame: false, zoom: 1.22, anchor: [540, 1920], from: 1.34, d: 0.42 };   // full-frame: text behind her, no frame escape
  T.hk = HK_END; T.h3 = H3; T.h4 = H4;

  // H1 / H2 kinetic words
  // H1: one statement-question, rendered in the 'behind' pass so it sits between the frame and her cut-out
  add(`<div id="hk1" class="behindonly">
    ${center(`<span class="ke" style="position:relative;font-size:60px" id="w_run">korang</span>`, 330, 'w_run_w')}
    ${center(`<span class="kb" style="position:relative;font-size:112px;color:#fff" id="w_baru">RUNNER BARU</span>`, 400, 'w_baru_w')}
    ${center(`<span class="kb" style="position:relative;font-size:156px" id="w_jb">KAT JB<span id="qm7" style="display:inline-block;color:#FFD23A">?</span></span>`, 515, 'w_jb_w')}
  </div>`);
  add(`<div id="hk2">
    ${center(`<span class="st7 pink sm" style="position:relative" id="w_spill">I spill <span class="emo">🤫</span></span>`, 250, 'w_spill_w')}
    ${center(`<span class="ke" style="position:relative;font-size:76px" id="w_route">route paling</span>`, 340, 'w_route_w')}
    ${center(`<span class="kb" style="position:relative;font-size:84px" id="w_fam">FAMOUS <span class="emo" style="-webkit-text-stroke:0">🔥</span></span>`, 425, 'w_fam_w')}
  </div>`);

  // H3: night map, the route draws itself with a running cat
  const MS = 1080 / RT.w, MAPTOP = (1920 - RT.h * MS) / 2;
  const PD = RT.pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  add(`<div id="mapS">
    <div class="mw" id="mw" style="width:${RT.w}px;height:${RT.h}px">
      <img src="assets/map.jpg" width="${RT.w}" height="${RT.h}">
      <svg width="${RT.w}" height="${RT.h}" viewBox="0 0 ${RT.w} ${RT.h}" style="position:absolute;left:0;top:0;overflow:visible">
        <path id="rglow" class="rline" d="${PD}" stroke="rgba(200,255,61,.35)" stroke-width="26"/>
        <path id="rpath" class="rline" d="${PD}" stroke="#C8FF3D" stroke-width="11"/>
        <path id="rhi" class="rline" d="" stroke="#FF4FA3" stroke-width="16" style="filter:drop-shadow(0 0 10px rgba(255,79,163,.9))"/>
      </svg>
    </div>
    <div class="vig"></div>
    <div id="mdark" style="position:absolute;inset:0;opacity:0"></div>
    <div id="pins"></div>
    <div class="dot7" id="rdot"><span class="emo">🐱</span></div>
    <div class="osm">© OpenStreetMap contributors</div>
  </div>`);
  add(`<div id="hk3">${center(`<span style="position:relative;display:inline-flex;align-items:baseline;gap:18px" id="w_rk"><span class="ke" style="position:relative;font-size:78px">Route</span><span class="kb" style="position:relative;font-size:74px">KUCING</span><span class="emo" style="font-size:64px">🐱</span></span>`, 190, 'w_rk_w')}</div>`);
  const rp = $('rpath'), rg = $('rglow'), RLEN = rp.getTotalLength();
  [rp, rg].forEach(p => { p.style.strokeDasharray = RLEN; });
  function mapCam(sc, cx, cy) {   // scale + map point that should sit at screen centre
    const s = MS * sc, mw = RT.w * s, mh = RT.h * s;
    let tx = 540 - cx * s, ty = 960 - cy * s;
    tx = mw >= 1080 ? Math.min(0, Math.max(1080 - mw, tx)) : (1080 - mw) / 2;     // keep the map filling the frame
    ty = mh >= 1920 ? Math.min(0, Math.max(1920 - mh, ty)) : (1920 - mh) / 2;
    $('mw').style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
    return (x, y) => [x * s + tx, y * s + ty];
  }
  function drawRoute(prog) {
    const off = (RLEN * (1 - prog)).toFixed(1);
    rp.style.strokeDashoffset = off; rg.style.strokeDashoffset = off;
    return rp.getPointAtLength(RLEN * clamp(prog, 0, 1));
  }

  // H4: two versions — Route Kucing (traced map route) VS Route Kucing Mengandung (COROS outline)
  const CW = 470, CHh = 620, PAD = 44;
  const xs = RT.pts.map(p => p[0]), ys = RT.pts.map(p => p[1]);
  const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys);
  const ks = Math.min((CW - 2 * PAD) / (bx1 - bx0), (CHh - 2 * PAD) / (by1 - by0));
  const ox = (CW - (bx1 - bx0) * ks) / 2 - bx0 * ks, oy = (CHh - (by1 - by0) * ks) / 2 - by0 * ks;
  const PD2 = RT.pts.map((p, i) => (i ? 'L' : 'M') + (p[0] * ks + ox).toFixed(1) + ' ' + (p[1] * ks + oy).toFixed(1)).join(' ');
  const kc = Math.min((CW - 2 * PAD) / CO.w, (CHh - 2 * PAD) / CO.h), cw = CO.w * kc, chh = CO.h * kc, cx0 = (CW - cw) / 2, cy0 = (CHh - chh) / 2;
  add(`<div id="vsS">
    ${center(`<span class="st7 sm" style="position:relative" id="w_2v">2 version <span class="emo">✌️</span></span>`, 300, 'w_2v_w')}
    <div class="cc" id="cardA" style="left:45px">
      <svg width="${CW}" height="${CHh}" style="position:absolute;left:0;top:0;overflow:visible">
        <path id="pA" class="rline" d="${PD2}" stroke="#C8FF3D" stroke-width="9" style="filter:drop-shadow(0 0 10px rgba(200,255,61,.8))"/></svg>
      <div class="lab">Route Kucing <span class="emo">🐱</span><small>11 km</small></div>
    </div>
    <div class="cc" id="cardB" style="left:565px">
      <img class="cline" id="pB" src="assets/coros_pink.png" style="left:${cx0.toFixed(1)}px;top:${cy0.toFixed(1)}px;width:${cw.toFixed(1)}px;height:${chh.toFixed(1)}px;filter:drop-shadow(0 0 10px rgba(255,79,163,.85))">
      <div class="ring7" id="belly" style="left:${(cx0 + (CO.belly[0] - CO.belly_r) * kc).toFixed(1)}px;top:${(cy0 + (CO.belly[1] - CO.belly_r) * kc).toFixed(1)}px;width:${(2 * CO.belly_r * kc).toFixed(1)}px;height:${(2 * CO.belly_r * kc).toFixed(1)}px"></div>
      <div class="abs emo" id="preg" style="left:${(cx0 + CO.belly[0] * kc - 60).toFixed(1)}px;top:${(cy0 + CO.belly[1] * kc - 40).toFixed(1)}px;font-size:80px">🤰</div>
      <div class="lab">Route Kucing<br>Mengandung <span class="emo">🤰</span><small>11 km</small></div>
    </div>
    <div class="abs" id="vsb" style="left:480px;top:700px;width:120px;height:120px;border-radius:50%;background:#FFD23A;display:flex;align-items:center;justify-content:center;
      font:800 54px/1 'PJS';color:#0B1020;box-shadow:0 0 0 8px rgba(11,16,32,.9),0 12px 30px rgba(0,0,0,.5)">VS</div>
  </div>`);
  const pA = $('pA'), LA = pA.getTotalLength(); pA.style.strokeDasharray = LA;

  function renderHook(t) {
    const on = t < HK_END + 0.35;
    $('hk1').style.display = on ? '' : 'none'; $('hk2').style.display = on ? '' : 'none'; $('hk3').style.display = on ? '' : 'none';
    // H1
    // H1 statement lands as one block (behind her), the '?' bounces on 'JB?'
    ee($('w_run'), t, 0.0, H2 - 0.1, { dy: 30, blur: 10, din: 0.35, dout: 0.12 });
    pop($('w_baru'), t, 0.06, { from: 1.7, d: 0.38, tout: H2 - 0.1, dout: 0.12 });
    pop($('w_jb'), t, 0.14, { from: 1.9, d: 0.4, rot: -4, tout: H2 - 0.1, dout: 0.12 });
    const qb = bell(P(t, W(4) - 0.05, 0.4));
    $('qm7').style.transform = `translateY(${(-40 * qb).toFixed(1)}px) rotate(${(16 * qb).toFixed(1)}deg) scale(${(1 + 0.25 * qb).toFixed(3)})`;
    // H2
    const sp = $('w_spill');
    if (pop(sp, t, W(7) - 0.08, { from: 0.3, d: 0.35, rot: -10, tout: H3 - 0.08, dout: 0.1 })) sp.style.transform += ` rotate(-4deg)`;
    pop($('w_route'), t, W(8) - 0.06, { from: 1.8, d: 0.3, tout: H3 - 0.08, dout: 0.1 });
    const fm = $('w_fam');
    if (pop(fm, t, W(10) - 0.08, { from: 2.4, d: 0.32, rot: -8, tout: H3 - 0.08, dout: 0.1 })) fm.style.transform += ` scale(${(1 + 0.04 * Math.sin(t * 14)).toFixed(4)})`;
    // H3: map + drawing
    const rk = $('w_rk');
    if (pop(rk, t, W(12) - 0.1, { from: 2.6, d: 0.32, rot: -8, tout: H4 - 0.05, dout: 0.15 })) rk.style.transform += ` rotate(${(2 * Math.sin(t * 8)).toFixed(2)}deg)`;
    // H4: versus
    const vs = $('vsS');
    if (show(vs, t >= H4 - 0.05 && t < HK_END + 0.3 ? 1 - E.inCubic(P(t, HK_END - 0.05, 0.3)) : 0)) {
      const st = $('w_2v');
      if (pop(st, t, W(16) - 0.08, { from: 0.4, d: 0.35, rot: -6 })) st.style.transform += ` rotate(-3deg)`;
      const cA = $('cardA'), cB = $('cardB');
      if (pop(cA, t, W(18) - 0.12, { from: 0.6, d: 0.42, rot: -6 })) cA.style.transform += ` rotate(-2deg)`;
      pA.style.strokeDashoffset = (LA * (1 - E.inOut(P(t, W(18) - 0.05, 0.6)))).toFixed(1);
      const vb = $('vsb');
      if (pop(vb, t, W(20) - 0.06, { from: 2.6, d: 0.3, rot: -30 })) vb.style.transform += ` rotate(${(6 * Math.sin(t * 10)).toFixed(2)}deg)`;
      if (pop(cB, t, W(22) - 0.12, { from: 0.6, d: 0.42, rot: 6 })) cB.style.transform += ` rotate(2deg)`;
      $('pB').style.clipPath = `circle(${(75 * E.outCubic(P(t, W(22) - 0.05, 0.6))).toFixed(1)}% at 50% 45%)`;
      const bl = $('belly'), gp = P(t, W(24) - 0.05, 0.3);
      if (show(bl, gp > 0 ? 1 : 0)) { const pu = 1 + 0.1 * Math.sin((t - W(24)) * 12); bl.style.transform = `scale(${(lerp(1.8, 1, E.outBack(gp)) * pu).toFixed(4)})`; }
      const pg = $('preg');
      if (pop(pg, t, W(24) + 0.05, { from: 0.2, d: 0.4, rot: -20 })) pg.style.transform += ` translateY(${(-6 * Math.abs(Math.sin(t * 6))).toFixed(1)}px)`;
    }
  }

  // ---------------------------------------------------------------- BODY (after the hook)
  // scene boundaries (output seconds) — every cut lands just before the spoken word that starts the scene
  const S1 = HK_END, S2 = W(43) - 0.06, S3 = W(49) - 0.06, S4 = W(65) - 0.08, S5 = W(80) - 0.06, S5h = W(87) - 0.06,
    S5h2 = W(90) - 0.06, S5h3 = W(97) - 0.06, S6 = W(107) - 0.06, S7 = W(115) - 0.06, S7b = W(130) - 0.08, S7c = W(138) - 0.06,
    S7d = W(148) - 0.06, S8 = W(155) - 0.06, S9 = W(173) - 0.06, S10 = W(195) - 0.06, S11 = W(207) - 0.06, SEND = D.total + 1;
  // B-roll (clip, source second) per scene; map / title scenes have no footage under them
  br(S1, W(36) - 0.1, 'IMG_5090', 0.0);           // runners on the road
  br(W(36) - 0.1, S2, 'IMG_5086', 0.2);            // uphill with palm trees ('jalan berbukit')
  br(S3, S4, 'IMG_5074', 0.3);                     // the group gathering at the start
  br(S5h, S5h2, 'IMG_5086', 4.6);                  // hill 1: uphill, palm trees
  br(S5h2, S5h3, 'IMG_5110', 2.6);                 // hill 2: lit trees at the gate
  br(S5h3, W(102) - 0.06, 'IMG_5095', 2.0);        // hill 3: long slope
  br(W(102) - 0.06, S6, 'IMG_5096', 2.0);          // hill 3 towards KPJ
  br(S6, S7, 'IMG_5089', 12.2);                    // trauma selfie 😵‍💫
  // Route Kucing descent: no footage exists -> map only (S7 .. S8)
  br(S8, W(165) - 0.1, 'IMG_5099', 4.2);           // Route Kucing Mengandung descent (her footage)
  br(W(165) - 0.1, S9, 'IMG_5100', 0.3);           // ... down and back towards the start
  br(S9, W(178) - 0.1, 'IMG_5074', 5.5);           // vests & blinkers
  br(W(178) - 0.1, W(182) - 0.1, 'IMG_5091', 1.0); // traffic from the overpass
  br(W(182) - 0.1, W(186) - 0.1, 'IMG_5083', 6.0); // road with bollards
  br(W(186) - 0.1, S10, 'IMG_5085', 10.0);         // watch: personal best
  br(S10, S11, 'IMG_5089', 14.4);                  // tired selfie
  br(S11, SEND, 'IMG_5081', 5.0);                  // ✌️ selfie to the end
  T.sc = { S1, S2, S3, S4, S5, S5h, S5h2, S5h3, S6, S7, S7b, S7c, S7d, S8, S9, S10, S11 };

  // ---- route helpers (km along the traced route)
  const kmIdx = km => { const f = clamp(km / RT.km, 0, 1); let i = RT.frac.findIndex(v => v >= f); return i < 0 ? RT.pts.length - 1 : i; };
  const ptKm = km => RT.pts[kmIdx(km)];
  const LM = { A: [0.03, '📍', 'Dataran JB'], B: [0.9, '🏥', 'HSA'], C: [1.6, '🦁', 'Zoo Johor'], D: [2.25, '🏛️', 'Pejabat Istana'],
    E: [7.4, '🌳', 'Hutan Bandar'], F: [9.0, '🏥', 'KPJ'] };
  const HILL = [1.53, 2.25, 7.6];
  $('pins').innerHTML = Object.keys(LM).map(k => `<div class="pin7" id="pin${k}"><span class="emo">${LM[k][1]}</span>${LM[k][2]}</div>`).join('') +
    HILL.map((k, i) => `<div class="mtn" id="mtn${i}">${i + 1}</div>`).join('') +
    `<div class="pin7" id="pin2k" style="background:#FF4FA3;color:#fff"><span class="emo">⬇️</span>±2 km lepas KPJ</div>`;
  // pink highlight: the descent after KPJ (km 9.0 -> end)
  const i9 = kmIdx(9.0);
  $('rhi').setAttribute('d', RT.pts.slice(i9).map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' '));
  const rhi = $('rhi'), RHL = rhi.getTotalLength(); rhi.style.strokeDasharray = RHL; rhi.style.strokeDashoffset = RHL;

  function pinAt(id, cam, km, t, tin, tout, dy = -30) {
    const el = $(id), [x, y] = ptKm(km), [sx, sy] = cam(x, y);
    if (!pop(el, t, tin, { from: 0.3, d: 0.4, tout, dout: 0.2 })) return;
    el.style.left = (sx - el.offsetWidth / 2).toFixed(1) + 'px'; el.style.top = (sy - el.offsetHeight + dy).toFixed(1) + 'px';
  }
  function dotAt(cam, pt, t) {
    const [sx, sy] = cam(pt.x, pt.y), dt = $('rdot');
    dt.style.display = ''; dt.style.boxShadow = ''; dt.style.left = sx.toFixed(1) + 'px'; dt.style.top = sy.toFixed(1) + 'px';
    dt.style.transform = `scale(${(1 + 0.12 * Math.sin(t * 30)).toFixed(3)})`;
  }
  const hidePins = () => { $('pins').querySelectorAll('.pin7,.mtn').forEach(e => { e.style.display = 'none'; }); };
  const camCtr = km => { const [x, y] = ptKm(km); return [x, y]; };

  // ---- the map scenes (hook reveal, HSA -> Zoo, the 3 hills, the descent)
  function renderMap(t) {
    const mS = $('mapS');
    const scene = (t >= H3 - 0.02 && t < H4 + 0.25) ? 1 : (t >= S4 - 0.02 && t < S5h + 0.2) ? 2 : (t >= S7 - 0.02 && t < S8 + 0.2) ? 4 : 0;
    if (!scene) { mS.style.display = 'none'; return; }
    mS.style.display = ''; hidePins(); $('mdark').style.opacity = '0';
    rhi.style.strokeDashoffset = RHL; $('rpath').style.opacity = '1';
    if (scene === 1) {                                         // hook: reveal
      const a = E.outCubic(P(t, H3, 0.9));
      const cam = mapCam(lerp(1.55, 1.0, E.inOut(P(t, H3, 0.85))), lerp(330, 640, a), lerp(1060, 670, a));
      dotAt(cam, drawRoute(E.inOut(P(t, H3 + 0.05, 0.75))), t);
      mS.style.opacity = (1 - E.inCubic(P(t, H4 - 0.05, 0.25))).toFixed(3);
      return;
    }
    if (scene === 2) {                                         // start -> HSA -> Zoo, then the whole route + 3 hills
      const inn = E.outCubic(P(t, S4 - 0.02, 0.3));
      mS.style.opacity = (inn * (1 - E.inCubic(P(t, S5h - 0.12, 0.25)))).toFixed(3);
      let km, sc, cx, cy;
      if (t < S5) {
        km = lerp(0.02, 1.75, E.inOut(P(t, S4 + 0.3, W(79) - S4)));
        const [x, y] = camCtr(km); sc = 2.1; cx = x; cy = y + 40;
      } else {
        const z = E.inOut(P(t, S5, 0.9));
        km = lerp(1.75, RT.km, E.inOut(P(t, S5 + 0.05, 0.95)));
        const [x, y] = camCtr(1.75); sc = lerp(2.1, 1.02, z); cx = lerp(x, 640, z); cy = lerp(y + 40, 690, z);
      }
      const cam = mapCam(sc, cx, cy);
      const pt = drawRoute(km / RT.km); dotAt(cam, pt, t);
      const pinOut = S5 + 0.5;
      pinAt('pinA', cam, LM.A[0], t, S4 + 0.1, pinOut);
      pinAt('pinB', cam, LM.B[0], t, W(72) - 0.12, pinOut);
      pinAt('pinC', cam, LM.C[0], t, W(78) - 0.12, pinOut);
      HILL.forEach((k, i) => {
        const el = $('mtn' + i), [x, y] = ptKm(k), [sx, sy] = cam(x, y);
        if (pop(el, t, W(84) - 0.15 + 0.12 * i, { from: 0.2, d: 0.35, rot: -20 })) { el.style.left = sx.toFixed(1) + 'px'; el.style.top = sy.toFixed(1) + 'px'; }
      });
      return;
    }
    // scene 4: Route Kucing descent (no footage exists): ~2 km after KPJ in pink, then 'laluan gelap' —
    // lights go out and a flashlight follows the cat down the dark stretch; blinkers flash on the cat
    mS.style.opacity = (E.outCubic(P(t, S7 - 0.02, 0.3)) * (1 - E.inCubic(P(t, S8 - 0.12, 0.25)))).toFixed(3);
    const z = E.inOut(P(t, S7, 0.8)), z2 = E.inOut(P(t, S7b - 0.25, 0.9));
    const hp = E.inOut(P(t, W(122) - 0.1, W(127) - W(122) + 0.4));
    const hp2 = E.inOut(P(t, S7b, S8 - S7b - 0.4));
    const hpt = rhi.getPointAtLength(RHL * (t < S7b ? hp : hp2));
    const cam = mapCam(lerp(lerp(1.02, 1.75, z), 2.5, z2), lerp(lerp(640, 330, z), hpt.x, z2), lerp(lerp(690, 860, z), hpt.y, z2));
    drawRoute(1); $('rpath').style.opacity = '0.45';
    rhi.style.strokeDashoffset = (RHL * (1 - hp)).toFixed(1);
    dotAt(cam, hpt, t);
    pinAt('pinF', cam, LM.F[0], t, S7 + 0.25, S7b - 0.1);
    pinAt('pinA', cam, LM.A[0], t, S7 + 0.45, S7b - 0.1);
    const lab = $('pin2k'), [mx, my] = ptKm(10.0), [sx, sy] = cam(mx, my);
    if (pop(lab, t, W(126) - 0.1, { from: 0.3, d: 0.4, tout: S7b - 0.1, dout: 0.15 })) { lab.style.left = (sx + 40).toFixed(1) + 'px'; lab.style.top = (sy - 40).toFixed(1) + 'px'; }
    const dk = clamp(P(t, S7b - 0.05, 0.5)), [fx, fy] = cam(hpt.x, hpt.y), md = $('mdark');
    md.style.opacity = dk.toFixed(3);
    md.style.background = `radial-gradient(circle at ${fx.toFixed(0)}px ${(fy - 30).toFixed(0)}px, rgba(255,236,190,.16) 0, rgba(255,236,190,.05) 120px, rgba(3,5,12,.9) 330px)`;
    if (t > W(150) - 0.1) {
      const on = Math.floor(t * 4) % 2;
      $('rdot').style.boxShadow = on ? '0 0 0 10px rgba(255,40,60,.75), 0 0 46px rgba(255,40,60,.95)' : '0 0 0 8px rgba(200,255,61,.45), 0 0 30px rgba(200,255,61,.9)';
    }
  }

  // ---- overlays for the B-roll / title scenes
  const SHL = 20;
  const shockL = Array.from({ length: SHL }, (_, i) => {
    const a = (i / SHL) * Math.PI * 2, r0 = 250 + (i % 3) * 14, r1 = r0 + 90 + (i % 4) * 22, cx = 540, cy = 760;
    return `<line x1="${(cx + Math.cos(a) * r0).toFixed(1)}" y1="${(cy + Math.sin(a) * r0).toFixed(1)}" x2="${(cx + Math.cos(a) * r1).toFixed(1)}" y2="${(cy + Math.sin(a) * r1).toFixed(1)}"/>`;
  }).join('');
  add(`<div id="body7">
    <div class="chip7" id="c_end" style="left:60px;top:230px"><span class="emo">🏃‍♀️</span><b>Endurance</b><i>LSD</i></div>
    <div class="chip7" id="c_bkt" style="left:60px;top:335px"><span class="emo">⛰️</span>Jalan <b>berbukit</b></div>
    <div class="chip7" id="c_trl" style="left:60px;top:440px"><span class="emo">💪</span>Skill <b>trail</b></div>

    <div id="s2" style="position:absolute;inset:0;background:radial-gradient(90% 70% at 50% 45%,#1B2547 0%,#0B1020 70%)">
      ${center(`<span class="ke" style="position:relative;font-size:84px">both are</span>`, 260, 's2a')}
      <svg id="s2A" width="${CW}" height="${CHh}" style="position:absolute;left:45px;top:420px;overflow:visible;transform:scale(.8);transform-origin:50% 0">
        <path class="rline" d="${PD2}" stroke="#C8FF3D" stroke-width="10" style="filter:drop-shadow(0 0 10px rgba(200,255,61,.8))"/></svg>
      <img id="s2B" src="assets/coros_pink.png" style="position:absolute;left:${(565 + cx0 * 0.8 + CW * 0.1).toFixed(0)}px;top:${(420 + cy0 * 0.8).toFixed(0)}px;width:${(cw * 0.8).toFixed(0)}px;height:${(chh * 0.8).toFixed(0)}px;filter:drop-shadow(0 0 10px rgba(255,79,163,.85))">
      <div class="kb" id="s2kA" style="left:105px;top:960px;font-size:88px">0 km</div>
      <div class="kb" id="s2kB" style="left:625px;top:960px;font-size:88px;color:#FF4FA3">0 km</div>
      ${center(`<span class="ke" style="position:relative;font-size:72px">laluan <span style="color:#FFD23A">berbeza</span></span>`, 1110, 's2c')}
    </div>

    ${center(`<span class="st7" style="position:relative" id="w_start"><span class="emo">📍</span>START</span>`, 240, 'w_start_w')}
    ${center(`<span class="ke" style="position:relative;font-size:100px" id="w_dat">Dataran JB</span>`, 335, 'w_dat_w')}
    ${center(`<span class="chip7" style="position:relative;font-size:34px" id="w_any"><i style="font-size:40px">atau mana-mana area situ</i><span class="emo">👌</span></span>`, 470, 'w_any_w')}

    ${center(`<span style="position:relative;display:inline-flex;align-items:baseline;gap:16px" id="w_3b"><span class="kb" style="position:relative;font-size:96px;color:#FFD23A">3</span><span class="ke" style="position:relative;font-size:92px">bukit</span><span class="emo" style="font-size:70px">⛰️⛰️⛰️</span></span>`, 180, 'w_3b_w')}

    <div id="mini"><div id="miniw" style="position:absolute;left:0;top:0;width:${RT.w}px;height:${RT.h}px;transform-origin:0 0">
      <img src="assets/map.jpg" width="${RT.w}" height="${RT.h}">
      <svg width="${RT.w}" height="${RT.h}" style="position:absolute;left:0;top:0"><path class="rline" d="${PD}" stroke="#C8FF3D" stroke-width="16"/></svg></div>
      <div class="dot7" id="minid" style="width:40px;height:40px;margin:-20px 0 0 -20px;font-size:24px"><span class="emo">🐱</span></div></div>
    <div class="chip7" id="h1c" style="left:60px;top:200px"><span class="emo">⛰️</span><b>1</b> Bukit sebelah Zoo</div>
    <div class="chip7" id="h1s" style="left:60px;top:300px;font-size:32px;padding:10px 20px"><i style="font-size:36px">paling curam</i><b>7.8%</b></div>
    <div class="chip7" id="h2c" style="left:60px;top:200px"><span class="emo">⛰️</span><b>2</b> Bukit Pejabat Istana</div>
    <div class="chip7" id="h3c" style="left:60px;top:200px"><span class="emo">⛰️</span><b>3</b> Bukit Hutan Bandar</div>
    <div class="chip7" id="h3s" style="left:60px;top:300px;font-size:32px;padding:10px 20px"><span class="emo" style="font-size:34px">➡️</span>KPJ Abdul Samad · <b>49 m</b></div>

    <div id="redv" style="position:absolute;inset:0;background:radial-gradient(75% 60% at 50% 45%,rgba(255,40,60,0) 45%,rgba(255,40,60,.55) 100%);opacity:0"></div>
    <svg id="shk7" width="1080" height="1920" style="position:absolute;inset:0;opacity:0"><g stroke="#fff" stroke-width="10" stroke-linecap="round" style="filter:drop-shadow(0 0 4px rgba(0,0,0,.8))">${shockL}</g></svg>
    ${center(`<span style="position:relative;display:inline-flex;align-items:baseline;gap:16px" id="w_ss"><span class="ke" style="position:relative;font-size:100px">susah</span><span class="kb" style="position:relative;font-size:104px;color:#FF4FA3">GILA</span><span class="emo" style="font-size:84px">😵‍💫</span></span>`, 230, 'w_ss_w')}
    <div class="abs emo" id="sw7a" style="left:250px;top:560px;font-size:80px">💦</div>
    <div class="abs emo" id="sw7b" style="left:760px;top:520px;font-size:66px">💦</div>

    <div id="dark7" style="position:absolute;inset:0;background:radial-gradient(45% 35% at 50% 60%,rgba(0,0,0,0) 30%,rgba(0,0,0,.82) 100%);opacity:0"></div>
    <div class="chip7" id="c_rk" style="left:60px;top:190px"><span class="emo">🐱</span>Route <b>Kucing</b><i>turun</i></div>
    <div class="chip7" id="c_gel" style="left:60px;top:230px"><span class="emo">⚠️</span>Laluan <b>gelap</b></div>
    <div class="chip7" id="c_sor" style="left:60px;top:230px"><span class="emo">🙅‍♀️</span>Jangan lari <b>sorang-sorang</b></div>
    <div class="chip7" id="c_bli" style="left:60px;top:230px"><span class="emo" id="blk">🔴</span>Tak pakai <b>blinkers</b> = bahaya</div>

    <div id="s8" style="position:absolute;left:0;right:0;top:0;height:820px;background:linear-gradient(180deg,rgba(11,16,32,.9) 0%,rgba(11,16,32,.7) 62%,rgba(11,16,32,0) 100%)">
      ${center(`<span style="position:relative;display:inline-flex;align-items:baseline;gap:14px" id="s8t"><span class="ke" style="position:relative;font-size:64px">Route</span><span class="kb" style="position:relative;font-size:56px;color:#FF4FA3">KUCING MENGANDUNG</span><span class="emo" style="font-size:52px">🤰</span></span>`, 170, 's8t_w')}
      <img id="s8img" src="assets/coros_pink.png" style="position:absolute;left:60px;top:275px;width:${(CO.w * 0.32).toFixed(0)}px;height:${(CO.h * 0.32).toFixed(0)}px;filter:drop-shadow(0 0 12px rgba(255,79,163,.9))">
      <div class="chip7" id="s8a" style="left:380px;top:290px"><span class="emo">✅</span>Lebih <b>selamat</b></div>
      <div class="chip7" id="s8b" style="left:380px;top:385px"><span class="emo">⬇️</span>Turun bukit <b>±1 km</b></div>
      <div class="chip7" id="s8c" style="left:380px;top:480px"><span class="emo">↩️</span>Terus balik ke <b>start</b></div>
    </div>

    <div class="wc dk" id="ckl" style="top:170px;padding:26px 30px 28px">
      <div style="display:flex;align-items:baseline;gap:14px"><span class="ke" style="position:relative;font-size:62px">pesanan</span><span class="kb" style="position:relative;font-size:56px;-webkit-text-stroke:0">PENTING</span><span class="emo" style="font-size:48px">✨</span></div>
      ${[['🔴', 'Pakai blinkers'], ['🚦', 'Jangan kacau lalu lintas'], ['🚗', 'Bagi laluan kepada kereta'], ['⏱️', 'Tak perlu kejar PB sampai bahaya']].map((r, i) =>
        `<div class="ck7" id="ck${i}"><span class="emo">${r[0]}</span>${r[1]}<span class="bx" id="ckb${i}">✓</span></div>`).join('')}
    </div>

    <div class="wc dk" id="poll" style="top:170px;padding:26px 30px 30px">
      <div style="display:flex;align-items:baseline;gap:14px;flex-wrap:wrap"><span class="ke" style="position:relative;font-size:60px">bukit mana paling</span><span class="kb" style="position:relative;font-size:60px;color:#FF4FA3;-webkit-text-stroke:0">TRAUMA?</span><span class="emo" style="font-size:52px">😵‍💫</span></div>
      ${[['Bukit sebelah Zoo', '🦁'], ['Bukit Pejabat Istana', '🏛️'], ['Bukit Hutan Bandar', '🌳']].map((o, i) =>
        `<div class="opt7" id="op${i}"><span class="n">${i + 1}</span>${o[0]}<span class="emo" style="margin-left:auto;font-size:44px">${o[1]}</span></div>`).join('')}
    </div>

    ${center(`<span class="st7 sm" style="position:relative;background:#fff" id="w_cm"><span class="emo">💬</span>comment kat bawah, runners!</span>`, 250, 'w_cm_w')}
    ${center(`<span class="ke" style="position:relative;font-size:80px" id="w_ilook">I nak tengok <span class="emo" style="font-size:64px">👀</span></span>`, 350, 'w_ilook_w')}
    <div id="nmt7" class="abs" style="left:0;right:0;top:480px;display:flex;justify-content:center"><div id="nmt7i" style="display:inline-flex;align-items:center;gap:14px;padding:14px 30px 14px 16px;border-radius:999px;background:#fff;box-shadow:0 12px 30px rgba(0,0,0,.35)">
      <span style="width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#C8FF3D,#7BD84A);display:flex;align-items:center;justify-content:center;font-size:30px" class="emo">🏃‍♀️</span>
      <span style="font:800 40px/1 'PJS';color:#0B1020">Amalina Ilias</span></div></div>
    ${center(`<span class="kb" style="position:relative;font-size:96px;color:#FFD23A" id="w_bye">bye-bye! <span class="emo" style="-webkit-text-stroke:0">👋</span></span>`, 620, 'w_bye_w')}
  </div>`);
  // mini-map: the whole route in a circle
  const MK = 300 / 950, MCX = 632, MCY = 765;
  $('miniw').style.transform = `translate(${(150 - MCX * MK).toFixed(1)}px, ${(150 - MCY * MK).toFixed(1)}px) scale(${MK.toFixed(4)})`;

  function renderBody(t) {
    renderMap(t);
    if (t < S1 - 0.3) { $('body7').style.display = 'none'; return; }
    $('body7').style.display = '';
    // S1: what the route is good for
    pop($('c_end'), t, W(32) - 0.08, { from: 0.5, tout: S2 - 0.15, dout: 0.15 });
    pop($('c_bkt'), t, W(37) - 0.08, { from: 0.5, tout: S2 - 0.15, dout: 0.15 });
    pop($('c_trl'), t, W(40) - 0.08, { from: 0.5, tout: S2 - 0.15, dout: 0.15 });
    // S2: both are 11 km, different routes
    const s2 = $('s2');
    if (show(s2, t >= S2 - 0.05 && t < S3 + 0.15 ? clamp(P(t, S2 - 0.05, 0.2)) * (1 - E.inCubic(P(t, S3 - 0.05, 0.2))) : 0)) {
      ee($('s2a'), t, S2, 1e9, { dy: 20 });
      pop($('s2A'), t, S2 + 0.05, { from: 0.6, base: 'scale(.8)', rot: -4 });
      pop($('s2B'), t, S2 + 0.18, { from: 0.6, rot: 4 });
      const k = 11 * E.outCubic(P(t, W(45) - 0.15, 0.6));
      [$('s2kA'), $('s2kB')].forEach(e => { e.textContent = (k >= 10.95 ? '11' : k.toFixed(0)) + ' km'; e.style.transform = `scale(${(1 + 0.12 * bell(P(t, W(45) + 0.4, 0.3))).toFixed(3)})`; });
      ee($('s2c'), t, W(47) - 0.1, 1e9, { dy: 16, blur: 8 });
    }
    // S3: start
    pop($('w_start'), t, W(52) - 0.1, { from: 0.4, rot: -8, tout: S4 - 0.12, dout: 0.12 });
    ee($('w_dat'), t, W(54) - 0.08, S4 - 0.12, { dy: 18, blur: 8, dout: 0.12 });
    ee($('w_any'), t, W(56) - 0.08, S4 - 0.12, { dy: 14, blur: 6, dout: 0.12 });
    // S5: 3 bukit title (over the zoomed-out map)
    const t3 = $('w_3b');
    if (pop(t3, t, W(84) - 0.12, { from: 0.4, d: 0.4, tout: S5h - 0.12, dout: 0.12 })) t3.style.transform += ` rotate(-2deg)`;
    // hills (B-roll) + mini-map
    const mini = $('mini');
    if (pop(mini, t, S5h, { from: 0.4, d: 0.4, tout: S6 - 0.1, dout: 0.15 })) {
      const km = t < S5h2 ? HILL[0] : t < S5h3 ? HILL[1] : lerp(HILL[2], 9.0, E.inOut(P(t, W(101), 1.2)));
      const [x, y] = ptKm(km), md = $('minid');
      md.style.left = (150 + (x - MCX) * MK).toFixed(1) + 'px'; md.style.top = (150 + (y - MCY) * MK).toFixed(1) + 'px';
      md.style.transform = `scale(${(1 + 0.15 * Math.sin(t * 9)).toFixed(3)})`;
    }
    pop($('h1c'), t, S5h + 0.05, { from: 0.5, tout: S5h2 - 0.12, dout: 0.12 });
    pop($('h1s'), t, S5h + 0.45, { from: 0.5, tout: S5h2 - 0.12, dout: 0.12 });
    pop($('h2c'), t, S5h2 + 0.05, { from: 0.5, tout: S5h3 - 0.12, dout: 0.12 });
    pop($('h3c'), t, S5h3 + 0.05, { from: 0.5, tout: S6 - 0.12, dout: 0.12 });
    pop($('h3s'), t, W(104) - 0.1, { from: 0.5, tout: S6 - 0.12, dout: 0.12 });
    // S6: trauma 😵‍💫
    const trauma = t >= S6 && t < S7 + 0.1;
    const rv = trauma ? 0.8 * Math.exp(-(t - W(109)) * 2.5) * (t > W(109) - 0.05) + 0.6 * bell(P(t, W(112) - 0.05, 0.5)) : 0;
    $('redv').style.opacity = Math.min(1, rv).toFixed(3);
    const sk = $('shk7');
    if (show(sk, trauma && t > W(109) - 0.05 ? (Math.floor(t * 14) % 3 ? 1 : 0.5) * (1 - E.inCubic(P(t, S7 - 0.2, 0.2))) : 0)) {
      sk.style.transformOrigin = '540px 760px'; sk.style.transform = `scale(${(0.9 + 0.12 * E.outBack(P(t, W(109) - 0.05, 0.3)) + 0.03 * Math.sin(t * 40)).toFixed(4)})`;
    }
    const ss = $('w_ss');
    if (pop(ss, t, W(109) - 0.1, { from: 2.2, d: 0.32, rot: -10, tout: S7 - 0.12, dout: 0.12 })) ss.style.transform += ` rotate(${(3 * Math.sin(t * 12)).toFixed(2)}deg)`;
    [['sw7a', W(110)], ['sw7b', W(111)]].forEach(([id, t0]) => { const e = $(id); if (pop(e, t, t0, { from: 0.4, d: 0.3, tout: S7 - 0.12, dout: 0.12 })) e.style.transform += ` translateY(${(60 * P(t, t0 + 0.2, 1.0)).toFixed(1)}px)`; });
    // S7: Route Kucing descent (map) → dark road → alone → blinkers
    pop($('c_rk'), t, S7 + 0.15, { from: 0.5, tout: S7b - 0.12, dout: 0.12 });
    $('dark7').style.opacity = '0';
    pop($('c_gel'), t, W(133) - 0.08, { from: 0.5, tout: S7c - 0.12, dout: 0.12 });
    pop($('c_sor'), t, W(141) - 0.1, { from: 0.5, tout: S7d - 0.12, dout: 0.12 });
    const cb = $('c_bli');
    if (pop(cb, t, W(150) - 0.1, { from: 0.5, tout: S8 - 0.12, dout: 0.12 })) {
      const on = Math.floor(t * 4) % 2;
      $('blk').style.opacity = on ? '1' : '0.25';
      cb.style.boxShadow = `0 12px 30px rgba(0,0,0,.35), 0 0 ${on ? 40 : 10}px rgba(255,40,60,${on ? 0.9 : 0.3})`;
    }
    // S8: Route Kucing Mengandung
    const s8 = $('s8');
    if (show(s8, t >= S8 - 0.05 && t < S9 + 0.1 ? clamp(P(t, S8 - 0.05, 0.25)) * (1 - E.inCubic(P(t, S9 - 0.12, 0.2))) : 0)) {
      ee($('s8t'), t, S8, 1e9, { dy: 20, blur: 8 });
      $('s8img').style.clipPath = `circle(${(75 * E.outCubic(P(t, S8 + 0.1, 0.7))).toFixed(1)}% at 50% 45%)`;
      pop($('s8a'), t, W(159) - 0.1, { from: 0.5 });
      pop($('s8b'), t, W(165) - 0.1, { from: 0.5 });
      pop($('s8c'), t, W(168) - 0.08, { from: 0.5 });
    }
    // S9: checklist
    if (ee($('ckl'), t, S9, S10 - 0.15, { dy: 30, dout: 0.15 })) {
      [[0, W(175)], [1, W(177)], [2, W(181)], [3, W(186)]].forEach(([i, ti]) => {
        const r = $('ck' + i), a = E.outExpo(P(t, ti - 0.1, 0.45));
        r.style.opacity = (0.3 + 0.7 * a).toFixed(3); r.style.transform = `translateX(${(16 * (1 - a)).toFixed(1)}px)`;
        const tick = [W(176), W(180), W(184), W(194)][i];
        const b = $('ckb' + i); b.classList.toggle('on', t > tick); b.style.transform = `scale(${(1 + 0.35 * bell(P(t, tick, 0.3))).toFixed(3)})`;
      });
    }
    // S10: poll
    if (ee($('poll'), t, S10, S11 - 0.12, { dy: 30, dout: 0.15 })) {
      [0, 1, 2].forEach(i => {
        const o = $('op' + i);
        if (pop(o, t, W(200) - 0.05 + 0.28 * i, { from: 0.6 })) o.style.background = t > W(206) && Math.floor((t - W(206)) * 5) % 3 === i ? 'rgba(255,210,58,.35)' : 'rgba(255,255,255,.1)';
      });
    }
    // S11: comment + name + bye
    pop($('w_cm'), t, W(209) - 0.1, { from: 0.4, rot: -6 });
    ee($('w_ilook'), t, W(214) - 0.08, 1e9, { dy: 16, blur: 8 });
    pop($('nmt7'), t, W(214) + 0.3, { from: 0.5 });
    const by = $('w_bye');
    if (pop(by, t, W(217) - 0.1, { from: 2.0, d: 0.35, rot: -8 })) by.style.transform += ` rotate(${(6 * Math.sin(t * 8)).toFixed(2)}deg)`;
  }

  T.bumps = [[W(1) - 0.1, 0.04], [H2, 0.05], [W(10) - 0.08, 0.06], [W(12) - 0.1, 0.05]].concat(BR.slice(2).map(b => [b[0], 0.035]));
  T.shakes = [[W(10) - 0.08, 10, 0.4], [W(109) - 0.05, 16, 0.5], [W(112) - 0.05, 12, 0.4]];
  T.glitch = [];
  T.broll = BR;
  T.mus = { drop: H3, build: W(80) - 0.05, r1: W(87) - 0.03, stop: W(107) - 0.06, back: W(115) - 0.05, brk: W(173) - 0.05, cta: W(195) - 0.05, end: D.endStart };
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
  q(0.0, 'whoosh_up', -17);
  q(0.0, 'impact_soft', -12); q(0.1, 'pop', -13); q(0.2, 'bass_hit', -14); q(W(4) - 0.06, 'blip', -13); q(W(4) - 0.02, 'pop_lo', -15);
  q(H2 - 0.04, 'whoosh', -16); q(W(7) - 0.08, 'pop', -12); q(W(7) - 0.06, 'shimmer', -18);
  q(W(8) - 0.06, 'pop', -16); q(W(10) - 0.08, 'impact', -12); q(W(10) - 0.06, 'shimmer', -15); q(W(10) - 0.05, 'clap2', -18);
  q(H3 - 0.35, 'riser_short', -15); q(H3, 'bass_hit', -10); q(H3 + 0.03, 'whoosh_long', -15);
  q(W(12) - 0.1, 'impact', -11); q(W(12) - 0.02, 'meow', -6);
  q(H4 - 0.04, 'whoosh', -15); q(W(16) - 0.08, 'pop', -13); q(W(16) - 0.05, 'ding', -18);
  q(W(18) - 0.12, 'swipe', -15); q(W(18) + 0.12, 'meow_lo', -10);
  q(W(20) - 0.06, 'impact_soft', -11); q(W(20) - 0.08, 'whoosh', -17);
  q(W(22) - 0.12, 'swipe', -15); q(W(24) - 0.05, 'pop', -12); q(W(24) + 0.05, 'meow_hi', -8); q(W(24) + 0.02, 'shimmer', -15);
  q(HK_END - 0.12, 'whoosh_long', -13);
  // ---- BODY
  q(W(32) - 0.08, 'pop', -15); q(W(37) - 0.08, 'pop', -15); q(W(40) - 0.08, 'pop', -15); q(W(40) - 0.05, 'ding', -19);
  q(S2 - 0.05, 'whoosh', -16); q(S2 + 0.05, 'meow_lo', -14); q(S2 + 0.18, 'meow_hi', -14); q(W(45) - 0.15, 'counter', -17); q(W(45) + 0.45, 'ding', -15); q(W(47) - 0.1, 'shimmer', -18);
  q(S3 - 0.05, 'swipe', -17); q(W(52) - 0.1, 'pop', -13); q(W(54) - 0.08, 'shimmer', -18); q(W(56) - 0.08, 'pop_lo', -18);
  q(S4 - 0.05, 'whoosh', -15); q(S4 + 0.1, 'pop', -16); q(W(72) - 0.12, 'pop', -14); q(W(72) - 0.1, 'ding', -18); q(W(78) - 0.12, 'pop', -14); q(W(78) - 0.1, 'ding', -17);
  q(S5, 'whoosh_long', -15); q(W(84) - 0.12, 'impact_soft', -15);
  [0, 1, 2].forEach(i => q(W(84) - 0.15 + 0.12 * i, 'count' + (i + 1), -9));
  q(S5h - 0.05, 'whoosh', -18); q(W(87) - 0.24, 'step1', -7);
  q(S5h2 - 0.05, 'whoosh', -18); q(W(90) - 0.24, 'step2', -7);
  q(S5h3 - 0.05, 'whoosh', -18); q(W(97) - 0.24, 'step3', -7); q(W(104) - 0.1, 'pop', -16);
  // trauma: music stops dead, record scratch, shocked boom, heartbeat
  q(S6 - 0.02, 'scratch', -10); q(W(109) - 0.06, 'shock', -9); q(W(109) - 0.05, 'boom', -9); q(W(109) - 0.04, 'glitch', -17);
  q(W(109) + 0.25, 'heartbeat', -9); q(W(112) - 0.05, 'heartbeat', -9); q(W(110), 'pop_lo', -18); q(W(111), 'pop_lo', -18);
  q(S7 - 0.05, 'whoosh', -15); q(S7 + 0.25, 'pop', -16); q(W(119) - 0.02, 'meow', -13); q(W(122) - 0.1, 'whoosh_down', -14); q(W(126) - 0.1, 'pop', -14);
  q(S7b - 0.02, 'whoosh_down', -16); q(W(133) - 0.08, 'pop_lo', -15);
  q(W(141) - 0.1, 'pop', -15);
  q(W(150) - 0.1, 'pop', -15); [0, 1, 2, 3].forEach(k => q(W(150) + 0.5 * k, 'blip', -19));
  q(S8 - 0.05, 'whoosh', -15); q(S8 + 0.12, 'meow_hi', -11); q(W(159) - 0.1, 'ding', -14); q(W(165) - 0.1, 'pop', -15); q(W(168) - 0.08, 'pop', -15);
  q(S9, 'whoosh', -16); [W(176), W(180), W(184), W(194)].forEach(x => { q(x, 'tick', -14); q(x + 0.03, 'ding', -19); });
  q(S10, 'whoosh', -16); [0, 1, 2].forEach(i => q(W(200) - 0.05 + 0.28 * i, 'pop', -16)); q(W(206), 'counter', -19);
  q(S11, 'whoosh', -16); q(W(209) - 0.1, 'notif', -13); q(W(214) + 0.3, 'pop', -15); q(W(214) + 0.32, 'shimmer', -18);
  q(W(217) - 0.1, 'pop', -12); q(W(217) - 0.05, 'clap2', -17); q(D.endStart - 0.05, 'applause', -21);
  window.CUES = C;
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
    renderCaps(t);
    $('cap').classList.toggle('top', t >= S4 + 0.05 && t < S5 - 0.05);   // map action is at the bottom here
    if (t < H2) $('cap').style.display = 'none';                          // the big statement says it
  };
  window.READY = document.fonts.ready.then(() => true);
})();
