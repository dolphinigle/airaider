// Writes a game for test/gui/art-v2.mjs (D-0565/D-0569 unit art in the game): `npx tsx test/gui/art-v2-save.ts <dir>` writes
//   <dir>/art-v2.json: seed 3's auto-played base at week 6, planning on the Base screen, with two mercs made into the two units that
//   have the new art: a wolfkin man whose combat style is Two-handed heavy (wolfkin-man/two-handed) and a human woman whose top skill is
//   Alchemy (human-woman/alchemy). Looks only: their traits and stars are set, nothing else.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { artKey, choices, newGame, step } from '../../src/engine';
import { autoPick } from '../../src/cli/policy';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
let s = newGame({ seed: 3 }), guard = 0;
while (!(s.week >= 6 && s.phase === 'plan' && s.screen.name === 'base') && guard++ < 20000) s = step(s, autoPick(s, choices(s))!.cmd).state;
const set = (m: (typeof s.roster.mercs)[number], race: string, gender: string) => {
  m.traits = m.traits.map(t => (t.kind === 'race' ? { ...t, name: race } : t.kind === 'gender' ? { ...t, name: gender } : t)) as typeof m.traits;
};
const top = (m: (typeof s.roster.mercs)[number]) => Math.max(...Object.values(m.skills).map(v => v!.star));
// two fighters (both then fight on the stage): the wolf a Melee one if there is one; his style becomes Two-handed whatever his class
const fighters = s.roster.mercs.filter(m => m.battle[0] && m.skills[m.battle[0].skill]!.star > 1).sort((a, b) => Number(b.battle[0]!.skill === 'Melee') - Number(a.battle[0]!.skill === 'Melee'));
const wolf = fighters[0] ?? s.roster.mercs[0]!, alch = fighters.find(m => m !== wolf) ?? s.roster.mercs.find(m => m !== wolf)!;
set(wolf, 'wolfkin', 'man');
if (wolf.battle[0]) { wolf.traits = [...wolf.traits.filter(t => t.kind !== 'style'), { kind: 'style', name: 'Two-handed heavy', skill: wolf.battle[0].skill }]; wolf.skills[wolf.battle[0].skill]!.star = top(wolf) + 1; }
set(alch, 'human', 'woman');
alch.skills.Alchemy = { ...(alch.skills.Alchemy ?? Object.values(alch.skills)[0]!), star: top(alch) + 1 };
s.events.active = [];
writeFileSync(join(dir, 'art-v2.json'), JSON.stringify(s));
writeFileSync(join(dir, 'art-v2-names.json'), JSON.stringify([wolf.name, alch.name]));
console.log(join(dir, 'art-v2.json'), `week ${s.week}`, s.screen.name, s.phase, wolf.name, artKey(wolf), alch.name, artKey(alch));
