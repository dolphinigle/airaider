// E-0468: how often each battle moment happens in real quest fights (the events the sim writes), to pick what the engine deals.
// Run from v5: npx tsx ../experiments/E-0468-*/probe-moments.mts [seeds]
import { newGame, step, type GameEvent, type GameState } from '../../v5/src/engine';
import { advanceRun } from '../../v5/src/engine/quest';
import { forCmd } from '../../v5/test/board';
import { hardGame } from '../../v5/test/unlock-helpers';

function depart(seed: number, qi: number, size: 1 | 2 | 3, up: number): GameState | null {
  let s = qi >= 2 ? hardGame(seed) : newGame({ seed });
  const q = s.quest.board[qi]; if (!q) return null;
  q.size = size; q.level += up;
  for (const n of q.nodes) if (n.kind === 'fight') delete n.line;
  for (const cmd of [{ t: 'selectQuest', quest: q.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }] as const) s = step(forCmd(s, cmd), cmd).state;
  return s.quest.run ? s : null;
}
const N = Number(process.argv[2] ?? 30), tally: Record<string, number> = {}; let fights = 0;
const add = (k: string): void => { tally[k] = (tally[k] ?? 0) + 1; };
const samples: string[] = [];
for (let seed = 1; seed <= N; seed++) for (const [qi, size, up] of [[0, 2, 0], [1, 3, 2], [2, 3, 4], [0, 3, 6], [1, 3, 8]] as const) {
  const s = depart(seed, qi, size, up); if (!s) continue;
  const ev: GameEvent[] = []; while (s.quest.run && !s.quest.run.result) advanceRun(s, ev);
  // split by fight
  let cur: GameEvent[] = []; const per: GameEvent[][] = [];
  for (const e of ev) { if (e.t === 'fightStart') { cur = []; per.push(cur); } cur.push(e); }
  for (const f of per) {
    fights++;
    const seen = new Set<string>(); const once = (k: string): void => { if (!seen.has(k)) { seen.add(k); add(k); } };
    const start = f[0] as Extract<GameEvent, { t: 'fightStart' }>, max: Record<string, number> = Object.fromEntries(start.units.map(u => [u.id, u.maxHp]));
    const hp: Record<string, number> = Object.fromEntries(start.units.map(u => [u.id, u.hp]));
    const kills: Record<string, number> = {};
    for (const e of f) {
      if (e.t === 'act') {
        const downs = e.hits.filter(h => h.down && h.to !== e.unit), foesHit = e.hits.filter(h => h.to.startsWith('f')).length;
        if (e.side === 'merc') {
          if (downs.length >= 2) { once('multiDown'); samples.push(`multiDown ${e.text}`); }
          if (foesHit >= 3) once('hit3+');
          if (foesHit >= 2) once('hit2+');
          if (e.hits.some(h => h.crit || h.tags.includes('crit'))) once('crit'); if (e.hits.some(h => (h.crit || h.tags.includes('crit')) && h.down)) once('critKill2');
          if (e.hits.some(h => h.crit && h.down)) once('critKill');
          for (const h of e.help) if (h.kind === 'heal' && h.to !== e.unit && (hp[h.to] ?? 1) / (max[h.to] ?? 1) < 0.3 && h.amount >= 0.1 * (max[h.to] ?? 1)) { once('healSave'); samples.push(`healSave ${e.text}`); }
          for (const h of e.help) if (h.kind === 'ward' && h.to !== e.unit) once('wardGiven');
          kills[e.unit] = (kills[e.unit] ?? 0) + downs.length;
        } else {
          for (const h of e.hits) if (h.tags.some(t => t.startsWith('ward') && Number(t.split('−')[1]) >= 0.1 * (max[h.to] ?? 1))) { once('wardAbsorbed10%'); if (samples.filter(x => x.startsWith('ward')).length < 4) samples.push(`ward ${e.text}`); }
          for (const h of e.hits) if (!h.tags.includes('thorns') && (max[h.to] ?? 0) && h.amount / max[h.to]! >= 0.4) once('bigBlow40%');
        }
        for (const h of e.hits) hp[h.to] = h.hp;
        for (const h of e.help) if (h.kind === 'heal') hp[h.to] = h.hp;
      }
      if (e.t === 'hurt') { hp[e.unit] = e.hp; if (e.downBy) { once('dotKill'); kills[e.downBy] = (kills[e.downBy] ?? 0) + 1; if (samples.filter(x => x.startsWith('dot')).length < 3) samples.push(`dot ${e.text}`); } }
      if (e.t === 'heal') hp[e.unit] = e.hp;
    }
    if (Object.values(kills).some(k => k >= 3)) once('streak3');
  }
}
console.log({ fights, ...Object.fromEntries(Object.entries(tally).map(([k, v]) => [k, `${v} (${Math.round(100 * v / fights)}%)`])) });
console.log(samples.slice(0, 16).join('\n'));
