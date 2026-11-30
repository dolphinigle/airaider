// Fetch the page titles of Wiktionary categories (names are facts; Wiktionary text is CC BY-SA, credited in lists/README.md).
// usage: node wikt.mjs <outDir> "Category A" "Category B" ...   -> <outDir>/<Category_A>.json (array of titles)
//        node wikt.mjs --count "Category A" ...                  -> prints the size of each category
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
const args = process.argv.slice(2);
const count = args[0] === '--count';
const outDir = count ? null : args[0];
const cats = args.slice(1);
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function getJson(u) {
  for (let i = 0; i < 8; i++) { try { const r = await fetch(u, { headers: UA }); return JSON.parse(await r.text()); } catch { await sleep(5000 * (i + 1)); } }
  throw new Error('rate limited: ' + u);
}
const UA = { 'User-Agent': 'name-list-research/0.1 (offline game data study)' };
async function titles(cat) {
  const out = []; let cont = '';
  for (let i = 0; i < 60; i++) {
    const u = new URL('https://en.wiktionary.org/w/api.php');
    Object.entries({ action: 'query', list: 'categorymembers', cmtitle: 'Category:' + cat, cmlimit: '500', cmnamespace: '0', format: 'json', ...(cont ? { cmcontinue: cont } : {}) }).forEach(([k, v]) => u.searchParams.set(k, v));
    const j = await getJson(u); await sleep(1500);
    out.push(...(j.query?.categorymembers ?? []).map(m => m.title));
    cont = j.continue?.cmcontinue; if (!cont) break;
  }
  return out;
}
async function sizes(cs) {
  const u = new URL('https://en.wiktionary.org/w/api.php');
  Object.entries({ action: 'query', prop: 'categoryinfo', titles: cs.map(c => 'Category:' + c).join('|'), format: 'json' }).forEach(([k, v]) => u.searchParams.set(k, v));
  const j = await getJson(u);
  return Object.values(j.query.pages).map(p => [p.title.replace('Category:', ''), p.categoryinfo?.pages ?? 0]);
}
if (count) { for (let i = 0; i < cats.length; i += 40) for (const [c, n] of await sizes(cats.slice(i, i + 40))) console.log(String(n).padStart(6), c); }
else {
  mkdirSync(outDir, { recursive: true });
  for (const c of cats) {
    const f = `${outDir}/${c.replace(/[^A-Za-z0-9]+/g, '_')}.json`;
    if (existsSync(f)) { console.log('have', f); continue; }
    const t = await titles(c); writeFileSync(f, JSON.stringify(t)); console.log(String(t.length).padStart(6), c);
  }
}
