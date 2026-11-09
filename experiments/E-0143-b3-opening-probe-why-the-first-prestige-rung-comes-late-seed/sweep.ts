// E-0143: the opening over seeds: first rung week, the week each opening building stands, Morale and top level at weeks 5/10/12,
// wood at zero, leaves, hungry/thirsty merc-weeks in weeks 1-12, gold at week 12.
// npx tsx sweep.ts <seeds> <weeks> [--set a.b=c,...]   (run from v5/)
import { choices, newGame, rungsPaid, step } from '../../v5/src/engine/index';
import { autoPick } from '../../v5/src/cli/policy';
import { applySets } from '../../v5/src/cli/bench';

const seeds = Number(process.argv[2] ?? 8), weeks = Number(process.argv[3] ?? 16), from = Number(process.env.FROM ?? 1);
const si = process.argv.indexOf('--set');
const sets = si > 0 ? applySets(process.argv[si + 1]) : [];
console.log(`sweep ${seeds} seeds x ${weeks} wk ${sets.join(', ')}`);
const BLD = ['Mess Hall', 'Farm', 'Garden', 'Market', "Hunter's Lodge", 'Infirmary'];
const agg: Record<string, number[]> = {};
const put = (k: string, v: number): void => { (agg[k] ??= []).push(v); };
for (let seed = from; seed < from + seeds; seed++) {
  let s = newGame({ seed });
  const at: Record<string, number> = {};
  let firstRung = 0, woodZero = 0, woodZero8 = 0, hungry = 0, thirsty = 0, levelUps = 0;
  const mo: Record<number, string> = {};
  let firstLevel = 0, prBuilding = 0;
  while (s.history.length < weeks) {
    const c = autoPick(s, choices(s));
    if (!c) break;
    const hist = s.history.length;
    s = step(s, c.cmd).state;
    if (s.history.length > hist) {
      const l = s.history.at(-1)!;
      for (const b of BLD) if (s.base.buildings[b] && at[b] == null) at[b] = l.week;
      if (!prBuilding && Object.keys(s.base.prestige.sources).some(k => k !== 'Library' && k !== 'upgrades' && k !== 'relics' && (s.base.prestige.sources[k] ?? 0) > 0)) prBuilding = l.week;
      if (!firstRung && rungsPaid(s) > 0) firstRung = l.week;
      if (!((s.stock.wood ?? 0) > 1e-9)) { woodZero++; if (l.week <= 8) woodZero8++; }
      if (l.week <= 12) { hungry += s.roster.mercs.filter(m => (m.hunger ?? 0) > 0).length; thirsty += s.roster.mercs.filter(m => (m.thirst ?? 0) > 0).length; }
      levelUps += l.tally.levelUp ?? 0;
      if (!firstLevel && l.levelMax > 1) firstLevel = l.week;
      if ([5, 10, 12, 16].includes(l.week)) mo[l.week] = `${Math.round(l.moraleAvg * 10) / 10}/${l.levelMax}`;
      if (l.week === 12) { put('gold12', l.gold); put('mercs12', l.mercs); put('mo12', l.moraleAvg); put('lvMax12', l.levelMax); put('meanLv12', l.levelSum / l.mercs); }
      if (l.week === 10) put('mo10', l.moraleAvg);
      if (l.week === 5) put('mo5', l.moraleAvg);
    }
  }
  const left = s.roster.fallen.filter(f => f.cause === 'hunger' || f.cause === 'thirst').length;
  put('firstRung', firstRung || 99); put('prBuilding', prBuilding || 99); put('mess', at['Mess Hall'] ?? 99); put('woodZero8', woodZero8); put('left', left); put('rungs', rungsPaid(s)); put('firstLevel', firstLevel || 99);
  console.log(`seed ${seed}: first rung wk ${firstRung || '-'} · rungs ${rungsPaid(s)} · 2nd Prestige bldg wk ${prBuilding || '-'} · built ${BLD.map(b => `${b} ${at[b] ?? '-'}`).join(', ')} · Mo/topLv wk5 ${mo[5]} wk10 ${mo[10]} wk12 ${mo[12]} wk16 ${mo[16] ?? '-'} · first Lv2 wk ${firstLevel || '-'} · level-ups ${levelUps} · wood 0 weeks ${woodZero} (wk1-8 ${woodZero8}) · hungry/thirsty merc-wk 1-12 ${hungry}/${thirsty} · left ${left} · gold wk ${weeks} ${s.gold}`);
}
const med = (xs: number[]): number => { const a = [...xs].sort((x, y) => x - y); return a[Math.floor((a.length - 1) / 2)]!; };
const r1 = (x: number): number => Math.round(x * 10) / 10;
console.log(`MEDIAN first rung ${med(agg.firstRung!)} (${agg.firstRung!.join(' ')}) · 2nd Prestige bldg ${med(agg.prBuilding!)} (${agg.prBuilding!.join(' ')}) · Mess Hall ${med(agg.mess!)} (${agg.mess!.join(' ')}) · first Lv2 ${agg.firstLevel!.join(' ')} · Morale wk5/10/12 ${r1(med(agg.mo5!))}/${r1(med(agg.mo10!))}/${r1(med(agg.mo12!))} (wk12 ${agg.mo12!.map(r1).join(' ')}) · top Lv wk12 ${agg.lvMax12!.join(' ')} · mean Lv wk12 ${agg.meanLv12!.map(r1).join(' ')} · wood 0 in wk1-8 ${agg.woodZero8!.join(' ')} · left ${agg.left!.reduce((a, b) => a + b, 0)} · gold wk12 ${agg.gold12!.join(' ')} · rungs ${agg.rungs!.join(' ')}`);
