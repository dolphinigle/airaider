// Write lists/README.md (counts, sources, drops) from lists/summary.json and lists/drops.json. Run after build-lists.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { FOC_SOURCES, CREDITS } from './foc-sources.mjs';
const OUT = new URL('../lists/', import.meta.url).pathname;
const sum = JSON.parse(readFileSync(OUT + 'summary.json', 'utf8'));
const drops = JSON.parse(readFileSync(OUT + 'drops.json', 'utf8'));
const tables = JSON.parse(readFileSync(OUT + 'compound-tables.json', 'utf8'));
const SRC = s => s.replace(/^wikt:(.*)$/, (_, c) => 'Wiktionary: ' + c.replace(/_/g, ' ').replace(/@(\d+)/, ' (random $1)'))
  .replace(/^wd:given-(\w+):[mf]$/, 'Wikidata: given names, language $1').replace(/^wd:family-(\w+)$/, 'Wikidata: family names, language $1')
  .replace(/^cit:(\w+):[mf]$/, 'Wikidata: given names borne by citizens of $1').replace(/^citfam:(\w+)$/, 'Wikidata: family names of citizens of $1')
  .replace(/^gen:cn:[mw]$/, 'built: one or two common Chinese name syllables (build-lists.mjs)')
  .replace(/^ext:sterpe-(\w+)$/, 'japanese-name-generator by sterpe (MIT): $1.json');
const uniq = a => [...new Set(a)];
const groups = {};
for (const r of sum.rows) (groups[`${r.race} ${r.strand === r.race ? '' : r.strand}`.trim()] ??= {})[r.kind] = r;
let md = `# E-0418: the name lists (round 3, the final design)

Built by \`scripts/build-lists.mjs\` (filters in \`scripts/filters.mjs\`, non-human drafts in \`scripts/seeds.mjs\`, family-name parts in
\`scripts/compounds.mjs\`) from sources fetched by \`scripts/fetch-wikidata.mjs\`, \`scripts/wikt.mjs\` and \`scripts/fetch-r3.mjs\` into
\`raw/\` (not committed). One JSON array of names per file. The dealing rules and the rebuild steps: \`../names-spec.md\`.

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
**Licences.** Wikidata is CC0 (no conditions). japanese-name-generator is MIT and libtcod BSD-3-Clause: both ask that their
copyright and licence notice ship with the game (the credits lines below, and the notices in the game's licence file). Wiktionary's text is CC BY-SA 4.0; only category titles were taken, and a person's
name is a fact, not a work, so the names carry no licence; Wiktionary is credited here anyway. The dictionary word lists
(\`/usr/share/dict\`, SCOWL) only filter. **Fort of Chains' lists are not in any file here** (GPLv3, and much of them Elder Scrolls
names): they served as a guide, and as a blocklist that keeps their invented names out of our five races. Round 3 traced each of
its lists to the original source (next section) and took the free ones from there.

## Round 3: where Fort of Chains' lists come from

What a licence would ask of a closed commercial Steam game: MIT, BSD and ISC ask only that the notice ship with it; CC BY asks
for credit; CC BY-SA asks for credit and that the list itself, if we share it changed, stays CC BY-SA (it does not reach the
game's code); GPL would make the whole game GPL, which is why Fort of Chains' own files are out. Another game's canon names
(Elder Scrolls, World of Warcraft, Forgotten Realms, Tolkien) stay out whatever the file's licence says.

| Fort of Chains list | Original source | Licence | Usable for us | Why | Free alternative taken |
|---|---|---|---|---|---|
`;
for (const r of FOC_SOURCES) md += `| ${r.list} | ${r.source} | ${r.licence} | **${r.usable}** | ${r.why} | ${r.alt} |\n`;
md += `
## Credits owed (for the game's credits screen)

${CREDITS.map(c => '- ' + c).join('\n')}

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
own rejects for the five non-human races (it writes about eight candidates per kept name; the 500 closest to our drafts' sound
are kept, and "further from the drafts' sound" counts the rest).
`;
writeFileSync(OUT + 'README.md', md);
console.log('wrote lists/README.md', md.length, 'bytes');
