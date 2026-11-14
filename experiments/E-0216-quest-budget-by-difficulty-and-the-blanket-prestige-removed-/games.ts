// E-0216 (copied from E-0207, extended: fight rows by difficulty, deaths): the fights of real auto-played games (the auto-player's squads, mods, relics and levels): fight length, the share of
// fights reaching the clock by the squad's Spirit count, what the healers give back, and quest results by difficulty.
// Run from v5/: npx tsx ../experiments/E-0216-*/games.ts [--seeds 2] [--weeks 60] [--set k=v,...]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { autoPick, boardOdds } from '../../v5/src/cli/policy';
import type { GameEvent, GameState } from '../../v5/src/engine/types';
import { BATTLE_SKILLS } from '../../v5/src/engine/data';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
for (const kv of arg('set', '').split(',').filter(Boolean)) {
  const [path, v] = kv.split('='); const ks = path!.split('.'); let o: any = P;
  for (const k of ks.slice(0, -1)) o = o[k]; o[ks.at(-1)!] = JSON.parse(v!);
}
const seeds = Number(arg('seeds', '2')), weeks = Number(arg('weeks', '60'));
interface G { n: number; sec: number[]; clock: number; won: number; taken: number; healed: number }
const g = (): G => ({ n: 0, sec: [], clock: 0, won: 0, taken: 0, healed: 0 });
const order = { n: 0, melee: 0, meleeFront: 0, rangedFront: 0 };
const two = { squads: 0, withTwo: 0 };
let deaths = 0;
const odds = new Map<string, number[]>(); // E-0216: the shown board odds for the squad the auto-player would send, by difficulty and week band, once a week
const by = new Map<string, G>(), quests = new Map<string, { n: number; win: number }>();
for (let seed = 1; seed <= seeds; seed++) {
  let s: GameState = newGame({ seed }), guard = 0, diff = '';
  let qd = '';
  let seen = -1;
  while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) {
    if (s.week !== seen && s.quest.board.length) {
      seen = s.week;
      for (const [d, o] of Object.entries(boardOdds(s))) for (const band of [s.week <= 20 ? 'wk 1-20' : s.week <= 40 ? 'wk 21-40' : 'wk 41-60+', 'all']) { const k = `${band} ${d}`; odds.set(k, [...(odds.get(k) ?? []), o!.win]); }
    }
    const c = autoPick(s, choices(s));
    if (!c) break;
    const r = step(s, c.cmd);
    let start: Extract<GameEvent, { t: 'fightStart' }> | null = null;
    for (const e of r.events) {
      if (e.t === 'depart' || (e.t === 'node' && !diff)) diff = s.quest.board.find(q => q.id === s.quest.plan.quest)?.difficulty ?? r.state.quest.run?.quest.difficulty ?? diff;
      if (e.t === 'fightStart') { start = e; qd = r.state.quest.run?.quest.difficulty ?? s.quest.run?.quest.difficulty ?? diff; }
      if (e.t === 'death') deaths++;
      if (e.t === 'fightEnd' && start) {
        const merc = start.units.filter(u => u.side === 'merc'), boss = start.units.some(u => u.boss);
        const spirits = merc.filter(u => u.cls === 'Spirit').length;
        if (merc.length > 1) { // D-0583: the auto-player's order: who holds the front in squads with a Melee merc
          if (merc.some(u => u.cls === 'Melee')) { order.melee++; if (merc[0]!.cls === 'Melee') order.meleeFront++; }
          if (merc[0]!.cls === 'Ranged') order.rangedFront++;
          order.n++;
        }
        for (const k of [`${boss ? 'boss' : 'normal'} · ${spirits ? `${spirits} Spirit` : 'no Spirit'}`, boss ? 'boss · all' : 'normal · all', `~${qd} · ${boss ? 'boss' : 'normal'} · all`, ...(spirits ? [] : [`~${qd} · ${boss ? 'boss' : 'normal'} · no Spirit`])]) {
          const x = by.get(k) ?? g(); by.set(k, x);
          x.n++; x.sec.push(e.at); if (e.at > start.clockAt) x.clock++; if (e.outcome === 'win') x.won++;
          x.taken += e.stats.reduce((a, m) => a + m.taken, 0); x.healed += e.stats.reduce((a, m) => a + m.healed, 0);
        }
        start = null;
      }
      if (e.t === 'questEnd') { // D-0585: squads that carried a merc holding two combat skills
        const squad = (r.state.quest.run ?? s.quest.run)?.squad ?? [];
        two.squads++;
        if (squad.some(id => { const m = [...s.roster.mercs, ...r.state.roster.mercs].find(x => x.id === id); return !!m && BATTLE_SKILLS.filter(k => m.skills[k]).length >= 2; })) two.withTwo++;
        const d = r.state.quest.run?.quest.difficulty ?? s.quest.run?.quest.difficulty ?? diff;
        const q = quests.get(d) ?? { n: 0, win: 0 }; quests.set(d, q);
        q.n++; q.win += e.result === 'win' ? 1 : 0; diff = '';
      }
    }
    s = r.state;
  }
  console.error(`seed ${seed}: ${s.history.length} weeks`);
}
const pc = (x: number): string => `${Math.round(x * 100)}%`.padStart(4);
const med = (xs: number[]): number => { const a = [...xs].sort((p, q) => p - q); return a.length ? a[Math.floor(a.length / 2)]! : 0; };
const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
console.log(`games: seeds 1..${seeds} x ${weeks} weeks`);
console.log('fights                     n   mean s  median s  reach clock   won   healed ÷ taken');
for (const [k, x] of [...by].sort()) console.log(`  ${k.padEnd(24)} ${String(x.n).padStart(4)}  ${mean(x.sec).toFixed(1).padStart(6)}  ${med(x.sec).toFixed(1).padStart(7)}     ${pc(x.clock / x.n)}      ${pc(x.won / x.n)}   ${pc(x.healed / Math.max(1, x.taken))}`);
console.log('quests by difficulty (the auto-player\'s takes): ' + [...quests].map(([d, q]) => `${d} ${pc(q.win / q.n)} of ${q.n}`).join(' · '));
console.log(`squad order (fights with 2+ mercs): ${order.n} · with a Melee merc ${order.melee}, a Melee at the front in ${pc(order.meleeFront / Math.max(1, order.melee))} of them · a Ranged merc at the front in ${pc(order.rangedFront / Math.max(1, order.n))} of all`);
console.log('shown board odds (mean): ' + ['wk 1-20', 'wk 21-40', 'wk 41-60+', 'all'].map(b => `${b}: ` + ['easy', 'medium', 'hard'].map(d => `${d} ${pc(mean(odds.get(`${b} ${d}`) ?? []))}`).join(' / ')).join(' · '));
console.log(`deaths ${deaths} in ${seeds * weeks} weeks: ${(deaths * 100 / (seeds * weeks)).toFixed(1)} per 100 weeks`);
console.log(`squads with a merc holding two combat skills (D-0585): ${two.withTwo} of ${two.squads} quests`);
