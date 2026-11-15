// E-0220 (copied from E-0217, extended): the fights of real auto-played games (the auto-player's squads, mods, relics and levels):
// fight length, the share of fights reaching the clock by the squad's Spirit count, what the healers give back, quest results by
// difficulty, deaths; E-0220 adds: --from (first seed), --dump (raw tallies as JSON) and --merge a.json,b.json (one report of
// several parts, so seeds can play in parallel processes), injuries, and the improvised attacks (D-0631): squads holding a merc
// with no combat skill against squads of fighters only, what such a merc deals and heals a fight against a fighter of its class.
// Run from v5/: npx tsx ../experiments/E-0220-*/games.ts [--from 1] [--seeds 2] [--weeks 60] [--set k=v,...] [--dump f.json]
//               npx tsx ../experiments/E-0220-*/games.ts --merge a.json,b.json
import { readFileSync, writeFileSync } from 'node:fs';
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { autoPick, boardOdds } from '../../v5/src/cli/policy';
import { applySets } from '../../v5/src/cli/bench';
import type { GameEvent, GameState, Merc } from '../../v5/src/engine/types';
import { BATTLE_SKILLS } from '../../v5/src/engine/data';
import { supportLevel, traderAtWork, xpToNext } from '../../v5/src/engine/roster';
import { goodValue } from '../../v5/src/engine/base/tree';
import { decayLevels } from '../../v5/src/engine/base/decay';
import { rungsPaid } from '../../v5/src/engine/base/ladder';
import { jobsOf, prestigeInUse } from '../../v5/src/engine/base/rules';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined); // E-0241: the bench's parser (nested values stay whole)
interface G { n: number; sec: number[]; clock: number; won: number; taken: number; healed: number }
interface T {
  seeds: number[]; weeks: number;
  by: Record<string, G>; quests: Record<string, { n: number; win: number }>; odds: Record<string, number[]>;
  order: { n: number; melee: number; meleeFront: number; rangedFront: number }; two: { squads: number; withTwo: number };
  deaths: number; injuries: number; downsCarried: Record<string, number>; // a merc going down, by the injuries it carried before
  imp: { quests: Record<string, { n: number; win: number }>; perMerc: Record<string, { n: number; dealt: number; healed: number; taken: number }>; rosterShare: number[] };
  // E-0241: one row a week-end: seed, week, rungs paid, Prestige held / in use, gold, and per merc [id, level, bar full, held (full and Morale short of the next level), frozen (level above support), Morale, the next level's Morale, the support level, a fighter, XP gained this week, the bar's size]
  pace: { seed: number; w: number; r: number; ph: number; pu: number; gold: number; dg?: number; dw?: number; mw?: number; gi?: number; tr?: number; dl?: number; sw?: number; st?: Record<string, number>; m: [string, number, number, number, number, number, number, number, number, number, number, number?, number?][] }[];
}
const g = (): G => ({ n: 0, sec: [], clock: 0, won: 0, taken: 0, healed: 0 });
const T0 = (): T => ({ seeds: [], weeks: 0, by: {}, quests: {}, odds: {}, order: { n: 0, melee: 0, meleeFront: 0, rangedFront: 0 }, two: { squads: 0, withTwo: 0 }, deaths: 0, injuries: 0, downsCarried: {}, imp: { quests: {}, perMerc: {}, rosterShare: [] }, pace: [] });

