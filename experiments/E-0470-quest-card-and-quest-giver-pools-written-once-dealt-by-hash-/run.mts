// E-0470 (D-1103 points 1186-1187; the designer: "remove AI flavoring side quest quest givers -- nobody reads them. instead, just have like
// 1000 or something possible quest givesr (eg ask sonnet) and picka random one. also include extra 100 per faction", then "ok get 2000 quest
// givers, and 200 per faction. for quest titles, get about 5000 (divided evently across all locations)", "for normal quest should be per
// LOCATION"): the pools, written once by Sonnet through the local claude CLI. Run from v5: npx tsx ../experiments/E-0470-*/run.mts run|merge
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { callClaude } from '../../v5/src/ai/claude';
import { arr, foeWords, obj, str, strEnum, type Schema } from '../../v5/src/ai/prompts/common';
import { FACTIONS } from '../../v5/src/engine/data/factions';


const HERE = dirname(fileURLToPath(import.meta.url)), REPO = resolve(HERE, '../..'), RAW = join(HERE, 'raw');
mkdirSync(RAW, { recursive: true });
const L = JSON.parse(readFileSync(join(REPO, 'v5/src/engine/data/locations.json'), 'utf8')).locations as { dir: string; name: string; type: string; enemy: string; enemies: string[]; biome: string; mapLook?: string; rooms: { name: string }[] }[];

const GIVER_RULES = `Write people who post small jobs (supply runs, a worker for a week, buying a captive or an old relic) at a mercenary company's notice board, in a fantasy world. Each is a short role phrase, two to six words, starting with "a" or "the", lowercase except proper names, as in "a caravan master", "the village reeve", "a hedge-knight's squire", "a widow with a failing mill". No personal names, no numbers, no modern things. Every phrase different, varied in rank, trade, age and place.`;
const THEMES = ['farms, villages and the harvest', 'merchants, markets and trade', 'nobles, courts and their households', 'temples, abbeys and the clergy', 'the sea, rivers and boats', 'mines, quarries and smithies', 'scholars, scribes and hedge-mages',
  'soldiers, guards and old veterans', 'craftsfolk and workshops', 'travellers, players and wandering folk', 'healers, midwives and herbalists', 'hunters, foresters and trappers', 'quiet fences, smugglers and gamblers',
  'inns, taverns and cooks', 'builders, masons and carpenters', 'herders and nomads', 'city guilds and their officers', 'frontier settlers and border folk', 'odd trades (alchemists, beekeepers, bell-founders and the like)', 'servants, stewards and household staff',
  'roads, bridges and waystations (ferrymen, toll-keepers, couriers and the like)']; // the 21st: the general pool to two thousand after the dedupe
const FACTION_HALF = ['its officials, nobles, officers and envoys', 'its common folk, traders, craftsfolk and odd characters'];
const CARD_RULES = `Write quest postings for a fantasy mercenary company's quest board, each a title and a town crier's shout, for the places below. Each place lists the kinds of foes that can be found there.
For each place write fourteen postings: three for each kind of foe listed (that kind named in the shout, as plain people would say it), and the rest naming no foe at all (something stirs, someone needs help there).
- title: two to five words, title case, naming the place, the foes or what is at stake; no numbers.
- hook: one breath, under fourteen words, ending in "!": the place (its name or a plain short form of it) and what the job is (clear them out, take back what was stolen, rescue someone, hunt their leader, hold the place, escort someone through, find what went missing, avenge someone, burn their nest, scare them off); as "Bandits infest a deep cave rumoured full of riches!" or "Hunt the wolf that drags off the miller's goats!".
- Vary the jobs and the openings across a place's fourteen; no two titles alike. Plain words, no "Elite", no numbers, no proper names but the place's.`;

type Job = { key: string; system: string; user: string; schema: Schema };
const jobs: Job[] = [];
THEMES.forEach((t, i) => jobs.push({ key: `giver-${String(i).padStart(2, '0')}`, system: GIVER_RULES, user: `Write one hundred, all from ${t}.`, schema: obj({ givers: arr(str, 100, 90) }) }));
for (const f of FACTIONS) FACTION_HALF.forEach((h, i) => jobs.push({
  key: `faction-${f.id}-${i}`, system: GIVER_RULES + ' These all belong to one faction: each phrase makes it clear (its people, places or ways), without spelling out the faction\'s full name every time.',
  user: `The faction: ${f.name} (${f.race}). Home: ${f.home}. ${f.story}\n\nWrite one hundred, all from ${h}.`, schema: obj({ givers: arr(str, 100, 90) }),
}));
const PER = 10;
for (let i = 0; i < L.length; i += PER) {
  const chunk = L.slice(i, i + PER), props: Record<string, Schema> = {};
  const lines = chunk.map((l, k) => {
    const foes = [...new Set([l.enemy, ...(l.enemies ?? [])])];
    props[`L${k + 1}`] = arr(obj({ foe: strEnum([...foes, 'none']), title: str, hook: str }), 16, 12);
    return `L${k + 1}: ${l.name} (a ${l.type.toLowerCase()}, ${l.biome}${l.mapLook ? `, ${l.mapLook}` : ''}; rooms: ${l.rooms.slice(0, 4).map(r => r.name.toLowerCase()).join(', ')}). Foes: ${foes.map(f => foeWords(f)).join('; ')}.`;
  });
  jobs.push({ key: `cards-${String(i / PER).padStart(2, '0')}`, system: CARD_RULES, user: lines.join('\n'), schema: obj(props) });
}

