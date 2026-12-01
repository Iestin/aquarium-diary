// Renders assets/icon.svg into the PNGs @capacitor/assets expects:
// icon-only.png (full icon), icon-foreground.png (transparent bg), icon-background.png.
// Uses Playwright's Chromium as an SVG renderer. Set CHROMIUM_PATH if Playwright's own browser isn't installed.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const assets = path.join(__dirname, '..', 'assets');
const svg = fs.readFileSync(path.join(assets, 'icon.svg'), 'utf8');

const variants = {
  'icon-only.png': svg,
  'icon-foreground.png': svg.replace('<rect id="background"', '<rect id="background" display="none"'),
  'icon-background.png': svg.replace('<g id="foreground">', '<g id="foreground" display="none">'),
};

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
  for (const [file, markup] of Object.entries(variants)) {
    await page.setContent(`<html><body style="margin:0;background:transparent">${markup}</body></html>`);
    await page.locator('svg').screenshot({ path: path.join(assets, file), omitBackground: true });
    console.log('wrote', file);
  }
  await browser.close();
})();