function play(from: number, seeds: number, weeks: number): T {
  const t = T0(); t.weeks = weeks;
  const add = (o: Record<string, number>, k: string, v = 1): void => { o[k] = (o[k] ?? 0) + v; };
  for (let seed = from; seed < from + seeds; seed++) {
    t.seeds.push(seed);
    let s: GameState = newGame({ seed }), guard = 0, diff = '', qd = '', seen = -1;
    const findM = (st: GameState, id: string): Merc | undefined => st.roster.mercs.find(x => x.id === id);
    while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) {
      if (s.week !== seen && s.quest.board.length) {
        seen = s.week;
        for (const [d, o] of Object.entries(boardOdds(s))) for (const band of [s.week <= 20 ? 'wk 1-20' : s.week <= 40 ? 'wk 21-40' : s.week <= 60 ? 'wk 41-60' : 'wk 61+', 'all']) (t.odds[`${band} ${d}`] ??= []).push(o!.win);
        const ms = s.roster.mercs; if (ms.length) t.imp.rosterShare.push(ms.filter(m => !m.battle.length).length / ms.length);
      }
      const c = autoPick(s, choices(s));
      if (!c) break;
      const r = step(s, c.cmd);
      let start: Extract<GameEvent, { t: 'fightStart' }> | null = null;
      for (const e of r.events) {
        if (e.t === 'depart' || (e.t === 'node' && !diff)) diff = s.quest.board.find(q => q.id === s.quest.plan.quest)?.difficulty ?? r.state.quest.run?.quest.difficulty ?? diff;
        if (e.t === 'fightStart') { start = e; qd = r.state.quest.run?.quest.difficulty ?? s.quest.run?.quest.difficulty ?? diff; }
        if (e.t === 'death') t.deaths++;
        if (e.t === 'injury' && !e.healed && e.short == null) { t.injuries++; // E-0250: a heal short of its fee (D-0662) is no new injury
          const m = findM(s, e.unit); add(t.downsCarried, String(m?.injuries.length ?? '?')); }
        if (e.t === 'fightEnd' && start) {
          const merc = start.units.filter(u => u.side === 'merc'), boss = start.units.some(u => u.boss);
          const spirits = merc.filter(u => u.cls === 'Spirit').length;
          const impIds = new Set(merc.filter(u => { const m = findM(s, u.id) ?? findM(r.state, u.id); return !!m && !m.battle.length; }).map(u => u.id));
          if (merc.length > 1) {
            if (merc.some(u => u.cls === 'Melee')) { t.order.melee++; if (merc[0]!.cls === 'Melee') t.order.meleeFront++; }
            if (merc[0]!.cls === 'Ranged') t.order.rangedFront++;
            t.order.n++;
          }
          const sq = impIds.size ? 'with improvised' : 'fighters only';
          for (const k of [`${boss ? 'boss' : 'normal'} · ${spirits ? `${spirits} Spirit` : 'no Spirit'}`, boss ? 'boss · all' : 'normal · all', `~${qd} · ${boss ? 'boss' : 'normal'} · all`, ...(spirits ? [] : [`~${qd} · ${boss ? 'boss' : 'normal'} · no Spirit`]), `^${qd} · ${boss ? 'boss' : 'normal'} · ${sq}`]) {
            const x = (t.by[k] ??= g());
            x.n++; x.sec.push(e.at); if (e.at > start.clockAt) x.clock++; if (e.outcome === 'win') x.won++;
            x.taken += e.stats.reduce((a, m) => a + m.taken, 0); x.healed += e.stats.reduce((a, m) => a + m.healed, 0);
          }
          // per merc a fight: an improvised merc against a fighter of its class, in squads of the same size
          for (const st of e.stats) {
            const u = merc.find(x => x.id === st.id); if (!u) continue;
            const k = `${u.cls} · ${impIds.has(st.id) ? 'improvised' : 'fighter'} · ${u.moveName ?? u.move}`;
            for (const kk of [k, `${u.cls} · ${impIds.has(st.id) ? 'improvised' : 'fighter'} · all`]) {
              const p = (t.imp.perMerc[kk] ??= { n: 0, dealt: 0, healed: 0, taken: 0 }); p.n++; p.dealt += st.dealt; p.healed += st.healed; p.taken += st.taken;
            }
          }
          start = null;
        }
        if (e.t === 'questEnd') {
          const squad = (r.state.quest.run ?? s.quest.run)?.squad ?? [];
          t.two.squads++;
          if (squad.some(id => { const m = findM(s, id) ?? findM(r.state, id); return !!m && BATTLE_SKILLS.filter(k => m.skills[k]).length >= 2; })) t.two.withTwo++;
          const d = r.state.quest.run?.quest.difficulty ?? s.quest.run?.quest.difficulty ?? diff;
          const q = (t.quests[d] ??= { n: 0, win: 0 }); q.n++; q.win += e.result === 'win' ? 1 : 0;
          const imps = squad.filter(id => { const m = findM(s, id) ?? findM(r.state, id); return !!m && !m.battle.length; }).length;
          for (const k of [`${d} · ${imps ? 'with improvised' : 'fighters only'}`, `all · ${imps ? 'with improvised' : 'fighters only'}`]) { const x = (t.imp.quests[k] ??= { n: 0, win: 0 }); x.n++; x.win += e.result === 'win' ? 1 : 0; }
          diff = '';
        }
      }
      if (r.state.history.length > s.history.length) {
        const ns = r.state, prev = new Map(s.roster.mercs.map(m => [m.id, m] as const));
        const patientIds = new Set(Object.values(ns.base.buildings).flatMap(b => b.jobs.flatMap((j, k) => jobsOf(b.name)[k]?.kind === 'patient' ? j.workers : [])));
        const rp = ns.report, dec = rp?.decay, gv = (o: Record<string, number> | undefined): number => Object.entries(o ?? {}).reduce((a, [g, n]) => a + n * goodValue(g), 0);
        const gIn = rp?.gold ? rp.gold.after + (dec?.gold ?? 0) - rp.gold.before + rp.wages + (rp.treatment ?? 0) : 0; // E-0350: gold in at the week's resolution, before its decay
        t.pace.push({ seed, w: ns.history.length, r: rungsPaid(ns), ph: ns.base.prestige.held, pu: prestigeInUse(ns), gold: ns.gold,
          dg: dec?.gold ?? 0, dw: gv(dec?.goods), mw: gv(rp?.made), gi: gIn, tr: traderAtWork(ns) ? 1 : 0, dl: decayLevels(ns), sw: gv(ns.stock as Record<string, number>),
          ...(ns.history.length % 60 === 0 ? { st: Object.fromEntries(Object.entries(ns.stock).filter(([, n]) => n > 0.5).map(([g, n]) => [g, Math.round(n * 10) / 10])) } : {}), m: ns.roster.mercs.map(m => {
          const maxed = m.level >= P.roster.maxLevel, need = maxed ? 0 : (P.morale.forLevel[m.level + 1] ?? 0), full = !maxed && m.xp >= xpToNext(m);
          const p = prev.get(m.id); let gained = -1;
          if (p) { gained = m.xp - p.xp; for (let L = p.level; L < m.level; L++) gained += P.roster.xpToNext[L] ?? 0; }
          return [m.id, m.level, full ? 1 : 0, full && m.morale < need ? 1 : 0, !maxed && m.level > supportLevel(m) ? 1 : 0, Math.round(m.morale * 10) / 10, need, supportLevel(m), m.battle.length ? 1 : 0, Math.round(gained), maxed ? 0 : xpToNext(m), m.injuries.length, patientIds.has(m.id) ? 1 : 0];
        }) });
      }
      s = r.state;
    }
    console.error(`seed ${seed}: ${s.history.length} weeks`);
  }
  return t;
}

