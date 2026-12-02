// Génère assets/cards/*.png à partir de cards-html/*.html (600×960, fond transparent).
// Usage : npm i -D playwright && npx playwright install chromium && node scripts/render-cards.mjs
import { chromium } from 'playwright';
import { readdirSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
mkdirSync(resolve(root, 'assets/cards'), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 600, height: 960 }, deviceScaleFactor: 2 });
for (const f of readdirSync(resolve(root, 'cards-html')).filter(f => f.endsWith('.html'))) {
  await page.goto(pathToFileURL(resolve(root, 'cards-html', f)).href, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(root, 'assets/cards', f.replace('.html', '.png')), omitBackground: true, clip: { x: 0, y: 0, width: 600, height: 960 } });
  console.log('✓', f);
}
// Version légère pour le site : WebP 600×960 dans assets/cards/web/ (les PNG 2× restent pour l'impression).
mkdirSync(resolve(root, 'assets/cards/web'), { recursive: true });
for (const f of readdirSync(resolve(root, 'assets/cards')).filter(f => f.endsWith('.png'))) {
  await page.goto(pathToFileURL(resolve(root, 'assets/cards', f)).href);
  const b64 = await page.evaluate(() => {
    const img = document.querySelector('img'), c = document.createElement('canvas');
    c.width = 600; c.height = 960;
    c.getContext('2d').drawImage(img, 0, 0, 600, 960);
    return c.toDataURL('image/webp', 0.82).split(',')[1];
  });
  writeFileSync(resolve(root, 'assets/cards/web', f.replace('.png', '.webp')), Buffer.from(b64, 'base64'));
}
// Copie de secours des données pour un site ouvert sans serveur (file://).
writeFileSync(resolve(root, 'data/cards.js'), 'window.LUXRUSH = ' + readFileSync(resolve(root, 'data/cards.json'), 'utf8').trim() + ';\n');
console.log('✓ WebP + data/cards.js');
await browser.close();
