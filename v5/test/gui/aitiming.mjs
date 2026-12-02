// GUI check (designer 2026-11-09, AI timing): the quest-run AI call starts when the plan is confirmed, End week waits only for
// the rest of it (a spinner on the button), the Reward shows one comment per living merc, and the Base report's goods row shows
// each good's plus or minus. Then the same week with the AI off: nothing waits and the stock lines show.
//   npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/aitiming.mjs [--url http://localhost:$AIRAIDER_TEST_PORT] [--seed 7]
// The proxy is faked in the page (route.fulfill; nothing reaches a real proxy or model): ping says Sonnet is there, the run call
// answers after 3 s with a reward line per merc, every other call fails at once (the engine's fallbacks stand). Exits 1 on a failure.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SEED = arg('--seed', '7');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screens');
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const problems = [];
const fail = m => { console.log('FAIL', m); problems.push(m); };
const DELAY = 3000;

async function play(aiOn) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const runCalls = [];
  await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), async r => {
    const p = new globalThis.URL(r.request().url()).pathname;
    if (!aiOn) return r.abort();
    if (p === '/ai/ping') return r.fulfill({ json: { ok: true, providers: { sonnet: true } } });
    if (p === '/ai/log') return r.fulfill({ json: r.request().method() === 'GET' ? [] : { ok: true } });
    if (p !== '/ai/chat') return r.abort();
    const body = JSON.parse(r.request().postData() ?? '{}'), prompt = body.prompt ?? {};
    if (prompt.name !== 'quest_run' || !prompt.schema?.properties?.reward) return r.fulfill({ status: 500, json: { error: 'stub: fallback' } });
    runCalls.push(Date.now());
    const party = JSON.parse(/Participating mercs: (\[.*\])/.exec(prompt.user)?.[1] ?? '[]');
    const reward = Object.fromEntries(party.map(m => [m.id, { win: `Stub line for ${m.name.split(' ')[0]}.`, loss: `Stub line for ${m.name.split(' ')[0]}.` }]));
    await new Promise(ok => setTimeout(ok, DELAY));
    return r.fulfill({ json: { text: JSON.stringify({ reward }), tokensIn: 1, tokensOut: 1 } });
  });
  await ctx.addInitScript(on => { try { localStorage.setItem('airaider.v5.ai', on ? 'sonnet' : 'off'); } catch { /* */ } }, aiOn);
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) problems.push(`${aiOn ? 'AI on' : 'AI off'}: ${m.text()}`); });
  page.on('pageerror', e => problems.push(String(e)));
  const tag = aiOn ? 'on' : 'off';
  await page.goto(URL);
  await page.evaluate(() => localStorage.removeItem('airaider.v5.save'));
  await page.reload();
  await page.locator('[data-testid="options-btn"]').first().click();
  await page.fill('input.seed', SEED);
  await page.keyboard.press('Escape');
  await page.locator('[data-testid="new-game"]').first().click();
  // D-1199: the week opens on the hold (the week's paper or its headline over it first); the quest board is its Quests door
  await page.waitForSelector('[data-testid="hold"], [data-testid="paper"]');
  await page.waitForTimeout(400);
  if (await page.locator('.k-modal-layer button:has-text("Begin")').count()) { await page.locator('.k-modal-layer button:has-text("Begin")').first().click(); await page.waitForTimeout(400); }
  if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
  await page.locator('[data-door="board"] button').first().click();
  await page.waitForSelector('[data-testid="poster"]');
  await page.locator('[data-testid="poster"]').first().click();
  await page.locator('[data-testid="squad-fill"]').first().click();
  await page.waitForTimeout(400);
  if (aiOn && runCalls.length) fail('the run call started while the squad was still being picked on the Board');
  await page.locator('[data-testid="squad-send"]').first().click();
  await page.waitForSelector('[data-testid="hold"]');
  // staff two Jobs (the week.mjs way), so the week makes goods as well as using them
  await page.locator('[data-door="jobs"]').first().click();
  await page.waitForSelector('[data-testid="job-tile"]');
  for (let i = 0; i < 2; i++) {
    const plus = page.locator('[data-testid="job-plus"]').first();
    if (!(await plus.count())) break;
    await plus.click();
    await page.locator('[data-testid="assign-pick"]').last().click(); // the squad's merc (away this week) tends to head the list
    await page.waitForTimeout(150);
  }
  await page.screenshot({ path: join(OUT, `aitiming-jobs-${tag}.png`), fullPage: true });
  await page.locator('.shead button:has-text("←")').first().click();
  await page.waitForSelector('[data-testid="hold"]');
  await page.waitForTimeout(300);
  if (aiOn && runCalls.length !== 1) fail(`confirming the plan should start one run call, saw ${runCalls.length}`);
  const tClick = Date.now();
  await page.locator('button:has-text("End week")').first().click();
  await page.locator('[data-testid="ew-confirm"]').click(); // D-0628: End week asks first
  if (aiOn) {
    if (!(await page.locator('[data-testid="end-wait"]').count())) fail('End week shows no spinner while the run call is out');
    await page.screenshot({ path: join(OUT, 'aitiming-wait.png') });
  } else if (await page.locator('[data-testid="end-wait"]').count()) fail('AI off: End week waited');
  await page.waitForSelector('.qstage', { timeout: 30000 });
  const tRun = Date.now();
  if (aiOn) {
    const since = tRun - (runCalls[0] ?? tRun), waited = tRun - tClick;
    console.log(`AI on: the call went out ${tClick - runCalls[0]} ms before End week; End week waited ${waited} ms; the run began ${since} ms after the call`);
    if (since < DELAY - 200) fail(`the run began ${since} ms after the call, before its ${DELAY} ms reply`);
    if (waited > DELAY - 500) fail(`End week waited ${waited} ms: more than the rest of the call`);
  } else {
    console.log(`AI off: End week to the run ${tRun - tClick} ms`);
    if (tRun - tClick > 1500) fail(`AI off: End week took ${tRun - tClick} ms`);
  }
  const skip = page.locator('button:has-text("Skip")').first();
  if (await skip.count()) await skip.click().catch(() => {});
  await page.waitForSelector('.victory2, button:has-text("See the reward")', { timeout: 180000 }); // Skip goes straight to the Reward
  const see = page.locator('button:has-text("See the reward")');
  if (await see.count()) await see.first().click();
  await page.waitForSelector('.victory2');
  const cards = await page.locator('[data-testid="victor"]').count(), dead = await page.locator('[data-testid="victor"].rw-card.dead').count();
  const says = await page.locator('[data-testid="reward-say"]').allTextContents();
  if (says.length !== cards - dead) fail(`${tag}: ${says.length} Reward comments for ${cards - dead} living mercs`);
  const stub = says.filter(x => x.startsWith('Stub line for'));
  if (aiOn && stub.length !== says.length) fail(`AI on: the Reward shows ${stub.length} AI comments of ${says.length}: ${says.join(' | ')}`);
  if (!aiOn && stub.length) fail('AI off: an AI comment on the Reward');
  console.log(`${tag}: Reward comments: ${says.join(' | ')}`);
  await page.screenshot({ path: join(OUT, `aitiming-reward-${tag}.png`), fullPage: true });
  if (aiOn && runCalls.length !== 1) fail(`the run call went out ${runCalls.length} times`);
  await page.locator('button:has-text("Continue ▸")').first().click();
  await page.waitForSelector('[data-testid="result-tiles"]');
  const up = await page.locator('[data-testid="goods-net"] [data-net="up"]').count(), down = await page.locator('[data-testid="goods-net"] [data-net="down"]').count();
  const chips = await page.locator('[data-testid="goods-net"] .k-chip').allTextContents();
  console.log(`${tag}: report goods ${chips.join(' ')}`);
  if (!up || !down) fail(`${tag}: the report's goods row should show plus and minus goods (up ${up}, down ${down})`);
  if (chips.some(c => !/[+−▲▼]\d/.test(c))) fail(`${tag}: a goods chip without a signed number`);
  await page.locator('[data-testid="goods-net"]').screenshot({ path: join(OUT, `aitiming-goods-${tag}.png`) });
  await page.screenshot({ path: join(OUT, `aitiming-report-${tag}.png`), fullPage: true });
  await ctx.close();
}

await play(true);
await play(false);
await browser.close();
console.log(problems.length ? `problems:\n${problems.join('\n')}` : 'ok: the run call starts at Confirm, End week waits for the rest, one comment per merc, goods plus and minus; AI off waits for nothing');
process.exit(problems.length ? 1 : 0);