function merge(ts: T[]): T {
  const t = T0(); t.weeks = ts[0]!.weeks;
  for (const x of ts) {
    t.seeds.push(...x.seeds); t.deaths += x.deaths; t.injuries += x.injuries;
    for (const [k, v] of Object.entries(x.by)) { const y = (t.by[k] ??= g()); y.n += v.n; y.sec.push(...v.sec); y.clock += v.clock; y.won += v.won; y.taken += v.taken; y.healed += v.healed; }
    for (const [k, v] of Object.entries(x.quests)) { const y = (t.quests[k] ??= { n: 0, win: 0 }); y.n += v.n; y.win += v.win; }
    for (const [k, v] of Object.entries(x.imp.quests)) { const y = (t.imp.quests[k] ??= { n: 0, win: 0 }); y.n += v.n; y.win += v.win; }
    for (const [k, v] of Object.entries(x.imp.perMerc)) { const y = (t.imp.perMerc[k] ??= { n: 0, dealt: 0, healed: 0, taken: 0 }); y.n += v.n; y.dealt += v.dealt; y.healed += v.healed; y.taken += v.taken; }
    for (const [k, v] of Object.entries(x.odds)) (t.odds[k] ??= []).push(...v);
    for (const [k, v] of Object.entries(x.downsCarried)) t.downsCarried[k] = (t.downsCarried[k] ?? 0) + v;
    for (const k of ['n', 'melee', 'meleeFront', 'rangedFront'] as const) t.order[k] += x.order[k];
    t.pace.push(...(x.pace ?? []));
    t.two.squads += x.two.squads; t.two.withTwo += x.two.withTwo; t.imp.rosterShare.push(...x.imp.rosterShare);
  }
  return t;
}

