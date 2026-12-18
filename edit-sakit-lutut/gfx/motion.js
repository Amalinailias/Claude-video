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
  // VIDEO 12 — Sakit Lutut: Recovery Training untuk Runners. ~43-s cut on her voiceover: her exercise clips + text + song + SFX.
  // Neon ORANGE + black-blue outline. Every shot exactly as filmed on her phone (full frame: no crop, no push-in, no slim);
  // she sent a screenshot of her raw clip as "the original frame". No zoom pulses or shakes.
  // Motivational theme: a sticker on every move ('LET'S GO!', 'POWER!' …), 'PART 1 DONE ✅' + confetti, 'YOU GOT THIS!' at the end.
  // Hook: 'lepas lari, SAKIT LUTUT?' (pain flash on her knee) -> 'meh I spill' -> 'recovery training lutut PALING SIMPLE & BERKESAN'
  //       + 'tak guna equipment langsung', the titles behind her (cut-out in front).
  // Overview: 'ada 2 PART' with two video tiles (Part 1 body weight / Part 2 any pole) + '×8 kali each!'.
  // Parts: one persistent card (part kicker, progress bar); each move slides in on its name with a ×8 badge and its benefit (✅ …).
  // All times come from her voiceover (D.vo).
  // Closing: 'slow & steady, LUTUT HAPPY 👍' on her thumbs-up (IMG_6835 4:05), 'LARI PUN HAPPY!' back at the pole + safety + save & share + name.
  // =====================================================================
  const T = {};
  const BR = [];                                   // B-roll plan for the compositor: [t0, t1, clip, srcIn, rate]
  const br = (t0, t1, clip, src, rate = 1) => BR.push([+t0.toFixed(3), +t1.toFixed(3), clip, +src.toFixed(3), +rate.toFixed(4)]);
  const center = (html, top, id) => `<div class="abs" style="left:0;right:0;top:${top}px;display:flex;justify-content:center"><div id="${id}" style="position:relative">${html}</div></div>`;

  const V = D.vo;                                  // timeline from her voiceover
  const HK = V.hk;                                 // 'Ada 2 part' -> overview (music drop)
  const P1 = V.ex[0];                              // 'Part 1, squats'
  const X = D.ex;                                  // [{part, name, sub, clip, src}]
  const EX = V.ex.slice();
  const END = V.end;                               // 'slow dengan steady je' -> closing
  const DUR = EX.map((e, i) => (i < EX.length - 1 ? EX[i + 1] : END) - e);
  const P2i = X.findIndex(x => x.part === 2), P2 = EX[P2i];
  const NP = [P2i, X.length - P2i];                // exercises per part
  const KI = X.map((x, i) => (x.part === 2 ? i - P2i : i));   // index inside its part
  const SF = V.sf;                                 // safety line
  const CTA = V.cta;                               // 'save dan share'
  const TOTAL = V.total;
  D.total = TOTAL;

  // ---- B-roll: hook = her clip from 2:58, full frame (shakes out her legs, lifts her knee on 'sakit'); it keeps running under
  // the frosted overview. Tiles: wide (1.33x) crops of the squats (Part 1) and the pole wall sit (Part 2).
  const TL = V.tl;                                 // tile pops: 'Part 1 …' / 'Part 2 …'
  const X8 = V.x8;                                 // 'semua ni buat 8 kali each!'
  br(0, V.meh, 'IMG_6833_in', 0.1);               // IMG_6833 2:58 onwards, full frame (up to 'meh')
  br(V.meh, V.dan, 'IMG_6836_w', 0.0);            // from 'meh I spill': IMG_6836 at 3:38, wiping her face then hands on hips (her pick; 6834 1:38 was 'wobble')
  br(V.dan, P1, 'IMG_6833', 20.6);                // from 'dan berkesan': her steadiest lunge rep (0:20.6, down on 'berkesan', up on 'langsung'), on under the overview
  X.forEach((x, i) => br(EX[i], EX[i] + DUR[i], x.clip, x.src));
  const TH = D.thumbs;                             // closing: her thumbs-up (IMG_6835 4:05) on 'LUTUT HAPPY', back to the pole shot on 'LARI PUN HAPPY'
  br(END, V.cl3, TH.clip, TH.at - (V.cl2 - END));
  br(V.cl3, TOTAL, D.endClip, D.endSrc + (V.cl3 - END));
  T.pip = [[TL[0], P1, 'IMG_6833_t1w', 0.0, 66, 560, 440, 782, 'pop', 0, 0],
           [TL[1], P1, 'IMG_6836_t2w', 0.0, 574, 560, 440, 782, 'pop', 0, 0]];
  T.fe = { t0: 0, t1: V.meh, frame: false, zoom: 1.0, anchor: [540, 1900], from: 1.0, d: 0.55 };    // text behind her (no frame, no zoom)
  T.fe2 = { t0: V.meh, t1: HK, frame: false, zoom: 1.0, anchor: [540, 1900], from: 1.0, d: 0.01, front: true };   // close-up from 'meh': titles in front so her head never hides them
  const SL1 = V.sl1, SL2 = V.sl2;                  // 'SAKIT LUTUT?' slams on 'sakit'; 'PALING SIMPLE' on 'paling'
  T.bumps = [];                                    // no zoom pulses: every view stays exactly as filmed ('I want the phone's view. No change')
  T.shakes = [];                                   // no camera shake either
  T.slim = { IMG_6836_e: [0.10, 0.05], IMG_6835_g: [0.06, 0.05] };   // close shots (face big) -> lighter slim            // closing shot: she is close to the camera (face big) -> lighter slim, fit after her walk-in
  T.broll = BR; T.hk = HK; T.p1 = P1; T.p2 = P2; T.ex = EX; T.end = END; T.cta = CTA;

  // =====================================================================
  // HOOK
  // =====================================================================
  const KN = D.knee;                               // her raised knee on 'sakit' (full frame: the flash is drawn at 0.68x)
  add(`<div id="hk" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div id="hkB" class="behindonly abs" style="left:0;top:0;width:1080px;height:1920px">
      <div id="topgB" style="position:absolute;left:0;right:0;top:200px;height:560px;background:linear-gradient(180deg,rgba(6,10,28,0) 0%,rgba(6,10,28,.42) 32%,rgba(6,10,28,.42) 74%,rgba(6,10,28,0) 100%)"></div>
      ${center(`<span class="ke" style="position:relative;font-size:96px" id="h_a1" data-rr="inline-block">lepas lari,</span>`, 330, 'h_a1_w')}
      ${center(`<span class="kb l" style="position:relative;font-size:122px" id="h_a2" data-rr="inline-block">SAKIT LUTUT?</span>`, 438, 'h_a2_w')}
      ${center(`<span class="ke" style="position:relative;font-size:84px" id="h_b1" data-rr="inline-block">recovery training lutut</span>`, 300, 'h_b1_w')}
      ${center(`<span class="kb l" style="position:relative;font-size:114px" id="h_b2" data-rr="inline-block">PALING SIMPLE</span>`, 398, 'h_b2_w')}
      ${center(`<span class="kb" style="position:relative;font-size:114px" id="h_b3" data-rr="inline-block">&amp; BERKESAN</span>`, 528, 'h_b3_w')}
    </div>
    <div class="pain" id="pn" style="left:${KN[0]}px;top:${KN[1]}px;transform:scale(.68)">
      <div class="gw" id="pn_g"></div><div class="rg" id="pn_r"></div>
      <svg width="300" height="300" viewBox="-150 -150 300 300" id="pn_s">
        ${[-150, -110, -70, 110, 150, 30].map((a, k) => { const r = Math.PI * a / 180, r0 = 78, r1 = 128 + (k % 2) * 16;
          return `<path d="M${(r0 * Math.cos(r)).toFixed(1)},${(r0 * Math.sin(r)).toFixed(1)} L${(r1 * Math.cos(r)).toFixed(1)},${(r1 * Math.sin(r)).toFixed(1)}" stroke="#0A1230" stroke-width="15" stroke-linecap="round"/>
                  <path d="M${(r0 * Math.cos(r)).toFixed(1)},${(r0 * Math.sin(r)).toFixed(1)} L${(r1 * Math.cos(r)).toFixed(1)},${(r1 * Math.sin(r)).toFixed(1)}" stroke="#FF3B3B" stroke-width="8" stroke-linecap="round"/>`; }).join('')}
      </svg>
    </div>
    <div class="bang" id="pn_b" style="left:462px;top:1400px;font-size:80px">!!</div>
    <div class="stk white" id="h_sp" style="left:790px;top:1230px">meh I spill <span class="emo">👇</span></div>
    <div class="stk lime" id="h_eq" style="left:26px;top:1452px;white-space:normal;width:330px;line-height:1.12;font-size:36px;align-items:flex-start"><span class="emo" style="font-size:40px">✅</span><span>tak guna equipment langsung!</span></div>
  </div>`);

  function renderHook(t) {
    const on = t < HK + 0.3;
    $('hk').style.display = on ? '' : 'none'; $('hkB').style.display = on ? '' : 'none';
    if (!on) { $('topgB').style.opacity = '0'; return; }               // reset: frames render out of order on 4 workers
    const OUT = HK - 0.22, AO = V.meh - 0.15;   // 'lepas lari, SAKIT LUTUT?' fades out on the cut to her close-up
    $('topgB').style.opacity = (E.outCubic(P(t, 0, 0.35)) * (1 - E.inCubic(P(t, OUT, 0.22)))).toFixed(3);
    ee($('h_a1'), t, 0.06, AO, { dy: 26, blur: 10, din: 0.4, dout: 0.18 });
    pop($('h_a2'), t, SL1, { from: 1.5, d: 0.4, rot: -4, tout: AO, dout: 0.18 });
    ee($('h_b1'), t, V.rec - 0.06, OUT, { dy: 26, blur: 10, din: 0.35, dout: 0.18 });
    pop($('h_b2'), t, SL2, { from: 1.5, d: 0.4, rot: -4, tout: OUT, dout: 0.18 });
    pop($('h_b3'), t, V.berk, { from: 1.5, d: 0.4, rot: 3, tout: OUT, dout: 0.18 });
    // pain flash on the knee (she is looking down at it): heartbeat pulses, shock lines, '!!'
    const pa = P(t, SL1 - 0.4, 0.18), pb = E.inCubic(P(t, SL1 + 0.62, 0.25));
    const po = pa * (1 - pb);
    if (show($('pn'), po)) {
      const beat = 0.5 * bell(P(t, SL1 - 0.37, 0.32)) + 0.6 * bell(P(t, SL1, 0.32)) + 0.35 * bell(P(t, SL1 + 0.36, 0.3));
      $('pn_g').style.transform = `scale(${(0.75 + 0.5 * beat).toFixed(3)})`;
      $('pn_g').style.opacity = (0.55 + 0.45 * beat).toFixed(3);
      $('pn_r').style.transform = `scale(${(0.6 + 0.4 * E.outBack(P(t, SL1 - 0.4, 0.3)) + 0.25 * beat).toFixed(3)})`;
      $('pn_s').style.transform = `scale(${(0.7 + 0.3 * E.outBack(P(t, SL1 - 0.37, 0.3)) + 0.12 * beat).toFixed(3)})`;
    }
    pop($('pn_b'), t, SL1 - 0.3, { from: 0.3, d: 0.3, rot: -18, tout: SL1 + 0.62, dout: 0.22, base: 'rotate(-12deg)' });
    pop($('h_sp'), t, V.meh, { from: 0.4, d: 0.38, rot: 10, tout: V.dan - 0.18, dout: 0.18, base: 'rotate(4deg)' });   // out before the cut to the lunge (her fists reach its spot)
    pop($('h_eq'), t, V.eqp, { from: 0.4, d: 0.38, rot: -10, tout: OUT, dout: 0.18, base: 'rotate(-3deg)' });
  }

  // =====================================================================
  // OVERVIEW — 'ada 2 PART': frosted background, two video tiles (drawn by the compositor), labels, ×8
  // =====================================================================
  add(`<div id="ov" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div class="gl" id="ovbg" style="left:0;top:0;width:1080px;height:1920px;border-radius:0;border:0;padding:0;box-shadow:none;background:rgba(6,10,28,.34)"></div>
    ${center(`<span class="ke" style="position:relative;font-size:84px" id="ov_t1" data-rr="inline-block">ada</span>`, 258, 'ov_t1_w')}
    ${center(`<span class="kb l" style="position:relative;font-size:124px" id="ov_t2" data-rr="inline-block">2 PART <span class="emo" style="-webkit-text-stroke:0">👇</span></span>`, 356, 'ov_t2_w')}
    ${[['PART 1', 'body weight je', '🙌', 'buat dekat mana-mana'], ['PART 2', 'mana-mana tiang', '🧍‍♀️', 'sandar &amp; pegang untuk support']].map((l, k) => `
      <div class="abs ovl" id="ovl${k}" style="left:${59 + 508 * k}px;top:1380px;width:454px;text-align:center">
        <div class="xt2">${l[0]}</div>
        <div class="ovh">${l[1]} <span class="emo">${l[2]}</span></div>
        <div class="ovs">${l[3]}</div>
      </div>`).join('')}
    <div id="ov8" class="abs" style="left:0;right:0;top:1630px;display:flex;justify-content:center">
      <div class="stk lime" id="ov8_p" data-rr="inline-flex" style="position:relative;font-size:46px"><b style="font-size:58px;letter-spacing:-.02em">×8</b><i style="font:italic 400 48px/1 'ISerif'">kali each!</i><span class="emo">💪</span></div></div>
  </div>`);
  $('ov8').dataset.d = 'flex';

  function renderOverview(t) {
    const on = t >= HK - 0.25 && t < P1 + 0.2;
    if (!on) { $('ov').style.display = 'none'; return; }
    $('ov').style.display = '';
    const a = E.outCubic(P(t, HK - 0.2, 0.35)), b = E.inCubic(P(t, P1 - 0.25, 0.25));
    $('ovbg').style.opacity = (a * (1 - b)).toFixed(4);
    ee($('ov_t1'), t, HK - 0.05, P1 - 0.28, { dy: 26, blur: 10, din: 0.4, dout: 0.22 });
    pop($('ov_t2'), t, HK + 0.02, { from: 1.4, d: 0.4, rot: -4, tout: P1 - 0.28, dout: 0.22 });
    [0, 1].forEach(k => ee($('ovl' + k), t, TL[k] + 0.25, P1 - 0.28, { dy: 30, blur: 8, din: 0.4, dout: 0.22 }));
    show($('ov8'), t >= X8 - 0.05 ? 1 : 0);
    pop($('ov8_p'), t, X8, { from: 0.4, d: 0.4, rot: -8, tout: P1 - 0.28, dout: 0.22, base: 'rotate(-2deg)' });
  }

  // =====================================================================
  // PARTS — one persistent card at the top (over the night sky): kicker + purpose of the part + progress;
  // the move's name slides in with a ×8 badge
  // =====================================================================
  add(`<div id="xc" class="gl" style="top:110px;padding:30px 40px 34px">
    <div class="xk" style="position:relative">
      <span id="xk1">PART 1 · <i>body weight je</i> <span class="emo" style="font-size:30px">🙌</span></span>
      <span id="xk2" style="position:absolute;left:0;top:0">PART 2 · <i>mana-mana tiang</i> <span class="emo" style="font-size:30px">🧍‍♀️</span></span>
      <b id="xn">1/${NP[0]}</b></div>
    <div class="prog" id="xpg1">${X.filter(x => x.part === 1).map(() => '<i><b></b></i>').join('')}</div>
    <div class="prog" id="xpg2">${X.filter(x => x.part === 2).map(() => '<i><b></b></i>').join('')}</div>
    <div id="xsl" style="position:relative;margin-top:24px">
      ${X.map((x, i) => `<div class="xs" id="xs${i}">
        <div class="xh"><span class="xnum">${KI[i] + 1}</span><div class="xnm"><div class="xname">${x.name}</div></div>
          <span class="x8" id="x8_${i}" data-rr="flex"><b>×8</b><i>kali</i></span></div>
        <div class="xben"><span class="emo">✅</span><span>${x.ben}</span></div>
      </div>`).join('')}
    </div>
  </div>`);
  add(`<div id="p2s" class="abs" style="left:0;right:0;top:612px;display:flex;justify-content:center">
    <div class="stk lime" id="p2s_p" data-rr="inline-flex" style="position:relative;font-size:50px">PART 2 <i style="font-size:54px">· cari mana-mana tiang!</i><span class="emo">🧍‍♀️</span></div></div>`);
  $('p2s').dataset.d = 'flex';
  let XH = null, XPAD = 0;
  function initCard() {                            // once, after the fonts are in: shrink long names to fit, measure the slides
    if (XH) return;
    const card = $('xc'), cd = card.style.display; card.style.display = '';
    $('xpg2').style.display = 'none';
    XH = X.map((_, i) => {
      const s = $('xs' + i), d0 = s.style.display; s.style.display = '';
      const nm = s.querySelector('.xname'), av = 880 - 84 - 2 * 22 - 132 - 6;
      if (nm.scrollWidth > av) nm.style.fontSize = Math.max(40, 62 * av / nm.scrollWidth).toFixed(1) + 'px';
      const h = s.offsetHeight; s.style.display = d0; return h;
    });
    XPAD = $('xsl').offsetTop + 34;                // top padding + kicker + purpose + progress bar + gap, plus the bottom padding
    $('xpg2').style.display = '';
    card.style.display = cd;
  }

  function renderEx(t) {
    initCard();
    const on = t >= P1 - 0.05 && t < END + 0.35;
    const card = $('xc');
    if (!on) { card.style.display = 'none'; show($('p2s'), 0); return; }
    card.style.display = '';
    const a = E.outCubic(P(t, P1 - 0.05, 0.45)), b = E.inCubic(P(t, END - 0.05, 0.35));
    card.style.opacity = (a * (1 - b)).toFixed(4);
    card.style.transform = `translateY(${((1 - a) * -60 - b * 40).toFixed(1)}px) scale(${(0.96 + 0.04 * a).toFixed(4)})`;
    let i = 0; EX.forEach((e, k) => { if (t >= e - 1e-6) i = k; });
    const part = X[i].part;
    // card height eases between slides
    const hp = i > 0 ? XH[i - 1] : XH[0], hk = E.inOut(P(t, EX[i] - 0.05, 0.3));
    card.style.height = (XPAD + hp + (XH[i] - hp) * hk).toFixed(1) + 'px';
    $('xn').textContent = `${KI[i] + 1}/${NP[part - 1]}`;
    // kicker + progress row swap at Part 2
    const k2 = E.inOut(P(t, P2 - 0.1, 0.4));
    ['xk'].forEach(id => {
      $(id + '1').style.opacity = (1 - k2).toFixed(3); $(id + '2').style.opacity = k2.toFixed(3);
      $(id + '1').style.transform = `translateY(${(-18 * k2).toFixed(1)}px)`; $(id + '2').style.transform = `translateY(${(18 * (1 - k2)).toFixed(1)}px)`;
    });
    $('xpg1').style.display = part === 1 ? '' : 'none'; $('xpg2').style.display = part === 2 ? '' : 'none';
    X.forEach((_, k) => {
      const el = $('xs' + k);
      const inn = E.outCubic(P(t, EX[k] + 0.02, 0.35));
      const out = k < X.length - 1 ? E.inCubic(P(t, EX[k + 1] - 0.12, 0.24)) : 0;
      const op = (k === 0 ? 1 : inn) * (1 - out);
      if (!show(el, op)) return;
      el.style.transform = `translateX(${(k === 0 ? 0 : (1 - inn) * 90) - out * 70}px)`;
      el.style.filter = (k > 0 && inn < 1) || out > 0 ? `blur(${((k > 0 ? (1 - inn) * 8 : 0) + out * 6).toFixed(2)}px)` : 'none';
      const num = el.querySelector('.xnum');
      num.style.transform = `scale(${(1 + 0.22 * bell(P(t, EX[k] + 0.05, 0.4))).toFixed(4)})`;
      pop($('x8_' + k), t, EX[k] + 0.14, { from: 0.35, d: 0.42, rot: 14, base: 'rotate(-4deg)' });
    });
    // progress: done segments of this part full, the current one fills over the move (timer)
    const row = $(part === 1 ? 'xpg1' : 'xpg2'), off = part === 1 ? 0 : P2i;
    [...row.children].forEach((s, j) => {
      const k = j + off;
      const f = k < i ? 1 : k > i ? 0 : P(t, EX[k], DUR[k] - 0.1);
      s.firstChild.style.width = (100 * f).toFixed(2) + '%';
    });
    // Part 2 stinger
    show($('p2s'), t >= P2 + 0.95 && t < P2 + 2.6 ? 1 : 0);          // after the PART 1 DONE stamp
    pop($('p2s_p'), t, P2 + 1.0, { from: 0.4, d: 0.4, rot: -6, tout: P2 + 2.3, dout: 0.25, base: 'rotate(-2deg)' });
  }

  // =====================================================================
  // ENDING — closing line, one safety line (a guide, not a promise), save & share, name tag
  // =====================================================================
  add(`<div id="cl" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div id="clg" style="position:absolute;left:0;right:0;top:190px;height:640px;background:linear-gradient(180deg,rgba(6,10,28,0) 0%,rgba(6,10,28,.45) 26%,rgba(6,10,28,.45) 78%,rgba(6,10,28,0) 100%)"></div>
    ${center(`<span class="ke" style="position:relative;font-size:84px" id="cl1" data-rr="inline-block">slow dengan steady je,</span>`, 262, 'cl1_w')}
    ${center(`<span class="kb l" style="position:relative;font-size:118px" id="cl2" data-rr="inline-block">LUTUT HAPPY,</span>`, 366, 'cl2_w')}
    ${center(`<span class="kb" style="position:relative;font-size:96px" id="cl3" data-rr="inline-block">LARI PUN HAPPY! <span class="emo" style="-webkit-text-stroke:0">🧡</span></span>`, 506, 'cl3_w')}
    ${center(`<span class="ke" style="position:relative;font-size:100px" id="yg1" data-rr="inline-block">you got</span>`, 290, 'yg1_w')}
    ${center(`<span class="kb l" style="position:relative;font-size:150px" id="yg2" data-rr="inline-block">THIS! <span class="emo" style="-webkit-text-stroke:0">💪</span></span>`, 396, 'yg2_w')}
  </div>`);
  // thumbs-up shot (close: her head is where the titles sit): the first two titles in the lower third, over her top
  add(`<div id="clB" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div id="clgB" style="position:absolute;left:0;right:0;top:1120px;height:500px;background:linear-gradient(180deg,rgba(6,10,28,0) 0%,rgba(6,10,28,.45) 28%,rgba(6,10,28,.45) 76%,rgba(6,10,28,0) 100%)"></div>
    ${center(`<span class="ke" style="position:relative;font-size:84px" id="cl1B" data-rr="inline-block">slow dengan steady je,</span>`, 1236, 'cl1B_w')}
    ${center(`<span class="kb l" style="position:relative;font-size:118px" id="cl2B" data-rr="inline-block">LUTUT HAPPY, <span class="emo" style="-webkit-text-stroke:0">👍</span></span>`, 1336, 'cl2B_w')}
  </div>`);
  add(`<div id="sf" class="abs" style="left:0;right:0;top:1392px;display:flex;justify-content:center">
    <div class="stk dark" id="sf_p" data-rr="inline-flex" style="position:relative;font-size:34px"><span class="emo" style="font-size:38px">⚠️</span>Sakit tajam? <b style="color:var(--lime)">STOP</b> &amp; jumpa physio</div></div>`);
  add(`<div id="cta" class="abs" style="left:0;right:0;top:1500px;display:flex;justify-content:center">
    <div class="stk lime" id="cta_p" data-rr="inline-flex" style="position:relative;font-size:36px"><span class="emo">🔖</span>save &amp; share dengan geng runners korang!</div></div>`);
  add(`<div id="nmt" class="abs" style="left:0;right:0;top:1620px;display:flex;justify-content:center"><div style="display:inline-flex;align-items:center;gap:14px;padding:14px 30px 14px 16px;border-radius:999px;background:#fff;box-shadow:0 12px 30px rgba(0,0,0,.35)">
      <span style="width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#FF7A00,#FFB15C);display:flex;align-items:center;justify-content:center;font-size:30px" class="emo">🏃‍♀️</span>
      <span style="font:800 40px/1 'PJS';color:#0A1230">Amalina Ilias</span></div></div>`);
  ['sf', 'cta', 'nmt'].forEach(id => { $(id).dataset.d = 'flex'; });   // their display before any frame hides them

  function renderEnd(t) {
    const on = t >= END - 0.1;
    if (!on) { ['cl', 'clB', 'sf', 'cta', 'nmt'].forEach(id => show($(id), 0)); return; }   // show() keeps each element's own display (flex)
    show($('cl'), 1);
    const YG = V.vend + 0.05;                      // her last word -> 'you got THIS!' takes over the closing titles
    const inB = t < V.cl3;                         // thumbs-up shot: the first two titles sit low; at the cut they are at the top
    show($('clB'), inB ? 1 : 0);
    const sx = inB ? 'B' : '';
    if (inB) { $('clg').style.opacity = '0'; show($('cl1'), 0); show($('cl2'), 0); }
    $('clg' + sx).style.opacity = E.outCubic(P(t, END, 0.35)).toFixed(3);
    ee($('cl1' + sx), t, END + 0.08, YG - 0.25, { dy: 26, blur: 10, din: 0.4, dout: 0.22 });
    pop($('cl2' + sx), t, V.cl2, { from: 1.5, d: 0.4, rot: -4, tout: YG - 0.25, dout: 0.22 });
    pop($('cl3'), t, V.cl3, { from: 1.5, d: 0.4, rot: 3, tout: YG - 0.25, dout: 0.22 });
    ee($('yg1'), t, YG - 0.02, 1e9, { dy: 26, blur: 10, din: 0.35 });
    pop($('yg2'), t, YG + 0.1, { from: 1.6, d: 0.4, rot: -5 });
    show($('sf'), t >= SF - 0.05 ? 1 : 0);
    pop($('sf_p'), t, SF, { from: 0.5, d: 0.4, rot: -5 });
    show($('cta'), t >= CTA - 0.05 ? 1 : 0);
    pop($('cta_p'), t, CTA, { from: 0.4, d: 0.4, rot: -6, base: 'rotate(-2deg)' });
    ee($('nmt'), t, V.nmt, 1e9, { dy: 30, blur: 6, din: 0.45 });
  }

  // =====================================================================
  // MOTIVATION — a sticker above her head on every move ('LET'S GO! 🔥' …), floating emojis beside her,
  // 'PART 1 DONE ✅' stamp + confetti at Part 2, confetti on 'LARI PUN HAPPY!' and on 'you got THIS!'
  // =====================================================================
  const BX = D.box;
  X.forEach((x, i) => {
    if (!x.mot) return;
    const b = BX[i], cx = Math.min(830, Math.max(250, (b[0] + b[2]) / 2)), top = Math.max(600, b[1] - 175);
    add(`<div id="mt${i}" class="abs" style="left:${(cx - 540).toFixed(0)}px;width:1080px;top:${top}px;display:flex;justify-content:center">
      <div class="stk ${i % 2 ? 'white' : 'lime'} mot" id="mt${i}_p" data-rr="inline-flex" style="position:relative">${x.mot}<span class="emo">${x.me}</span></div></div>`);
    $('mt' + i).dataset.d = 'flex';
    [0, 1, 2].forEach(k => {
      const right = b[2] + 30 < 940;               // no room on her right (her head is there on the reverse nordics): all on the left
      const fx = k === 1 && right ? b[2] + 30 : Math.max(20, b[0] - 110 - (k === 2 ? 40 : 0) - (k === 1 ? 150 : 0));
      add(`<div class="flo emo" id="fl${i}_${k}" style="left:${fx}px;top:${b[1] + 260 + (k === 2 ? 120 : 0)}px">${x.me}</div>`);
    });
  });
  function renderMot(t) {
    X.forEach((x, i) => {
      if (!x.mot) return;
      const t0 = EX[i] + 0.45, t1 = (i < X.length - 1 ? EX[i + 1] : END) - 0.2;
      const on = t >= t0 - 0.02 && t < t1 + 0.3;
      show($('mt' + i), on ? 1 : 0);
      if (on) pop($('mt' + i + '_p'), t, t0, { from: 0.3, d: 0.42, rot: i % 2 ? 12 : -12, tout: t1, dout: 0.2, base: `rotate(${i % 2 ? 4 : -4}deg)` });
      [0, 1, 2].forEach(k => {
        const el = $(`fl${i}_${k}`), s0 = t0 + 0.1 + 0.2 * k, d = Math.max(0.6, Math.min(1.3, t1 + 0.2 - s0));
        const u = P(t, s0, d);
        if (!show(el, t >= s0 && t < s0 + d ? Math.min(1, u * 5) * (1 - E.inCubic(P(t, s0 + 0.6 * d, 0.4 * d))) : 0)) return;
        el.style.transform = `translate(${(14 * Math.sin(6 * (t - s0) + k * 2)).toFixed(1)}px, ${(-280 * E.outCubic(u)).toFixed(1)}px)`;
      });
    });
  }

  // PART 1 DONE stamp (slams in as Part 2 starts), then the Part 2 stinger takes its place
  add(`<div id="p1d" class="abs" style="left:0;right:0;top:572px;display:flex;justify-content:center;z-index:6">
    <div class="stampS" id="p1d_p" data-rr="flex" style="position:relative;flex-direction:row;gap:16px;padding:14px 30px 16px">
      <b style="font-size:66px">PART 1</b><i style="font:italic 400 70px/1 'ISerif';color:#fff;margin:0">done!</i><span class="emo" style="font-size:62px">✅</span></div></div>`);
  $('p1d').dataset.d = 'flex';
  function renderStamp(t) {
    const on = t >= P2 - 0.02 && t < P2 + 1.25;
    show($('p1d'), on ? 1 : 0);
    if (on) pop($('p1d_p'), t, P2, { from: 2.4, d: 0.3, rot: -14, tout: P2 + 0.95, dout: 0.22, base: 'rotate(-5deg)' });
  }

  // confetti: one seeded pool of paper pieces, re-used by each burst (pieces are plain divs: no text raster issue)
  const NCF = 70, CFC = ['#FF7A00', '#FFFFFF', '#FFC83D', '#3FD0C9', '#FF4FA3', '#0A1230', '#FF7A00'];
  let sd = 20251218; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const CFP = Array.from({ length: NCF }, (_, k) => ({ side: k % 2, ang: rnd(), sp: rnd(), spin: (rnd() - 0.5) * 1500, fl: 5 + rnd() * 9,
    ph: rnd() * 6.28, del: rnd() * 0.14, w: 12 + rnd() * 8, h: 20 + rnd() * 12, col: CFC[k % CFC.length] }));
  add(`<div id="cf" class="abs" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden;z-index:5">${CFP.map((p, k) =>
    `<i class="cf" id="cf${k}" data-rr="block" style="width:${p.w.toFixed(1)}px;height:${p.h.toFixed(1)}px;margin:${(-p.h / 2).toFixed(1)}px 0 0 ${(-p.w / 2).toFixed(1)}px;background:${p.col}"></i>`).join('')}</div>`);
  const CFB = [[P2 + 0.02, 'pop', 540, 640], [V.cl3, 'cannon', 1400], [V.vend + 0.05, 'cannon', 1350]];
  const CFD = 2.3, KD = 2.4, GT = 260;            // burst length, drag (1/s), terminal fall speed (px/s)
  function renderConfetti(t) {
    let b = null; CFB.forEach(x => { if (t >= x[0] && t < x[0] + CFD) b = x; });
    if (!b) { $('cf').style.display = 'none'; return; }
    $('cf').style.display = '';
    CFP.forEach((p, k) => {
      const el = $('cf' + k), tau = t - b[0] - p.del;
      if (tau <= 0) { el.style.display = 'none'; return; }
      let x0, y0, vx, vy;
      if (b[1] === 'pop') { const a = p.ang * 2 * Math.PI, v = 650 + 1000 * p.sp; x0 = b[2]; y0 = b[3]; vx = Math.cos(a) * v; vy = Math.sin(a) * v * 0.85 - 500; }
      else { const a = (58 + 24 * p.ang) * Math.PI / 180, v = 1700 + 1100 * p.sp; x0 = p.side ? 1100 : -20; y0 = b[2]; vx = (p.side ? -1 : 1) * Math.cos(a) * v; vy = -Math.sin(a) * v; }
      const f = (1 - Math.exp(-KD * tau)) / KD;
      const x = x0 + vx * f + 22 * Math.sin(p.fl * tau + p.ph) * Math.min(1, tau * 2);
      const y = y0 + (vy - GT) * f + GT * tau;
      el.style.display = '';
      el.style.opacity = (1 - E.inCubic(P(tau, CFD - 0.6, 0.45))).toFixed(3);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(p.spin * tau).toFixed(1)}deg) scaleY(${Math.cos(p.fl * tau + p.ph).toFixed(3)})`;
    });
  }

  function renderBody(t) { renderOverview(t); renderEx(t); renderMot(t); renderStamp(t); renderEnd(t); renderConfetti(t); }
  // =====================================================================
  // SFX cue sheet (time, name, gain dB) — all synthesised, copyright-free, on top of the original song.
  // Hook: heartbeat + pain stab on the knee, a loud swell-stab and boom on SAKIT LUTUT?, a second boom on PALING SIMPLE.
  // Overview: count1/count2 as the two part tiles pop, a cling on ×8. Parts: a rising level-up per move, a swipe per slide.
// Motivational theme (v2): boxing bell into Part 1, a punch per sticker, stamp + crowd cheer at Part 2, air horn + cheer at the end.
  // 'name:arg' sets a sound's length.
  // =====================================================================
  const C = [];
  const q = (tm, name, g) => C.push([+Math.max(0, tm).toFixed(3), name, g]);
  // ---- HOOK: lepas lari, SAKIT LUTUT? (pain on the knee) -> meh I spill -> PALING SIMPLE & BERKESAN -> tak guna equipment
  q(SL1 - 0.45, 'heartbeat', -10); q(SL1 - 0.05, 'heartbeat', -10);
  q(SL1 - 0.4, 'shock', -13); q(SL1 - 0.38, 'glitch', -16); q(SL1 - 0.34, 'whoosh_up', -19); q(SL1 - 0.3, 'pop', -14);
  q(SL1 - 0.42, 'shock_big', -5);                                    // its stab lands on SAKIT LUTUT?
  q(SL1 - 0.02, 'boom', -7); q(SL1, 'impact', -10);
  q(V.meh, 'pop', -13); q(V.meh + 0.02, 'swipe', -18);
  q(V.rec - 0.1, 'whoosh', -17);
  q(SL2 - 0.18, 'whoosh', -15); q(SL2 - 0.02, 'boom', -7); q(SL2, 'impact', -10); q(V.berk, 'pop', -14);
  q(V.eqp, 'pop', -13); q(V.eqp + 0.05, 'ding', -15);
  q(HK - 0.3, 'whoosh_long', -15);
  // ---- OVERVIEW: 2 PART -> tile 1, tile 2 -> ×8 kali each
  q(HK + 0.02, 'pop', -12);
  q(TL[0], 'count1', -9); q(TL[1], 'count2', -9);
  q(TL[0] + 0.25, 'pop_lo', -17); q(TL[1] + 0.25, 'pop_lo', -17);
  q(X8, 'pop', -12); q(X8 + 0.04, 'cling4', -14);
  q(P1 - 0.25, 'whoosh', -15);
  // ---- PARTS: a rising level-up as each move lands (restarts for Part 2), a swipe as the card slides, a pop for the ×8 badge
  X.forEach((x, i) => {
    if (i > 0) q(EX[i] - 0.14, 'swipe', -17);
    q(EX[i] + 0.05 - 0.22, 'part' + (KI[i] + 1), -12);
    q(EX[i] + 0.14, 'pop_lo', -21);
  });
  // ---- MOTIVATION: a boxing bell as Part 1 starts ('round 1'), a punch for every sticker, PART 1 DONE stamp + cheer + confetti,
  // a coach's whistle on the Part 2 stinger
  q(P1 - 0.55, 'bell_box', -17);
  X.forEach((x, i) => { if (x.mot) q(EX[i] + 0.45, 'punch', -15); });
  q(P2 - 0.02, 'stamp', -11); q(P2, 'cheer', -19); q(P2 + 0.03, 'sparkle_up', -18);
  q(P2 + 1.0, 'pop', -13); q(P2 + 0.98, 'coach_whistle', -19);      // Part 2 stinger
  // ---- ENDING: closing line, safety line, save & share, name tag
  q(END - 0.12, 'whoosh', -16); q(V.cl2, 'pop', -13); q(V.cl2 + 0.01, 'impact_soft', -15); q(V.cl3, 'pop', -13); q(V.cl3 + 0.05, 'sparkle_up', -15);
  q(V.cl2 + 0.04, 'cling3', -16);                                     // her thumbs-up
  q(V.cl3 - 0.08, 'swipe', -18);                                      // cut back to the pole shot
  q(V.cl3, 'cheer', -21);                                             // confetti
  q(V.vend + 0.03, 'whoosh', -15); q(V.vend + 0.15, 'boom', -11); q(V.vend + 0.12, 'airhorn', -17); q(V.vend + 0.1, 'cheer', -15);   // you got THIS!
  q(SF, 'notif', -14);
  q(CTA - 0.02, 'pop', -12); q(V.nmt, 'ding', -16); q(V.vend + 0.05, 'jingle_end', -11);
  window.CUES = C;
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
  };
  window.READY = document.fonts.ready.then(() => true);
})();
