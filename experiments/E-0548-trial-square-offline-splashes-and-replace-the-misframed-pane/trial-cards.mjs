import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../v5/node_modules/playwright/index.mjs';

const raw = new URL('./raw/', import.meta.url);
const styles = new URL('../../v5/src/web/styles.css', import.meta.url);
const layout = new URL('../../v5/src/web/screens/merc.css', import.meta.url);
const rows = [
  ['Orc', 'originals/orc-man/thrall-animal-handling-4-splash.webp', 'fresh-pilot/u-splash.webp'],
  ['Catkin', 'replacements/catkin-woman/thrall-roguery-4/original.webp', 'replacements/catkin-woman/thrall-roguery-4/u-splash.webp'],
];
const columns = ['Previous complete', 'Previous card', 'New complete', 'New card'];
const uri = (path) => `data:image/webp;base64,${readFileSync(new URL(path, raw)).toString('base64')}`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1344, height: 980 }, deviceScaleFactor: 1 });
  await page.route('**/*', (route) => route.abort());
  await page.setContent('<!doctype html><meta charset="utf-8"><main></main>');
  await page.addStyleTag({ content: readFileSync(styles, 'utf8') });
  await page.addStyleTag({ content: readFileSync(layout, 'utf8') });
  await page.addStyleTag({ content: `
    body { margin: 0; padding: 10px; background: #242322; color: #f1eee8; font: 15px system-ui, sans-serif; }
    main { margin: 0 auto; width: 1316px; }
    header, .images { display: grid; gap: 12px; grid-template-columns: repeat(4, 320px); }
    header { text-align: center; font-weight: 600; }
    h2 { font: 600 15px system-ui, sans-serif; margin: 10px 0 5px; }
    .full, .card { width: 320px; height: 426.6667px; background: #171615; }
    .full { display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); place-items: center; }
    .full img { width: 100%; height: 100%; object-fit: contain; }
    .card { border-radius: 0; }
  ` });
  await page.evaluate(({ rows, columns }) => {
    const main = document.querySelector('main');
    main.innerHTML = `<header>${columns.map(label => `<span>${label}</span>`).join('')}</header>`;
    for (const [name, previous, fresh] of rows) {
      main.insertAdjacentHTML('beforeend', `<section><h2>${name}</h2><div class="images"></div></section>`);
      const images = main.lastElementChild.lastElementChild;
      for (const src of [previous, fresh]) {
        images.insertAdjacentHTML('beforeend',
          `<div class="full"><img src="${src}"></div><div class="card mc-splashimg splash"><img src="${src}" data-full style="height:100%"></div>`);
      }
    }
  }, { rows: rows.map(([name, previous, fresh]) => [name, uri(previous), uri(fresh)]), columns });
  const imageMetrics = await page.evaluate(async () => Promise.all(Array.from(document.images, async (img) => {
    await img.decode();
    const { width, height } = img.getBoundingClientRect();
    return { source: [img.naturalWidth, img.naturalHeight], view: [width, height], fit: getComputedStyle(img).objectFit };
  })));
  assert.deepEqual(imageMetrics.map(({ fit }) => fit), ['contain', 'cover', 'contain', 'cover', 'contain', 'cover', 'contain', 'cover']);
  assert(imageMetrics.every(({ view }) => view[0] === 320 && Math.abs(view[1] - 426.67) < 0.1));
  await page.locator('main').screenshot({ path: fileURLToPath(new URL('trial-cards.png', raw)) });
  console.log(JSON.stringify(imageMetrics));
} finally {
  await browser.close();
}
