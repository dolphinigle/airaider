// Fetch name lists from Wikidata (CC0) into raw/wd/*.csv. Rerunnable: skips files already fetched.
// usage: node scripts/fetch-wikidata.mjs
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
const OUT = new URL('../raw/wd/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function run(name, query) {
  const f = OUT + name + '.csv';
  if (existsSync(f)) return console.log('have', name);
  for (let i = 0; i < 4; i++) {
    try {
      const res = await fetch('https://query.wikidata.org/sparql', {
        method: 'POST',
        headers: { Accept: 'text/csv', 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'name-list-research/0.1 (offline game data study)' },
        body: new URLSearchParams({ query }),
      });
      const t = await res.text();
      // round 4: a query that times out midway can still answer 200 with a cut-off body or a Java stack trace: retry those
      if (res.ok && t.endsWith("\n") && !/\tat java\./.test(t)) { writeFileSync(f, t); console.log(String(t.split('\n').length - 2).padStart(6), name); await sleep(1500); return; }
      console.log('retry', name, res.status);
    } catch (e) { console.log('retry', name, e.message); }
    await sleep(8000 * (i + 1));
  }
  console.log('FAILED', name);
}
// given names by language of the name (P407), typed male / female / unisex
const LANGS = { japanese: 'Q5287', korean: 'Q9176', chinese: 'Q7850', persian: 'Q9168', tajik: 'Q9260', kurdish: 'Q36368', maori: 'Q36451', samoan: 'Q34011', tongan: 'Q34094', hawaiian: 'Q33569',
  icelandic: 'Q294', russian: 'Q7737', ukrainian: 'Q8798', bulgarian: 'Q7918', belarusian: 'Q9091', ancientgreek: 'Q35497', latin: 'Q397', oldenglish: 'Q42365', oldnorse: 'Q35505',
  welsh: 'Q9309', breton: 'Q12107', irish: 'Q9142', finnish: 'Q1412', estonian: 'Q9072', basque: 'Q8752', lithuanian: 'Q9083', latvian: 'Q9078',
  turkish: 'Q256', azerbaijani: 'Q9292', armenian: 'Q8785', hebrew: 'Q9288', arabic: 'Q13955' }; // the last five only mark names as not Persian
// round 3: given names by language for the Nordic and Slavic strands (a strand's given name must be one of its languages' own)
Object.assign(LANGS, { norwegian: 'Q9043', swedish: 'Q9027', danish: 'Q9035', faroese: 'Q25258', polish: 'Q809', czech: 'Q9056', slovak: 'Q9058', slovene: 'Q9063', serbian: 'Q9299', croatian: 'Q6654', serbocroatian: 'Q9301', macedonian: 'Q9296' });
for (const [k, q] of Object.entries(LANGS)) await run('given-' + k, `SELECT DISTINCT ?l ?t WHERE { VALUES ?t { wd:Q12308941 wd:Q11879590 wd:Q3409032 } ?n wdt:P407 wd:${q}; wdt:P31 ?t; rdfs:label ?l. FILTER(LANG(?l)="en") }`);
// family names by language
const FAM = { japanese: 'Q5287', korean: 'Q9176', chinese: 'Q7850', greek: 'Q9129', persian: 'Q9168',
  // round 3: Scandinavian family names (the free stand-in for Fort of Chains' Nordic lists)
  norwegian: 'Q9043', swedish: 'Q9027', danish: 'Q9035', icelandic: 'Q294' };
for (const [k, q] of Object.entries(FAM)) await run('family-' + k, `SELECT DISTINCT ?l WHERE { ?n wdt:P407 wd:${q}. ?n wdt:P31 wd:Q101352. ?n rdfs:label ?l. FILTER(LANG(?l)="en") }`);
// names actually borne by citizens of a country: given name (P735) with the bearer's sex (P21), and family name (P734)
const CIT = { iran: 'Q794', samoa: 'Q683', tonga: 'Q678', tuvalu: 'Q672', cookislands: 'Q26988' };
for (const [k, q] of Object.entries(CIT)) {
  await run('citizens-given-' + k, `SELECT ?l ?sex (COUNT(?p) AS ?c) WHERE { ?p wdt:P27 wd:${q}; wdt:P735 ?g; wdt:P21 ?sex. ?g rdfs:label ?l. FILTER(LANG(?l)="en") } GROUP BY ?l ?sex`);
  await run('citizens-family-' + k, `SELECT ?l (COUNT(?p) AS ?c) WHERE { ?p wdt:P27 wd:${q}; wdt:P734 ?g. ?g rdfs:label ?l. FILTER(LANG(?l)="en") } GROUP BY ?l`);
}
// religious and famous cues: names of deities (deity, goddess, Greek, Roman, Norse deity) and human biblical figures (blocklist only)
await run('deities', `SELECT DISTINCT ?l WHERE { VALUES ?c { wd:Q178885 wd:Q22989102 wd:Q16513881 wd:Q11688446 wd:Q205985 wd:Q20643955 } ?x wdt:P31 ?c; rdfs:label ?l. FILTER(LANG(?l)="en") }`);
