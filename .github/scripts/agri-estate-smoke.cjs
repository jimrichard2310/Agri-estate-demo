const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  fs.mkdirSync('artifacts', { recursive: true });
  try {
    await page.goto('http://127.0.0.1:4173/index%20(2).html', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Masuk' }).click();
    await page.getByText('Estate Manager (Demo)').waitFor();
    await page.screenshot({ path: 'artifacts/01-beranda.png', fullPage: true });

    const routes = [
      ['#prod', 'Kinerja Divisi'],
      ['#estate', 'Pilih afdeling'],
      ['#gudang', 'Gudang'],
      ['#keu', 'Laporan keuangan'],
      ['#sdm', 'Divisi'],
      ['#ops', 'Aktivitas'],
      ['#armada', 'Kendaraan'],
      ['#lap', 'Laporan']
    ];
    for (const [hash, expected] of routes) {
      await page.evaluate(h => { location.hash = h; }, hash);
      await page.waitForTimeout(250);
      await page.getByText(expected, { exact: false }).first().waitFor({ timeout: 5000 });
      await page.screenshot({ path: 'artifacts/' + hash.slice(1) + '.png', fullPage: true });
    }

    await page.evaluate(() => { location.hash = '#prd-01'; });
    await page.getByText('Realisasi (aktual)', { exact: true }).waitFor();
    await page.screenshot({ path: 'artifacts/production-detail.png', fullPage: true });

    if (errors.length) throw new Error('Browser errors:\n' + errors.join('\n'));
    console.log('PASS: login, 8 module routes, production detail, no browser console/page errors.');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
