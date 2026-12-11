// GUI look, the Relic menu after the relic rework (D-1236 to D-1238): loads a save from `npx tsx test/gui/relic-menu-save.ts <path>` (and,
// with --building, one from `... <path> building`), checks the tiles (star symbols, coins, rarity colour, mod chips, empty sockets, no rarity
// words), picks a unit (chips light and dim), arms an orb (the relics it can't work on dim with the reason written), drags it onto a relic
// (the slots spin to new mods), hunts a skill mod on a relic (the result revealed), drags a relic onto a socket, and the Reliquary's card
// (its Effectiveness); screenshots to --out. The AI is off and /ai/ aborted (Vite forwards /ai/ to the live proxy).
//   AI_PROXY_PORT=1 npx vite --port 5199 --strictPort &   (then)   node test/gui/relic-menu.mjs --save <path> [--building <path>] [--out <dir>]
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), OUT = arg('--out', join(ROOT, 'test', 'screens'));
const SAVE = readFileSync(arg('--save'), 'utf8'), BLD = arg('--building') ? readFileSync(arg('--building'), 'utf8') : null;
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
const shot = async name => { const f = join(OUT, `${name}.png`); await page.screenshot({ path: f }); console.log(f); };
const load = async save => {
  await page.goto(URL);
  await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
  await page.reload();
  await page.locator('button:has-text("Continue")').first().click();
};
const center = async loc => { const b = await loc.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
const drag = async (from, to, mid) => {
  const a = await center(from), b = await center(to);
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  await page.mouse.move(a.x + 30, a.y + 20, { steps: 4 });
  await page.mouse.move(b.x, b.y, { steps: 12 });
  if (mid) await mid();
  await page.mouse.up();
};

await load(SAVE);
await page.waitForSelector('[data-testid="relics-screen"]');
const tiles = page.locator('[data-testid="relic-offer"]');
check(await page.locator('[data-testid="relic-socket"]').count() >= 3, 'every unit has a socket');
check(await tiles.count() >= 4, `the shelf holds the stock relics (${await tiles.count()})`);
check(await page.locator('[data-testid="relic-offer"] [data-testid="relic-mod"]').count() > 0, 'tiles carry mod chips');
check(await page.locator('[data-testid="relic-offer"] [data-testid="relic-slot-empty"]').count() > 0, 'empty slots are drawn as sockets');
check(await page.locator('[data-testid="relic-offer"] [data-testid="relic-value"]').count() === await tiles.count(), 'every tile shows its Value as coins');
check(await page.locator('[data-testid="relic-offer"] .sr').count() >= await tiles.count(), 'every tile shows star symbols');
const words = await page.locator('[data-testid="relic-offer"]').allInnerTexts();
check(!words.some(t => /\b(Common|Uncommon|Rare|Epic|Legendary|Mythic)\b|\d★/.test(t)), 'no rarity word and no "N★" text on the tiles');
check(await page.locator('[data-testid="relic-socket"] [data-testid="relic-mod"]').count() > 0, 'held relics show their chips in the sockets');
check(await page.locator('[data-testid="relic-works"]').count() === 0, 'no ⏳: a given relic works at once (D-1103 point 1327)');
check(await page.locator('[data-testid="relic-orb"]').count() === 4, 'the orbs tray shows the four stacks');
check(await page.locator('[data-testid="relic-ticket"]').count() === 1, 'the relic Unknown sits under the shelf');
await shot('01-menu');

// pick a unit holding a relic: the chips that land light up, the rest dim
await page.locator('[data-testid="relic-unit"]').nth(0).click();
await page.waitForSelector('[data-testid="relic-picked"]');
const fit = await page.locator('[data-testid="relic-offers"] [data-testid="relic-mod"][data-fit="true"]').count(), miss = await page.locator('[data-testid="relic-offers"] [data-testid="relic-mod"][data-fit="false"]').count();
check(fit > 0 && miss > 0, `the picked unit lights ${fit} chips and dims ${miss}`);
await shot('02-picked');
await page.locator('[data-testid="relic-unit"]').nth(0).click(); // press again: every unit
await page.waitForSelector('[data-testid="relic-stock"]');

// arm the 3★ reroll orb: relics over 3★ dim with the reason written
const orb3 = page.locator('[data-testid="relic-orb"][data-kind="reroll"]').filter({ has: page.locator('.sr.t3') }).first();
await orb3.click();
await page.waitForTimeout(150);
const ok = await page.locator('.rl-tile.orb-ok, .rl-sock.orb-ok').count(), no = await page.locator('.rl-tile.orb-no, .rl-sock.orb-no').count();
check(ok > 0 && no > 0, `an armed orb lights ${ok} relics and dims ${no}`);
check(await page.locator('[data-testid="relic-orb-why"]').count() === no, 'every dimmed relic writes why');
await shot('03-orb-armed');
await orb3.click(); // disarm

// drag the 5★ reroll orb onto a relic with mods: the slots spin to new mods
const target = page.locator('[data-testid="relic-stock"] [data-testid="relic-offer"]').filter({ has: page.locator('[data-testid="relic-mod"]') }).first();
const rid = await target.getAttribute('data-relic');
const before = await target.locator('[data-testid="relic-mod"]').evaluateAll(xs => xs.map(x => x.getAttribute('data-mod') + x.textContent).join('|'));
const orb5 = page.locator('[data-testid="relic-orb"][data-kind="reroll"]').filter({ has: page.locator('.sr.t5') }).first();
const n5 = await orb5.locator('.rl-orbn').innerText();
await drag(orb5, target.locator('.rl-thead'), async () => { await page.waitForTimeout(100); await shot('04-orb-dragging'); });
await page.waitForTimeout(260);
await shot('05-orb-spin');
const after = await page.locator(`[data-relic="${rid}"][data-testid="relic-offer"] .rm-slots:not(.rl-old .rm-slots) [data-testid="relic-mod"]`).evaluateAll(xs => xs.map(x => x.getAttribute('data-mod') + x.textContent).join('|'));
const n5b = await page.locator('[data-testid="relic-orb"][data-kind="reroll"]').filter({ has: page.locator('.sr.t5') }).first().locator('.rl-orbn').innerText().catch(() => '×0');
check(n5b !== n5, `the orb was spent (${n5} → ${n5b})`);
console.log(`     mods ${before} → ${after}`);
await page.waitForTimeout(1200);

// D-1103 point 1009: a pressed relic opens its card and Who gains: every unit it helps, ranked, the rest counted
const hrel = page.locator('[data-testid="relic-stock"] [data-testid="relic-offer"]').nth(1);
await hrel.locator('.rl-thead').click();
await page.waitForSelector('[data-testid="relic-card"]');
const gains = page.locator('[data-testid="relic-gain"]');
check(await gains.count() > 0 && await gains.locator('[data-testid="relic-gain-n"]').count() === await gains.count(), `Who gains ranks ${await gains.count()} units, each with its gain`);
check(/Who gains\s+\d+/.test(await page.locator('[data-testid="relic-gains-head"]').innerText()), 'the head counts them');
check(await page.locator('[data-testid="relic-gains"] [data-testid="relic-mod"][data-fit="true"]').count() > 0, 'the mods that work for each are lit');
await shot('05b-who-gains');
// D-1103 point 1403: a skill sorts Who gains by its level (highest first), each row showing it; Gain sorts back
const sk = page.locator('[data-testid="relic-gains-sort-skill"]');
if (await sk.count()) {
  const k = await sk.nth(Math.min(1, (await sk.count()) - 1)).getAttribute('data-skill');
  await sk.nth(Math.min(1, (await sk.count()) - 1)).click();
  const lv = await page.locator('[data-testid="relic-gain-by"]').allInnerTexts(), n = lv.map(x => Number((/Lv (\d+)/.exec(x) ?? [0, 0])[1]));
  check(lv.length === await gains.count() && n.every((x, i) => !i || x <= n[i - 1]), `sorted by ${k}: ${n.join(' ')}`);
  await shot('05c-who-gains-by-skill');
  await page.locator('[data-testid="relic-gains-sort-gain"]').click();
  check(await page.locator('[data-testid="relic-gain-by"]').count() === 0, 'Gain sorts back');
} else check(false, 'the Who gains sort shows skills');
await page.locator('[data-testid="relic-hunt-open"]').click();
await page.waitForSelector('[data-testid="relic-hunt"]');
check(await page.locator('[data-testid="relic-gains"]').count() === 0, 'the hunt takes the list\'s place while it is open');
check(await page.locator('[data-testid="hunt-skill"]').count() >= 20, 'the hunt offers every skill');
await page.locator('[data-testid="hunt-skill"]:not(.shut)').first().click();
await page.locator('[data-testid="hunt-star"]:not([disabled])').first().click();
await shot('06-hunt');
const go = page.locator('[data-testid="hunt-go"]');
if (await go.isEnabled()) {
  await go.click();
  await page.waitForSelector('[data-testid="hunt-result"]');
  await page.waitForTimeout(300);
  check(true, `hunt result: ${(await page.locator('[data-testid="hunt-result"]').innerText()).replace(/\s+/g, ' ')}`);
  await shot('07-hunt-result');
} else check(false, `hunt disabled: ${await page.locator('[data-testid="hunt-why"]').innerText().catch(() => '?')}`);

// Give from Who gains: the relic moves to the top unit, its row says so
await page.waitForTimeout(1200);
await page.locator('[data-testid="relic-hunt-open"]').click(); // the hunt closed: Who gains again
await page.waitForSelector('[data-testid="relic-gains"]');
const giveRow = gains.filter({ has: page.locator('[data-testid="relic-give"]') }).first(), giveTo = await giveRow.getAttribute('data-u');
await giveRow.locator('[data-testid="relic-give"]').click();
await page.waitForTimeout(300);
check(await page.locator(`[data-testid="relic-gain"][data-u="${giveTo}"] [data-testid="relic-take"]`).count() === 1, 'Give from Who gains: the row now holds it (Take off)');
await page.locator('[data-testid="relic-card"] button[aria-label="Close"]').click();
await page.waitForSelector('[data-testid="relic-units"]');

// drag a stock relic onto the third unit's row in the company list (a swap)
const tile = page.locator('[data-testid="relic-stock"] [data-testid="relic-offer"]').first(), relic = await tile.getAttribute('data-relic');
const uid = await page.locator('[data-testid="relic-unit-slot"]').nth(2).getAttribute('data-u');
const slot = page.locator(`[data-testid="relic-unit-slot"][data-u="${uid}"]`);
await drag(tile.locator('.rl-thead'), slot.locator('[data-testid="relic-socket"]'), async () => {
  check(await page.locator('.rl2.dragging').count() === 1, 'mid-drag: the screen is in drag mode');
  await shot('08-relic-dragging');
});
await page.waitForTimeout(300);
const held = await slot.locator(`[data-testid="relic-socket"][data-relic="${relic}"]`).count() === 1;
check(held, 'after the drop the socket holds it, at once');
if (!held) console.log('     toasts:', (await page.locator('[data-testid="toasts"]').allInnerTexts()).join(' / ').replace(/\s+/g, ' '));
check(await page.locator(`[data-testid="relic-stock"] [data-relic="${relic}"]`).count() === 0, 'the given relic left the stock');
await shot('09-dropped');

// D-1103 point 1009: Best fit: the moves listed, a pin keeps one unit out, Accept gives the rest
await page.locator('[data-testid="relic-bestfit-open"]').click();
await page.waitForSelector('[data-testid="relic-bestfit"]');
const moves = await page.locator('[data-testid="relic-bestfit-move"]').count();
check(moves > 0, `Best fit lists ${moves} moves`);
await page.locator('[data-testid="relic-pin"]').first().click();
await page.waitForTimeout(150);
check(await page.locator('[data-testid="relic-pins"]').count() === 1, 'a pin is listed under the moves');
await shot('09b-best-fit');
await page.locator('[data-testid="relic-bestfit-go"]').click();
await page.waitForTimeout(400);
check(await page.locator('[data-testid="relic-bestfit"]').count() === 0, 'Accept closes it');
const left = await page.locator('[data-testid="relic-bestfit-open"]').innerText();
check(!/·\s*\d/.test(left) || /· 1$/.test(left.trim()), `after Accept only the pinned move is left (${left.trim()})`);

// reveal the relic Unknown: the careful card ends on the relic's ring, coins and slots
await page.locator('[data-testid="relic-ticket"] button:has-text("Reveal")').click();
await page.waitForSelector('[data-testid="careful-card"]');
for (let i = 0; i < 8 && await page.locator('[data-testid="careful-card"].finalcard').count() === 0; i++) {
  const next = page.locator('button:has-text("Next"), button:has-text("Skip")').first();
  if (await next.count()) await next.click(); else break;
  await page.waitForTimeout(250);
}
await page.waitForTimeout(500);
check(await page.locator('[data-testid="careful-card"] [data-testid="relic-slots"]').count() === 1, 'the reveal shows the relic\'s slots');
const chips = await page.locator('[data-testid="careful-card"] [data-testid="relic-mod"]').allInnerTexts();
check(chips.length > 0 && chips.every(x => /[+−]\d/.test(x)), `the reveal's chips carry their numbers (${chips.join(' / ').replace(/\s+/g, ' ')})`);
const rowY = await page.locator('[data-testid="careful-card"] [data-testid="relic-slots"] > *').evaluateAll(xs => xs.map(x => Math.round(x.getBoundingClientRect().top)));
check(new Set(rowY).size === 1, `the reveal's three slots sit in one row (${rowY.join(',')})`);
await shot('10-relic-reveal');

if (BLD) {
  await load(BLD);
  await page.waitForSelector('[data-testid="reliquary-key"]');
  check(/×\d/.test(await page.locator('[data-testid="reliquary-key"]').innerText()), 'the Reliquary\'s card shows its Effectiveness ×N');
  check(await page.locator('[data-testid="artisan-panel"], [data-testid="material-slot"], [data-testid="relic-notices"]').count() === 0, 'no Artisan, material or notices');
  await shot('11-reliquary');
}
console.log(errors.length ? `console errors: ${errors.join(' | ')}` : 'no console errors');
await browser.close();
process.exit(errors.length || fails.length ? 1 : 0);
