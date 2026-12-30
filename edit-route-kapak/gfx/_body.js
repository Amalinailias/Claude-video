  // =====================================================================
  // VIDEO 16 — Route Kapak, Iskandar Puteri: night-run route review, her own script + voiceover, a New Year post.
  // Accent: neon GOLD #FFC531 + black-blue outline (her gold-and-black scarf, New Year fireworks).
  // Every shot as filmed (full frame, no zoom, no push-in, no shake). Times come from her voice (tools/vo16.py -> data_words.js).
  // Hook: 'the LAST ROUTE for this year! 🎆' behind her (smiling selfie) -> 'korang RUNNERS BARU DEKAT JB? 🤔' -> 'meh I spill' /
  //       'route WAJIB RUN' / Iskandar Puteri -> drumroll -> 'route KAPAK!' slams while her route line draws itself (it IS an axe).
  // Tease: 'SATU BENDA yang orang tak bagitahu 🤫' / 'tell you LATER 😉' (paid off at s1-s3: the girl bikers).
  // Route: Waze card (Dataran Laksamana), the monument, FREE parking, 7 KM, a bit DARK (lights dim), tak digalakkan LARI SEORANG,
  //       the secret = RAMAI BIKERS (a bike rides by) + girl bikers (ringed on the still), her map (the dot runs the loop in the
  //       order she ran it), then a PiP mini-map follows the dot: highway corner (SUSUR KIRI road sign, a car skids on TERBABAS),
  //       the cross road twice (2 KALI), the 2nd time LEFT ✕ / RIGHT ✓, back to the monument.
  // End: 7 KM done + confetti, rain, bye, comment CTA (next year), HAPPY NEW YEAR 2027 with fireworks + name tag.
  // v3: her New Year Run 2027 poster + its own voiceover (p1-p3) right after 'the last route for this year' ("letak tgh2 antara…"):
  //     the poster card over frosted footage, rings on the date / time / place / potluck synced to her words, 'jom join semua!'.
  //     Hook face = IMG_7335 (her pick), fireworks + cheer + party horn after 'for this year'.
  // =====================================================================
  const T = {};
  const BR = [];
  const br = (t0, t1, clip, src, rate = 1) => { if (t1 - t0 > 0.01) BR.push([+t0.toFixed(3), +t1.toFixed(3), clip, +src.toFixed(3), +rate.toFixed(4)]); };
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
  const CUT = id => LS(id) - 0.07;                                     // cut just before the line
  const EM = e => `<span class="emo" style="-webkit-text-stroke:0">${e}</span>`;

  // ---------------------------------------------------------------- B-roll plan (clip, in-point = raw time; proxies are full length)
  const CUT_R4 = WF('r4', 'route') - 0.05;                             // the parking shot runs on past 'free!' into 'This route…'
  const NOW = WF('t3', 'now') - 0.06;                                  // the right-turn arrow signal on 'now you go right'
  const STILL = 0.6;                                                   // IMG_7320: the two girl bikers, then the phone swings away (0.8)
  const FRZ = 3.4;                                                     // IMG_7335 (4.4 s file): her face until 3.4 s, then the phone drops
  br(0, Math.min(FRZ, CUT('p1')), 'IMG_7335b', 0.0);                   // v3 (her pick): smiling selfie, then laughing under the lamp
  if (CUT('p1') > FRZ) br(FRZ, CUT('p1'), 'IMG_7335b', FRZ, 0);        // held on her laugh while the fireworks go off (never slow motion)
  br(CUT('p1'), CUT('h1'), 'IMG_7320', 2.0);                           // frosted behind the poster (lights at the crossing)
  br(CUT('h1'), CUT('h2'), 'IMG_7327', 7.4);                           // tree-lined road, street lights (motorbikes only from ~12)
  br(CUT('h2'), CUT('h3'), 'IMG_7310', 0.2);                           // the monument base: crescent arch + colour fountains
  br(CUT('h3'), CUT('c1'), 'IMG_7332', 4.45);                          // frosted under the axe line
  br(CUT('c1'), CUT('r1'), 'IMG_7328', 0.4);                           // tree road (a car far away)
  br(CUT('r1'), CUT('r2'), 'IMG_7309', 1.25);                          // walking up to the dataran, the monument far ahead
  br(CUT('r2'), CUT('r3'), 'IMG_7309', 4.0);                           // the giant crescent + star
  br(CUT('r3'), CUT_R4, 'IMG_7309', 0.0);                              // her finger on the car park
  br(CUT_R4, CUT('s1'), 'IMG_7317', 0.3);                              // dark road (7 km, a bit dark, tak digalakkan lari seorang)
  br(CUT('s1'), CUT('s2'), 'IMG_7328', 6.0);                           // tree road again
  br(CUT('s2'), CUT('s3'), 'IMG_7318', 0.3);                           // the blue bike lane ('ramai bikers bike here')
  br(CUT('s3'), CUT('s3') + STILL, 'IMG_7320', 0.0);                   // the girl bikers riding towards her (far: no blur needed)
  br(CUT('s3') + STILL, CUT('m1'), 'IMG_7320', STILL, 0);              // then held still (never slow motion), ring round them
  br(CUT('m1'), CUT('m3'), 'IMG_7319', 3.6);                           // frosted under the map card
  br(CUT('m3'), CUT('m4'), 'IMG_7324', 0.2);                           // the road towards the highway
  br(CUT('m4'), CUT('m5'), 'IMG_7324', 3.9);                           // the blue Medini signs
  br(CUT('m5'), CUT('t1'), 'IMG_7324', 6.8);                           // the highway signs
  br(CUT('t1'), CUT('t2'), 'IMG_7329', 0.2);                           // the junction (arrows on the road)
  br(CUT('t2'), CUT('t3'), 'IMG_7329', 8.0);                           // the cross road (yellow lines), 2nd pass
  br(CUT('t3'), NOW, 'IMG_7321', 0.2);                                 // the junction at J
  br(NOW, CUT('t4'), 'IMG_7330', 0.9);                                 // J again: the right-turn arrow (1.4)
  br(CUT('t4'), CUT('f1'), 'IMG_7335a', 1.9);                          // the road back, the monument's lights ahead
  br(CUT('f1'), CUT('f3'), 'IMG_7312', 1.2);                           // her smile at the monument (IMG_7335 now opens the video)
  br(CUT('f3'), CUT('o1'), 'IMG_7318', 4.0);                           // wet road (rain)
  br(CUT('o1'), CUT('o2'), 'IMG_7310', 3.4);                           // the fountains
  br(CUT('o2'), CUT('o3'), 'IMG_7318', 5.1);
  const OEND = Math.min(TOTAL, CUT('o3') + 3.1);
  br(CUT('o3'), OEND, 'IMG_7309', 3.8);                                // the monument under the fireworks
  if (OEND < TOTAL) br(OEND, TOTAL, 'IMG_7309', 6.9, 0);              // then held still
  T.fe = { t0: 0, t1: CUT('p1'), frame: false, from: 1, zoom: 1, d: 0.01, anchor: [540, 1920] };   // titles behind her (no zoom)
  T.bumps = []; T.shakes = [];                                         // phone's view: no zoom pulses, no shakes
  T.broll = BR; T.lines = L;

  // ---------------------------------------------------------------- frosted panels (mask pass blurs the footage under .gl)
  add(`<div class="gl" id="fz" style="left:0;top:0;width:1080px;height:1920px;border-radius:0;border:0;padding:0;box-shadow:none;background:rgba(6,10,28,.42)"></div>`);
  const FZ = [[CUT('p1'), CUT('h1')], [CUT('h3'), CUT('c1')], [CUT('m1'), CUT('m3')]];
  function renderFrost(t) {
    let o = 0;
    FZ.forEach(([a, b]) => { if (t >= a - 0.01 && t < b) o = Math.max(o, E.outCubic(P(t, a, 0.2)) * (1 - P(t, b - 0.12, 0.12))); });
    show($('fz'), o);
  }
  // dim (lights off on 'dark') and the top scrim behind titles
  add(`<div class="dimv" id="dim"></div>`);
  const DK = WF('r5', 'dark');
  function renderDim(t) {
    let o = 0;
    if (t >= DK - 0.03 && t < CUT('s1')) {
      const a = t - (DK - 0.03);
      o = (a < 0.08 ? 0.6 : 0.6 - 0.22 * E.outCubic(clamp((a - 0.08) / 0.5))) * (1 - P(t, CUT('s1') - 0.15, 0.15));
    }
    show($('dim'), o);
  }
  add(`<div id="topg" class="abs" style="left:0;right:0;top:140px;height:720px;background:linear-gradient(180deg,rgba(6,10,28,0) 0%,rgba(6,10,28,.4) 28%,rgba(6,10,28,.4) 72%,rgba(6,10,28,0) 100%)"></div>`);
  const TG = [[CUT('h1'), CUT('h3')], [CUT('c1'), CUT('r1')], [CUT('r2'), CUT('r3')], [CUT_R4, CUT('s1')], [CUT('s1'), CUT('m1')],
              [CUT('f1'), CUT('f2')], [CUT('o1'), CUT('o3')]];
  function renderTopg(t) {
    let o = 0;
    TG.forEach(([a, b]) => { if (t >= a - 0.01 && t < b) o = Math.max(o, E.outCubic(P(t, a, 0.25)) * (1 - P(t, b - 0.15, 0.15))); });
    show($('topg'), o);
  }

  // =====================================================================
  // HOOK
  // =====================================================================
  const M = D.map;
  const mapPts = M.path;
  const segL = [0];
  for (let i = 1; i < mapPts.length; i++) segL.push(segL[i - 1] + Math.hypot(mapPts[i][0] - mapPts[i - 1][0], mapPts[i][1] - mapPts[i - 1][1]));
  const LEN = segL[segL.length - 1];
  const N = M.node;
  const uOf = node => segL[node] / LEN;
  function ptAt(u) {
    const d = clamp(u) * LEN;
    let i = 1; while (i < segL.length - 1 && segL[i] < d) i++;
    const f = (d - segL[i - 1]) / Math.max(1e-6, segL[i] - segL[i - 1]);
    return [lerp(mapPts[i - 1][0], mapPts[i][0], f), lerp(mapPts[i - 1][1], mapPts[i][1], f)];
  }
  const pathD = mapPts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
  const subD = (a, b) => mapPts.slice(a, b + 1).map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
  const xs = mapPts.map(p => p[0]), ys = mapPts.map(p => p[1]);
  const BX0 = Math.min(...xs), BX1 = Math.max(...xs), BY0 = Math.min(...ys), BY1 = Math.max(...ys);
  const AXS = 820 / (BY1 - BY0);                                       // the axe: route line 820 px tall
  const AXW = (BX1 - BX0) * AXS;
  const KAPAK = WF('h3', 'kapak');
  add(`<div id="hk" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div class="behindonly abs" style="left:0;top:0;width:1080px;height:1920px">
      ${center(`<span class="ke" style="font-size:86px" id="h_a1" data-rr="inline-block">sedar tak sedar,</span>`, 300, 'h_a1w')}
      ${center(`<span class="kb l" style="font-size:150px" id="h_a2" data-rr="inline-block">LAST ROUTE</span>`, 396, 'h_a2w')}
      ${center(`<span class="kb" style="font-size:96px" id="h_a3" data-rr="inline-block">for this year! ${EM('🎆')}</span>`, 566, 'h_a3w')}
    </div>
    ${center(`<span class="ke" style="font-size:88px" id="h_b1" data-rr="inline-block">so, korang</span>`, 300, 'h_b1w')}
    ${center(`<span class="kb l" style="font-size:136px" id="h_b2" data-rr="inline-block">RUNNERS BARU</span>`, 396, 'h_b2w')}
    ${center(`<span class="kb" style="font-size:118px" id="h_b3" data-rr="inline-block">DEKAT JB? ${EM('🤔')}</span>`, 548, 'h_b3w')}
    <div class="stk white" id="h_sp" data-rr="inline-flex" style="left:80px;top:220px">meh I spill <span class="emo">👇</span></div>
    ${center(`<span class="ke" style="font-size:88px" id="h_c1" data-rr="inline-block">route</span>`, 330, 'h_c1w')}
    ${center(`<span class="kb l" style="font-size:136px" id="h_c2" data-rr="inline-block">WAJIB RUN</span>`, 424, 'h_c2w')}
    <div class="abs" style="left:0;right:0;top:600px;display:flex;justify-content:center"><div class="stk dark" id="h_ip" data-rr="inline-flex" style="position:relative;font-size:44px"><span class="emo">📍</span>Iskandar Puteri</div></div>
    ${center(`<span class="ke" style="font-size:96px" id="h_d1" data-rr="inline-block">route</span>`, 214, 'h_d1w')}
    ${center(`<span class="kb l" style="font-size:156px" id="h_d2" data-rr="inline-block">KAPAK!</span>`, 306, 'h_d2w')}
    <svg id="h_ax" data-rr="block" class="abs" style="left:${(540 - AXW / 2).toFixed(0)}px;top:540px;overflow:visible" width="${AXW.toFixed(0)}" height="820" viewBox="${BX0.toFixed(1)} ${BY0.toFixed(1)} ${(BX1 - BX0).toFixed(1)} ${(BY1 - BY0).toFixed(1)}">
      <path id="h_axg" d="${pathD}" fill="none" stroke="#FFC531" stroke-width="${(26 / AXS).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity=".35" style="filter:blur(${(9 / AXS).toFixed(2)}px)" stroke-dasharray="${LEN.toFixed(1)}" stroke-dashoffset="${LEN.toFixed(1)}"/>
      <path id="h_axo" d="${pathD}" fill="none" stroke="#0A1230" stroke-width="${(17 / AXS).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${LEN.toFixed(1)}" stroke-dashoffset="${LEN.toFixed(1)}"/>
      <path id="h_axl" d="${pathD}" fill="none" stroke="#FFC531" stroke-width="${(10 / AXS).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${LEN.toFixed(1)}" stroke-dashoffset="${LEN.toFixed(1)}"/>
      <g id="h_axd"><circle r="${(20 / AXS).toFixed(2)}" fill="#FFC531" opacity=".45"/><circle r="${(12 / AXS).toFixed(2)}" fill="#fff" stroke="#0A1230" stroke-width="${(5 / AXS).toFixed(2)}"/></g>
    </svg>
    <div id="h_fl" class="abs" style="left:0;top:0;width:1080px;height:1920px;background:#fff"></div>
  </div>`);
  const AX0 = LS('h3') - 0.02, AX1 = KAPAK + 0.12;                     // the line draws on 'Route…', completes on 'KAPAK!'
  function renderHook(t) {
    const on = t < CUT('c1') + 0.05;
    $('hk').style.display = on ? '' : 'none';
    if (!on) return;
    const A_OUT = CUT('p1') - 0.2;
    ee($('h_a1'), t, LS('h0') - 0.05, A_OUT, { dy: 26, din: 0.4, dout: 0.2 });
    pop($('h_a2'), t, WF('h0', 'last') - 0.04, { from: 1.5, d: 0.42, rot: -4, tout: A_OUT, dout: 0.2 });
    pop($('h_a3'), t, WF('h0', 'year') - 0.12, { from: 1.4, d: 0.42, rot: 3, tout: A_OUT, dout: 0.2 });
    const B_OUT = CUT('h2') - 0.16;
    ee($('h_b1'), t, LS('h1') - 0.03, B_OUT, { dy: 26, din: 0.35, dout: 0.16 });
    pop($('h_b2'), t, WF('h1', 'runners') - 0.04, { from: 1.6, d: 0.4, rot: -5, tout: B_OUT, dout: 0.16 });
    pop($('h_b3'), t, WF('h1', 'jb') - 0.1, { from: 1.6, d: 0.4, rot: 4, tout: B_OUT, dout: 0.16 });
    const C_OUT = CUT('h3') - 0.16;
    pop($('h_sp'), t, LS('h2'), { from: 0.4, d: 0.36, rot: -10, tout: C_OUT, dout: 0.16, base: 'rotate(-4deg)' });
    ee($('h_c1'), t, WF('h2', 'route') - 0.05, C_OUT, { dy: 24, din: 0.3, dout: 0.16 });
    pop($('h_c2'), t, WF('h2', 'wajib') - 0.03, { from: 1.7, d: 0.4, rot: -5, tout: C_OUT, dout: 0.16 });
    pop($('h_ip'), t, WF('h2', 'iskandar') - 0.03, { from: 0.4, d: 0.36, rot: -8, tout: C_OUT, dout: 0.16 });
    const D_OUT = CUT('c1') - 0.18;
    ee($('h_d1'), t, LS('h3') - 0.03, D_OUT, { dy: 24, din: 0.3, dout: 0.18 });
    pop($('h_d2'), t, KAPAK - 0.02, { from: 2.0, d: 0.42, rot: -6, tout: D_OUT, dout: 0.18 });
    // the axe: route line draws itself, dot at its head; a soft pulse once complete
    const ax = $('h_ax');
    const vis = t >= AX0 - 0.01 && t < D_OUT + 0.18;
    ax.style.display = vis ? 'block' : 'none';
    if (vis) {
      const f = E.inOut(P(t, AX0, AX1 - AX0));
      const off = (LEN * (1 - f)).toFixed(1);
      ['h_axg', 'h_axo', 'h_axl'].forEach(id => $(id).setAttribute('stroke-dashoffset', off));
      const [x, y] = ptAt(f);
      $('h_axd').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      $('h_axd').setAttribute('opacity', f < 1 ? '1' : (1 - P(t, AX1, 0.2)).toFixed(3));
      const pk = bell(P(t, AX1 - 0.04, 0.4));
      $('h_axg').setAttribute('opacity', (0.35 + 0.45 * pk).toFixed(3));
      const ob = E.inCubic(P(t, D_OUT, 0.18));
      ax.style.opacity = ((1 - ob) * clamp((t - AX0) * 6)).toFixed(3);
      ax.style.transform = `scale(${(1 + 0.05 * pk - 0.04 * ob).toFixed(4)})`;
    }
    show($('h_fl'), t >= KAPAK - 0.02 ? 0.55 * (1 - E.outCubic(P(t, KAPAK - 0.02, 0.22))) : 0);   // white flash on KAPAK!
  }

  // =====================================================================
  // TEASE / SECRET / SECTION TITLES (one container per section, every element styled every frame)
  // =====================================================================
  add(`<div id="tz" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    ${center(`<span class="ke" style="font-size:86px" id="c_k" data-rr="inline-block">tapi ada</span>`, 300, 'c_kw')}
    ${center(`<span class="kb l" style="font-size:132px" id="c_t" data-rr="inline-block">SATU BENDA</span>`, 394, 'c_tw')}
    ${center(`<span class="ke" style="font-size:78px" id="c_k2" data-rr="inline-block">yang orang tak bagitahu ${EM('🤫')}</span>`, 548, 'c_k2w')}
    <div class="emo" id="c_lk" data-rr="block" style="position:absolute;left:470px;top:660px;font-size:130px;line-height:1">🔒</div>
    <div class="emo" id="c_ul" data-rr="block" style="position:absolute;left:470px;top:660px;font-size:130px;line-height:1">🔓</div>
  </div>`);
  const LK1 = WF('c1', 'bagitahu'), UL = LS('s2') - 0.05;
  function renderTease(t) {
    const on1 = t >= CUT('c1') && t < CUT('r1'), on2 = t >= CUT('s1') && t < LS('s2') + 0.7;
    $('tz').style.display = on1 || on2 ? '' : 'none';
    if (!(on1 || on2)) return;
    if (on1) {
      const O = CUT('r1') - 0.15;
      $('c_k').textContent = 'tapi ada';
      ee($('c_k'), t, LS('c1') - 0.03, O, { dy: 24, din: 0.35, dout: 0.15 });
      pop($('c_t'), t, WF('c1', 'satu') - 0.04, { from: 1.6, d: 0.4, rot: -5, tout: O, dout: 0.15 });
      ee($('c_k2'), t, WF('c1', 'yang') - 0.05, O, { dy: 24, din: 0.35, dout: 0.15 });
      pop($('c_lk'), t, LK1, { from: 0.3, d: 0.4, rot: -14, tout: O, dout: 0.15 });
      show($('c_ul'), 0);
    } else {
      const O = CUT('s2') - 0.12;
      $('c_k').textContent = 'ingat tak,';
      ee($('c_k'), t, LS('s1') - 0.03, O, { dy: 24, din: 0.35, dout: 0.12 });
      pop($('c_t'), t, WF('s1', 'satu') - 0.04, { from: 1.6, d: 0.4, rot: -5, tout: O, dout: 0.12 });
      ee($('c_k2'), t, WF('s1', 'yang') - 0.05, O, { dy: 24, din: 0.35, dout: 0.12 });
      if (t < UL) { pop($('c_lk'), t, WF('s1', 'bagitahu'), { from: 0.3, d: 0.4, rot: -14 }); show($('c_ul'), 0); }
      else {                                                           // 🔒 -> 🔓 as the secret comes out
        show($('c_lk'), 0);
        pop($('c_ul'), t, UL, { from: 1.5, d: 0.3, rot: 12, tout: LS('s2') + 0.5, dout: 0.2 });
      }
    }
  }

  // location card: Waze
  add(`<div id="lc" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    ${center(`<span class="ke" style="font-size:84px" id="lc_k" data-rr="inline-block">first, waze</span>`, 420, 'lc_kw')}
    <div class="loc" id="lc_c" data-rr="block" style="top:560px">
      <div class="lt"><div class="lp"><span class="emo">📍</span></div><div><div class="ln">Dataran Laksamana</div><div class="la">Iskandar Puteri, Johor</div></div></div>
      <div class="lc"><div id="lc_w"><span class="emo">🚗</span>Waze</div></div>
    </div>
  </div>`);
  function renderLoc(t) {
    const on = t >= CUT('r1') && t < CUT('r2');
    $('lc').style.display = on ? '' : 'none';
    if (!on) return;
    ee($('lc_k'), t, LS('r1'), CUT('r2') - 0.18, { dy: 24, din: 0.35, dout: 0.16 });
    pop($('lc_c'), t, LS('r1') + 0.1, { from: 0.6, d: 0.45, rot: -3, tout: CUT('r2') - 0.18, dout: 0.16 });
    $('lc_w').classList.toggle('on', t >= WF('r1', 'waze') - 0.03);
  }

  // section titles: [id, html, class, font px, top, t_in, t_out, kind ('ee' | 'pop'), rot]
  const TT = [
    ['r2a', 'a giant monument of', 'ke', 76, 210, WF('r2', 'giant') - 0.08, CUT('r3') - 0.15, 'ee', 0],
    ['r2b', `BULAN SABIT ${EM('🌙')}`, 'kb l', 120, 300, WF('r2', 'bulan') - 0.04, CUT('r3') - 0.15, 'pop', -5],
    ['r2c', `& BINTANG ${EM('⭐')}`, 'kb', 104, 444, WF('r2', 'bintang') - 0.04, CUT('r3') - 0.15, 'pop', 4],
    ['r5a', `a bit DARK ${EM('🌙')}`, 'kb', 118, 390, DK - 0.02, CUT('r6') - 0.12, 'pop', -4],
    ['r6a', 'tak digalakkan', 'ke', 86, 330, LS('r6') - 0.03, CUT('s1') - 0.15, 'ee', 0],
    ['r6b', `LARI SEORANG ${EM('🙅‍♀️')}`, 'kb l', 118, 424, WF('r6', 'seorang') - 0.05, CUT('s1') - 0.15, 'pop', -5],
    ['s2a', 'actually,', 'ke', 86, 300, LS('s2') - 0.03, CUT('s3') - 0.12, 'ee', 0],
    ['s2b', 'RAMAI BIKERS', 'kb l', 132, 394, WF('s2', 'bikers') - 0.05, CUT('s3') - 0.12, 'pop', -5],
    ['s3a', 'ditemani', 'ke', 86, 300, WF('s3', 'ditemani') - 0.05, CUT('m1') - 0.15, 'ee', 0],
    ['s3b', `GIRL BIKERS! ${EM('🚴‍♀️')}`, 'kb l', 120, 394, WF('s3', 'girl') - 0.05, CUT('m1') - 0.15, 'pop', -5],
    ['m4a', 'make sure masuk', 'ke', 80, 690, LS('m4') - 0.02, CUT('m5') - 0.12, 'ee', 0],
    ['m5a', 'jangan', 'ke', 84, 690, LS('m5') - 0.02, CUT('t1') - 0.12, 'ee', 0],
    ['m5b', `TERBABAS! ${EM('😝')}`, 'kb l', 124, 782, WF('m5', 'terbabas') - 0.05, CUT('t1') - 0.12, 'pop', -6],
    ['t1a', 'perasan tak', 'ke', 86, 700, LS('t1') - 0.03, CUT('t2') - 0.12, 'ee', 0],
    ['t1b', `JALAN NI? ${EM('👀')}`, 'kb l', 124, 794, WF('t1', 'jalan') - 0.05, CUT('t2') - 0.12, 'pop', -5],
    ['t2a', 'kita lalu jalan ni', 'ke', 80, 690, LS('t2') - 0.03, CUT('t3') - 0.12, 'ee', 0],
    ['f1a', 'dah cukup pun', 'ke', 84, 200, LS('f1') - 0.03, CUT('f2') - 0.12, 'ee', 0],
    ['o1a', 'tapi sebelum tu,', 'ke', 84, 250, LS('o1') - 0.03, CUT('o2') - 0.15, 'ee', 0],
    ['o1b', `NEXT YEAR ${EM('🗓️')}`, 'kb l', 120, 500, WF('o1', 'next') - 0.05, CUT('o2') - 0.15, 'pop', -4],
    ['o2a', 'mana route', 'ke', 86, 290, LS('o2') - 0.03, CUT('o3') - 0.15, 'ee', 0],
    ['o2b', 'NAK SIS EXPLORE', 'kb l', 108, 384, WF('o2', 'explore') - 0.05, CUT('o3') - 0.15, 'pop', -4],
    ['o2c', `pula? ${EM('🤔')}`, 'ke', 86, 516, WF('o2', 'pula') - 0.05, CUT('o3') - 0.15, 'ee', 0],
  ];
  add(`<div id="tts" class="abs" style="left:0;top:0;width:1080px;height:1920px">${TT.map(s =>
    center(`<span class="${s[2]}" style="font-size:${s[3]}px" id="tt_${s[0]}" data-rr="inline-block">${s[1]}</span>`, s[4], 'ttw_' + s[0])).join('')}</div>`);
  function renderTT(t) {
    TT.forEach(s => {
      const el = $('tt_' + s[0]);
      if (s[7] === 'ee') ee(el, t, s[5], s[6], { dy: 24, din: 0.35, dout: 0.14 });
      else pop(el, t, s[5], { from: 1.6, d: 0.4, rot: s[8], tout: s[6], dout: 0.14 });
    });
  }

  // stickers: [id, html, class, x, y, t_in, t_out, rot]
  const STK = [
    ['s_lt', 'tell you LATER <span class="emo">😉</span>', 'lime', 560, 820, WF('c2', 'later') - 0.03, CUT('r1') - 0.15, 4],
    ['s_pk', '<span class="emo">🅿️</span> parking area', 'white', 70, 380, WF('r3', 'parking') - 0.03, CUT_R4 - 0.12, -3],
    ['s_ml', 'waktu malam <span class="emo">🦉</span>', 'white', 560, 560, WF('r5', 'malam') - 0.03, CUT('r6') - 0.12, 4],
    ['s_it', 'ingat tak? <span class="emo">🤔</span>', 'white', 80, 200, LS('s1') - 0.02, CUT('s2') - 0.12, -4],
    ['s_bh', 'bike here! <span class="emo">🚲</span>', 'lime', 580, 560, WF('s2', 'bike') - 0.03, CUT('s3') - 0.12, 4],
    ['s_cau', '<span class="emo">⚠️</span> caution a bit', 'white', 320, 1530, LS('m2') - 0.02, CUT('m3') - 0.18, -3],
    ['s_hw', '<span class="emo">🛣️</span> menghala ke highway', 'white', 40, 170, WF('m3', 'menghala') - 0.03, CUT('m4') - 0.1, -2],
    ['s_ct', '<span class="emo">🔁</span> continue your run', 'white', 40, 170, WF('t4', 'continue') - 0.03, CUT('f1') - 0.1, -2],
    ['s_mn', 'kembali ke monumen <span class="emo">🌙</span>', 'lime', 40, 270, WF('t4', 'kembali') - 0.03, CUT('f1') - 0.1, 2],
    ['s_rn', 'hujan pula ni <span class="emo">🌧️</span>', 'white', 300, 420, WF('f2', 'hujan') - 0.03, CUT('f3') - 0.1, -3],
    ['s_bye', 'undur diri dulu <span class="emo">👋</span>', 'lime', 300, 600, WF('f3', 'undur') - 0.03, CUT('o1') - 0.1, 3],
  ];
  add(`<div id="stks" class="abs" style="left:0;top:0;width:1080px;height:1920px">${STK.map(s =>
    `<div class="stk ${s[2]}" id="${s[0]}" data-rr="inline-flex" style="left:${s[3]}px;top:${s[4]}px">${s[1]}</div>`).join('')}</div>`);
  function renderStk(t) {
    STK.forEach(s => pop($(s[0]), t, s[5], { from: 0.45, d: 0.36, rot: s[7] * 2.5, tout: s[6], dout: 0.16, base: `rotate(${s[7]}deg)` }));
  }

  // stamps: FREE parking, 7 KM (counter), 2 KALI, 7 KM done
  add(`<div id="sts" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div class="abs" style="left:0;right:0;top:560px;display:flex;justify-content:center"><div class="stampS" id="st_fr" data-rr="flex" style="position:relative"><b>FREE!</b><i>parking <span class="emo">🎉</span></i></div></div>
    <div class="abs" style="left:0;right:0;top:300px;display:flex;justify-content:center"><div class="stampS" id="st_km" data-rr="flex" style="position:relative"><b id="st_kmn">0.0 KM</b><i>this route <span class="emo">🏃‍♀️</span></i></div></div>
    <div class="abs" style="left:0;right:0;top:784px;display:flex;justify-content:center"><div class="stampS" id="st_2x" data-rr="flex" style="position:relative"><b>2 KALI</b><i>jalan yang sama <span class="emo">🔁</span></i></div></div>
    <div class="abs" style="left:0;right:0;top:300px;display:flex;justify-content:center"><div class="stampS" id="st_dn" data-rr="flex" style="position:relative"><b>7 KM!</b><i>dah cukup <span class="emo">✅</span></i></div></div>
  </div>`);
  const KM0 = CUT_R4 + 0.05, KM1 = WF('r4', '7km') + 0.2;
  function renderStamps(t) {
    pop($('st_fr'), t, WF('r3', 'free') - 0.02, { from: 2.3, d: 0.32, rot: -12, tout: CUT_R4 - 0.12, dout: 0.12, base: 'rotate(-5deg)' });
    pop($('st_km'), t, KM0, { from: 0.5, d: 0.4, rot: 6, tout: DK - 0.12, dout: 0.12, base: 'rotate(-3deg)' });
    $('st_kmn').textContent = (7 * E.outCubic(P(t, KM0 + 0.05, KM1 - KM0))).toFixed(1) + ' KM';
    pop($('st_2x'), t, WF('t2', '2') - 0.02, { from: 2.2, d: 0.32, rot: -12, tout: CUT('t3') - 0.12, dout: 0.12, base: 'rotate(-4deg)' });
    pop($('st_dn'), t, WF('f1', '7km') - 0.02, { from: 2.2, d: 0.32, rot: -12, tout: CUT('f2') - 0.12, dout: 0.12, base: 'rotate(-4deg)' });
  }

  // girl bikers: ring round them on the held frame
  add(`<div class="ring" id="gb_r" data-rr="block" style="left:755px;top:900px;width:260px;height:230px"></div>`);
  function renderRing(t) {
    const t0 = CUT('s3') + STILL;
    if (t < t0 || t >= CUT('m1') - 0.1) { $('gb_r').style.display = 'none'; return; }
    pop($('gb_r'), t, t0, { from: 1.8, d: 0.35, tout: CUT('m1') - 0.25, dout: 0.15 });
    const pk = Math.pow(Math.max(0, Math.sin((t - t0) * 6)), 8);
    $('gb_r').style.boxShadow = `0 0 0 4px #0A1230,0 0 ${(30 + 24 * pk).toFixed(0)}px rgba(255,197,49,${(0.85).toFixed(2)}),inset 0 0 0 4px #0A1230`;
  }

  // a bike rides by on 'bikers' (moving left, the way the emoji faces), a car skids past on 'terbabas'
  add(`<div id="rid" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div class="emo" id="rd_b" data-rr="block" style="position:absolute;left:0;top:0;font-size:170px;line-height:1">🚴‍♀️</div>
    <div class="emo" id="rd_bw" data-rr="block" style="position:absolute;left:0;top:0;font-size:90px;line-height:1">💨</div>
    <div class="emo" id="rd_c" data-rr="block" style="position:absolute;left:0;top:0;font-size:170px;line-height:1;transform-origin:50% 80%">🚗</div>
    <div class="emo" id="rd_cw" data-rr="block" style="position:absolute;left:0;top:0;font-size:90px;line-height:1">💨</div>
  </div>`);
  const BK0 = WF('s2', 'bikers') - 0.35, BK1 = BK0 + 1.5, CR0 = WF('m5', 'terbabas') - 0.25, CR1 = CR0 + 1.1;
  function renderRide(t) {
    const b = t >= BK0 && t < BK1, c = t >= CR0 && t < CR1;
    $('rid').style.display = b || c ? '' : 'none';
    if (!(b || c)) return;
    if (b) {
      const u = (t - BK0) / (BK1 - BK0), x = lerp(1140, -260, u), y = 1130 + 10 * Math.sin(u * 30);
      show($('rd_b'), 1); $('rd_b').style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      show($('rd_bw'), 0.9); $('rd_bw').style.transform = `translate(${(x + 170).toFixed(1)}px, ${(y + 70).toFixed(1)}px)`;
    } else { show($('rd_b'), 0); show($('rd_bw'), 0); }
    if (c) {                                                           // skids in from the left, swerves, off to the right
      const u = (t - CR0) / (CR1 - CR0), x = lerp(-260, 1160, E.inOut(u)), y = 1150, r = 14 * Math.sin(u * Math.PI * 3) * (1 - u);
      show($('rd_c'), 1); $('rd_c').style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scaleX(-1)`;
      show($('rd_cw'), 0.9); $('rd_cw').style.transform = `translate(${(x - 110).toFixed(1)}px, ${(y + 70).toFixed(1)}px) scaleX(-1)`;
    } else { show($('rd_c'), 0); show($('rd_cw'), 0); }
  }

  // road sign: MASUK ⬅ SUSUR KIRI
  add(`<div id="rs" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div class="abs" style="left:0;right:0;top:784px;display:flex;justify-content:center"><div class="rsign" id="rs_s" data-rr="flex">
      <svg width="110" height="110" viewBox="0 0 110 110"><path id="rs_a" d="M88 100 V52 Q88 30 66 30 H26" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M44 8 L18 30 L44 52" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <div><small>MASUK</small>SUSUR KIRI</div></div></div>
  </div>`);
  function renderSign(t) {
    const on = t >= CUT('m4') && t < CUT('m5');
    $('rs').style.display = on ? '' : 'none';
    if (!on) return;
    pop($('rs_s'), t, WF('m4', 'susur') - 0.05, { from: 0.5, d: 0.42, rot: -6, tout: CUT('m5') - 0.12, dout: 0.12 });
    const k = bell(P(t, WF('m4', 'kiri') - 0.05, 0.35));               // the sign nudges left on 'kiri'
    $('rs_s').style.marginLeft = (-26 * k).toFixed(1) + 'px';
  }

  // the 2nd time: LEFT ✕ / RIGHT ✓
  add(`<div id="lr" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    <div class="card14" id="lr_c" data-rr="block" style="top:740px">
      <div class="xk2">THE 2ND TIME <i>jalan yang sama</i></div>
      <div class="cmp no" id="lr_l"><div class="ar"><span class="emo" style="font-size:58px">⬅️</span></div><b>LEFT</b><span class="bx" id="lr_lb">✕</span></div>
      <div class="cmp yes" id="lr_r"><div class="ar"><span class="emo" style="font-size:58px">➡️</span></div><b>RIGHT</b><span class="bx" id="lr_rb">✓</span></div>
    </div>
  </div>`);
  const LFT = WF('t3', 'left'), RGT = WF('t3', 'right');
  function renderLR(t) {
    const on = t >= CUT('t3') && t < CUT('t4');
    $('lr').style.display = on ? '' : 'none';
    if (!on) return;
    ee($('lr_c'), t, LS('t3') + 0.02, CUT('t4') - 0.15, { dy: 60, din: 0.32, dout: 0.14, blur: 0 });
    [['lr_l', 'lr_lb', LFT], ['lr_r', 'lr_rb', RGT]].forEach(([r, bx, t0]) => {
      const lit = t >= t0 - 0.04, pk = bell(P(t, t0 - 0.04, 0.32));
      $(r).style.opacity = lit ? '1' : '0.4';
      $(r).classList.toggle('on', lit);
      $(bx).classList.toggle('on', lit);
      $(r).style.transform = `scale(${(1 + 0.05 * pk).toFixed(4)})`;
    });
  }

  // =====================================================================
  // MAP — her plotaroute screenshot, the dot runs the loop (m1-m2); then a PiP mini-map follows her narration (m3-t4)
  // =====================================================================
  const C1 = [N.t1, N.j1];                                             // the cross road she runs twice
  const mapSvg = (id, sc) => `<svg id="${id}" class="abs" style="left:0;top:0;overflow:visible" width="${(M.w * sc).toFixed(1)}" height="${(M.h * sc).toFixed(1)}" viewBox="0 0 ${M.w} ${M.h}">
      <path id="${id}_c1" d="${subD(C1[0], C1[1])}" fill="none" stroke="#FFC531" stroke-width="${(24 / sc).toFixed(1)}" stroke-linecap="round" opacity="0" style="filter:blur(${(5 / sc).toFixed(1)}px)"/>
      <path id="${id}_tu" d="${pathD}" fill="none" stroke="#0A1230" stroke-width="${(13 / sc).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${LEN.toFixed(1)}" stroke-dashoffset="${LEN.toFixed(1)}"/>
      <path id="${id}_tr" d="${pathD}" fill="none" stroke="#FFC531" stroke-width="${(7.5 / sc).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${LEN.toFixed(1)}" stroke-dashoffset="${LEN.toFixed(1)}"/>
      <g id="${id}_dot"><circle r="${(19 / sc).toFixed(1)}" fill="#FFC531" opacity=".45"/><circle r="${(11 / sc).toFixed(1)}" fill="#fff" stroke="#0A1230" stroke-width="${(5 / sc).toFixed(1)}"/></g>
    </svg>`;
  const MS = 720 / M.w, MH = M.h * MS, MT = 450;
  const P0 = mapPts[0], PNE = mapPts[N.ne], PC1 = mapPts[Math.round((C1[0] + C1[1]) / 2)];
  add(`<div id="rmap" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    ${center(`<span class="ke" style="font-size:80px" id="m_k" data-rr="inline-block">ikut route ni</span>`, 204, 'm_kw')}
    ${center(`<span class="kb l" style="font-size:112px" id="m_t" data-rr="inline-block">SEPERTI MAP ${EM('🗺️')}</span>`, 292, 'm_tw')}
    <div id="mcard" class="abs" data-rr="block" style="left:180px;top:${MT}px;width:720px;height:${MH.toFixed(0)}px;border-radius:34px;overflow:hidden;border:6px solid #fff;box-shadow:0 24px 60px rgba(0,0,0,.45)">
      <img src="${M.img}" style="position:absolute;left:0;top:0;width:720px;height:${MH.toFixed(0)}px">
      ${mapSvg('mb', MS)}
      <div class="ptag" style="left:16px;top:16px;font-size:22px;padding:8px 14px 8px 10px"><span class="emo">🪵</span>route kapak</div>
      <div class="stk lime" id="m_st" data-rr="inline-flex" style="left:${(P0[0] * MS + 26).toFixed(0)}px;top:${(P0[1] * MS - 30).toFixed(0)}px;font-size:26px;padding:8px 14px 8px 10px;border-width:2px"><span class="emo" style="font-size:28px">🌙</span>START</div>
      <div class="stk white" id="m_hw" data-rr="inline-flex" style="left:${(PNE[0] * MS - 236).toFixed(0)}px;top:${(PNE[1] * MS - 96).toFixed(0)}px;font-size:26px;padding:8px 14px 8px 10px;border:2px solid #0A1230"><span class="emo" style="font-size:28px">⚠️</span>highway</div>
      <div class="stk lime" id="m_2x" data-rr="inline-flex" style="left:${(PC1[0] * MS - 40).toFixed(0)}px;top:${(PC1[1] * MS + 26).toFixed(0)}px;font-size:28px;padding:8px 14px;border-width:2px">2X</div>
      <div class="chip8" id="m_km" style="left:16px;top:${(MH - 80).toFixed(0)}px;font-size:34px"><span class="emo">🏃‍♀️</span><b id="m_kmn">0.0</b> km</div>
      <div style="position:absolute;right:12px;bottom:10px;padding:4px 10px;border-radius:8px;background:rgba(255,255,255,.82);color:#333;font:600 15px/1 'PJS'">© OpenStreetMap · plotaroute.com</div>
    </div>
  </div>`);
  const invInOut = y => { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (E.inOut(m) < y) a = m; else b = m; } return (a + b) / 2; };
  const MAPDOT0 = LS('m1') + 0.2, MAPDOT1 = Math.min(CUT('m3') - 0.25, LS('m2') + 0.6);
  function setDot(id, u) {
    const [x, y] = ptAt(u);
    $(id + '_dot').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    const off = (LEN * (1 - clamp(u))).toFixed(1);
    $(id + '_tr').setAttribute('stroke-dashoffset', off);
    $(id + '_tu').setAttribute('stroke-dashoffset', off);
  }
  function renderMap(t) {
    const on = t >= CUT('m1') - 0.01 && t < CUT('m3');
    $('rmap').style.display = on ? '' : 'none';
    if (!on) return;
    const O = CUT('m3') - 0.2;
    ee($('m_k'), t, LS('m1') - 0.03, O, { dy: 22, din: 0.35, dout: 0.18 });
    pop($('m_t'), t, WF('m1', 'map') - 0.04, { from: 1.7, d: 0.42, rot: -5, tout: O, dout: 0.18 });
    pop($('mcard'), t, LS('m1') - 0.05, { from: 0.6, d: 0.5, rot: 3, tout: O, dout: 0.18 });
    const u = E.inOut(P(t, MAPDOT0, MAPDOT1 - MAPDOT0));
    setDot('mb', u);
    $('m_kmn').textContent = (7 * u).toFixed(1);
    pop($('m_st'), t, LS('m1') + 0.2, { from: 0.4, d: 0.36, rot: -8 });
    pop($('m_hw'), t, MAPDOT0 + (MAPDOT1 - MAPDOT0) * invInOut(uOf(N.ne)), { from: 0.4, d: 0.36, rot: 8 });
    pop($('m_2x'), t, MAPDOT0 + (MAPDOT1 - MAPDOT0) * invInOut(uOf(N.j2)), { from: 0.4, d: 0.36, rot: -8 });
    const c1on = u >= uOf(N.t2);
    $('mb_c1').setAttribute('opacity', c1on ? (0.55 + 0.3 * bell(clamp((u - uOf(N.t2)) / 0.06))).toFixed(3) : '0');
  }

  // PiP mini-map (top right)
  const PS = 330 / M.w, PH = M.h * PS;
  add(`<div id="pip" class="abs" data-rr="block" style="left:715px;top:130px;width:330px;height:${PH.toFixed(0)}px;border-radius:24px;overflow:hidden;border:5px solid #fff;box-shadow:0 14px 34px rgba(0,0,0,.45)">
    <img src="${M.img}" style="position:absolute;left:0;top:0;width:330px;height:${PH.toFixed(0)}px">
    ${mapSvg('pm', PS)}
    <div class="ptag"><span class="emo">📍</span>route kapak</div>
    <div class="stk lime" id="pp_2x" data-rr="inline-flex" style="left:${(PC1[0] * PS - 30).toFixed(0)}px;top:${(PC1[1] * PS + 14).toFixed(0)}px;font-size:24px;padding:6px 12px;border-width:2px">2X</div>
    <div class="stk lime" id="pp_fin" data-rr="inline-flex" style="left:${(P0[0] * PS + 18).toFixed(0)}px;top:${(P0[1] * PS - 26).toFixed(0)}px;font-size:22px;padding:6px 12px 6px 8px;border-width:2px"><span class="emo" style="font-size:24px">🏁</span>7 KM</div>
  </div>`);
  const PMOV = [                                                       // [t0, t1, from node, to node]: the dot follows her words
    [LS('m3'), WF('m3', 'highway') + 0.1, N.start, N.ne],              // to the corner by the highway
    [WF('m4', 'susur'), LE('m4'), N.ne, N.ne + 7],                     // susur kiri: left, along the top
    [LS('m5') + 0.1, LE('m5'), N.ne + 7, N.nw],
    [LS('t1'), WF('t1', 'jalan') + 0.15, N.nw, N.t2],                  // round to 'jalan ni'
    [WF('t2', 'lalu'), WF('t2', 'kali'), N.t2, N.j2],                  // along it, the 2nd time
    [RGT - 0.05, RGT + 0.5, N.j2, N.j2 + 9],                           // RIGHT (south)
    [LS('t4'), WF('t4', 'monumen') + 0.3, N.j2 + 9, N.fin],            // back to the monument
  ];
  const PIPON = [CUT('m3'), CUT('f1')];
  function renderPip(t) {
    if (t < PIPON[0] - 0.01 || t >= PIPON[1]) { $('pip').style.display = 'none'; return; }
    pop($('pip'), t, PIPON[0], { from: 0.5, d: 0.4, tout: PIPON[1] - 0.2, dout: 0.18 });
    let u = 0;
    PMOV.forEach(([a, b, n0, n1]) => { if (t >= a) u = lerp(uOf(n0), uOf(n1), E.inOut(P(t, a, Math.max(0.01, b - a)))); });
    setDot('pm', u);
    const c1t = WF('t1', 'jalan') - 0.05;                              // 'jalan ni' lights the cross road (pulsing)
    $('pm_c1').setAttribute('opacity', t >= c1t ? (0.5 + 0.35 * Math.pow(Math.max(0, Math.sin((t - c1t) * 5)), 2)).toFixed(3) : '0');
    pop($('pp_2x'), t, WF('t2', '2') - 0.02, { from: 0.4, d: 0.36, rot: -8 });
    pop($('pp_fin'), t, WF('t4', 'monumen') + 0.3, { from: 0.4, d: 0.36, rot: 8 });
  }

  // =====================================================================
  // HAPPY NEW YEAR 2027 — fireworks over the monument, name tag
  // =====================================================================
  let sd = 20261230; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const NY0 = CUT('o3');
  const FWC = ['#FFC531', '#FFFFFF', '#FF4FA3', '#5BD6FF', '#FFC531', '#FF8A3D'];
  const FWT = [LS('o3') - 0.05, WF('o3', 'new'), WF('o3', '2027') - 0.05, WF('o3', '2027') + 0.35, WF('o3', 'everyone') - 0.1,
               WF('o3', 'everyone') + 0.45, LE('o3') + 0.1, LE('o3') + 0.65, LE('o3') + 1.2, LE('o3') + 1.7].filter(x => x < TOTAL - 0.3);
  const FWB = [];                                                      // { t: burst time, x, y, c, c2, r, hook }
  [[WF('h0', 'year') - 0.05, 840, 200, 210], [LE('h0') + 0.1, 220, 170, 240], [LE('h0') + 0.42, 640, 120, 220]]
    .forEach(([tb, x, y, r], k) => FWB.push({ t: tb, x, y, c: FWC[k % FWC.length], c2: FWC[(k + 2) % FWC.length], r, hook: true }));   // after 'for this year'
  FWT.forEach((tb, j) => FWB.push({ t: tb, x: 150 + 780 * rnd(), y: 230 + 520 * rnd(), c: FWC[(j + 1) % FWC.length], c2: FWC[(j + 3) % FWC.length], r: 230 + 150 * rnd() }));
  [[WF('p1', 'new') - 0.1, 150, 200, 180], [WF('p1', 'year') + 0.15, 930, 180, 190], [WF('p3', 'jom'), 170, 1760, 190], [WF('p3', 'join') + 0.05, 910, 1770, 190],
   [WF('p3', 'semua') + 0.25, 540, 150, 200]].forEach(([tb, x, y, r], k) => FWB.push({ t: tb, x, y, c: FWC[(k + 3) % FWC.length], c2: FWC[(k + 1) % FWC.length], r }));   // round the poster card
  add(`<div id="ny_g" class="abs" style="left:0;top:0;width:1080px;height:1920px;background:linear-gradient(180deg,rgba(4,6,20,.25) 0%,rgba(4,6,20,.55) 30%,rgba(4,6,20,.55) 62%,rgba(4,6,20,.2) 100%)"></div>`);   // under the fireworks
  const NP = 30;
  add(`<div id="fw" class="abs" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden">${FWB.map((b, j) =>
    `<div class="fwp" id="fwr${j}" data-rr="block" style="width:6px;height:60px;margin:-30px 0 0 -3px;border-radius:3px;background:linear-gradient(180deg,${b.c},rgba(255,255,255,0))"></div>` +
    Array.from({ length: NP }, (_, k) => `<i class="fwp" id="fw${j}_${k}" data-rr="block" style="background:${k % 3 ? b.c : b.c2};box-shadow:0 0 12px ${b.c}"></i>`).join('')).join('')}</div>`);
  const RISE = 0.42, FWD = 1.6;
  function renderFw(t) {
    let any = false;
    FWB.forEach((b, j) => {
      const tau = t - b.t;
      const rk = $('fwr' + j);
      if (tau > -RISE && tau < 0) {                                     // the rocket rising
        any = true; const u = (tau + RISE) / RISE;
        rk.style.display = 'block'; rk.style.opacity = '0.9';
        rk.style.transform = `translate(${b.x.toFixed(1)}px, ${lerp(b.y + 650, b.y, E.outCubic(u)).toFixed(1)}px)`;
      } else rk.style.display = 'none';
      for (let k = 0; k < NP; k++) {
        const el = $(`fw${j}_${k}`);
        if (tau < 0 || tau >= FWD) { el.style.display = 'none'; continue; }
        any = true;
        const a = (k / NP) * 2 * Math.PI + j, sp = 0.75 + 0.25 * ((k * 7) % 5) / 4;
        const d = b.r * sp * (1 - Math.exp(-4 * tau)) / (1 - Math.exp(-4 * FWD));
        const x = b.x + Math.cos(a) * d, y = b.y + Math.sin(a) * d + 90 * tau * tau;
        el.style.display = 'block';
        el.style.opacity = ((1 - E.inCubic(P(tau, 0.5, FWD - 0.5))) * (0.6 + 0.4 * Math.abs(Math.sin(tau * 22 + k)))).toFixed(3);
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(1.1 - 0.5 * tau / FWD).toFixed(3)})`;
      }
    });
    $('fw').style.display = any ? '' : 'none';
  }
  add(`<div id="ny" class="abs" style="left:0;top:0;width:1080px;height:1920px">
    ${center(`<span class="ny" id="ny_a" data-rr="inline-block">Happy New Year</span>`, 560, 'ny_aw')}
    ${center(`<span class="kb l" style="font-size:230px" id="ny_b" data-rr="inline-block">2027</span>`, 700, 'ny_bw')}
    ${center(`<span class="ke" style="font-size:92px" id="ny_c" data-rr="inline-block">everyone! ${EM('🎆')}</span>`, 960, 'ny_cw')}
    <div class="abs" style="left:0;right:0;top:1770px;display:flex;justify-content:center"><div class="stk dark" id="ny_nm" data-rr="inline-flex" style="position:relative;font-size:38px"><span class="emo">🏃‍♀️</span>Amalina Ilias</div></div>
  </div>`);
  function renderNY(t) {
    const on = t >= NY0;
    show($('ny_g'), on ? E.outCubic(P(t, NY0, 0.35)) : 0);
    $('ny').style.display = on ? '' : 'none';
    if (!on) return;
    ee($('ny_a'), t, WF('o3', 'happy') - 0.05, 1e9, { dy: 30, din: 0.45 });
    pop($('ny_b'), t, WF('o3', '2027') - 0.05, { from: 2.2, d: 0.45, rot: -6 });
    if (t >= WF('o3', '2027') + 0.45) $('ny_b').style.transform = `scale(${(1 + 0.04 * Math.pow(Math.max(0, Math.sin((t - WF('o3', '2027')) * 4.5)), 4)).toFixed(4)})`;
    ee($('ny_c'), t, WF('o3', 'everyone') - 0.05, 1e9, { dy: 24, din: 0.4 });
    ee($('ny_nm'), t, LE('o3') - 0.1, 1e9, { dy: 24, din: 0.4 });
  }

  // ---- v3: her New Year Run 2027 poster with its own voiceover (p1-p3), right after 'the last route for this year'
  const PST0 = LS('p1') - 0.12, PST1 = CUT('h1');                      // the card lands as she starts, leaves on the cut back to the hook
  const PK = 900 / 864;                                                // poster 864x1050 -> card 900 wide
  const PHL = [[WF('p1', '2027') - 0.05, 117, 839, 359, 868], [WF('p1', '2027') + 0.3, 614, 839, 782, 868],   // 'celebration of 2027…': date, time
               [WF('p1', 'pasir') - 0.05, 155, 896, 715, 919],                                                 // 'di Pasir Gudang': the place
               [WF('p2', 'makan') - 0.05, 486, 795, 838, 811]];                                                // 'makan free?': the potluck line
  add(`<div id="pst" class="abs" style="left:90px;top:330px;width:900px;height:1094px">
    <div id="pst_c" data-rr="block" style="position:absolute;left:0;top:0;width:900px;height:1094px;border-radius:26px;overflow:hidden;box-shadow:0 0 0 4px #FFC531,0 0 46px rgba(255,197,49,.45),0 30px 80px rgba(0,0,0,.6)">
      <img src="assets/poster16.jpg" style="display:block;width:900px;height:1094px">
      ${PHL.map((h, j) => `<div id="pst_h${j}" data-rr="block" style="position:absolute;left:${((h[1] - 12) * PK).toFixed(0)}px;top:${((h[2] - 9) * PK).toFixed(0)}px;width:${((h[3] - h[1] + 24) * PK).toFixed(0)}px;height:${((h[4] - h[2] + 18) * PK).toFixed(0)}px;border:4px solid #FFC531;border-radius:14px;box-shadow:0 0 18px rgba(255,197,49,.85),inset 0 0 12px rgba(255,197,49,.35)"></div>`).join('')}
    </div>
    <div class="stk white" id="pst_f" data-rr="inline-flex" style="left:500px;top:690px;font-size:40px">makan FREE? <span class="emo">🍗</span><span class="emo">🤔</span></div>
    <div class="abs emo" id="pst_l" data-rr="block" style="left:742px;top:592px;font-size:92px;-webkit-text-stroke:0">😂</div>
  </div>`);
  add(`<div id="pst_tw" class="abs" style="left:0;right:0;top:196px;display:flex;justify-content:center"><span class="ke" style="position:relative;font-size:76px" id="pst_t" data-rr="inline-block">don't forget to join! ${EM('🎉')}</span></div>`);
  add(`<div id="pst_sw" class="abs" style="left:0;right:0;top:206px;display:flex;justify-content:center"><div class="stk lime" id="pst_s" data-rr="inline-flex" style="position:relative;font-size:50px">jom join semua! <span class="emo">🏃‍♀️</span><span class="emo">🎆</span></div></div>`);
  const JOM = WF('p3', 'jom');
  function renderPoster(t) {
    const on = t >= PST0 && t < PST1;
    $('pst').style.display = on ? '' : 'none';
    $('pst_tw').style.display = on ? 'flex' : 'none';
    $('pst_sw').style.display = on ? 'flex' : 'none';
    if (!on) return;
    const OUT = PST1 - 0.24;
    pop($('pst_c'), t, PST0, { from: 0.62, d: 0.55, rot: -5, tout: OUT, dout: 0.22 });
    PHL.forEach((h, j) => pop($('pst_h' + j), t, h[0], { from: 1.35, d: 0.35, tout: OUT, dout: 0.18 }));
    pop($('pst_f'), t, WF('p2', 'makan') + 0.05, { from: 0.4, d: 0.4, rot: 10, tout: OUT, dout: 0.18, base: 'rotate(-6deg)' });
    pop($('pst_l'), t, WF('p3', 'haha') - 0.03, { from: 0.3, d: 0.4, rot: -14, tout: OUT, dout: 0.18 });
    ee($('pst_t'), t, LS('p1') + 0.05, JOM - 0.12, { dy: 24, din: 0.4, dout: 0.14 });
    pop($('pst_s'), t, JOM - 0.04, { from: 0.4, d: 0.42, rot: 8, tout: OUT, dout: 0.2 });
  }

  // floating emojis: sparkles round the monument, 💪 for the girl bikers (seeded, drawn from t only)
  const FLW = [[WF('r2', 'bulan') - 0.1, CUT('r3'), '✨', 8, 'twinkle'], [WF('s3', 'girl') + 0.1, CUT('m1'), '💪', 5, 'rise'], [WF('f1', '7km'), CUT('f2'), '🎉', 6, 'rise']];
  const FLP = [];
  FLW.forEach((w, j) => { for (let k = 0; k < w[3]; k++) FLP.push({ w: j, x: rnd(), y: rnd(), sp: 0.6 + rnd() * 0.8, ph: rnd() * 6.28, sz: 0.7 + rnd() * 0.6, del: rnd() * 0.5 }); });
  add(`<div id="fl" class="abs" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden">${FLP.map((p, k) =>
    `<div class="flo emo" id="fl${k}" data-rr="block" style="font-size:${(62 * p.sz).toFixed(0)}px">${FLW[p.w][2]}</div>`).join('')}</div>`);
  function renderFl(t) {
    let any = false;
    FLP.forEach((p, k) => {
      const w = FLW[p.w], el = $('fl' + k), tau = t - w[0] - p.del;
      if (tau <= 0 || t >= w[1]) { el.style.display = 'none'; return; }
      any = true;
      let x, y, o = 1, s = 1;
      if (w[4] === 'twinkle') { x = 160 + 760 * p.x; y = 560 + 700 * p.y; s = 0.4 + 0.8 * Math.abs(Math.sin(p.ph + tau * 4 * p.sp)); }
      else { x = 120 + 840 * p.x + 40 * Math.sin(p.ph + tau * 2); y = 1500 - 320 * p.sp * tau; o = 1 - P(tau, 1.6, 0.6); }
      el.style.display = '';
      el.style.opacity = (Math.min(1, tau * 4) * (1 - P(t, w[1] - 0.25, 0.25)) * o).toFixed(3);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
    });
    $('fl').style.display = any ? '' : 'none';
  }

  // rain streaks (f2-f3)
  const NRN = 60, RN0 = WF('f2', 'hujan') - 0.1, RN1 = CUT('o1') + 0.25;
  const RNP = Array.from({ length: NRN }, () => ({ x: rnd() * 1180 - 50, ph: rnd(), sp: 0.8 + 0.5 * rnd(), h: 70 + 70 * rnd() }));
  add(`<div id="rn" class="abs" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden">${RNP.map((p, k) =>
    `<i class="rn" id="rn${k}" data-rr="block" style="height:${p.h.toFixed(0)}px"></i>`).join('')}</div>`);
  function renderRain(t) {
    if (t < RN0 || t >= RN1) { $('rn').style.display = 'none'; return; }
    $('rn').style.display = '';
    const o = E.outCubic(P(t, RN0, 0.3)) * (1 - P(t, RN1 - 0.25, 0.25));
    RNP.forEach((p, k) => {
      const el = $('rn' + k), y = (((p.ph + (t - RN0) * 1.6 * p.sp) % 1) * 2200) - 200;
      el.style.display = 'block';
      el.style.opacity = (o * 0.8).toFixed(3);
      el.style.transform = `translate(${(p.x - 0.18 * y).toFixed(1)}px, ${y.toFixed(1)}px) rotate(10deg)`;
    });
  }

  // confetti (7 KM done)
  const NCF = 70, CFC = ['#FFC531', '#FFFFFF', '#FF8A3D', '#5BD6FF', '#FF4FA3', '#0A1230', '#FFC531'];
  const CFP = Array.from({ length: NCF }, (_, k) => ({ side: k % 2, ang: rnd(), sp: rnd(), spin: (rnd() - 0.5) * 1500, fl: 5 + rnd() * 9,
    ph: rnd() * 6.28, del: rnd() * 0.14, w: 12 + rnd() * 8, h: 20 + rnd() * 12, col: CFC[k % CFC.length] }));
  add(`<div id="cf" class="abs" style="left:0;top:0;width:1080px;height:1920px;overflow:hidden;z-index:5">${CFP.map((p, k) =>
    `<i class="cf" id="cf${k}" data-rr="block" style="width:${p.w.toFixed(1)}px;height:${p.h.toFixed(1)}px;margin:${(-p.h / 2).toFixed(1)}px 0 0 ${(-p.w / 2).toFixed(1)}px;background:${p.col}"></i>`).join('')}</div>`);
  const CFB = [[WF('p3', 'jom'), 'cannon', 1500], [WF('f1', '7km'), 'cannon', 1400]];
  const CFD = 2.0, KD = 2.4, GT = 260;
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

  // comment CTA sticker (o1 -> o2)
  add(`<div class="abs" style="left:0;right:0;top:360px;display:flex;justify-content:center"><div class="stk lime mot" id="o_cm" data-rr="inline-flex" style="position:relative;font-size:52px"><span class="emo">💬</span>drop kat COMMENT <span class="emo">👇</span></div></div>`);
  add(`<div class="abs" style="left:0;right:0;top:660px;display:flex;justify-content:center"><div class="stk white" id="o_cm2" data-rr="inline-flex" style="position:relative;font-size:40px"><span class="emo">💬</span>comment kat bawah <span class="emo">👇</span></div></div>`);
  function renderCta(t) {
    pop($('o_cm'), t, WF('o1', 'comment') - 0.03, { from: 0.4, d: 0.36, rot: -8, tout: CUT('o2') - 0.15, dout: 0.14, base: 'rotate(-2deg)' });
    pop($('o_cm2'), t, WF('o2', 'pula') + 0.1, { from: 0.4, d: 0.36, rot: 8, tout: CUT('o3') - 0.15, dout: 0.14, base: 'rotate(2deg)' });
  }

  // ---------------------------------------------------------------- captions (word by word; position per section)
  const cap = add(`<div id="cap"></div>`);
  const CAPOFF = [[0, CUT('p1')], [CUT('h1'), CUT('c1')], [CUT('o3'), TOTAL + 1]];   // hook + New Year card: kinetic text instead (captions on under the poster)
  const capTop = l => (['m1', 'm2'].includes(l) ? 1640 : ['p1', 'p2', 'p3'].includes(l) ? 1478 : 1400);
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
    cap.style.top = capTop(c.w[0].l) + 'px';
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
    renderFrost(t); renderDim(t); renderTopg(t); renderTease(t); renderLoc(t); renderTT(t); renderStk(t); renderStamps(t); renderRing(t);
    renderRide(t); renderSign(t); renderLR(t); renderMap(t); renderPip(t); renderNY(t); renderPoster(t); renderFw(t); renderFl(t); renderRain(t);
    renderConfetti(t); renderCta(t); renderCaps(t);
  }
