// Inspect delivered WebPs together, once. No asset edits.
import { chromium } from '../../v5/node_modules/playwright/index.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const raw = fileURLToPath(new URL('./raw/', import.meta.url));
const pairs = JSON.parse(readFileSync(raw + 'pairs.json'));
const rows = pairs.map(([a,b], i) => {
  const skill = ['dual-wield','throwing','fire-magic','holy'][i] ?? a.split('thrall-')[1].slice(0,-2);
  return ['v5/public/img/units/' + a.split('/')[0] + '/' + skill, 'v6/merc-looks/' + a,'v6/merc-looks/' + b];
});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
try {
  const page = await browser.newPage({viewport:{ width:1440,height:1980 }});
  await page.route(/^https?:/, r=>r.abort());
  await page.setContent('<style>body{margin:0;background:#343943;color:white;font:16px sans-serif;display:grid;grid-template-columns:repeat(6,240px)}div{text-align:center;height:330px}img{display:block;width:240px;height:308px;object-fit:contain}</style>' +
    rows.map((row,i)=>row.map((base,j)=>'<div>'+(i+1)+'ABC'[j]+'<img src="data:image/webp;base64,'+ readFileSync(base+'-splash.webp').toString('base64') +'"></div>').join('')).join(''));
  await page.evaluate(()=>Promise.all([...document.images].map(im=>im.decode())));
  await page.screenshot({path:raw+'comparison.jpg', quality:93});
  writeFileSync(raw+'gallery.json',JSON.stringify(rows));
} finally { await browser.close(); }
