// E-0468 fix 1 (audit class 1, 42% of the live runs): an action phrase for every curio x skill pair of every LOCATION, and for a curio
// holding goods the goods it could plausibly hold (audit class 2, a proposal for the designer). Opus through the local claude CLI (the
// designer's subscription), four LOCATIONs a call, resumable: a call's answer is kept in raw/acts/<n>.json and skipped on a rerun.
// Then `merge` writes curio-acts.json (by LOCATION dir and curio slug). Run from v5:
//   npx tsx ../experiments/E-0468-*/curio-acts/run.mts [run|merge] [limit]
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { callClaude } from '../../../v5/src/ai/claude';
import { arr, obj, str, strEnum, type Schema } from '../../../v5/src/ai/prompts/common';
import { GOOD_NAMES } from '../../../v5/src/engine/data';

const HERE = dirname(fileURLToPath(import.meta.url)), REPO = resolve(HERE, '../../..');
const RAW = join(HERE, '..', 'raw', 'acts');
mkdirSync(RAW, { recursive: true });
const L = JSON.parse(readFileSync(join(REPO, 'v5/src/engine/data/locations.json'), 'utf8')).locations as { dir: string; name: string; type: string; enemy: string; curios: { name: string; slug: string; type: string; holds: string[]; skills: string[]; form: string }[] }[];
// each curio's look line where the design files have one (E-0398's out files, the location concepts)
const looks = new Map<string, string>();
const scan = (dir: string): void => { if (!existsSync(dir)) return; for (const f of readdirSync(dir, { recursive: true }) as string[]) if (f.endsWith('.json')) { try { const d = JSON.parse(readFileSync(join(dir, f), 'utf8')); for (const c of d?.curios ?? []) if (c?.name && c?.look && !looks.has(c.name)) looks.set(c.name, c.look); } catch { /* not a design file */ } } };
scan(join(REPO, readdirSync(join(REPO, 'experiments')).map(d => `experiments/${d}`).find(d => d.includes('E-0398-'))!, 'curios', 'out'));
scan(join(REPO, 'docs/design/location-concepts'));

const HOLD: Record<string, string> = {
  gold: 'gold coin', lootbox: 'a closed loot box', recruit: 'a person who could join the company', captive: 'a foe to take prisoner', material: 'a rare crafting material',
  goods: 'trade goods', item: 'a valuable item', relic: 'an old relic', healing: 'a place to rest and heal', injure: 'a danger that hurts everyone passing',
  strengthen: 'something that makes the squad stronger', weaken: 'a danger that weakens the squad', gate: 'a barrier in the way', wound: 'a danger that badly hurts one person',
};
const SYSTEM = `You write short action phrases for a fantasy mercenary game. In a quest, a squad meets a thing (a "curio": an object or a person) in a room. One merc uses one skill on it: to get what it holds (a prize), or to get past it or make use of it (a hazard). The game picks the skill; your phrase says what the merc does with that skill there, so the scene makes plain sense.

For each curio and each of its skills, write "do": what the merc does to it with that skill, three to eight plain words, starting with a verb, no names, no numbers. Examples: a strongbox with Roguery: "pick the strongbox's lock"; with Physical labor: "pry the lid off the strongbox". A toll box with Negotiation: "haggle with the toll keeper". A caged prisoner with Smithing: "break the cage's hinges"; with Melee: "cut down the guard at the cage". A spring with Nature: "find where the clean water runs".
- A skill that works on people (Negotiation, Leadership, Intimidation, Doctor, Artistry), used on an object, works on someone who would plausibly be there with it (its keeper, a guard, a hermit, a trader): name who.
- A fighting skill (Melee, Ranged, Magic, Spirit) used on a person to be won over, freed or tended goes against their captors, bonds or attackers, never against them.
- Animal Handling on a thing with no animal works on an animal that would plausibly be there (a guard dog, rats, a mule): name it.
- The action is one a reader can picture, done to this very thing, and it fits what the thing holds.
- A person is named by their role ("the prisoner", "the fighter", "the keeper"), never he, she, him or her: who they are is dealt later.
For each curio holding trade goods, also list "goods": every good from the game's list that could plausibly be found in or on it (one to twelve), as they are written in the list.`;

