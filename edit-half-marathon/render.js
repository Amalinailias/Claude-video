// Renders the HTML motion layer to transparent PNG frames.
// usage: node render.js <outdir> all <fps> [workers]
//        node render.js <outdir> times t1,t2,...
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const [outdir, mode, arg, workersArg, scaleArg, maskArg] = process.argv.slice(2);
  const MASK = maskArg === 'mask';
  const BEHIND = maskArg === 'behind';
  const DSF = parseFloat(scaleArg || '1');
  fs.mkdirSync(outdir, { recursive: true });
  const url = 'file://' + path.join(__dirname, 'gfx', 'index.html');
  const browser = await chromium.launch();
  const mkPage = async () => {
    const p = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: DSF });
    await p.goto(url);
    await p.evaluate(() => window.READY);
    await p.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load().catch(() => 0))); await document.fonts.ready; });   // every face loaded up front (no fallback-font frames)
    if (MASK) await p.evaluate(() => document.body.classList.add('mask'));
    if (BEHIND) await p.evaluate(() => document.body.classList.add('behind'));
    await p.evaluate(() => new Promise(r => { const i = new Image(); i.onload = r; i.onerror = r; i.src = 'hookbg.jpg'; }));
    await p.evaluate(() => Promise.all([...document.images].map(i => (i.complete ? 0 : new Promise(r => { i.onload = r; i.onerror = r; })))));
    return p;
  };
  const first = await mkPage();
  const meta = await first.evaluate(() => ({ total: window.DATA.total, cues: window.CUES, times: window.TIMES }));
  fs.writeFileSync(path.join(outdir, 'meta.json'), JSON.stringify(meta, null, 1));

  let jobs;
  if (mode === 'times') {
    jobs = arg.split(',').map((t, i) => ({ t: parseFloat(t), f: path.join(outdir, `t_${String(i).padStart(3, '0')}.png`) }));
  } else {
    const fps = parseFloat(arg || '30');
    const n = Math.min(Math.ceil(meta.total * fps), process.env.LIMIT ? Math.ceil(parseFloat(process.env.LIMIT) * fps) : 1e9);
    jobs = [];
    for (let i = process.env.FROM ? Math.floor(parseFloat(process.env.FROM) * fps) : 0; i < n; i++) jobs.push({ t: i / fps, f: path.join(outdir, `f_${String(i).padStart(5, '0')}.png`) });
  }
  const W = Math.max(1, parseInt(workersArg || '4'));
  const pages = [first];
  for (let i = 1; i < W; i++) pages.push(await mkPage());
  let next = 0, done = 0;
  const t0 = Date.now();
  await Promise.all(pages.map(async p => {
    while (true) {
      const j = next++;
      if (j >= jobs.length) break;
      const { t, f } = jobs[j];
      await p.evaluate(async tt => {
        // [data-rr] elements (scaled + rotated text) keep a cached raster from earlier frames, so the same time looked different
        // on each worker: hide them for one repaint so they are drawn from scratch, then render and wait two repaints
        const rr = document.querySelectorAll('[data-rr]');
        if (rr.length) { rr.forEach(e => { e.style.display = 'none'; }); void document.body.offsetHeight; await new Promise(r => requestAnimationFrame(r)); rr.forEach(e => { e.style.display = e.dataset.rr; }); }
        window.renderAt(tt);
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      }, t);
      await p.screenshot({ path: f, omitBackground: true, type: 'png' });
      done++;
      if (done % 300 === 0) console.log(`${done}/${jobs.length} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }));
  console.log('rendered', jobs.length, 'frames in', ((Date.now() - t0) / 1000).toFixed(1), 's');
  await browser.close();
})();
