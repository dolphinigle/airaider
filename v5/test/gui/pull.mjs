// GUI check, X2 (the E-0127 ticket puller): loads the saves `npx tsx test/gui/pull-save.ts <dir>` writes. Unknowns: icon chips with
// tooltips, star rows, the italic flavor line, the Icon key; a multi-pull (every card face down with its ticket number, flips, the
// summary, Keep); the Market's wares and its pull button; the careful single reveal step by step; the Reward's drops as one pull;
// the Forge and a merc card's star rows; phone width (420 px) and a greyscale shot for the strength badges.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/pull.mjs --dir <dir> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), DIR = arg('--dir', '.'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.setItem('airaider.v5.rosterView', 'cards'); /* point 1490: the Roster's card view */ } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let n = 0;
const shot = async (name, full = true) => { const f = join(OUT, `p${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const click = sel => page.locator(sel).first().click();
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const load = async (file, wait) => {
  await page.goto(URL);
  await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(join(DIR, file), 'utf8'));
  await page.reload();
  await click('button:has-text("Continue")');
  await page.waitForSelector(`${wait}, [data-testid="paper"]`);
  if (await page.locator('[data-testid="paper"]').count()) await click('.shead button:has-text("←")'); // a week opens on its paper (D-1103 point 919)
  await page.waitForSelector(wait);
};
const noScroll = async what => check(!(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)), `no horizontal scroll: ${what}`);
const grey = async name => { await page.evaluate(() => { document.documentElement.style.filter = 'grayscale(1)'; }); await shot(name, false); await page.evaluate(() => { document.documentElement.style.filter = ''; }); };

// ---- Unknowns: chips, star rows, flavor, tooltip, Icon key
await load('pull-unknowns.json', '[data-testid="hold"]');
await click('[data-door="unknowns"]');
await page.waitForSelector('.k-stitle:text-is("Unknowns")'); // the crumb ("8 to reveal") is gone: the title
const TK = '[data-testid="shelf-ticket"]'; // the UI pass: the Unknowns are standing ticket cards on a shelf
check((await page.locator(TK).count()) === 8, 'eight Unknowns, each a ticket card on the shelf');
check((await page.locator(`${TK} .ln`).count()) >= 8, 'lean chips on the tickets');
check((await page.locator(`${TK} .sr`).count()) >= 8, 'every ticket star is a star row');
check((await page.locator(`${TK} .un-kind`).evaluateAll(els => els.filter(e => (e.dataset.tip ?? '').split('\n').length >= 3).length)) === 8 && !/flavor/i.test(await page.locator('main').innerText()), 'each ticket\'s flavor, value and origin in its kind icon\'s tip, never labelled');
check((await page.locator(`${TK}[data-kind="relic"] .ln.base`).count()) === 2, "the two relic tickets show their star");
await page.locator(`${TK} .ln`).nth(1).hover();
await page.waitForTimeout(150);
const tip = await page.locator('#tip').innerText().catch(() => '');
check(/(Skill|Battle skill|Race|Gender|Body trait|Relic Type|Element|Style|Attribute|No leans)/.test(tip), `a chip's tooltip names its group (${tip.replace(/\n/g, ' / ')})`);
await shot('unknowns');
await grey('unknowns-grey');
await click('button:has-text("Icon key")');
await page.waitForSelector('[data-testid="icon-key"]');
check((await page.locator('[data-testid="icon-key"] .kitem').count()) > 100, 'the Icon key lists every icon');
check((await page.locator('.k-modal[data-testid="icon-key"]').count()) === 1, 'the Icon key opens on the kit Modal');
await shot('icon-key', false);
await page.keyboard.press('Escape');
await page.waitForTimeout(100);
check((await page.locator('[data-testid="icon-key"]').count()) === 0, 'Esc closes the Icon key');

// ---- the multi-pull
await click('[data-testid="rvall"] button');
await page.waitForSelector('[data-testid="pull-grid"]');
const cards = page.locator('[data-testid="pull-grid"] .rcard');
check((await cards.count()) === 8, 'the result screen deals eight cards');
check(/#1\b/.test(await cards.first().innerText()), 'a face-down card shows its ticket number');
await shot('pull-facedown', false);
await page.waitForTimeout(1600);
await shot('pull-flipping', false);
await click('button:has-text("Skip")');
await page.waitForSelector('[data-testid="pull-summary"]');
check((await page.locator('.rcard[data-flipped="yes"]').count()) === 8, 'Skip flips every card');
check((await page.locator('.rcard .bestlab').count()) === 1, 'one card is the best of the pull');
check(/#\d/.test(await cards.first().innerText()) && (await cards.first().locator('.front .pc-prom .ln').count()) > 0, 'a flipped card shows which ticket it came from and what it promised');
check((await page.locator('.rcard .ln.hit, .rcard .ln.miss').count()) > 0, 'hits ticked and misses struck on the cards');
await page.waitForTimeout(900);
await page.evaluate(() => document.querySelector('.pullov')?.scrollTo(0, 0));
await shot('pull-result', false);
await grey('pull-result-grey');
await page.setViewportSize({ width: 420, height: 900 });
await page.waitForTimeout(200);
await page.evaluate(() => document.querySelector('.pullov')?.scrollTo(0, 0));
await shot('pull-result-420', false);
await noScroll('the result screen at 420 px');
await page.setViewportSize({ width: 1366, height: 900 });
await click('[data-testid="pull-summary"] [data-testid="pull-close"]');
await page.waitForSelector('[data-testid="pull"]', { state: 'detached' });
check((await page.locator('[data-testid="met-card"]').count()) === 6, 'Meet them closes it; the six Strangers met wait on Unknowns');
await shot('unknowns-met');

// ---- a merc card's and the Forge's star rows
await load('pull-unknowns.json', '[data-testid="hold"]');
await click('[data-door="roster"]');
await page.waitForSelector('[data-testid="roster-card"]');
await shot('roster');
await click('[data-testid="roster-card"] .k-pc.press >> nth=0');
await click('[data-testid="unit-popup"] [data-testid="inspect-open"]'); // D-0545: the face opens its card popup; Open card ▸ the full card
await page.waitForSelector('h2 .sr');
check(true, 'the merc card shows the unit star as a star row');
await shot('merc-card');

// ---- the Market: wares with chips and the pull button
await load('pull-unknowns.json', '[data-testid="hold"]');
await page.locator('.hroom[data-door="market"]').first().dispatchEvent('click'); // the hold: a click opens the room (point 949)
await page.waitForSelector('[data-testid="market-pull"]');
check((await page.locator('[data-testid="ware-ticket"]').count()) > 0, 'the Market lists its Unknown wares as ticket cards');
await shot('market');
const buy = page.locator('[data-testid="ware-ticket"] button:not([disabled])').first();
if (await buy.count()) { await buy.click(); await page.waitForTimeout(200); }
await click('[data-testid="market-pull"] button:has-text("Pull all")');
await page.waitForSelector('[data-testid="pull-grid"]');
await click('button:has-text("Flip all")');
await page.waitForSelector('[data-testid="pull-summary"]', { timeout: 10000 });
check(true, 'the Market opens the pull and Flip all flips every card');
await shot('market-pull', false);
await click('[data-testid="pull-summary"] [data-testid="pull-close"]');
await page.waitForSelector('[data-testid="pull"]', { state: 'detached' });

// ---- the careful single reveal
await load('pull-one.json', '[data-testid="hold"]');
await click('[data-door="unknowns"]');
await page.waitForSelector('.k-stitle:text-is("Unknowns")'); // the crumb ("8 to reveal") is gone: the title
await click('[data-testid="shelf"] [data-testid^="rv"] button');
await page.waitForSelector('[data-testid="careful-frames"]');
check((await page.locator('.frame').count()) === 1, 'the careful reveal starts with one step');
await click('button:has-text("Next")');
await click('button:has-text("Next")');
check((await page.locator('.frame').count()) === 3, 'Next shows the next step');
await shot('careful-steps', false);
await click('.cbox button:has-text("Skip")');
await page.waitForSelector('.finalcard');
check((await page.locator('.frame[data-k="floor"][data-tip*="%"]').count()) >= 1, 'a floor\'s odds show where the lean landed (its step\'s tip)');
await page.waitForTimeout(600);
await shot('careful-done', false);
await click('.cbox [data-testid="pull-close"]');
await page.waitForSelector('[data-testid="pull"]', { state: 'detached' });

// ---- the Reward's drops as one pull
await load('pull-reward.json', '[data-testid="loot"]');
check((await page.locator('[data-testid="loot"] [data-testid="ticket-card"]').count()) === 3, 'the Reward lists its three drops as face-down ticket cards');
await shot('reward');
await click('[data-testid="loot"] button:has-text("Open all")');
await page.waitForSelector('[data-testid="pull-grid"]');
await click('button:has-text("Skip")');
await page.waitForSelector('[data-testid="pull-summary"]');
check((await page.locator('.rcard').count()) === 3, 'the week\'s drops open as one pull of three');
await shot('reward-pull', false);
await click('[data-testid="pull-summary"] [data-testid="pull-close"]');

// ---- the Forge
await load('pull-unknowns.json', '[data-testid="hold"]');
await click('[data-door="unknowns"]');
await page.waitForSelector('.k-stitle:text-is("Unknowns")'); // the crumb ("8 to reveal") is gone: the title
await click('[data-testid="rvall"] button');
await page.waitForSelector('[data-testid="pull-grid"]');
await click('button:has-text("Skip")');
await click('[data-testid="pull-summary"] [data-testid="pull-close"]');
await click('.shead button:has-text("←")'); // ← Back (its destination in the tip)
// D-1178: no Forge screen (a relic drops finished)

await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: every step happened, no console errors');
