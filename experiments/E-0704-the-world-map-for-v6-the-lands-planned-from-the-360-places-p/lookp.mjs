// node lookp.mjs: the painted tab opens first, its picture loads, no errors
import { createRequire } from 'module'; const { chromium } = createRequire(process.env.HOME + '/airaider/1/v5/package.json')('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), p = await b.newPage({ viewport: { width: 1920, height: 1160 } }), er = []; p.on('pageerror', e => er.push(e.message));
await p.goto('file://' + process.cwd() + '/raw/out/index.html'); await p.waitForTimeout(700); console.log(await p.evaluate(() => [document.querySelector('nav [aria-pressed=true]').textContent, document.querySelector('#g img').naturalWidth, document.querySelector('#all').hidden, document.querySelector('#key').hidden]), er);
await p.locator('nav button[data-t=design]').click(); await p.waitForTimeout(500); console.log('design labels', await p.locator('.k').count(), er); await b.close();
