// GUI check (D-1103 points 1002-1003): the merc card's background chip shows its icon and the name it is shown as; the body type, the
// background and both shown-as lines edit in place (a picker, a text box); the edits land. Loads `npx tsx test/gui/merc-edits-save.ts <path>`.
// The AI is off and /ai/ aborted (Vite forwards /ai/ to the live proxy).
//   AI_PROXY_PORT=1 npx vite --port 5199 --strictPort &   (then)   node test/gui/merc-edits.mjs --save <path> [--out <dir>]
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), OUT = arg('--out', 'test/screens'), SAVE = readFileSync(arg('--save'), 'utf8');
mkdirSync(OUT, { recursive: true });
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined }); }
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const check = (ok, what) => { if (!ok) fails.push(what); console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), SAVE);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="merc-background"]', { timeout: 30000 });
check((await page.locator('[data-testid="traits-who"]').innerText()).includes('Jester'), 'the background chip shows "Jester"');
await page.screenshot({ path: join(OUT, 'merc-edits-1.png') });
// body type: a picker of the race and gender's types
await page.locator('[data-testid="merc-body"] [data-testid="edit-body"] button').click();
const sel = page.locator('[data-testid="editing-body"] select');
const opts = await sel.locator('option').allInnerTexts(), cur = (await page.locator('[data-testid="merc-body"]').innerText()).replace(/.*Body type: /s, '').trim();
const other = opts.find(o => o !== 'Pick one' && !cur.startsWith(o));
check(opts.length > 2 && !!other, `the body picker lists the types (${opts.join(', ')})`);
await sel.selectOption(other); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
check((await page.locator('[data-testid="merc-body"]').innerText()).includes(other), `the body type is now ${other}`);
// background: a picker; then its shown-as, a text box
await page.locator('[data-testid="merc-background"] [data-testid="edit-background"] button').click();
await page.locator('[data-testid="editing-background"] select').selectOption('Sailor'); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
check((await page.locator('[data-testid="merc-background"]').innerText()).includes('Background: Sailor'), 'the background is now Sailor (its shown-as gone)');
await page.locator('[data-testid="merc-background"] [data-testid="edit-backgroundShown"] button').click();
await page.locator('[data-testid="editing-backgroundShown"] input').fill('Sea dog'); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
check((await page.locator('[data-testid="traits-who"]').innerText()).includes('Sea dog'), 'shown as "Sea dog" on the chip');
if (await page.locator('[data-testid="merc-style"]').count()) {
  await page.locator('[data-testid="merc-style"] [data-testid="edit-styleShown"] button').click();
  await page.locator('[data-testid="editing-styleShown"] input').fill('twin hooked swords'); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  check((await page.locator('[data-testid="merc-style"]').innerText()).includes('twin hooked swords'), 'the style is shown as "twin hooked swords"');
}
await page.screenshot({ path: join(OUT, 'merc-edits-2.png') });
check(!errors.length, `no console errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);
await browser.close();
process.exit(fails.length ? 1 : 0);