function call(chunk: typeof L): { system: string; user: string; schema: Schema } {
  const props: Record<string, Schema> = {}, lines: string[] = [];
  chunk.forEach((l, i) => {
    const key = `L${i + 1}`, cs: Record<string, Schema> = {};
    lines.push(`${key}: ${l.name} (a ${l.type.toLowerCase()} held by ${l.enemy.toLowerCase()})`);
    for (const c of l.curios) {
      const look = looks.get(c.name);
      lines.push(`  ${c.slug}: ${c.name}, ${c.form === 'person' ? 'a person' : 'an object'}${look ? ` (${look})` : ''}; holds ${c.holds.map(h => HOLD[h] ?? h).join(', ')}; skills: ${c.skills.map(s => (s === 'Athletics' ? 'Physical labor' : s)).join(', ')}`);
      const p: Record<string, Schema> = { do: obj(Object.fromEntries(c.skills.map(s => [s === 'Athletics' ? 'Physical labor' : s, str]))) };
      if (c.holds.includes('goods')) p.goods = arr(strEnum(GOOD_NAMES), 12, 1);
      cs[c.slug] = obj(p);
    }
    props[key] = obj(cs);
  });
  return { system: SYSTEM, user: [`The game's goods: ${GOOD_NAMES.join(', ')}.`, '', ...lines].join('\n'), schema: obj(props) };
}

const mode = process.argv[2] ?? 'run', limit = Number(process.argv[3] ?? 1e9), PER = 4;
const chunks: (typeof L)[] = [];
for (let i = 0; i < L.length; i += PER) chunks.push(L.slice(i, i + PER));
if (mode === 'run') {
  let next = 0, done = 0;
  const work = async (): Promise<void> => {
    while (next < Math.min(chunks.length, limit)) {
      const k = next++, n = process.argv[4] === 'rev' ? chunks.length - 1 - k : k, file = join(RAW, `${String(n).padStart(3, '0')}.json`);
      if (existsSync(file)) continue;
      const p = call(chunks[n]!);
      for (let tries = 0; tries < 2; tries++) {
        try {
          if (existsSync(file)) break; // the other end's worker took it
          const r = await callClaude({ name: 'curio_acts', ...p }, 'sonnet', 'opus', 600_000);
          writeFileSync(file, JSON.stringify({ dirs: chunks[n]!.map(l => l.dir), out: JSON.parse(r.text), tokensIn: r.tokensIn, tokensOut: r.tokensOut }));
          console.log(`chunk ${n} ok (${++done})`);
          break;
        } catch (e) { console.log(`chunk ${n} failed: ${String(e).slice(0, 200)}`); }
      }
    }
  };
  await Promise.all([work(), work(), work()]);
} else {
  // the game never says "check" to the model (the designer: immersion; test/dialogue.test.ts): the verb as a plain one
  const plain = (t: string): string => t.replace(/\bcheck (the [\w' -]+? )?for\b/gi, (_, x) => `search ${x ?? ''}for`).replace(/\bchecks?\b/gi, 'make sure');
  const all: Record<string, Record<string, { do: Record<string, string>; goods?: string[] }>> = {};
  for (const f of readdirSync(RAW).sort()) {
    const x = JSON.parse(readFileSync(join(RAW, f), 'utf8'));
    x.dirs.forEach((d: string, i: number) => { const o = x.out[`L${i + 1}`]; if (o) all[d] = Object.fromEntries(Object.entries(o).map(([slug, v]) => { const c = v as { do: Record<string, string>; goods?: string[] }; return [slug, { do: Object.fromEntries(Object.entries(c.do).map(([k, t]) => [k === 'Physical labor' ? 'Athletics' : k, plain(t)])), ...(c.goods ? { goods: c.goods } : {}) }]; })); });
  }
  writeFileSync(join(HERE, 'curio-acts.json'), `${JSON.stringify(all, null, 1)}\n`);
  console.log(`${Object.keys(all).length} of ${L.length} LOCATIONs`);
}
