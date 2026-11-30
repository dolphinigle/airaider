// Run one SPARQL query against Wikidata (CC0 data) and print CSV, or save it.
// usage: node sparql.mjs <query.rq | -e "query"> [out.csv]
import { readFileSync, writeFileSync } from 'node:fs';
const [a, b, c] = process.argv.slice(2);
const query = a === '-e' ? b : readFileSync(a, 'utf8');
const out = a === '-e' ? c : b;
const res = await fetch('https://query.wikidata.org/sparql', {
  method: 'POST',
  headers: { 'Accept': 'text/csv', 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'name-list-research/0.1 (offline game data study)' },
  body: new URLSearchParams({ query }),
});
const text = await res.text();
if (!res.ok) { console.error(res.status, text.slice(0, 800)); process.exit(1); }
if (out) { writeFileSync(out, text); console.log(out, text.split('\n').length - 2, 'rows'); } else console.log(text);
