import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); const p = await b.newPage({ viewport: { width: 1400, height: 1100 } });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto('file:///home/irvan/.claude/jobs/83f622ce/tmp/side/hold6-page.html'); await p.waitForTimeout(600);
const box = await p.locator('#scr').boundingBox(); const s = box.width / 1280, at = (x, y) => [box.x + x * s, box.y + y * s];
const st = () => p.evaluate(() => [...document.querySelectorAll('#mercs [data-merc]')].map(e => e.dataset.merc).join(','));
console.log('mercs at start', await st());
await p.waitForTimeout(500);
// drag Yunqiao (Kitchen) to the Prison
const y = await p.locator('#mercs [data-merc="yunqiao"]').boundingBox();
await p.mouse.move(y.x + y.width / 2, y.y + y.height / 2); await p.mouse.down();
const pr = at(40 + 2 * 242 + 116, 444 + 60); await p.mouse.move(pr[0], pr[1], { steps: 8 });
console.log('highlight', await p.evaluate(() => document.querySelector('#hl').textContent));
await p.mouse.up(); await p.waitForTimeout(300);
console.log('toast', await p.evaluate(() => document.querySelector('#toast').textContent), 'walkers', await p.locator('#walkers > g').count());
await p.screenshot({ path: '/home/irvan/.claude/jobs/83f622ce/tmp/side/h6-walking.png' });
await p.waitForTimeout(7000); console.log('after walk', await st(), 'prison alert gone', await p.evaluate(() => !document.querySelector('#ind .pulse')));
// drag Riyuu (Mine) onto the full Smithy: swap
const r = await p.locator('#mercs [data-merc="riyuu"]').boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down();
const sm = at(40 + 116, 444 + 60); await p.mouse.move(sm[0], sm[1], { steps: 8 }); console.log('highlight', await p.evaluate(() => document.querySelector('#hl').textContent)); await p.mouse.up(); await p.waitForTimeout(200);
console.log('toast', await p.evaluate(() => document.querySelector('#toast').textContent));
// layers and art
for (const [x, n] of [[165, 'jobs'], [460, 'chibi']]) { const q = at(x, 770); await p.mouse.click(q[0], q[1]); await p.waitForTimeout(200); }
console.log('layer', await p.evaluate(() => document.querySelector('#scr').dataset.layer), 'art', await p.evaluate(() => document.querySelector('#scr').dataset.art), 'tags shown', await p.evaluate(() => getComputedStyle(document.querySelector('#mercs .jobs-only')).display));
await p.screenshot({ path: '/home/irvan/.claude/jobs/83f622ce/tmp/side/h6-jobs-chibi.png' });
let q = at(390, 770); await p.mouse.click(q[0], q[1]); q = at(90, 770); await p.mouse.click(q[0], q[1]); await p.waitForTimeout(200);
const k = await p.locator('#rooms .room[data-room="kitchen"]').boundingBox(); await p.mouse.click(k.x + 20, k.y + 20); await p.waitForTimeout(900);
console.log('room zoom', await p.evaluate(() => document.querySelector('#world').style.transform), 'panel', await p.evaluate(() => document.querySelector('#panel').style.display));
console.log('errors', errs); await b.close();
