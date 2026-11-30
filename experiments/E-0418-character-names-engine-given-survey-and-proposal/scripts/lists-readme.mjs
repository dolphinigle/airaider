// Write lists/README.md (counts, sources, drops) from lists/summary.json and lists/drops.json. Run after build-lists.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
const OUT = new URL('../lists/', import.meta.url).pathname;
const sum = JSON.parse(readFileSync(OUT + 'summary.json', 'utf8'));
const drops = JSON.parse(readFileSync(OUT + 'drops.json', 'utf8'));
const tables = JSON.parse(readFileSync(OUT + 'compound-tables.json', 'utf8'));
const SRC = s => s.replace(/^wikt:(.*)$/, (_, c) => 'Wiktionary: ' + c.replace(/_/g, ' ').replace(/@(\d+)/, ' (random $1)'))
  .replace(/^wd:given-(\w+):[mf]$/, 'Wikidata: given names, language $1').replace(/^wd:family-(\w+)$/, 'Wikidata: family names, language $1')
  .replace(/^cit:(\w+):[mf]$/, 'Wikidata: given names borne by citizens of $1').replace(/^citfam:(\w+)$/, 'Wikidata: family names of citizens of $1')
  .replace(/^gen:cn:[mw]$/, 'built: one or two common Chinese name syllables (build-lists.mjs)');
const uniq = a => [...new Set(a)];
const groups = {};
for (const r of sum.rows) (groups[`${r.race} ${r.strand === r.race ? '' : r.strand}`.trim()] ??= {})[r.kind] = r;
let md = `# E-0418 round 2: the name lists

Built by \`scripts/build-lists.mjs\` (filters in \`scripts/filters.mjs\`, non-human drafts in \`scripts/seeds.mjs\`, family-name parts in
\`scripts/compounds.mjs\`) from sources fetched by \`scripts/fetch-wikidata.mjs\` and \`scripts/wikt.mjs\` into \`raw/\` (not committed).
One JSON array of names per file. Rebuild: fetch, then \`node scripts/build-lists.mjs && node scripts/lists-readme.mjs\`.

**${sum.total.toLocaleString('en')} names in all.** Every name passed the round-1 filters; the drops are counted below.

## Counts

| List | Men | Women | Family |
|---|---:|---:|---:|
`;
for (const [g, k] of Object.entries(groups)) md += `| ${g} | ${k.men?.n ?? ''} | ${k.women?.n ?? ''} | ${k.family?.n ?? ''} |\n`;
md += `
File names: \`<race>-<strand>-{men,women,family}.json\` for the human races, \`<race>-{men,women,family}.json\` for the other five.
\`compound-tables.json\` holds the prefix and suffix tables, their banned pairs and their counts.

## Sources

| List | Sources |
|---|---|
`;
for (const r of sum.rows) md += `| ${r.id} | ${uniq(r.sources.map(SRC)).join('; ')} |\n`;
md += `
**Licences.** Wikidata is CC0 (no conditions). Wiktionary's text is CC BY-SA 4.0; only category titles were taken, and a person's
name is a fact, not a work, so the names carry no licence; Wiktionary is credited here anyway. The dictionary word lists
(\`/usr/share/dict\`, SCOWL) only filter. **Fort of Chains' lists are not in any file here** (GPLv3, and much of them Elder Scrolls
names): they served as a guide, and as a blocklist that keeps their invented names out of our five races.

## Compound family names

| Race | Prefixes | Suffixes | Pairs | Kept |
|---|---:|---:|---:|---:|
`;
for (const [race, t] of Object.entries(tables)) md += `| ${race} | ${t.prefix.length} | ${t.suffix.length} | ${t.pairs} | ${t.kept} |\n`;
md += `
Catfolk use one-word trade-house names (${groups.catfolk?.family?.n ?? ''}), no compounds.

## Drops by reason (all lists)

| Reason | Names |
|---|---:|
`;
for (const [k, v] of Object.entries(sum.reasons).sort((a, b) => b[1] - a[1])) md += `| ${k} | ${v} |\n`;
md += `
Per list, with six examples of each reason: \`drops.json\`. "Too long" and "off the race's voice" are mostly the letter chain's
own rejects for the five non-human races (it writes about three candidates per kept name).
`;
writeFileSync(OUT + 'README.md', md);
console.log('wrote lists/README.md', md.length, 'bytes');
