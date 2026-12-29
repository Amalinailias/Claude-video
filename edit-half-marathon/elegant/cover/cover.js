// node cover.js <outdir>: cover layers (bg = background + ball + title, fg = the 'Running' label) for each version;
// v5 also as the IG feed cover (3:4, 1080x1440: <v5ig>_*.png)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch();
  const jobs = [];
  for (const v of ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8', 'v9', 'v10', 'v11', 'v12']) jobs.push([v, v, 1920, '']);
  jobs.push(['v5ig', 'v5', 1440, '&ig=1']);
  for (const [name, v, h, extra] of jobs) {
    const p = await b.newPage({ viewport: { width: 1080, height: h } });
    for (const layer of ['bg', 'fg']) {
      await p.goto('file://' + path.join(__dirname, 'cover.html') + `?v=${v}&layer=${layer}${extra}`);
      await p.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load().catch(() => 0))); await document.fonts.ready; });
      await p.screenshot({ path: path.join(out, `${name}_${layer}.png`), omitBackground: layer === 'fg' });
    }
    await p.close();
  }
  await b.close();
})();
