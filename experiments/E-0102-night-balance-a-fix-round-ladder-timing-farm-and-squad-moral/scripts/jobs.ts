import { newGame, step, choices } from '/home/irvan/airaider-night/v5/src/engine/index';
import { autoPick } from '/home/irvan/airaider-night/v5/src/cli/policy';
import { JOBS } from '/home/irvan/airaider-night/v5/src/engine/data';
const [, , seed = '8', stopWeek = '7'] = process.argv;
let s = newGame({ seed: Number(seed) }); let guard = 0;
while (!(s.week === Number(stopWeek) && s.phase === 'plan' && autoPick(s, choices(s))!.id === 'end')) { s = step(s, autoPick(s, choices(s))!.cmd).state; if (++guard > 5000) break; }
for (const m of s.roster.mercs) console.log(m.name, 'L' + m.level, 'xp', Math.round(m.xp), 'morale', m.morale, 'skills', Object.entries(m.skills).map(([k, v]: any) => k + v.level).join(','), 'battle', m.battle.map((b: any) => b.skill + b.level).join(','));
for (const [n, b] of Object.entries(s.base.buildings)) if (b.jobs.length) console.log(n, b.jobs.map((j: any, i) => `${JOBS[n]?.[i]?.name}/${JOBS[n]?.[i]?.skill}: ${j.workers.map((w: string) => s.roster.mercs.find(m => m.id === w)?.name).join('+') || '-'}`).join(' ; '), 'out', (s.base.output[n] ?? 0).toFixed(2));
console.log(JSON.stringify(s.stock));
for (const m of s.roster.mercs) console.log(m.name, JSON.stringify(m.needs), m.morale);
console.log(JSON.stringify(Object.entries(s.base.flows).map(([g, f]: any) => [g, f.made, f.used, f.drawn])));
console.log('squad', s.quest.plan.squad, 'report', JSON.stringify(s.report?.lines?.slice?.(0,8)));
for (const n of ['Garden', 'Mess Hall']) { const b: any = s.base.buildings[n]; console.log(n, 'ticks', b.ticks, 'targets', JSON.stringify(b.targets), 'nodes', JSON.stringify(b.nodes), 'eff', b.eff); }
