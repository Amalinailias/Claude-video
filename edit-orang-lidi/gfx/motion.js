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
  // VIDEO 9 — Route Orang Lidi @ EduCity, Iskandar Puteri (same "Run Log" look as video 8: neon red + black-blue)
  // voiceover over her night-run footage + the GPX route on a dark OpenStreetMap (the route is a stick figure)
  // =====================================================================
  const HOOK = D.hook;
  const S1 = D.segments[0].out_out;                // end of the hook ('Route Orang Lidi.')
  const T = {};
  const BR = [];                                   // B-roll plan for the compositor: [t0, t1, clip, srcIn, rate]
  const br = (t0, t1, clip, src, rate = 1) => BR.push([+t0.toFixed(3), +t1.toFixed(3), clip, +src.toFixed(3), +rate.toFixed(4)]);
  const center = (html, top, id) => `<div class="abs" style="left:0;right:0;top:${top}px;display:flex;justify-content:center"><div id="${id}" style="position:relative">${html}</div></div>`;
  // words by their index in the original transcript (stable even if caption words are added/removed)
  const WS = i => { const w = D.words.find(x => x.src === i); if (!w) throw new Error('word ' + i); return w.s; };
  const END = D.total + 0.5;
  const LD = window.LIDI;

  // ---------------------------------------------------------------- scene boundaries (output seconds)
  const R0 = WS(14) - 0.06;                         // reveal 'Route Orang Lidi'
  const S2 = WS(40) - 0.06, S3 = WS(51) - 0.06, S4 = WS(71) - 0.06, S5 = WS(77) - 0.06, S6 = WS(112) - 0.06, S7 = WS(127) - 0.06,
    S8 = WS(140) - 0.06, S9 = WS(165) - 0.06;
  const PT = [WS(89), WS(98), WS(101), WS(103), WS(110)];   // kaki kanan, tangan kanan, kepala, tangan kiri, kaki kiri
  T.sc = { R0, S1, S2, S3, S4, S5, S6, S7, S8, S9 };

  // ---------------------------------------------------------------- B-roll (her clips, all at normal speed)
  const HF = WS(5) - 0.06;
  br(0, HF, 'IMG_6038w', 0.25, 1.0);               // HOOK: her running selfie (src 5.15 s), wider: straightened 12° only so her face is ~30% smaller (client: 'dekat sgt') — text behind her
  br(HF, WS(9) - 0.06, 'IMG_6021', 1.6, 1.0);      // 'Meh I spill the' — running POV on the path
  br(WS(9) - 0.06, R0, 'IMG_6023', 0.3, 1.0);      // 'best route for recovery run' — wide quiet road, street lights
  // R0..S1: map reveal (graphics)
  br(S1, WS(30) - 0.06, 'IMG_6023', 6.6, 1.0);     // tenang-tenang, tak suka bising: quiet road between the apartments
  br(WS(30) - 0.06, WS(34) - 0.06, 'IMG_6022', 0.0, 1.0);   // recovery run: road between the apartments
  br(WS(34) - 0.06, S2, 'IMG_6022', 3.7, 1.0);     // elevation landai: flat road
  br(S2, S2 + 3.05, 'IMG_6024', 0.0, 1.0);         // 'Terletak ... EduCity': the EduCity Sports Complex gate
  br(S2 + 3.05, S3, 'IMG_6025', 2.3, 1.0);         //   ... and the stadium
  // S3..S6: map (parking, 5 km loop, body parts)
  br(S6, S7, 'IMG_6021', 1.6, 1.0);                // breezy angin malam: running at night
  br(S7, S8, 'IMG_6027', 0.2, 1.0);                // banyak cafe: the cafes under the stadium roof
  br(S8, WS(152) - 0.06, 'IMG_6017', 1.0, 1.0);    // solo runner
  br(WS(152) - 0.06, WS(160) - 0.06, 'IMG_6015', 0.3, 1.0);   // kids / tempat main
  br(WS(160) - 0.06, S9, 'IMG_6016', 6.6, 1.0);    // simple gym equipment
  // S9..END: map recap (graphics)

  // =====================================================================
  // HOOK
  // =====================================================================
  add(`<div id="topgB" class="behindonly" style="position:absolute;left:0;right:0;top:0;height:1000px;background:linear-gradient(180deg,rgba(6,10,28,.66) 0%,rgba(6,10,28,.4) 50%,rgba(6,10,28,0) 100%)"></div>`);
  add(`<div id="topg" style="position:absolute;left:0;right:0;top:0;height:820px;background:linear-gradient(180deg,rgba(6,10,28,.6) 0%,rgba(6,10,28,.38) 48%,rgba(6,10,28,0) 100%);opacity:0"></div>`);
  // one statement that reads as a question, in the 'behind' pass (between the footage and her cut-out)
  add(`<div id="hk1" class="behindonly">
    ${center(`<span class="ke" style="position:relative;font-size:62px" id="h_kor">korang</span>`, 330, 'h_kor_w')}
    ${center(`<span class="kb" style="position:relative;font-size:106px" id="h_run">RUNNER BARU</span>`, 396, 'h_run_w')}
    ${center(`<span class="kb l" style="position:relative;font-size:142px" id="h_jb">DEKAT JB<span id="h_q" style="display:inline-block;color:#fff">?</span></span>`, 506, 'h_jb_w')}
  </div>`);
  // stick figure doodle (the route IS an 'orang lidi')
  const LIDISVG = (w, id) => `<svg id="${id}" width="${w}" height="${w * 1.3}" viewBox="0 0 100 130" style="overflow:visible">
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g stroke="#0A1230" stroke-width="15"><circle cx="50" cy="22" r="16"/><path d="M50 38 L50 82"/><path class="la" d="M50 50 L22 70"/><path class="ra" d="M50 50 L78 70"/><path d="M50 82 L32 120"/><path d="M50 82 L68 120"/></g>
      <g stroke="#FF2340" stroke-width="8"><circle cx="50" cy="22" r="16"/><path d="M50 38 L50 82"/><path class="la" d="M50 50 L22 70"/><path class="ra" d="M50 50 L78 70"/><path d="M50 82 L32 120"/><path d="M50 82 L68 120"/></g>
    </g></svg>`;
  add(`<div id="hk2" style="position:absolute;inset:0;z-index:20">
    ${center(`<span class="stk dark" style="position:relative" id="k_spill">I spill <span class="emo">🤫</span></span>`, 300, 'k_spill_w')}
    ${center(`<span class="ke" style="position:relative;font-size:78px" id="k_best">the best route for</span>`, 396, 'k_best_w')}
    ${center(`<span style="position:relative;display:inline-flex;align-items:center;gap:14px" id="k_rec"><span class="kb l" style="position:relative;font-size:104px">RECOVERY RUN</span><span class="emo" style="font-size:84px">🧘‍♀️</span></span>`, 486, 'k_rec_w')}
    <svg id="k_shk" width="1080" height="1920" style="position:absolute;inset:0;opacity:0"><g stroke="#fff" stroke-width="9" stroke-linecap="round" style="filter:drop-shadow(0 0 4px rgba(0,0,0,.6))">
      ${Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, r0 = 330 + (i % 3) * 16, r1 = r0 + 80 + (i % 4) * 20, cx = 540, cy = 330;
        return `<line x1="${(cx + Math.cos(a) * r0 * 1.25).toFixed(1)}" y1="${(cy + Math.sin(a) * r0 * 0.55).toFixed(1)}" x2="${(cx + Math.cos(a) * r1 * 1.25).toFixed(1)}" y2="${(cy + Math.sin(a) * r1 * 0.55).toFixed(1)}"/>`; }).join('')}</g></svg>
    <div id="k_flash" style="position:absolute;inset:0;background:#fff;opacity:0"></div>
    ${center(`<span class="ke" style="position:relative;font-size:84px" id="k_route">Route</span>`, 190, 'k_route_w')}
    ${center(`<span class="kb l" style="position:relative;font-size:132px" id="k_lidi">ORANG LIDI</span>`, 280, 'k_lidi_w')}
    <div class="abs" id="k_dood" style="left:812px;top:120px">${LIDISVG(150, 'dood1')}</div>
    <div class="abs" id="k_bang" style="left:120px;top:190px;font:800 100px/1 'PJS';color:#FF2340;-webkit-text-stroke:5px #0A1230;paint-order:stroke fill;transform:rotate(-14deg)">!!</div>
  </div>`);
  const wave = (el, t, k = 1) => {                  // stick-figure doodle waves its arms
    const a = 18 * Math.sin(t * 9) * k;
    el.querySelectorAll('.ra').forEach(p => { p.style.transformOrigin = '50px 50px'; p.style.transform = `rotate(${(-40 - a).toFixed(1)}deg)`; });
    el.querySelectorAll('.la').forEach(p => { p.style.transformOrigin = '50px 50px'; p.style.transform = `rotate(${(40 + a).toFixed(1)}deg)`; });
  };

  function renderHook(t) {
    const on = t < S1 + 0.3;
    $('hk1').style.display = on ? '' : 'none'; $('hk2').style.display = on ? '' : 'none';
    if (!on) return;
    const H1OUT = HF - 0.04;
    $('topgB').style.opacity = (E.outCubic(P(t, 0, 0.3)) * (1 - E.inCubic(P(t, H1OUT, 0.2)))).toFixed(3);
    // statement lands as one block (behind her); the '?' bounces on 'JB?'
    ee($('h_kor'), t, 0.0, H1OUT, { dy: 26, blur: 10, din: 0.35, dout: 0.14 });
    pop($('h_run'), t, 0.05, { from: 1.6, d: 0.38, tout: H1OUT, dout: 0.14 });
    pop($('h_jb'), t, 0.12, { from: 1.8, d: 0.42, rot: -4, tout: H1OUT, dout: 0.14 });
    const qb = bell(P(t, WS(4) - 0.05, 0.42));
    $('h_q').style.transform = `translateY(${(-34 * qb).toFixed(1)}px) rotate(${(16 * qb).toFixed(1)}deg) scale(${(1 + 0.25 * qb).toFixed(3)})`;
    // 'Meh I spill the best route for recovery run'
    const sp = $('k_spill');
    if (pop(sp, t, WS(6) - 0.08, { from: 0.3, d: 0.35, rot: -10, tout: R0, dout: 0.1 })) sp.style.transform += ' rotate(-3deg)';
    ee($('k_best'), t, WS(9) - 0.08, R0, { dy: 22, blur: 8, din: 0.3, dout: 0.1 });
    const rc = $('k_rec');
    if (pop(rc, t, WS(12) - 0.08, { from: 1.9, d: 0.34, rot: -5, tout: R0, dout: 0.1 })) rc.style.transform += ` scale(${(1 + 0.05 * bell(P(t, WS(13), 0.4))).toFixed(4)})`;
    // REVEAL 'Route ORANG LIDI!' — flash, shock lines, title slams, the doodle pops and waves (map draws the stick figure behind)
    $('k_flash').style.opacity = (0.85 * Math.exp(-Math.max(0, t - R0) * 9) * (t >= R0)).toFixed(3);
    const sk = $('k_shk');
    if (show(sk, t >= R0 && t < S1 ? (Math.floor(t * 14) % 3 ? 1 : 0.55) * (1 - E.inCubic(P(t, S1 - 0.25, 0.25))) : 0)) {
      sk.style.transformOrigin = '540px 330px';
      sk.style.transform = `scale(${(0.86 + 0.14 * E.outBack(P(t, R0, 0.3)) + 0.025 * Math.sin(t * 40)).toFixed(4)})`;
    }
    ee($('k_route'), t, R0, S1 - 0.05, { dy: 20, blur: 8, din: 0.3, dout: 0.18 });
    const ld = $('k_lidi');
    if (pop(ld, t, WS(15) - 0.08, { from: 2.4, d: 0.32, rot: -6, tout: S1 - 0.05, dout: 0.18 })) ld.style.transform += ` scale(${(1 + 0.07 * bell(P(t, WS(16) - 0.04, 0.35))).toFixed(4)})`;
    const dd = $('k_dood');
    if (pop(dd, t, WS(16) - 0.06, { from: 0.2, d: 0.4, rot: 25, tout: S1 - 0.05, dout: 0.15 })) { dd.style.transform += ` rotate(${(8 * Math.sin(t * 7)).toFixed(1)}deg)`; wave(dd, t); }
    const bg = $('k_bang');
    if (pop(bg, t, WS(16) - 0.04, { from: 0.2, d: 0.3, rot: -30, tout: S1 - 0.05, dout: 0.15 })) bg.style.transform += ` rotate(-14deg) translateY(${(-6 * Math.abs(Math.sin(t * 18))).toFixed(1)}px)`;
  }

  // =====================================================================
  // MAP: her GPX route on OpenStreetMap (dark style), drawn in neon red with a black-blue casing.
  // The map is turned 29° so the route stands up as an 'orang lidi' (head = EduCity Sports Complex loop).
  // =====================================================================
  const ORDER = ['kakiKanan', 'badan', 'tanganKanan', 'kepala', 'tanganKiri', 'kakiKiri'];
  const PDp = k => LD.parts[k].pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  const ROT = 29;
  add(`<div id="lm" style="position:absolute;inset:0;background:radial-gradient(90% 60% at 50% 48%,#16245A 0%,#0A1230 62%,#050916 100%);overflow:hidden">
    <div id="lmw" style="position:absolute;left:0;top:0;width:${LD.w}px;height:${LD.h}px;transform-origin:0 0">
      <img src="assets/osm.png" style="position:absolute;left:0;top:0;width:${LD.w}px;height:${LD.h}px;filter:invert(1) hue-rotate(190deg) saturate(.6) brightness(.92) contrast(.92);
        -webkit-mask-image:radial-gradient(closest-side,#000 72%,rgba(0,0,0,0) 100%);mask-image:radial-gradient(closest-side,#000 72%,rgba(0,0,0,0) 100%)">
      <svg width="${LD.w}" height="${LD.h}" viewBox="0 0 ${LD.w} ${LD.h}" style="position:absolute;left:0;top:0;overflow:visible">
        ${ORDER.map(k => `<path class="rline" d="${PDp(k)}" stroke="rgba(255,35,64,.22)" stroke-width="10"/>`).join('')}
        ${ORDER.map(k => `<path class="rline" id="pc_${k}" d="${PDp(k)}" stroke="#0A1230" stroke-width="26"/>`).join('')}
        ${ORDER.map(k => `<path class="rline" id="pr_${k}" d="${PDp(k)}" stroke="#FF2340" stroke-width="13" style="filter:drop-shadow(0 0 10px rgba(255,35,64,.85))"/>`).join('')}
      </svg>
    </div>
    <div id="lmlab" style="position:absolute;inset:0"></div>
    <div class="osm8" style="position:absolute;right:18px;bottom:14px;font:600 18px/1 'PJS';color:rgba(255,255,255,.6)">© OpenStreetMap contributors</div>
  </div>`);
  const PL = {};
  ORDER.forEach(k => { const p = $('pr_' + k), c = $('pc_' + k), L = p.getTotalLength(); PL[k] = L; [p, c].forEach(e => { e.style.strokeDasharray = L; e.style.strokeDashoffset = L; }); });
  function drawPart(k, f) {                          // f: 0..1 of this body part drawn
    const off = (PL[k] * (1 - clamp(f))).toFixed(1);
    $('pr_' + k).style.strokeDashoffset = off; $('pc_' + k).style.strokeDashoffset = off;
    return $('pr_' + k).getPointAtLength(PL[k] * clamp(f));
  }
  const LENS = ORDER.map(k => PL[k]), LTOT = LENS.reduce((a, b) => a + b, 0);
  function drawAll(f) {                              // the whole figure in running order, f: 0..1
    let d = f * LTOT, pt = null;
    ORDER.forEach((k, i) => { const fi = clamp(d / LENS[i]); const q = drawPart(k, fi); if (fi > 0 && fi < 1) pt = q; d -= LENS[i]; });
    return pt;
  }
  let camS = 1, camR = 0, camX = 0, camY = 0;
  function lmCam(rot, s, cx, cy, sx = 540, sy = 900) {
    camS = s; camR = rot * Math.PI / 180; camX = cx; camY = cy; T._sx = sx; T._sy = sy;
    $('lmw').style.transform = `translate(${sx}px, ${sy}px) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(4)}) translate(${(-cx).toFixed(1)}px, ${(-cy).toFixed(1)}px)`;
  }
  const toScr = (x, y) => { const dx = (x - camX) * camS, dy = (y - camY) * camS, c = Math.cos(camR), s = Math.sin(camR); return [T._sx + dx * c - dy * s, T._sy + dx * s + dy * c]; };
  // labels on the map (stay upright): parking pins, body-part stickers, START / FINISH flags, km counter
  const ptEnd = k => { const p = LD.parts[k].pts; return p[p.length - 1]; };
  const ptMid = k => { const p = LD.parts[k].pts; return p[Math.floor(p.length * 0.55)]; };
  const headC = (() => { const p = LD.parts.kepala.pts; let x = 0, y = 0; p.forEach(q => { x += q[0]; y += q[1]; }); return [x / p.length, y / p.length]; })();
  const PARTLAB = [['kakiKanan', '🦵', 'Kaki kanan', ptMid('kakiKanan')], ['tanganKanan', '💪', 'Tangan kanan', ptEnd('tanganKanan')], ['kepala', '🙂', 'Kepala', headC],
    ['tanganKiri', '💪', 'Tangan kiri', ptEnd('tanganKiri')], ['kakiKiri', '🏁', 'Kaki kiri', ptMid('kakiKiri')]];
  const PK1 = [505, 548], PK2 = [930, 1040];         // parking (her photos): south of the stadium by the entrance drop-off / Dataran MBIP by the clock tower, near the start
  $('lmlab').innerHTML = `
    <div class="mpin" id="pk1"><div class="mp"><span class="emo">🅿️</span>Sebelah <b>stadium</b></div><div class="mtile"><img src="assets/t_p1.jpg"></div></div>
    <div class="mpin" id="pk2"><div class="mp"><span class="emo">🅿️</span>Dataran <b>MBIP</b></div><div class="mtile"><img src="assets/t_p2.jpg"></div><div class="mp sm" id="pkj"><span class="emo">🕰️</span>sebelah jam</div></div>
    ${PARTLAB.map((l, i) => `<div class="plab" id="pl${i}"><span class="n">${i + 1}</span><span class="emo">${l[1]}</span>${l[2]}</div>`).join('')}
    <div class="mflag" id="fS"><div class="mfp">START</div><div class="mfs"></div></div>
    <div class="mflag" id="fF"><div class="mfp fin">FINISH <span class="emo">🏁</span></div><div class="mfs"></div></div>
    <div class="dot9" id="ldot"></div>`;
  function place(id, x, y, ax = 0.5, ay = 1, dy = 0) {
    const el = $(id), [sx, sy] = toScr(x, y);
    el.style.left = clamp(sx - el.offsetWidth * ax, 14, 1066 - el.offsetWidth).toFixed(1) + 'px';      // keep labels on screen
    el.style.top = (sy - el.offsetHeight * ay + dy).toFixed(1) + 'px';
  }
  const hideLabs = () => $('lmlab').querySelectorAll('.mpin,.plab,.mflag,.dot9').forEach(e => { e.style.display = 'none'; });
  const FIG = [600, 650];                            // centre of the figure (map px)

  function renderMap(t) {
    const m = $('lm');
    const scene = (t >= R0 - 0.02 && t < S1 + 0.25) ? 1 : (t >= S3 - 0.02 && t < S6 + 0.25) ? 2 : (t >= S9 - 0.02) ? 3 : 0;
    if (!scene) { m.style.display = 'none'; return; }
    m.style.display = ''; hideLabs();
    if (scene === 1) {                               // hook reveal: the stick figure draws itself, camera settles upright
      m.style.opacity = (E.outCubic(P(t, R0 - 0.02, 0.18)) * (1 - E.inCubic(P(t, S1 - 0.1, 0.3)))).toFixed(3);
      const a = E.inOut(P(t, R0, S1 - R0));
      lmCam(lerp(8, ROT, a), lerp(2.0, 1.32, a), lerp(LD.start[0], FIG[0], a), lerp(LD.start[1], FIG[1], a), 540, 1040);
      const pt = drawAll(E.inOut(P(t, R0 + 0.1, S1 - R0 - 0.35)));
      const d = $('ldot'); if (pt && show(d, 1)) place('ldot', pt.x, pt.y, 0.5, 0.5);
      return;
    }
    if (scene === 3) {                               // CTA recap: whole figure glowing, slow breathe
      m.style.opacity = E.outCubic(P(t, S9 - 0.02, 0.3)).toFixed(3);
      const o = P(t, S9, END - S9);
      lmCam(ROT + lerp(-3, 3, o), lerp(0.98, 1.04, o), FIG[0], FIG[1], 540, 1170);
      drawAll(1);
      [['fS', LD.start], ['fF', LD.finish]].forEach(([id, p]) => { if (show($(id), 1)) place(id, p[0], p[1], 0.5, 1, -6); });
      return;
    }
    // scene 2: parking (S3) -> 5 km loop (S4) -> body parts (S5)
    m.style.opacity = (E.outCubic(P(t, S3 - 0.02, 0.3)) * (1 - E.inCubic(P(t, S6 - 0.15, 0.3)))).toFixed(3);
    if (t < S4) {
      const a = E.inOut(P(t, S3, 1.2));
      lmCam(lerp(0, ROT, a), lerp(0.95, 1.0, a), 590, 760, 540, 1180);
      ORDER.forEach(k => drawPart(k, 0));
      [['pk1', PK1, WS(55)], ['pk2', PK2, WS(62)]].forEach(([id, p, t0]) => { if (pop($(id), t, t0 - 0.1, { from: 0.3, d: 0.4 })) place(id, p[0], p[1], 0.5, 1, 18); });
      if ($('pk2').style.display !== 'none') pop($('pkj'), t, WS(70) - 0.1, { from: 0.3, d: 0.35 });
      return;
    }
    if (t < S5) {                                    // 5 km, 1 loop: the full figure draws with the counter
      const a = E.inOut(P(t, S4, 0.6));
      lmCam(ROT, lerp(1.0, 1.22, a), lerp(590, FIG[0], a), lerp(760, FIG[1], a), 540, lerp(1180, 1000, a));
      const pt = drawAll(E.inOut(P(t, S4 + 0.05, S5 - S4 - 0.2)));
      const d = $('ldot'); if (pt && show(d, 1)) place('ldot', pt.x, pt.y, 0.5, 0.5);
      return;
    }
    // body parts one by one (camera stays on the whole figure, the active part is lit, earlier parts stay on)
    lmCam(ROT, 1.22, FIG[0], FIG[1], 540, 1000);
    const dur = [0.9, 0.7, 0.8, 0.8, 0.7];
    ORDER.forEach(k => drawPart(k, 0));
    const fK = drawPart('kakiKanan', E.inOut(P(t, PT[0] - 0.1, dur[0])));
    drawPart('badan', E.inOut(P(t, PT[1] - 0.25, 0.35)));
    const fA = drawPart('tanganKanan', E.inOut(P(t, PT[1] + 0.05, dur[1])));
    const fH = drawPart('kepala', E.inOut(P(t, PT[2] - 0.05, dur[2])));
    const fL = drawPart('tanganKiri', E.inOut(P(t, PT[3] - 0.05, dur[3])));
    const fF = drawPart('kakiKiri', E.inOut(P(t, PT[4] - 0.05, dur[4])));
    const cur = PT.reduce((c, x, i) => (t >= x - 0.1 ? i : c), -1);
    const dots = [fK, fA, fH, fL, fF];
    if (cur >= 0 && t < PT[cur] + dur[cur]) { const d = $('ldot'); if (show(d, 1)) place('ldot', dots[cur].x, dots[cur].y, 0.5, 0.5); }
    PARTLAB.forEach((l, i) => {
      const el = $('pl' + i);
      if (pop(el, t, PT[i] - 0.05, { from: 0.3, d: 0.35 })) {
        place('pl' + i, l[3][0], l[3][1], 0.5, 1, -26);
        el.classList.toggle('on', i === cur);
        el.style.opacity = (i === cur ? 1 : 0.62).toFixed(2);
      }
    });
    if (pop($('fS'), t, PT[0] - 0.12, { from: 0.2, d: 0.4 })) place('fS', LD.start[0], LD.start[1], 0.5, 1, -6);
    if (pop($('fF'), t, PT[4] + 0.35, { from: 0.2, d: 0.4 })) place('fF', LD.finish[0], LD.finish[1], 0.5, 1, -6);
  }

  // =====================================================================
  // BODY overlays
  // =====================================================================
  add(`<div id="body9">
    <!-- S1: what the route is for -->
    <div class="chip8" id="c_ten" style="left:60px;top:200px"><span class="emo">😌</span>Nak <b>tenang-tenang</b></div>
    <div class="chip8" id="c_bis" style="left:60px;top:300px"><span class="emo">🔇</span>Tak suka <b>bising</b> bandar</div>
    <div class="chip8" id="c_rec" style="left:60px;top:400px"><span class="emo">🧘‍♀️</span><b>Recovery run</b></div>
    <div class="gl" id="c_ele" style="top:500px;left:60px;width:680px;padding:16px 26px 14px">
      <div style="display:flex;align-items:center;gap:12px"><span class="emo" style="font-size:36px">📈</span><span style="font:700 32px/1 'PJS'">Elevation <b style="color:var(--lime)">landai</b></span>
        <span style="margin-left:auto;font:800 28px/1 'PJS'">↗ <span style="color:var(--lime)">21 m</span> &nbsp;↘ 22 m</span></div>
      <svg width="600" height="136" style="display:block;margin-top:10px;overflow:visible">
        <line x1="0" y1="110" x2="600" y2="110" stroke="rgba(255,255,255,.25)" stroke-width="2"/>
        <path d="M0.6 60.2 L4.1 61.0 L7.7 61.6 L11.3 62.4 L14.8 63.5 L18.4 64.6 L21.9 66.5 L25.5 67.9 L29.0 69.3 L32.6 70.4 L36.1 71.2 L39.7 71.2 L43.3 69.3 L46.8 65.7 L50.4 61.9 L53.9 58.6 L57.5 54.5 L61.0 50.9 L64.6 49.2 L68.1 49.2 L71.7 49.2 L75.3 49.2 L78.8 49.2 L82.4 49.0 L85.9 47.8 L89.5 46.8 L93.0 46.5 L96.6 46.8 L100.1 47.6 L103.7 49.0 L107.3 49.2 L110.8 49.2 L114.4 49.2 L117.9 49.2 L121.5 49.2 L125.0 50.6 L128.6 53.4 L132.1 56.4 L135.7 58.0 L139.3 59.4 L142.8 60.2 L146.4 60.2 L149.9 60.0 L153.5 59.4 L157.0 58.0 L160.6 56.9 L164.1 55.5 L167.7 53.6 L171.3 52.5 L174.8 51.2 L178.4 50.3 L181.9 49.5 L185.5 49.2 L189.0 49.2 L192.6 50.0 L196.1 51.2 L199.7 52.0 L203.3 51.4 L206.8 50.3 L210.4 49.5 L213.9 49.2 L217.5 49.2 L221.0 49.2 L224.6 49.2 L228.1 49.2 L231.7 49.5 L235.3 50.0 L238.8 51.2 L242.4 52.5 L245.9 55.3 L249.5 58.3 L253.0 60.2 L256.6 60.2 L260.1 60.2 L263.7 60.2 L267.3 60.2 L270.8 61.0 L274.4 63.0 L277.9 65.2 L281.5 65.7 L285.0 64.6 L288.6 63.5 L292.1 63.2 L295.7 63.0 L299.3 63.0 L302.8 63.0 L306.4 63.0 L309.9 62.4 L313.5 61.3 L317.0 60.5 L320.6 60.2 L324.1 60.2 L327.7 60.2 L331.3 60.2 L334.8 60.2 L338.4 60.2 L341.9 60.2 L345.5 60.2 L349.0 60.2 L352.6 60.2 L356.1 60.2 L359.7 60.2 L363.3 60.2 L366.8 60.2 L370.4 60.2 L373.9 60.2 L377.5 60.2 L381.0 60.2 L384.6 60.2 L388.1 60.2 L391.7 58.6 L395.3 56.6 L398.8 55.0 L402.4 53.9 L405.9 52.8 L409.5 52.2 L413.0 52.0 L416.6 52.2 L420.1 52.5 L423.7 53.4 L427.3 54.7 L430.8 55.8 L434.4 57.5 L437.9 59.1 L441.5 60.5 L445.0 61.6 L448.6 62.4 L452.1 63.0 L455.7 63.0 L459.3 63.0 L462.8 63.0 L466.4 63.0 L469.9 63.0 L473.5 63.0 L477.0 63.0 L480.6 63.0 L484.1 63.5 L487.7 64.3 L491.3 65.5 L494.8 65.7 L498.4 65.7 L501.9 65.7 L505.5 65.7 L509.0 65.7 L512.6 64.6 L516.1 63.5 L519.7 63.2 L523.3 63.0 L526.8 63.0 L530.4 63.0 L533.9 63.0 L537.5 63.0 L541.0 63.0 L544.6 63.0 L548.1 63.2 L551.7 63.5 L555.3 64.6 L558.8 65.7 L562.4 65.7 L565.9 65.7 L569.5 65.7 L573.0 65.7 L576.6 65.7 L580.1 65.7 L583.7 65.7 L587.3 65.7 L590.8 65.5 L594.4 64.6 L597.9 63.5 L600 110 L0 110 Z" fill="rgba(255,35,64,.18)"/>
        <path id="elev9" class="rline" d="M0.6 60.2 L4.1 61.0 L7.7 61.6 L11.3 62.4 L14.8 63.5 L18.4 64.6 L21.9 66.5 L25.5 67.9 L29.0 69.3 L32.6 70.4 L36.1 71.2 L39.7 71.2 L43.3 69.3 L46.8 65.7 L50.4 61.9 L53.9 58.6 L57.5 54.5 L61.0 50.9 L64.6 49.2 L68.1 49.2 L71.7 49.2 L75.3 49.2 L78.8 49.2 L82.4 49.0 L85.9 47.8 L89.5 46.8 L93.0 46.5 L96.6 46.8 L100.1 47.6 L103.7 49.0 L107.3 49.2 L110.8 49.2 L114.4 49.2 L117.9 49.2 L121.5 49.2 L125.0 50.6 L128.6 53.4 L132.1 56.4 L135.7 58.0 L139.3 59.4 L142.8 60.2 L146.4 60.2 L149.9 60.0 L153.5 59.4 L157.0 58.0 L160.6 56.9 L164.1 55.5 L167.7 53.6 L171.3 52.5 L174.8 51.2 L178.4 50.3 L181.9 49.5 L185.5 49.2 L189.0 49.2 L192.6 50.0 L196.1 51.2 L199.7 52.0 L203.3 51.4 L206.8 50.3 L210.4 49.5 L213.9 49.2 L217.5 49.2 L221.0 49.2 L224.6 49.2 L228.1 49.2 L231.7 49.5 L235.3 50.0 L238.8 51.2 L242.4 52.5 L245.9 55.3 L249.5 58.3 L253.0 60.2 L256.6 60.2 L260.1 60.2 L263.7 60.2 L267.3 60.2 L270.8 61.0 L274.4 63.0 L277.9 65.2 L281.5 65.7 L285.0 64.6 L288.6 63.5 L292.1 63.2 L295.7 63.0 L299.3 63.0 L302.8 63.0 L306.4 63.0 L309.9 62.4 L313.5 61.3 L317.0 60.5 L320.6 60.2 L324.1 60.2 L327.7 60.2 L331.3 60.2 L334.8 60.2 L338.4 60.2 L341.9 60.2 L345.5 60.2 L349.0 60.2 L352.6 60.2 L356.1 60.2 L359.7 60.2 L363.3 60.2 L366.8 60.2 L370.4 60.2 L373.9 60.2 L377.5 60.2 L381.0 60.2 L384.6 60.2 L388.1 60.2 L391.7 58.6 L395.3 56.6 L398.8 55.0 L402.4 53.9 L405.9 52.8 L409.5 52.2 L413.0 52.0 L416.6 52.2 L420.1 52.5 L423.7 53.4 L427.3 54.7 L430.8 55.8 L434.4 57.5 L437.9 59.1 L441.5 60.5 L445.0 61.6 L448.6 62.4 L452.1 63.0 L455.7 63.0 L459.3 63.0 L462.8 63.0 L466.4 63.0 L469.9 63.0 L473.5 63.0 L477.0 63.0 L480.6 63.0 L484.1 63.5 L487.7 64.3 L491.3 65.5 L494.8 65.7 L498.4 65.7 L501.9 65.7 L505.5 65.7 L509.0 65.7 L512.6 64.6 L516.1 63.5 L519.7 63.2 L523.3 63.0 L526.8 63.0 L530.4 63.0 L533.9 63.0 L537.5 63.0 L541.0 63.0 L544.6 63.0 L548.1 63.2 L551.7 63.5 L555.3 64.6 L558.8 65.7 L562.4 65.7 L565.9 65.7 L569.5 65.7 L573.0 65.7 L576.6 65.7 L580.1 65.7 L583.7 65.7 L587.3 65.7 L590.8 65.5 L594.4 64.6 L597.9 63.5" stroke="#FF2340" stroke-width="7"/>
        <text x="0" y="134" font-family="PJS" font-weight="700" font-size="20" fill="rgba(255,255,255,.6)">0 km</text>
        <text x="600" y="134" text-anchor="end" font-family="PJS" font-weight="700" font-size="20" fill="rgba(255,255,255,.6)">4.1 km · max 23 m</text>
      </svg>
    </div>
    <!-- S2: location -->
    <div class="abs" style="left:60px;top:170px" id="loc_k"><span class="kick"><span class="emo">🧭</span>RUN LOG</span></div>
    <div class="abs" style="left:60px;top:250px" id="loc_s"><span class="ke" style="font-size:70px">terletak di</span></div>
    <div class="abs" style="left:60px;top:325px" id="loc_b"><span class="kb l" style="font-size:124px">EDUCITY</span></div>
    <div class="stk white" id="loc_c" style="left:60px;top:478px;font-size:36px"><span class="emo" style="font-size:40px">📍</span>Iskandar Puteri, Johor</div>
    <div class="stk lime" id="loc_e" style="left:60px;top:580px;font-size:34px"><i style="font-size:40px">tak susah pun nak cari</i><span class="emo" style="font-size:40px">👌</span></div>
    <!-- S3: two parking areas -->
    <div class="abs" style="left:60px;top:170px" id="pk_k"><span class="kick"><span class="emo">🅿️</span>PARKING</span></div>
    <div class="abs" style="left:60px;top:250px;display:flex;align-items:baseline;gap:16px" id="pk_t"><span class="kb l" style="font-size:118px">2</span><span class="ke" style="font-size:84px">parking area</span></div>
    <!-- S4: 5 km loop -->
    <div class="abs" style="left:60px;top:170px" id="lp_k"><span class="kick"><span class="emo">🔁</span>1 LOOP</span></div>
    <div class="abs" style="left:60px;top:240px;display:flex;align-items:baseline;gap:12px" id="lp_t"><span class="ke" style="font-size:72px">hanya</span><span class="kb l" style="font-size:132px" id="lp_v">0.0</span><span class="ke" style="font-size:72px">km</span></div>
    <!-- S5: the persistent body-part card -->
    <div class="gl" id="bp" style="top:150px;padding:22px 30px 16px">
      <div style="display:flex;align-items:center;justify-content:space-between"><span class="kick" style="background:none;border:none;padding:0"><span class="emo">🕺</span>ROUTE ORANG LIDI</span><span style="font:800 30px/1 'PJS';color:rgba(255,255,255,.75)" id="bp_n">1 / 5</span></div>
      <div class="prog">${[0, 1, 2, 3, 4].map(i => `<i><b id="bpb${i}"></b></i>`).join('')}</div>
      <div style="position:relative;height:118px;overflow:hidden;margin-top:8px">
        <div id="bpl" style="position:absolute;left:0;right:0;top:0">
          ${[['🦵', 'Kaki kanan', 'start di sini'], ['💪', 'Tangan kanan', 'Persiaran Kampus'], ['🙂', 'Kepala', 'keliling stadium EduCity'], ['💪', 'Tangan kiri', 'Persiaran Ijazah'], ['🏁', 'Kaki kiri', 'finish di sini']].map((r, i) =>
            `<div class="srow" id="bpr${i}" style="height:118px"><span class="n">${i + 1}</span><span class="t">${r[1]}<small>${r[2]}</small></span><span class="emo">${r[0]}</span></div>`).join('')}
        </div>
      </div>
    </div>
    <div class="stk lime" id="any" style="left:60px;top:420px;font-size:36px"><i style="font-size:42px">start mana-mana pun boleh</i><span class="emo" style="font-size:42px">👌</span></div>
    <!-- S6: breezy night -->
    <svg id="wind" width="1080" height="1920" style="position:absolute;inset:0;opacity:0;overflow:visible"><g fill="none" stroke="rgba(255,255,255,.75)" stroke-width="6" stroke-linecap="round">
      ${[0, 1, 2, 3, 4].map(i => `<path class="wl" d="M-200 ${520 + i * 120} c 160 -40 300 40 460 0 s 300 -40 460 0 c 60 14 90 40 60 70 c -30 30 -80 0 -50 -30"/>`).join('')}</g></svg>
    <div class="chip8" id="c_brz" style="left:60px;top:200px"><span class="emo">🌬️</span><b>Breezy</b> angin malam</div>
    <div class="chip8" id="c_shd" style="left:60px;top:300px"><span class="emo">🌙</span>Memang <b>syahdu</b> beb</div>
    <!-- S7: cafes -->
    <div class="chip8" id="c_caf" style="left:60px;top:200px"><span class="emo">☕</span>Banyak <b>cafe</b></div>
    <div class="chip8" id="c_std" style="left:60px;top:300px"><span class="emo">📍</span>Dalam <b>stadium EduCity</b></div>
    <!-- S8: safe -->
    <div class="gl" id="ckl" style="top:150px;padding:24px 30px 28px">
      <div style="display:flex;align-items:baseline;gap:14px"><span class="ke" style="font-size:62px">route ni</span><span class="kb l" style="font-size:58px">SELAMAT</span><span class="emo" style="font-size:48px">🛡️</span></div>
      ${[['🏃‍♀️', 'Solo runner'], ['👨‍👩‍👧', 'Bawa kids pun boleh'], ['🛝', 'Ada tempat main kids'], ['🏋️', 'Simple gym']].map((r, i) =>
        `<div class="ck8" id="ck${i}"><span class="emo">${r[0]}</span>${r[1]}<span class="bx" id="ckb${i}">✓</span></div>`).join('')}
    </div>
    <!-- S9: CTA -->
    <div class="gl" id="poll" style="top:150px;padding:24px 30px 28px">
      <div style="display:flex;align-items:baseline;gap:14px;flex-wrap:wrap"><span class="ke" style="font-size:58px">siapa suka tempat</span><span class="kb l" style="font-size:60px">TENANG?</span><span class="emo" style="font-size:50px">😌</span></div>
      <div style="display:flex;gap:18px;margin-top:20px">
        <div class="stk white" id="op0" style="position:relative;flex:1;justify-content:center"><span class="emo">🙋</span>Saya!</div>
        <div class="stk dark" id="op1" style="position:relative;flex:1;justify-content:center"><span class="emo">👀</span>Nak try</div></div>
    </div>
    <div id="cmt" style="position:absolute;left:60px;top:470px;width:860px;display:flex;gap:18px;align-items:flex-start">
      <div style="width:84px;height:84px;border-radius:50%;flex:none;background:linear-gradient(135deg,#FF2340,#D90429);display:flex;align-items:center;justify-content:center;font-size:44px" class="emo">💬</div>
      <div style="padding:22px 28px;border-radius:8px 34px 34px 34px;background:#fff;color:var(--ink);box-shadow:0 14px 34px rgba(0,0,0,.3)">
        <div style="font:800 26px/1 'PJS';color:#1B2A5C;letter-spacing:.06em">RUNNERS</div>
        <div style="font:700 40px/1.2 'PJS';margin-top:10px">comment sikit di bawah! <span class="emo">👇</span></div></div>
    </div>
    <div id="nmt" class="abs" style="left:0;right:0;top:640px;display:flex;justify-content:center"><div style="display:inline-flex;align-items:center;gap:14px;padding:14px 30px 14px 16px;border-radius:999px;background:#fff;box-shadow:0 12px 30px rgba(0,0,0,.35)">
      <span style="width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#FF2340,#D90429);display:flex;align-items:center;justify-content:center;font-size:30px" class="emo">🏃‍♀️</span>
      <span style="font:800 40px/1 'PJS';color:#0A1230">Amalina Ilias</span></div></div>
  </div>`);
  const ELV = $('elev9'), ELVL = ELV.getTotalLength(); ELV.style.strokeDasharray = ELVL;

  function renderBody(t) {
    renderMap(t);
    if (t < S1 - 0.3) { $('body9').style.display = 'none'; return; }
    $('body9').style.display = '';
    const tg = (a, b) => E.outCubic(P(t, a, 0.25)) * (1 - E.inCubic(P(t, b - 0.2, 0.2)));
    $('topg').style.opacity = Math.max(tg(S1, S2), tg(S2, S3), tg(S6, S8)).toFixed(3);
    // S1 chips
    const o1 = S2 - 0.12;
    [['c_ten', WS(24)], ['c_bis', WS(26)], ['c_rec', WS(34)]].forEach(([id, t0]) => pop($(id), t, t0 - 0.1, { from: 0.4, d: 0.35, tout: o1, dout: 0.12 }));
    if (ee($('c_ele'), t, WS(37) - 0.1, o1, { dy: 20, dout: 0.12 })) ELV.style.strokeDashoffset = (ELVL * (1 - E.inOut(P(t, WS(37), 0.9)))).toFixed(1);
    // S2 location
    const o2 = S3 - 0.12;
    ee($('loc_k'), t, S2 + 0.05, o2, { dy: 16, dout: 0.12 });
    ee($('loc_s'), t, WS(41) - 0.08, o2, { dy: 18, blur: 8, dout: 0.12 });
    pop($('loc_b'), t, WS(43) - 0.08, { from: 1.8, d: 0.34, rot: -4, tout: o2, dout: 0.12 });
    pop($('loc_c'), t, WS(44) - 0.08, { from: 0.4, d: 0.35, tout: o2, dout: 0.12 });
    const le = $('loc_e');
    if (pop(le, t, WS(46) - 0.08, { from: 0.4, d: 0.38, rot: -6, tout: o2, dout: 0.12 })) le.style.transform += ' rotate(-2deg)';
    // S3 parking title
    ee($('pk_k'), t, S3 + 0.05, S4 - 0.12, { dy: 16, dout: 0.12 });
    pop($('pk_t'), t, WS(52) - 0.08, { from: 1.6, d: 0.34, tout: S4 - 0.12, dout: 0.12 });
    // S4 5 km loop
    ee($('lp_k'), t, S4 + 0.05, S5 - 0.1, { dy: 16, dout: 0.12 });
    const lp = $('lp_t');
    if (ee(lp, t, S4 + 0.02, S5 - 0.1, { dy: 20, dout: 0.12 })) {
      $('lp_v').textContent = (5 * E.inOut(P(t, S4 + 0.05, WS(73) + 0.2 - S4))).toFixed(1).replace(/\.0$/, '');
      lp.style.transform += ` scale(${(1 + 0.12 * bell(P(t, WS(73) + 0.15, 0.35))).toFixed(3)})`;
    }
    // S5 persistent body-part card (slides between parts, progress 1..5, upcoming rows faint)
    const any = $('any');
    if (pop(any, t, WS(79) - 0.08, { from: 0.4, d: 0.38, rot: -6, tout: PT[0] - 0.3, dout: 0.15 })) any.style.transform += ' rotate(-2deg)';
    const bp = $('bp');
    if (ee(bp, t, PT[0] - 0.4, S6 - 0.12, { dy: 30, dout: 0.14 })) {
      const cur = Math.max(0, PT.reduce((c, x, i) => (t >= x - 0.1 ? i : c), 0));
      const sl = cur === 0 ? 0 : lerp(cur - 1, cur, E.inOut(P(t, PT[cur] - 0.1, 0.42)));
      $('bpl').style.transform = `translateY(${(-118 * sl).toFixed(1)}px)`;
      $('bp_n').textContent = `${cur + 1} / 5`;
      PT.forEach((x, i) => {
        $('bpb' + i).style.width = (100 * E.outCubic(P(t, x - 0.1, 0.45))).toFixed(1) + '%';
        const r = $('bpr' + i); r.classList.toggle('on', t >= x - 0.1); r.style.opacity = (t >= x - 0.1 ? 1 : 0.35).toFixed(2);
      });
      bp.style.transform += ` scale(${(1 + 0.025 * PT.slice(1).reduce((a, x) => a + bell(P(t, x - 0.1, 0.4)), 0)).toFixed(4)})`;
    }
    // S6 breezy
    const wd = $('wind');
    if (show(wd, t >= S6 && t < S7 ? E.outCubic(P(t, S6, 0.5)) * (1 - E.inCubic(P(t, S7 - 0.3, 0.3))) * 0.8 : 0)) {
      wd.querySelectorAll('.wl').forEach((p, i) => { const x = ((t - S6) * (380 + 70 * i) + i * 260) % 1700 - 300; p.style.transform = `translate(${x.toFixed(1)}px, ${(10 * Math.sin(t * 2 + i)).toFixed(1)}px)`; p.style.opacity = (0.35 + 0.4 * Math.abs(Math.sin(t * 1.3 + i))).toFixed(2); });
    }
    pop($('c_brz'), t, WS(118) - 0.1, { from: 0.4, d: 0.35, tout: S7 - 0.12, dout: 0.12 });
    pop($('c_shd'), t, WS(122) - 0.1, { from: 0.4, d: 0.35, tout: S7 - 0.12, dout: 0.12 });
    // S7 cafes
    pop($('c_caf'), t, WS(131) - 0.1, { from: 0.4, d: 0.35, tout: S8 - 0.12, dout: 0.12 });
    pop($('c_std'), t, WS(138) - 0.1, { from: 0.4, d: 0.35, tout: S8 - 0.12, dout: 0.12 });
    // S8 safety checklist
    if (ee($('ckl'), t, S8 + 0.05, S9 - 0.12, { dy: 30, dout: 0.14 })) {
      [[0, WS(146)], [1, WS(152)], [2, WS(159)], [3, WS(163)]].forEach(([i, ti]) => {
        const r = $('ck' + i), a = E.outExpo(P(t, ti - 0.12, 0.45));
        r.style.opacity = (0.32 + 0.68 * a).toFixed(3); r.style.transform = `translateX(${(16 * (1 - a)).toFixed(1)}px)`;
        const b = $('ckb' + i); b.classList.toggle('on', t > ti + 0.15); b.style.transform = `scale(${(1 + 0.4 * bell(P(t, ti + 0.15, 0.3))).toFixed(3)})`;
      });
    }
    // S9 CTA
    if (ee($('poll'), t, S9 + 0.05, END, { dy: 28 })) {
      pop($('op0'), t, WS(169) - 0.05, { from: 0.5 }); pop($('op1'), t, WS(171) - 0.05, { from: 0.5 });
      const hl = t > WS(171) ? Math.floor((t - WS(171)) * 5) % 2 : -1;
      $('op0').style.boxShadow = hl === 0 ? '0 0 0 6px rgba(255,35,64,.9)' : '0 12px 28px rgba(0,0,0,.28)';
    }
    const cm = $('cmt');
    if (pop(cm, t, WS(174) - 0.12, { from: 0.5, d: 0.4, rot: -4 })) cm.style.transform += ` translateY(${(-4 * Math.sin(t * 3)).toFixed(1)}px)`;
    pop($('nmt'), t, WS(177) + 0.1, { from: 0.5 });
  }

  // compositor hints: gentle zooms on cuts, shakes on the hits
  T.fe = { t0: 0, t1: HF, frame: false, zoom: 1.0, anchor: [540, 960], from: 1.08, d: 0.4 };
  T.bumps = [[WS(4) - 0.05, 0.035, 'g'], [WS(6) - 0.06, 0.03, 'g'], [WS(12) - 0.06, 0.04, 'g']].concat(BR.slice(1).map(b => [b[0], 0.03, 'g']));
  T.shakes = [[WS(12) - 0.06, 6, 0.3]];
  T.broll = BR;
  T.mus = { drop: R0, build: S4, r1: PT[0] - 0.03, stop: S6 - 0.3, back: S6, brk: S6, brk_end: S7, cta: S9, end: D.endStart };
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
  q(0.0, 'whoosh_up', -17); q(0.05, 'pop', -13); q(0.12, 'bass_hit', -14); q(WS(4) - 0.04, 'ding', -14);
  q(HF - 0.06, 'whoosh', -16); q(WS(6) - 0.08, 'pop', -12); q(WS(9) - 0.08, 'pop_lo', -15); q(WS(12) - 0.08, 'impact_soft', -12); q(WS(12) - 0.05, 'shimmer', -16);
  q(R0 - 0.42, 'shock_big', -1); q(R0, 'impact', -9); q(R0 + 0.02, 'glitch', -16);            // REVEAL: Route ORANG LIDI!
  q(WS(15) - 0.08, 'pop', -11); q(WS(16) - 0.04, 'boom', -6); q(WS(16) - 0.02, 'clap2', -14); q(R0 + 0.15, 'counter', -18);
  q(S1 - 0.18, 'whoosh_long', -14);
  // ---- S1
  q(WS(24) - 0.1, 'pop', -14); q(WS(26) - 0.1, 'pop', -14); q(WS(34) - 0.1, 'pop', -14); q(WS(37) - 0.1, 'swipe', -16); q(WS(39), 'ding', -18);
  // ---- S2
  q(S2 - 0.08, 'whoosh', -16); q(WS(43) - 0.08, 'impact_soft', -13); q(WS(43) - 0.05, 'shimmer', -16); q(WS(44) - 0.08, 'pop_lo', -15); q(WS(46) - 0.08, 'pop', -14);
  // ---- S3 parking (map)
  q(S3 - 0.08, 'whoosh_long', -15); q(WS(52) - 0.08, 'pop', -12); q(WS(55) - 0.1, 'pop', -12); q(WS(55) - 0.05, 'ding', -18);
  q(WS(62) - 0.1, 'pop', -12); q(WS(62) - 0.05, 'ding', -17); q(WS(70) - 0.1, 'tick', -14);
  // ---- S4 5 km loop
  q(S4 - 0.05, 'whoosh', -16); q(S4 + 0.05, 'counter', -17); q(WS(73) + 0.15, 'ding', -14);
  // ---- S5 body parts: rising level-up on each part, START / FINISH
  q(WS(79) - 0.08, 'pop', -14); q(PT[0] - 0.12, 'stamp_sm', -12);
  PT.forEach((x, i) => q(x - 0.22 - 0.02, 'part' + (i + 1), -6));
  q(PT[4] + 0.35, 'stamp_sm', -11); q(PT[4] + 0.4, 'clap2', -16);
  // ---- S6 breezy (music stops, calm)
  q(S6 - 0.3, 'whoosh_down', -15); q(S6 + 0.1, 'whoosh_long', -18); q(WS(118) - 0.1, 'whoosh', -19); q(WS(118) - 0.08, 'pop', -15); q(WS(122) - 0.08, 'shimmer', -17);
  // ---- S7 cafes
  q(S7 - 0.05, 'whoosh', -15); q(WS(131) - 0.1, 'pop', -13); q(WS(131) - 0.05, 'clink', -17); q(WS(138) - 0.1, 'pop', -14);
  // ---- S8 safe
  q(S8 - 0.05, 'swipe', -15); [WS(146), WS(152), WS(159), WS(163)].forEach(x => { q(x + 0.15, 'tick', -13); q(x + 0.18, 'ding', -18); });
  // ---- S9 CTA
  q(S9 - 0.1, 'whoosh_long', -15); q(WS(169) - 0.05, 'pop', -14); q(WS(171) - 0.05, 'pop', -14);
  q(WS(174) - 0.12, 'notif', -12); q(WS(177) + 0.1, 'pop', -12); q(WS(177) + 0.13, 'clap2', -16); q(D.endStart - 0.05, 'applause', -21);
  window.CUES = C;
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
    renderCaps(t);
    const cap = $('cap');
    cap.classList.toggle('map', (t >= S3 && t < S6 - 0.05) || t >= S9);
    if (t < HF || (t >= WS(14) - 0.08 && t < S1)) cap.style.display = 'none';      // the big statement / reveal title say it
  };
  window.READY = document.fonts.ready.then(() => true);
})();