if (process.argv[2] === 'run') {
  let next = 0, done = 0;
  const work = async (): Promise<void> => {
    while (next < jobs.length) {
      const j = jobs[next++]!, file = join(RAW, `${j.key}.json`);
      if (existsSync(file) || (process.argv[3] && !new RegExp(process.argv[3]).test(j.key))) continue;
      for (let tries = 0; tries < 2; tries++) {
        try {
          const r = await callClaude({ name: 'pool', system: j.system, user: j.user, schema: j.schema }, 'sonnet', undefined, 600_000);
          writeFileSync(file, JSON.stringify({ key: j.key, user: j.user, out: JSON.parse(r.text), tokensIn: r.tokensIn, tokensOut: r.tokensOut }));
          console.log(`${j.key} ok (${++done}/${jobs.length})`);
          break;
        } catch (e) { console.log(`${j.key} failed: ${String(e).slice(0, 160)}`); }
      }
    }
  };
  await Promise.all([work(), work()]);
} else if (process.argv[2] === 'merge') {
  // Kept: a giver is a role phrase ("a ..."/"an ..."/"the ...", no digit, under sixty letters), once in all the pools (case aside); a card has
  // a title and a crier's shout ending in "!", no digit, no "Elite", its title once in its LOCATION.
  const read = (k: string) => existsSync(join(RAW, `${k}.json`)) ? JSON.parse(readFileSync(join(RAW, `${k}.json`), 'utf8')).out : undefined;
  const seen = new Set<string>(), giver = (g: string) => {
    const t = g.trim().replace(/\.$/, ''), k = t.toLowerCase();
    if (!/^(a|an|the) /i.test(t) || /\d/.test(t) || t.length > 60 || seen.has(k)) return undefined;
    seen.add(k); return t[0]!.toLowerCase() + t.slice(1);
  };
  const keep = (xs: string[] | undefined) => (xs ?? []).map(giver).filter((x): x is string => !!x);
  const factions: Record<string, string[]> = {};
  for (const f of FACTIONS) factions[f.id] = keep([0, 1].flatMap(i => read(`faction-${f.id}-${i}`)?.givers ?? []));
  const general = keep(THEMES.flatMap((_, i) => read(`giver-${String(i).padStart(2, '0')}`)?.givers ?? []));
  const cards: Record<string, { foe: string; title: string; hook: string }[]> = {}, missing: string[] = [];
  for (let i = 0; i < L.length; i += PER) {
    const out = read(`cards-${String(i / PER).padStart(2, '0')}`);
    L.slice(i, i + PER).forEach((l, k) => {
      const titles = new Set<string>(), xs = ((out?.[`L${k + 1}`] ?? []) as { foe: string; title: string; hook: string }[])
        .map(e => ({ foe: e.foe, title: e.title.trim(), hook: e.hook.trim() }))
        .filter(e => e.title && /!$/.test(e.hook) && !/\d|\bElite\b/.test(e.title + e.hook) && !titles.has(e.title.toLowerCase()) && titles.add(e.title.toLowerCase()));
      if (xs.length) cards[l.dir] = xs; else missing.push(l.dir);
    });
  }
  const DATA = join(REPO, 'v5/src/engine/data');
  writeFileSync(join(DATA, 'quest-givers.json'), JSON.stringify({ general, factions }, null, 1) + '\n');
  writeFileSync(join(DATA, 'quest-cards.json'), JSON.stringify(cards, null, 1) + '\n');
  const n = Object.values(cards).reduce((a, x) => a + x.length, 0);
  console.log(`givers ${general.length}; factions ${Object.entries(factions).map(([k, v]) => `${k} ${v.length}`).join(', ')}; cards ${n} over ${Object.keys(cards).length} LOCATIONs; missing ${missing.length}`);
} else console.log(jobs.length, 'jobs;', jobs.filter(j => j.key.startsWith('cards')).length, 'card chunks');
