// GUI check, the Research screen (docs/design/research-screen.md): a real late base (seed 3 played by the auto-player; `npx tsx
// test/gui/research-save.ts <dir> [--weeks 120]` writes it). At 1280, 1024 and 420 px wide: it opens on a building's tree with the
// Ready now strip, the Prestige gauge and the "I want more" chips; picking a node fills the side panel (a bottom sheet on a phone)
// with the engine's before and after; a buy flips the node and picks the next one; Morale shows the six needs; the map shows the five
// lanes and a card opens its building; the Prestige gauge opens the upkeep drawer with its switches; no "Tier", no label cut short,
// no sideways page scroll; the building card's "Upgrades on Research" and the Dormitory's room tile open Research on that building;
// a cost's good is drawn as the good's picture, not its emoji (D-1103 point 632).
//   AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &   (then)   node test/gui/research.mjs --dir <dir> [--out <dir>] [--url http://localhost:5199/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a check that failed.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', 'http://localhost:5199/'), DIR = arg('--dir', '.'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const SAVE = readFileSync(join(DIR, 'research-late.json'), 'utf8');
const errors = [], fails = [];
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };

for (const width of [1280, 1024, 420]) {
  console.log(`--- ${width} px`);
  const phone = width <= 700;
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
  await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  let n = 0;
  const shot = async (name, full = false) => { const f = join(OUT, `rs${width}-${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
  const click = sel => page.locator(sel).first().click();
  const noSideScroll = async what => check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${what}: no sideways page scroll`);
  /** no text-overflow ellipsis, and no block whose content is wider than its box (a clipped label); the Ready strip scrolls on purpose */
  const noClip = async what => {
    const bad = await page.evaluate(() => [...document.querySelectorAll('.research *')].filter(el => {
      if (el.closest('.rs-rlist, .k-tick')) return false; // the Ready strip scrolls on purpose; a gauge's flag stands proud of its tick
      const cs = getComputedStyle(el);
      if (cs.textOverflow === 'ellipsis') return true;
      return cs.display !== 'inline' && cs.overflowY !== 'auto' && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1;
    }).slice(0, 8).map(el => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} "${(el.textContent ?? '').slice(0, 50)}" ${el.scrollWidth}>${el.clientWidth}`));
    check(!bad.length, `${what}: no label cut short${bad.length ? ` (${bad.join(' | ')})` : ''}`);
  };
  const noTier = async what => check(!/\bTier\b|\bT[1-4]\b|\bseed\b|no ◆|% work\b|\bwork a week\b|more work of|\bWP\b|Good Order|Effectiveness/.test(await page.locator('.research').innerText()), `${what}: no "Tier", "seed", "no ◆", "work" or an Effectiveness node`);
  /** open a building's tree: the rail (desktop) or the switcher's drawer (phone) */
  const openBuilding = async b => {
    if (phone) { await click('[data-testid="rs-all"]'); await page.locator(`[data-testid="rs-railsheet"] [data-rail="${b}"]`).first().click(); }
    else await click(`[data-rail="${b}"]`);
    await page.waitForSelector(`[data-testid="rs-tree"][data-building="${b}"]`);
  };
  const gold = () => page.locator('[data-testid="rs-top"] .k-chip .k-n').first().innerText();
  /** Research opens from the rail's door (D-0596: the Library's cell opens its own card) */
  const openLibrary = () => page.locator('[data-door="research"] button').first().click();
  /** Back until the base grid shows */
  const toBase = async () => { for (let i = 0; i < 4 && !(await page.locator('.tile').count()); i++) { await click('.shead button:has-text("Back"), .shead button:has-text("←")'); await page.waitForTimeout(150); } };

  await page.goto(URL);
  await page.evaluate(s => { localStorage.setItem('airaider.v5.save', s); localStorage.removeItem('airaider.v5.research'); }, SAVE);
  await page.reload();
  await click('button:has-text("Continue")');
  // the week's paper (D-1126) or its events' modal can open by itself: put them away, back to the Base
  await page.waitForSelector('[data-testid="paper"], .tile');
  if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
  await page.waitForSelector('.tile');
  const begin = page.locator('.k-modal-layer button:has-text("Begin")'); // the week's events (D-0406): 'Begin the week'
  if (await begin.count()) { await begin.first().click(); await page.locator('.k-modal-layer').first().waitFor({ state: 'detached' }); await page.waitForTimeout(300); }
  if (await page.locator('[data-testid="paper"]').count()) { await page.locator('.shead button:has-text("←")').first().click(); await page.waitForSelector('.tile'); }
  // research.css loads on every screen: its classes must not restyle another screen's (the relic socket's place row, parts.tsx)
  const pickH = await page.evaluate(() => {
    const b = document.createElement('button'); b.className = 'rs-pick'; b.setAttribute('data-testid', 'relic-pick');
    const ic = document.createElement('span'); ic.className = 'rs-pic'; ic.textContent = '🏺'; b.append(ic, 'Iron Gibbet');
    document.body.append(b); const h = b.getBoundingClientRect().height; b.remove(); return h;
  });
  check(pickH < 48, `a relic-pick row stays one line tall (${Math.round(pickH)} px)`);

  // 0. a Base tile's ▲N badge opens Research on that building (research-screen.md "Ties to the Base grid")
  const up = page.locator('[data-testid="tile-up"]').first();
  check(await up.count() > 0, 'a Base tile shows its ▲N badge');
  if (await up.count()) {
    const b = await up.evaluate(el => el.closest('[data-building]')?.getAttribute('data-building'));
    await up.click();
    await page.waitForSelector(`[data-testid="rs-tree"][data-building="${b}"]`);
    check(true, `the ▲N badge on the ${b} tile opens Research on the ${b}`);
    await click('.shead button:has-text("Back")');
    await page.waitForSelector('.tile');
    await page.evaluate(() => localStorage.removeItem('airaider.v5.research'));
  }
  await openLibrary();
  await page.waitForSelector('.research');

  // 1. the first glance: a building's tree, the Ready strip, the Prestige gauge, the goals
  check((await page.locator('[data-testid="rs-tree"]').count()) === 1, 'opens on a building\'s tree');
  check((await page.locator('[data-testid="rs-ready"] .rs-rcard').count()) >= 3, 'the Ready now strip has cards');
  check((await page.locator('[data-testid="rs-prestige"]').count()) === 1, 'the top bar has the Prestige gauge');
  check((await page.locator('.rs-goal').count()) === 5, 'five "I want more" chips');
  check((await page.locator('[data-testid="rs-tree"] .rs-row').count()) >= 4, 'the tree has the Build row and the named steps');
  await noTier('first glance');
  await noClip('first glance');
  await noSideScroll('first glance');
  await shot('open', true);
  // D-1103 point 632 (one icon per good): a research cost's good is the good's picture (its img/goods file, as the goods list draws
  // it), never its emoji; only Prestige and gold keep their glyphs
  const costIcons = await page.evaluate(() => [...document.querySelectorAll('.research .k-cost .k-ic')].map(el => {
    const img = el.querySelector('img.gi');
    return img ? `img:${img.getAttribute('src')}` : `text:${(el.textContent ?? '').trim()}`;
  }));
  const goodPics = costIcons.filter(x => /^img:img\/goods\/[^/]+\.png$/.test(x));
  check(goodPics.length > 0, `a research cost shows a good's picture (${goodPics.slice(0, 3).join(', ')})`);
  const notPic = costIcons.filter(x => x.startsWith('text:') && !['text:◆', 'text:🪙'].includes(x));
  check(!notPic.length, `no research cost shows a good's emoji${notPic.length ? ` (${[...new Set(notPic)].join(' ')})` : ''}`);

  // 2. pick a Ready card: the side panel (a bottom sheet on a phone) shows the engine's before and after and the Buy
  await click('[data-testid="rs-ready"] .rs-rcard .rs-rcpick');
  const side = phone ? '[data-testid="rs-sheet"] [data-testid="rs-side"]' : '[data-testid="rs-side"]';
  await page.waitForSelector(`${side} .rs-shead`);
  check((await page.locator(`${side} [data-testid="rs-preview"]`).count()) === 1 && /→/.test(await page.locator(`${side} [data-testid="rs-preview"]`).innerText()), 'the picked node shows a before → after');
  check((await page.locator(`${side} .rs-buy`).count()) === 1, 'the picked node has its Buy button');
  await shot('picked');

  // 3. buy it: gold or Prestige moves, the node flips, the next one is picked
  const g0 = await gold(), name0 = await page.locator(`${side} .rs-sname`).textContent();
  await click(`${side} .rs-buy`);
  await page.waitForTimeout(400);
  const g1 = await gold();
  check(g0 !== g1, `the buy cost gold (${g0} → ${g1}), ${name0}`);
  if (phone && await page.locator('[data-testid="rs-sheet"]').count()) await page.keyboard.press('Escape');
  if (await page.locator('[data-testid="rs-reveal"]').count()) await click('[data-testid="rs-reveal"]');
  await shot('bought');

  // 4. a tree node: pick a locked node and read its reasons
  const locked = page.locator('[data-testid="rs-tree"] .rs-node.st-locked').first();
  if (await locked.count()) {
    await locked.click();
    await page.waitForSelector(`${side} .rs-shead`);
    check((await page.locator(`${side} [data-testid="rs-why"] li`).count()) >= 1, 'a locked node lists its reasons in words, not a grey button');
    if (phone) await page.keyboard.press('Escape');
  }

  // 5. I want more: Morale shows the six needs
  await click('.rs-goal[data-goal="Morale"]');
  await page.waitForSelector('[data-testid="rs-needsbar"]');
  check((await page.locator('[data-testid="rs-needsbar"] .rs-need').count()) === 6, 'Morale shows the six needs');
  if (phone) { await click('[data-testid="rs-all"]'); await page.waitForSelector('[data-testid="rs-railsheet"] [data-rail]'); } // the rail is a sheet on a phone
  const faded = page.locator('[data-goal-match="0"]').first(), lit = page.locator('[data-goal-match="1"]');
  check(await faded.count() > 0 && Math.abs(Number(await faded.evaluate(el => getComputedStyle(el).opacity)) - 0.6) < 0.01, 'with Morale on, what does not serve it fades to 60%');
  check(await lit.count() > 0 && (await page.locator('[data-goal-match="1"] .rs-gmark').count()) > 0, 'what serves Morale keeps its colour and wears the 🙂 goal icon');
  if (phone) await page.keyboard.press('Escape');
  await noSideScroll('the needs bar');
  await shot('morale');
  await click('.rs-goal[data-goal="Morale"]');

  // 6. the map: the five lanes; a card picked, then pressed again, opens its tree
  await click('[data-testid="rs-maptoggle"]');
  await page.waitForSelector('[data-testid="rs-map"]');
  check((await page.locator('.rs-lane').count()) === 5, 'the map has the five lanes');
  await noClip('the map');
  await noSideScroll('the map');
  await shot('map', true);
  await click('.rs-card[data-card="Farm"]');
  if (phone) await click('[data-testid="rs-sheet"] [data-testid="rs-open"]'); // the sheet's Open
  else await click('.rs-card[data-card="Farm"]');
  await page.waitForSelector('[data-testid="rs-tree"][data-building="Farm"]');
  check(true, 'a map card pressed twice (on a phone: its sheet\'s Open) opens its building\'s tree');
  check((await page.locator('[data-row="gold"] .rs-node').count()) > 0, 'the Farm\'s tree has its gold row');
  { const g = await page.locator('[data-row="gold"]').innerText(); const key = await page.locator('[data-testid="rs-tree"] .rs-key').innerText();
    check(!/[1-9]/.test(key) || /→ [1-9]/.test(g), 'a Farm that can make goods shows a gold level\'s gain (at its target too), not "0 → 0"'); }
  await noTier('the Farm');

  // 7. the Prestige gauge opens the upkeep drawer with its switches
  await click('[data-testid="rs-prestige"]');
  await page.waitForSelector('[data-testid="rs-upkeep"]');
  check((await page.locator('[data-testid="rs-upkeep"] li button:has-text("Switch off")').count()) > 0, 'the upkeep drawer lists the holdings with Switch off');
  await shot('upkeep');
  await page.keyboard.press('Escape');

  // 8. another building from the rail; the Mess Hall's step pictures
  await openBuilding('Mess Hall');
  check((await page.locator('[data-testid="rs-tree"] .rs-node.lg img').count()) >= 3, 'the Mess Hall\'s steps show their pictures');
  check((await page.locator('[data-row="gold"] .rs-node[data-node="goldlv"]').count()) === 1, 'the Mess Hall\'s gold row has its one gold level (D-0491)');
  check(/: full$/.test(await page.locator('[data-testid="rs-kend"]').innerText()), 'the key-number gauge\'s end is labelled with the step ("<step>: full")');
  // D-0503: every effect line says which half of work it raises (Base or Effectiveness) and of what, made from the node's data
  { const lines = await page.locator('[data-testid="rs-tree"] .rs-node .rs-line').allInnerTexts();
    check(lines.some(l => /^\+\d+% Food effectiveness/.test(l)), 'a Mess Hall step says "+N% Food effectiveness"');
    check(lines.some(l => /^\+\d+ base Food a merc/.test(l)), 'a Mess Hall extra says "+N base Food a merc" (the goods feed its base)');
    check(lines.filter(l => /^\+\d/.test(l) && !/place|room|cell/.test(l)).every(l => /effectiveness|base/.test(l)), 'every raising line names Base or Effectiveness'); }
  // D-0505: a step's side panel moves the work, with the half that moved named
  { const step = page.locator('[data-testid="rs-tree"] .rs-node.lg.st-ready, [data-testid="rs-tree"] .rs-node.lg.st-short').first();
    if (await step.count()) {
      await step.click();
      const sp = phone ? '[data-testid="rs-sheet"] [data-testid="rs-side"]' : '[data-testid="rs-side"]';
      await page.waitForSelector(`${sp} .rs-shead`);
      const w = page.locator(`${sp} [data-testid="rs-pwork"]`);
      if (await w.count()) check(/^⚒️ work [\d.]+ → [\d.]+/.test((await w.innerText()).trim()), 'the picked step shows the building\'s work before → after');
      else check(true, 'the picked step moves no work this week (nobody works it): no work line');
      if (phone) await page.keyboard.press('Escape');
    } }
  await noClip('the Mess Hall');
  await noSideScroll('the Mess Hall');
  await shot('messhall', true);

  // 9. the tree's ⋯ opens the building card; its "Upgrades on Research" opens Research on that building again
  await click('[data-testid="rs-card"] button');
  await page.waitForSelector('[data-testid="card-upgrades"]');
  check((await page.locator('.unode, .rnode, .utree').count()) === 0, 'the building card has no upgrade list');
  // D-0504: the card's work line (base x effectiveness) and the one-line note on what feeds a Morale building's base
  check(/^[\d.]+\s*base [\d.]+ × \d\.\d\d/.test((await page.locator('[data-testid="work-line"]').innerText()).replace(/\s+/g, ' ').replace('⚒️', '').trim()), 'the card shows its work as "N base B × E"');
  check(/goods .*feed its base; a worker adds to it/.test(await page.locator('[data-testid="work-note"]').innerText()), 'the Mess Hall card says its goods feed its base and a worker adds to it');
  await click('[data-testid="card-upgrades"] button'); // 🌳 Upgrades
  await page.waitForSelector('[data-testid="rs-tree"][data-building="Mess Hall"]');
  check(true, 'the 🌳 Upgrades button on the Mess Hall\'s card opens Research on the Mess Hall');
  await click('.shead button:has-text("Back")');
  await page.waitForSelector('.tile');
  const dorm = page.locator('[data-door="dorm"]');
  if (await dorm.count()) {
    await dorm.first().click();
    await page.waitForSelector('[data-testid="room-next"]');
    await click('[data-testid="room-next"] [data-testid="room-research"] button');
    await page.waitForSelector('[data-testid="rs-tree"][data-building="Dormitory"]');
    check(true, 'the Dormitory tile opens Research on the Dormitory');
  }

  // 10. a Research buy picks the building's Build node next; a Build buy plays the reveal card (desktop: the side panel's Buy)
  if (!phone) {
    if (!(await page.locator('.research').count())) { await toBase(); await openLibrary(); await page.waitForSelector('.research'); }
    const rnode = page.locator('[data-testid="rs-tree"] .rs-node.st-ready[data-node="research"]');
    const bnode = page.locator('[data-testid="rs-tree"] .rs-node.st-ready[data-node="build"]');
    let built = false;
    for (const b of await page.locator('.rs-rb.st-researched').evaluateAll(els => els.map(e => e.getAttribute('data-rail')))) {
      await click(`[data-rail="${b}"]`);
      await page.waitForSelector(`[data-testid="rs-tree"][data-building="${b}"]`);
      if (!(await bnode.count())) continue;
      await bnode.first().click();
      await click('[data-testid="rs-side"] .rs-buy');
      await page.waitForSelector('[data-testid="rs-reveal"]');
      check(/stands!/.test(await page.locator('[data-testid="rs-reveal"]').innerText()), `building the ${b} plays its reveal card`);
      await shot('reveal');
      await click('[data-testid="rs-reveal"]');
      built = true;
      break;
    }
    if (!built) console.log('(no researched building is affordable to build in this save: the reveal is checked after a Research buy, if any)');
    let found = false;
    for (const b of await page.locator('.rs-rb.st-open').evaluateAll(els => els.map(e => e.getAttribute('data-rail')))) {
      await click(`[data-rail="${b}"]`);
      await page.waitForSelector(`[data-testid="rs-tree"][data-building="${b}"]`);
      if (!(await rnode.count())) continue;
      found = true;
      await rnode.first().click();
      await click('[data-testid="rs-side"] .rs-buy');
      await page.waitForSelector('[data-testid="rs-tree"] .rs-node[data-node="build"][aria-pressed="true"]');
      check(true, `researching the ${b} picks its Build node next`);
      if (!built && await page.locator('[data-testid="rs-side"] .rs-buy').count()) {
        await click('[data-testid="rs-side"] .rs-buy');
        await page.waitForSelector('[data-testid="rs-reveal"]');
        check(/stands!/.test(await page.locator('[data-testid="rs-reveal"]').innerText()), `building the ${b} plays its reveal card`);
        await shot('reveal');
        await click('[data-testid="rs-reveal"]');
      } else console.log(`(the ${b}'s Build is not affordable here: no reveal check)`);
      break;
    }
    if (!found) console.log('(no building ready to research in this save: no Research/Build pick check)');
  }

  // 11. a merc's Morale gauge on the Needs screen opens Research with Morale on (research-screen.md "Links in")
  await toBase();
  await click('[data-door="needs"] button');
  const lvg = page.locator('[data-testid="lv-research"]').first();
  if (await lvg.count()) {
    await lvg.click();
    await page.waitForSelector('.rs-goal[data-goal="Morale"][aria-pressed="true"]');
    check(true, 'a merc\'s Morale gauge opens Research with Morale on');
    await click('.rs-goal[data-goal="Morale"]');
  } else check(false, 'the Needs screen shows the mercs\' Morale gauges');
  await ctx.close();
}

// 12. the reveal card (research-screen.md "Picking a node"): the same late base made rich (gold, materials and Prestige), so an open
// building can be researched and then built from the side panel: Research picks its Build node, Build plays "Your X stands!"
{
  console.log('--- reveal (a rich copy of the save)');
  const rich = JSON.parse(SAVE);
  rich.gold = 1e6;
  for (const g of ['wood', 'planks', 'stone', 'iron', 'clay', 'bricks', 'tools', 'rope', 'linen', 'glass']) rich.stock[g] = (rich.stock[g] ?? 0) + 2000;
  rich.base.prestige.held += 2000;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(URL);
  await page.evaluate(s => { localStorage.setItem('airaider.v5.save', s); localStorage.removeItem('airaider.v5.research'); }, JSON.stringify(rich));
  await page.reload();
  await page.locator('button:has-text("Continue")').first().click();
  await page.waitForSelector('.tile');
  await openLibrary();
  await page.waitForSelector('.research');
  const b = (await page.locator('.rs-rb.st-open').evaluateAll(els => els.map(e => e.getAttribute('data-rail'))))[0];
  if (!b) check(false, 'a building is open to research in the rich copy');
  else {
    await page.locator(`[data-rail="${b}"]`).first().click();
    await page.locator('[data-testid="rs-tree"] .rs-node[data-node="research"]').first().click();
    await page.locator('[data-testid="rs-side"] .rs-buy').first().click();
    await page.waitForSelector('[data-testid="rs-tree"] .rs-node[data-node="build"][aria-pressed="true"]');
    check(true, `researching the ${b} picks its Build node next`);
    await page.locator('[data-testid="rs-side"] .rs-buy').first().click();
    await page.waitForSelector('[data-testid="rs-reveal"]');
    check(/stands!/.test(await page.locator('[data-testid="rs-reveal"]').innerText()), `building the ${b} plays its reveal card ("Your ${b} stands!")`);
    const f = join(OUT, 'rs1280-99-reveal.png'); await page.screenshot({ path: f }); console.log(f);
  }
  await ctx.close();
}

await browser.close();
if (errors.length) console.log('console errors:', errors);
console.log(fails.length || errors.length ? `${fails.length} check(s) failed` : 'all checks passed');
process.exit(fails.length || errors.length ? 1 : 0);
