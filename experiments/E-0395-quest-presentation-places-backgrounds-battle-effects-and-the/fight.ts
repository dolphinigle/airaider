// E-0395: two real fights from the game's sim (a medium Greenskins quest, Weak to Fire, resist Frost; a squad of Melee with a Fire conversion, Ranged and Spirit),
// dumped for the mock to replay event by event. The rng seed (argv[3]) is picked for a presentable run (the boss falls last, a merc goes down); the
// fight is the sim's own, nothing scripted.   cd v5 && npx tsx ../experiments/E-0395-quest-presentation-places-backgrounds-battle-effects-and-the/fight.ts ../experiments/E-0395-quest-presentation-places-backgrounds-battle-effects-and-the/fight.json 12
import { writeFileSync } from 'node:fs';
import { newGame, P } from '../../v5/src/engine';
import { newMerc } from '../../v5/src/engine/roster';
import { fightLine, fightInput, runFight } from '../../v5/src/engine/fight';
import { dealLine, fightSlots } from '../../v5/src/engine/fight/foes';
import { seedRng } from '../../v5/src/engine/rng';
const s = newGame({ seed: 11 });
const mk = (skill: string) => newMerc(s, { battle: 1, leans: [{ group: 'Skill', name: skill, strength: 'guaranteed' }] } as any);
const ms = [mk('Melee'), mk('Ranged'), mk('Spirit')];
(ms[0] as any).battle[0].mods.push({ mod: 'to', type: 'Fire' });
// D-1103 point 187: a merc that applies a status, so the foes' injured idle (weakened) shows: Lyse's Ranged ability is Weaken (her class pool's)
if (process.argv[4] !== 'plain') { (ms[1] as any).battle[0].ability = 'weaken'; (ms[1] as any).battle[0].name = 'Weaken'; }
import { maxHp } from '../../v5/src/engine/roster';
const L0 = fightLine(s, ms as any, {}); const L = Math.max(1, Math.round(L0.reduce((a, m) => a + m.level, 0) / 3)); console.log('levels', L0.map(m => m.level));
const q: any = { difficulty: 'medium', level: L, size: 3, foeRoll: 1, foeType: 'Greenskins', weak: 'Fire', resist: 'Frost', mods: [], stars: {} };
const slots = fightSlots('medium', 2, [true, false]);
const out: any[] = [];
let hp: Record<string, number> = Object.fromEntries(ms.map((m: any) => [m.id, maxHp(m)]));
const rng = seedRng(Number(process.argv[3] ?? 5));
for (let j = 0; j < slots.length; j++) {
  const foes = dealLine(rng, q, j, slots[j]!, 2);
  const mercs = fightLine(s, ms as any, hp);
  const res = runFight(fightInput(q, mercs, foes), rng);
  out.push({ mercs, foes, events: res.events, result: { won: res.won, mercs: res.mercs } });
  for (const m of res.mercs as any[]) hp[m.id] = m.downed ? 1 : Math.round(Math.min(maxHp(ms.find((x: any) => x.id === m.id) as any), m.hp + 0.15 * maxHp(ms.find((x: any) => x.id === m.id) as any)));
}
writeFileSync(process.argv[2]!, JSON.stringify(out));
for (const f of out) console.log('won', f.result.won, 'events', f.events.length, 'last', f.events.at(-1)?.at, 'mercs', f.mercs.map((m: any) => `${m.name} ${m.cls} ${m.type} ${m.moveName} dps${m.dps?.toFixed?.(1)} hp${Math.round(m.hp)}`).join(' | '), 'foes', f.foes.map((x: any) => `${x.name} hp${Math.round(x.hp)}${x.boss ? ' BOSS' : ''}${x.version ? ' ' + x.version : ''}`).join(', '));
