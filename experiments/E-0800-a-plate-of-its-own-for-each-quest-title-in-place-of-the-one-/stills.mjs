// stills.mjs <out folder> <key>@<seconds> ...: stills of quest-plates/one.html; prints how the words fit
const { chromium } = await import('/mnt/work/airaider/1/v5/node_modules/playwright/index.mjs'); const [out, ...keys] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), p = await b.newPage({ viewport: { width: 1600, height: 1400 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
await p.goto('file:///mnt/work/airaider/airaider-data/quest-plates/one.html'); await p.addStyleTag({ content: 'canvas{max-height:none!important}' }); await p.waitForFunction(() => window.__ready);
for (const one of keys) { const [key, at] = one.split('@'), name = `${out}/p-${key.replace(/\//g, '-')}.jpg`; await p.evaluate(k => window.__go(k, false), key); await p.evaluate(t => window.__draw(t), +at || 1.5);
  const url = await p.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', .9)); (await import('fs')).writeFileSync(name, Buffer.from(url.split(',')[1], 'base64')); console.log(key, JSON.stringify(await p.evaluate(() => window.__fits))) }
await b.close();
