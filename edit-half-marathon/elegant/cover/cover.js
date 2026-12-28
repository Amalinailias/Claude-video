// node cover.js <outdir>: cover layers (bg = background + ball, fg = the 'RUNNING' box) for both colour versions
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const v of ['v1', 'v2', 'v3', 'v4', 'v5', 'v6']) for (const layer of ['bg', 'fg']) {
    await p.goto('file://' + path.join(__dirname, 'cover.html') + `?v=${v}&layer=${layer}`);
    await p.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load().catch(() => 0))); await document.fonts.ready; });
    await p.screenshot({ path: path.join(out, `${v}_${layer}.png`), omitBackground: layer === 'fg' });
  }
  await b.close();
})();
