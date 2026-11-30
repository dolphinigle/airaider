// Round 4 of E-0418: more free name sources from Wikidata (CC0) into raw/wd/*.csv. Rerunnable: skips files already fetched.
// usage: node scripts/fetch-r4.mjs   (after fetch-wikidata.mjs; the same query shapes, more languages, countries and old states)
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
const OUT = new URL('../raw/wd/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
// lua-namegen (MIT, Lucas Siqueira), pinned: its part grammars feed dragonkin and orc names (build-lists.mjs LUA)
{
  const EXT = new URL('../raw/ext/', import.meta.url).pathname; mkdirSync(EXT, { recursive: true });
  const base = 'https://raw.githubusercontent.com/LukeMS/lua-namegen/162589e62e44c7f7ff90ac0dd16662dad8492a00/';
  for (const [f, p] of [['luanamegen-creatures.cfg', 'data/creatures.cfg'], ['luanamegen-LICENSE.txt', 'LICENSE.txt']]) {
    if (existsSync(EXT + f)) { console.log('have', f); continue; }
    const r = await fetch(base + p); if (r.ok) { writeFileSync(EXT + f, Buffer.from(await r.arrayBuffer())); console.log('got', f); } else console.log('FAILED', f, r.status);
  }
}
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
// given names by language of the name (P407), typed male / female / unisex: the same query as fetch-wikidata.mjs
const LANGS = {
  // Southern, Persian-style: the Iranian languages, old and new
  pashto: 'Q58680', ossetian: 'Q33968', middlepersian: 'Q32063', oldpersian: 'Q35225', parthian: 'Q25953', sogdian: 'Q205979', avestan: 'Q29572', dari: 'Q178440',
  // Southern, Polynesian-style
  tahitian: 'Q34128', niuean: 'Q33790', tokelauan: 'Q34097', tuvaluan: 'Q34055', marquesan: 'Q33781',
  // Southern, Island-style (new strand)
  indonesian: 'Q9240', javanese: 'Q33549', sundanese: 'Q34002', balinese: 'Q33070', malay: 'Q9237', tagalog: 'Q34057', filipino: 'Q33298', cebuano: 'Q33239', ilocano: 'Q35936', tobabatak: 'Q33017', minangkabau: 'Q13324',
  // Western: medieval and old
  oldfrench: 'Q35222', anglonorman: 'Q35214', middleenglish: 'Q36395', oldhighgerman: 'Q35218', gothic: 'Q35722',
  // non-human training bases (D-1103 point 748): elf, dragonkin, catfolk
  oldirish: 'Q35308', scottishgaelic: 'Q9314', akkadian: 'Q35518', sumerian: 'Q36790', hittite: 'Q35668', elamite: 'Q35470', egyptian: 'Q50868',
  // only to mark names as foreign to a strand (Spanish, Dutch, Portuguese forms in the Island strand; Sanskrit god names)
  spanish: 'Q1321', dutch: 'Q7411', portuguese: 'Q5146', sanskrit: 'Q11059', french: 'Q150', german: 'Q188', italian: 'Q652',
};
for (const [k, q] of Object.entries(LANGS)) await run('given-' + k, `SELECT DISTINCT ?l ?t WHERE { VALUES ?t { wd:Q12308941 wd:Q11879590 wd:Q3409032 } ?n wdt:P407 wd:${q}; wdt:P31 ?t; rdfs:label ?l. FILTER(LANG(?l)="en") }`);
const FAM = { indonesian: 'Q9240', tobabatak: 'Q33017', tagalog: 'Q34057', filipino: 'Q33298', dutch: 'Q7411', portuguese: 'Q5146' }; // Spanish family names time out here: Wiktionary's Spanish surnames stand in
for (const [k, q] of Object.entries(FAM)) await run('family-' + k, `SELECT DISTINCT ?l WHERE { ?n wdt:P407 wd:${q}. ?n wdt:P31 wd:Q101352. ?n rdfs:label ?l. FILTER(LANG(?l)="en") }`);
// names borne by citizens of a country (as fetch-wikidata.mjs)
const CIT = { afghanistan: 'Q889', tajikistan: 'Q863', frenchpolynesia: 'Q30971', niue: 'Q34020', tokelau: 'Q36823' };
// big countries time out with labels in one query: first the name items and counts, then their English labels in batches
const BIG = { indonesia: 'Q252', philippines: 'Q928' };
async function sparqlCsv(query) {
  for (let i = 0; i < 5; i++) {
    const res = await fetch('https://query.wikidata.org/sparql', { method: 'POST', headers: { Accept: 'text/csv', 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'name-list-research/0.1 (offline game data study)' }, body: new URLSearchParams({ query }) });
    const t = res.ok ? await res.text() : ''; if (res.ok && t.endsWith('\n') && !/\tat java\./.test(t)) return t.trim().split('\n').slice(1).map(l => l.replace(/\r$/, ''));
    console.log('retry', res.status); await sleep(10000 * (i + 1));
  }
  throw new Error('query failed');
}
async function labelled(name, idQuery, extra) {
  const f = OUT + name + '.csv'; if (existsSync(f)) return console.log('have', name);
  // the id step is the slow one: its result is kept in raw/ids/ and reused
  const IDS = new URL('../raw/ids/', import.meta.url).pathname; mkdirSync(IDS, { recursive: true });
  let idRows;
  if (existsSync(IDS + name + '.csv')) idRows = readFileSync(IDS + name + '.csv', 'utf8').trim().split('\n').slice(1);
  else { try { idRows = await sparqlCsv(idQuery); } catch { return console.log('FAILED', name); } writeFileSync(IDS + name + '.csv', 'g\n' + idRows.join('\n') + '\n'); }
  const rows = idRows.map(l => l.split(','));
  const ids = [...new Set(rows.map(r => r[0].split('/').pop()))], label = {};
  for (let i = 0; i < ids.length; i += 400) {
    let got; try { got = await sparqlCsv(`SELECT ?g ?l WHERE { VALUES ?g { ${ids.slice(i, i + 400).map(x => 'wd:' + x).join(' ')} } ?g rdfs:label ?l. FILTER(LANG(?l)="en") }`); } catch { return console.log('FAILED', name, 'labels'); }
    for (const l of got) { const m = l.match(/^[^,]*\/(Q\d+),(.*)$/); if (m) label[m[1]] = m[2]; }
    await sleep(1500);
  }
  const out = rows.filter(r => label[r[0].split('/').pop()]).map(r => [label[r[0].split('/').pop()], ...r.slice(1)].join(','));
  writeFileSync(f, extra + '\n' + out.join('\n') + '\n'); console.log(String(out.length).padStart(6), name);
}
for (const [k, q] of Object.entries(BIG)) {
  await labelled('citizens-given-' + k, `SELECT ?g ?sex (COUNT(?p) AS ?c) WHERE { ?p wdt:P27 wd:${q}; wdt:P735 ?g; wdt:P21 ?sex } GROUP BY ?g ?sex`, 'l,sex,c');
  await labelled('citizens-family-' + k, `SELECT ?g (COUNT(?p) AS ?c) WHERE { ?p wdt:P27 wd:${q}; wdt:P734 ?g } GROUP BY ?g`, 'l,c');
}
for (const [k, q] of Object.entries(CIT)) {
  await run('citizens-given-' + k, `SELECT ?l ?sex (COUNT(?p) AS ?c) WHERE { ?p wdt:P27 wd:${q}; wdt:P735 ?g; wdt:P21 ?sex. ?g rdfs:label ?l. FILTER(LANG(?l)="en") } GROUP BY ?l ?sex`);
  await run('citizens-family-' + k, `SELECT ?l (COUNT(?p) AS ?c) WHERE { ?p wdt:P27 wd:${q}; wdt:P734 ?g. ?g rdfs:label ?l. FILTER(LANG(?l)="en") } GROUP BY ?l`);
}
// given names borne by people of an ethnic group (P172), the citizen-list shape (file citizens-given-eth<group>.csv)
const ETH = {
  persian: ['Persians', 'Kurds', 'Pashtuns', 'Tajiks', 'Ossetians', 'Baloch people', 'Lurs', 'Gilaks', 'Mazanderani people', 'Talysh people'],
  polynesian: ['Māori', 'Native Hawaiians', 'Samoans', 'Tongans', 'Tahitians', 'Cook Islands Māori', 'Tuvaluans', 'Niueans', 'Tokelauans', 'Marquesans'],
  island: ['Javanese', 'Batak', 'Minangkabau', 'Toba Batak', 'Ilocano', 'Sundanese people', 'Sundanese', 'Balinese people', 'Bugis', 'Dayak people', 'Tagalog people', 'Visayans', 'Kapampangan people', 'Minahasan people', 'Torajan people', 'Igorot people', 'Karo people', 'Mandailing people', 'Sasak people', 'Malays', 'Banjar people'],
};
for (const [k, groups] of Object.entries(ETH)) await run('citizens-given-eth' + k, `SELECT ?l ?sex (COUNT(DISTINCT ?p) AS ?c) WHERE { VALUES ?el { ${groups.map(s => JSON.stringify(s) + '@en').join(' ')} } ?e rdfs:label ?el. ?p wdt:P172 ?e; wdt:P735 ?g; wdt:P21 ?sex. ?g rdfs:label ?l. FILTER(LANG(?l)="en") } GROUP BY ?l ?sex`);
await run('citizens-family-ethisland', `SELECT ?l (COUNT(DISTINCT ?p) AS ?c) WHERE { VALUES ?el { ${ETH.island.map(s => JSON.stringify(s) + '@en').join(' ')} } ?e rdfs:label ?el. ?p wdt:P172 ?e; wdt:P734 ?g. ?g rdfs:label ?l. FILTER(LANG(?l)="en") } GROUP BY ?l`);
// people of old states:the person's English label and sex (the first word is the name); for states whose people carry no
// given-name item (ancient ones)
const HIST = {
  persia: ['Achaemenid Empire', 'Parthian Empire', 'Sasanian Empire', 'Median Empire', 'Bactria', 'Sogdia', 'Scythia', 'Kushan Empire', 'Samanid Empire', 'Saffarid dynasty', 'Tahirid dynasty', 'Buyid dynasty', 'Ziyarid dynasty', 'Indo-Parthian Kingdom'],
  egypt: ['Ancient Egypt', 'Old Kingdom of Egypt', 'Middle Kingdom of Egypt', 'New Kingdom of Egypt', 'Eighteenth Dynasty of Egypt', 'Nineteenth Dynasty of Egypt', 'Kingdom of Kush'],
  neareast: ['Akkadian Empire', 'Sumer', 'Assyria', 'Neo-Assyrian Empire', 'Babylonia', 'Neo-Babylonian Empire', 'First Babylonian dynasty', 'Hittite Empire', 'Hittites', 'Elam', 'Mitanni', 'Ur III', 'Third Dynasty of Ur', 'Urartu', 'Mari', 'Ebla', 'Lagash', 'Uruk', 'Ugarit'],
  rome: ['Ancient Rome', 'Roman Republic', 'Roman Empire', 'Roman Kingdom', 'Western Roman Empire'],
  greece: ['Ancient Greece', 'Classical Athens', 'Sparta', 'Ancient Macedonia', 'Kingdom of Macedonia', 'Ptolemaic Kingdom', 'Seleucid Empire', 'Corinth', 'Thebes', 'Argos', 'Syracuse', 'Athens'],
  polynesia: ['Kingdom of Hawaii', 'Hawaiian Kingdom', 'Kingdom of Tahiti', 'Tuʻi Tonga Empire', 'Kingdom of Tonga', 'Kingdom of Rarotonga', 'Kingdom of Samoa'],
  gael: ['Kingdom of Alba', 'Dál Riata', 'Kingdom of Munster', 'Kingdom of Leinster', 'Kingdom of Connacht', 'Kingdom of Meath', 'Ulaid', 'Kingdom of Breifne', 'Kingdom of Ailech', 'Gaelic Ireland', 'Lordship of the Isles', 'Kingdom of Gwynedd', 'Kingdom of Powys', 'Deheubarth', 'Kingdom of Dyfed'],
};
const vals = a => a.map(s => JSON.stringify(s) + '@en').join(' ');
for (const [k, states] of Object.entries(HIST)) await run('hist-' + k, `SELECT DISTINCT ?l ?sex WHERE { VALUES ?cl { ${vals(states)} } ?c rdfs:label ?cl. ?p wdt:P27 ?c; wdt:P31 wd:Q5; wdt:P21 ?sex; rdfs:label ?l. FILTER(LANG(?l)="en") }`);
// medieval Western people born before 1450: their given-name items (Castle strand)
const MED = { castle: ['Kingdom of England', 'Kingdom of France', 'Duchy of Normandy', 'Duchy of Brittany', 'County of Anjou', 'Duchy of Aquitaine', 'Duchy of Burgundy', 'Kingdom of Wessex', 'Kingdom of Mercia', 'Kingdom of Northumbria', 'Kingdom of Kent', 'Kingdom of East Anglia', 'Kingdom of Essex', 'Kingdom of Sussex', 'County of Champagne', 'County of Blois', 'County of Toulouse', 'Kingdom of Scotland', 'Kingdom of the Franks', 'West Francia', 'Francia'] }; // England and the French lands only: the Castle strand is old English and Norman
for (const [k, states] of Object.entries(MED)) await run('med-' + k, `SELECT ?l ?sex (COUNT(DISTINCT ?p) AS ?c) WHERE { VALUES ?cl { ${vals(states)} } ?c rdfs:label ?cl. ?p wdt:P27 ?c; wdt:P21 ?sex; wdt:P735 ?g; wdt:P569 ?b. FILTER(YEAR(?b) < 1450) ?g rdfs:label ?l. FILTER(LANG(?l)="en") } GROUP BY ?l ?sex`);
