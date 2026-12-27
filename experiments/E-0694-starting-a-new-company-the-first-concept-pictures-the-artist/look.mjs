// node look.mjs -> script errors, broken pictures, the enlarging, phone width of the page's Concept art tab
import fs from 'fs'; import { createRequire } from 'module'; const { chromium } = createRequire('/mnt/work/airaider/1/v5/package.json')('playwright')
const N = fs.readdirSync('..').find(d => d.startsWith('E-0693')), b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'], executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), p = await b.newPage({ viewport: { width: 1500, height: 1000 } })
p.on('pageerror', e => console.log('ERROR', e.message)); await p.goto('file://' + fs.realpathSync(`../${N}/raw/page`) + '/index.html'); await p.waitForTimeout(500)
console.log('shown first', await p.evaluate(() => [...document.querySelectorAll('section')].filter(s => !s.hidden).map(s => s.dataset.t)))
await p.evaluate(() => document.querySelectorAll('.cp img').forEach(i => i.loading = 'eager')); await p.waitForTimeout(1500); console.log('pictures', await p.evaluate(() => [...document.querySelectorAll('.cp img')].map(i => i.naturalWidth).join()))
await p.click('.zo'); console.log('enlarged', await p.evaluate(() => document.querySelector('#big').open)); await p.click('#big img'); console.log('closed', await p.evaluate(() => !document.querySelector('#big').open))
for (let i = 2; i < 6; i++) await p.click(`.tabs button:nth-child(${i})`); await p.click('.tabs button:nth-child(1)')
await p.setViewportSize({ width: 390, height: 900 }); console.log('phone width', await p.evaluate(() => document.documentElement.scrollWidth)); await b.close()
