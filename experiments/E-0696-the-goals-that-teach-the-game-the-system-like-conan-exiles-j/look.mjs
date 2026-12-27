// node look.mjs -> raw/shots/*.png: the try-out played, the tabs, phone width
import fs from 'fs'; import { createRequire } from 'module'; const { chromium } = createRequire('/mnt/work/airaider/1/v5/package.json')('playwright')
const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'], executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), p = await b.newPage({ viewport: { width: 1280, height: 1000 } })
p.on('pageerror', e => console.log('ERROR', e.message)); await p.goto('file://' + fs.realpathSync('raw/page') + '/index.html'); await p.waitForTimeout(400)
const goal = () => p.textContent('#goal b'), act = async t => { await p.click(`#do button:has-text("${t}")`); if (await p.isVisible('#over')) { console.log('  finished:', await p.textContent('#over h3')); await p.screenshot({ path: 'raw/shots/done.png' }); await p.click('#over [data-c]') } }
await p.screenshot({ path: 'raw/shots/0.png', fullPage: true }); console.log('start:', await goal())
for (const t of ['Put someone', 'Build a Library', 'Reach a Prestige', 'Buy a farm', 'Reach the name']) { await act(t); console.log(t, '->', await goal()) }
await p.click('#goal .all'); await p.screenshot({ path: 'raw/shots/all.png' }); await p.click('#over [data-p="10"]'); console.log('picked captives ->', await goal())
for (const t of ['A quest brings', 'Build a Prison', 'Train a captive', 'Make the captive', 'Send a squad', 'Win a quest', 'Open a ticket', 'Pass a skill']) await act(t); console.log('end:', await goal(), '|', await p.textContent('#pts'))
for (const i of [2, 3]) { await p.click(`.tabs button:nth-child(${i})`); await p.screenshot({ path: `raw/shots/${i}.png`, fullPage: true }) }
await p.setViewportSize({ width: 390, height: 900 }); for (const i of [1, 2, 3]) { await p.click(`.tabs button:nth-child(${i})`); console.log('phone', i, await p.evaluate(() => document.documentElement.scrollWidth)) } await b.close()
