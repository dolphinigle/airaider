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
  .replace(/^ext:sterpe-(\w+)$/, 'japanese-name-generator by sterpe (MIT): $1.json')
  .replace(/^cit:eth(\w+):[mf]$/, 'Wikidata: given names borne by people of the $1 peoples (ethnic group)').replace(/^citfam:eth(\w+)$/, 'Wikidata: family names borne by people of the $1 peoples')
  .replace(/^hist:(\w+):[mf]$/, 'Wikidata: people of the old $1 states (first word of the name)').replace(/^med:(\w+):[mf]$/, 'Wikidata: given names of medieval people (born before 1450) of the $1 lands')
  .replace(/^fem:Latin_nomina_gentilia$/, 'built: the feminine of each Latin nomen (Julius: Julia)').replace(/^fem:Latin_cognomina$/, 'built: the feminine diminutive forms of Latin cognomina (Paulina, Marcella)');
const uniq = a => [...new Set(a)];
const groups = {};
for (const r of sum.rows) (groups[`${r.race} ${r.strand === r.race ? '' : r.strand}`.trim()] ??= {})[r.kind] = r;
let md = `# E-0418: the name lists (round 5: about 1,000 or more per race and gender; the non-human races made in the game)

Built by \`scripts/build-lists.mjs\` (filters in \`scripts/filters.mjs\`, non-human drafts in \`scripts/seeds.mjs\`, family-name parts in
\`scripts/compounds.mjs\`) from sources fetched by \`scripts/fetch-wikidata.mjs\`, \`scripts/wikt.mjs\`, \`scripts/fetch-r3.mjs\` and \`scripts/fetch-r4.mjs\` into
\`raw/\` (not committed). One JSON array of names per file. The dealing rules and the rebuild steps: \`../names-spec.md\`.

**${sum.total.toLocaleString('en')} names in all.** Every name passed the round-1 filters; the drops are counted below.

## Per race (what a game deals from; the human races' strands together)

| Race | Men | Women | Family |
|---|---:|---:|---:|
`;
{
  const race = {};
  for (const r of sum.rows) { const t = (race[r.race] ??= { men: 0, women: 0, family: 0 }); t[r.kind] += r.n; }
  for (const [r, t] of Object.entries(race)) md += `| ${r} | ${t.men.toLocaleString('en')} | ${t.women.toLocaleString('en')} | ${t.family.toLocaleString('en')} |\n`;
}
{
  const south = sum.rows.filter(r => r.race === 'southern'), n = k => south.filter(r => r.kind === k).reduce((a, r) => a + r.n, 0);
  md += `
The designer asked for about 1,000 given names per race and gender (D-1103 point 747). Round 5 (point 762, "for southern names, yes let
common names"): the Persian-style strand keeps the common Persian given names of Arabic origin that carry no religious cue (Kamal,
Jamal, Karim, Leila); devotional names (the Prophet's family, the Imams, God's names, saints and prophets) stay out. Southern now holds
${n('men').toLocaleString('en')} men's and ${n('women').toLocaleString('en')} women's given names, its three strands together: still short of 1,000. Every given name
an Iranian citizen bears on Wikidata was tried (one bearer enough); a name only one citizen bears and no other source holds was mostly a
foreigner's (Hakob, Vasile, Cuyler) and stays out. The free sources hold no more names of Persian, Polynesian and island make.

**The five non-human races are made in the game** (round 5, points 762-763: "endless variety better"). Their lists here are what the
build's own run of the generator kept, a sample of the voice; the game makes its names at deal time from \`generators.json\` (the
drafts and training names of the letter chain, lua-namegen's filtered parts for dragonkin and orcs, the elf compound tables, the
compound family tables, each source's share), through the same filters, with no other-games blocklist (point 763).
`;
}
md += `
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
**Licences.** Wikidata is CC0 (no conditions). japanese-name-generator and lua-namegen (round 4: dragonkin and orc syllable grammars) are MIT and libtcod BSD-3-Clause: all three ask that their
copyright and licence notice ship with the game (the credits lines below, and the notices in the game's licence file). Wiktionary's text is CC BY-SA 4.0; only category titles were taken, and a person's
name is a fact, not a work, so the names carry no licence; Wiktionary is credited here anyway. The dictionary word lists
(\`/usr/share/dict\`, SCOWL) only filter. **Fort of Chains' lists are not in any file here** (GPLv3, and much of them Elder Scrolls
names): they served as a guide, and as a blocklist that keeps their invented names out of our five races. Round 3 traced each of
its lists to the original source (next section) and took the free ones from there.

## Round 4: each race's base (D-1103 points 748, 750; the designer may override)

| Race | Base | How it is used | Licence |
|---|---|---|---|
| Southern human | three strands: Persian-style, Polynesian-style, Island-style (new: Indonesian peoples, Malay, Filipino native names) | real names, filtered | Wikidata CC0; Wiktionary titles |
| Wolfkin | the old Germanic north: Old Norse, Gothic, Old High German, Old English | archaic Old Norse, Gothic and Old High German names taken whole when they fit the voice; all four train the letter chain. Northern humans keep the later, common Nordic names; the strands never share a name, and the family name tells the race (Frostpelt against Lund) | Wiktionary titles; Wikidata CC0 |
| Catfolk | Basque and Ancient Egyptian | letter-chain training only (Wikidata's people of ancient Egypt, by their usual English names) | Wiktionary titles; Wikidata CC0 |
| Elf | Welsh, Breton, Cornish, Old Irish, Scottish Gaelic; and about one name in five a word compound (Quickstag, Clearvine) from tables apart from the family parts | letter-chain training; compounds joined once and checked like the family compounds | Wiktionary titles; Wikidata CC0; our tables |
| Dragonkin | lua-namegen's "dragon" syllables (Fort of Chains' way), and the ancient Near East (Akkadian, Sumerian, Hittite, Elamite) | every prefix-suffix join once, filtered, at most two names in three; Near Eastern names train the letter chain | lua-namegen: MIT, Copyright (c) 2017 Lucas Siqueira |
| Orc | lua-namegen's orc, ogre, goblin and hobgoblin part grammars; no real people (mapping a real people to orcs reads as a slur) | every join once, filtered (no part that is an English word, no Elder Scrolls name: the Fort of Chains blocklist), at most two names in three; harsher sound: a, o, u over e and i | lua-namegen: MIT |

Never read from lua-namegen: its whole-name orc lists ("orc male", "orc female", "orc surname": Elder Scrolls Orsimer names) and
every set whose comment cites fantasynamegenerators.com (catfolk, ifrit, kobold, oread, ratfolk, tengu and the like).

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
own rejects for the five non-human races (it writes about eight candidates per kept name; round 4 keeps the 1,150 closest to our
drafts' sound per race and gender, and "further from the drafts' sound" counts the rest).
`;
writeFileSync(OUT + 'README.md', md);
console.log('wrote lists/README.md', md.length, 'bytes');