function report(t: T): void {
  const pc = (x: number): string => `${Math.round(x * 100)}%`.padStart(4);
  const med = (xs: number[]): number => { const a = [...xs].sort((p, q) => p - q); return a.length ? a[Math.floor(a.length / 2)]! : 0; };
  const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const W = t.seeds.length * t.weeks;
  console.log(`games: seeds ${t.seeds.join(',')} x ${t.weeks} weeks`);
  console.log('fights                                   n   mean s  median s  reach clock   won   healed ÷ taken');
  for (const [k, x] of Object.entries(t.by).sort()) console.log(`  ${k.padEnd(38)} ${String(x.n).padStart(4)}  ${mean(x.sec).toFixed(1).padStart(6)}  ${med(x.sec).toFixed(1).padStart(7)}     ${pc(x.clock / x.n)}      ${pc(x.won / x.n)}   ${pc(x.healed / Math.max(1, x.taken))}`);
  const qs = ['easy', 'medium', 'hard'].filter(d => t.quests[d]);
  console.log('quests by difficulty (the auto-player\'s takes): ' + qs.map(d => `${d} ${pc(t.quests[d]!.win / t.quests[d]!.n)} of ${t.quests[d]!.n}`).join(' · '));
  console.log(`squad order (fights with 2+ mercs): ${t.order.n} · with a Melee merc ${t.order.melee}, a Melee at the front in ${pc(t.order.meleeFront / Math.max(1, t.order.melee))} of them · a Ranged merc at the front in ${pc(t.order.rangedFront / Math.max(1, t.order.n))} of all`);
  console.log('shown board odds (mean): ' + ['wk 1-20', 'wk 21-40', 'wk 41-60', 'wk 61+', 'all'].filter(b => t.odds[`${b} easy`]).map(b => `${b}: ` + ['easy', 'medium', 'hard'].map(d => `${d} ${pc(mean(t.odds[`${b} ${d}`] ?? []))}`).join(' / ')).join(' · '));
  console.log(`deaths ${t.deaths} in ${W} weeks: ${(t.deaths * 100 / W).toFixed(1)} per 100 weeks · injuries ${t.injuries} (${(t.injuries * 100 / W).toFixed(1)} per 100 weeks), by injuries carried before the down: ${Object.entries(t.downsCarried).sort().map(([k, v]) => `${k}: ${v}`).join(', ')}`);
  console.log(`squads with a merc holding two combat skills (D-0585): ${t.two.withTwo} of ${t.two.squads} quests`);
  console.log(`improvised (D-0631): roster share with no combat skill ${pc(mean(t.imp.rosterShare))} (weekly mean) · quests ` + Object.entries(t.imp.quests).sort().map(([k, v]) => `${k} ${pc(v.win / v.n)} of ${v.n}`).join(' · '));
  console.log('  per merc a fight                                   n   dealt   healed   taken');
  for (const [k, v] of Object.entries(t.imp.perMerc).sort()) console.log(`  ${k.padEnd(46)} ${String(v.n).padStart(5)}  ${(v.dealt / v.n).toFixed(0).padStart(6)}  ${(v.healed / v.n).toFixed(0).padStart(6)}  ${(v.taken / v.n).toFixed(0).padStart(6)}`);
}

if (arg('merge', '')) report(merge(arg('merge', '').split(',').map(f => JSON.parse(readFileSync(f, 'utf8')) as T)));
else {
  const t = play(Number(arg('from', '1')), Number(arg('seeds', '2')), Number(arg('weeks', '60')));
  if (arg('dump', '')) writeFileSync(arg('dump', ''), JSON.stringify(t));
  report(t);
}
