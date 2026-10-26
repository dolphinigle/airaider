// The 'auto' policy. Fights read only choices() (ARCHITECTURE.md); campaign screens also read the state the screen shows,
// the way a player reads the roster and the board. Pure, so the smoke tests use it too.

import { P, able, actionOf, beds, beneath, busy, findQuest, shortHanded, squadSize } from '../engine/index';
import { actsFront, bestLevelStat } from '../engine/campaign/career';
import type { Campaign, Choice, FightState, GameState, Quest, Unit } from '../engine/types';

const avg = (r?: [number, number]): number => (r ? (r[0] + r[1]) / 2 : 0);

/** expected value of a choice from its preview: damage on every target, then heals, then bad statuses landing */
export function score(c: Choice): number {
  const p = c.preview;
  if (c.cmd.t === 'retreat') return -1e9;
  if (c.cmd.t === 'swap') return -2;
  if (c.cmd.t === 'pass') return -1;
  if (c.cmd.t !== 'ability' || !p) return 0;
  let v = 0;
  if (p.dmgBy) for (const r of Object.values(p.dmgBy)) v += avg(r);
  else v += avg(p.dmg);
  v += 0.5 * avg(p.heal);
  for (const l of p.land ?? []) v += (l.what === 'stun' ? 6 : 2) * l.pct;
  return v;
}

/** a reasonable damaging pick; at a fight's end: carry on with the same squad, else a fresh one */
export function autoPick(cs: Choice[]): Choice | undefined {
  if (!cs.length) return undefined;
  if (cs.every(c => c.cmd.t === 'newFight')) return cs.find(c => c.id === 'next') ?? cs.find(c => c.id === 'new') ?? cs[0];
  // campaign screens: level up, take the first quest, fill the squad, go on, carry on
  const camp = cs.find(c => c.cmd.t === 'levelUp') ?? ['go', 'fill', 'ok', 'done', 'q1', 'q2', 'q3', 'qR', 'skip'].map(id => cs.find(c => c.id === id)).find(Boolean);
  if (camp && !cs.some(c => c.cmd.t === 'ability')) return camp;
  return cs.reduce((a, b) => (score(b) > score(a) ? b : a));
}

// ------------------------------------------------------------ a decent player's fight turn (reads what the fight screen shows)

const AILING = new Set(['bleed', 'poison', 'burn']);
const ailing = (u: Unit): boolean => u.stacks.some(x => AILING.has(x.kind));
/** one more hit (or the coming ailment tick) would likely kill this merc for good (D-0203 → D-0205: 3 injuries, then death) */
export const nearDeath = (u: Unit, cap = 3): boolean => !u.dead && u.deathsDoor && u.injuries.length >= cap;

/** value of a choice to a decent player: damage that lands on living foes (overkill and corpses count little), kills, heals and shields
 *  by how badly the ally needs them (lifting a merc off Death's Door most), stuns and other bad statuses by their land chance */
export function fightScore(f: FightState, c: Choice): number {
  const p = c.preview;
  if (c.cmd.t === 'retreat') return -1e9;
  if (c.cmd.t === 'swap') return -2;
  if (c.cmd.t === 'pass') return -1;
  if (c.cmd.t !== 'ability' || !p) return 0;
  let v = 0;
  const dmg = p.dmgBy ?? (p.dmg && p.targets?.[0] ? { [p.targets[0]]: p.dmg } : {});
  for (const [id, r] of Object.entries(dmg)) {
    const t = f.units[id];
    if (!t || t.side === 'merc') continue;
    const life = t.hp + t.shield, e = avg(r);
    if (t.corpse) { v += 0.15 * Math.min(e, life); continue; }
    v += Math.min(e, life);
    const pKill = r[0] >= life ? 1 : r[1] >= life ? (r[1] - life + 1) / (r[1] - r[0] + 1) : 0;
    v += pKill * (6 + 0.25 * t.maxHp) * (t.mods?.includes('Crew') ? 2.5 : 1); // the boss rule says it: kill the crew to delay the shot
  }
  const allies = (p.targets ?? []).map(id => f.units[id]).filter((u): u is Unit => !!u && u.side === 'merc' && !u.dead);
  const needy = allies.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
  if (needy) {
    const share = needy.hp / Math.max(1, needy.maxHp), need = needy.deathsDoor ? 3 : share < 0.35 ? 1.8 : share < 0.7 ? 1 : 0.3;
    if (p.heal) v += avg(p.heal) * need + (needy.deathsDoor && p.heal[0] > 0 ? 12 + 6 * needy.injuries.length : 0);
    if (p.shield) v += avg(p.shield) * need * 0.7;
  }
  for (const l of p.land ?? []) {
    const t = f.units[l.unit];
    if (!t || t.side === 'merc' || t.corpse) continue;
    const loaded = !!t.intents?.some(it => it.big); // a stun cancels a shown big move
    v += (l.what === 'stun' ? (loaded ? 40 : 8) : 2) * l.pct;
  }
  return v;
}

/** a merc's turn: retreat when a merc would likely die and the fight isn't nearly won, else the best-valued choice */
export function fightPick(s: GameState, cs: Choice[]): Choice | undefined {
  const f = s.fight;
  if (!f) return autoPick(cs);
  const mercs = Object.values(f.units).filter(u => u.side === 'merc' && !u.dead);
  const foes = Object.values(f.units).filter(u => u.side === 'foe' && !u.dead && !u.corpse);
  const foeHp = foes.reduce((a, u) => a + u.hp + u.shield, 0), foeMax = foes.reduce((a, u) => a + u.maxHp, 0) || 1;
  const nearlyWon = foes.length <= 2 && foeHp / foeMax < 0.3;
  const retreat = cs.find(c => c.cmd.t === 'retreat');
  if (retreat && !nearlyWon && mercs.some(u => nearDeath(u))) return retreat;
  const rest = cs.filter(c => c.cmd.t !== 'retreat');
  if (rest.every(c => c.cmd.t === 'begin' || c.cmd.t === 'newFight')) return autoPick(rest);
  return rest.reduce((a, b) => (fightScore(f, b) > fightScore(f, a) ? b : a));
}

// ------------------------------------------------------------ campaign weeks

/** what the campaign policy remembers between picks: buildings visited this shop phase, actions taken on the open screen */
export interface AutoMem { week: number; phase: string; visited: string[]; onScreen: number; upgraded: boolean }
export const newMem = (): AutoMem => ({ week: 0, phase: '', visited: [], onScreen: 0, upgraded: false });

const SHOP_ROUTE = ['train', 'prestige', 'shop', 'hall', 'mine', 'forge', 'barracks', 'inf', 'tav', 'board', 'done']; // the Mine before the Forge: pull, buy, then forge (D-0216)
const hpShare = (u: Unit): number => u.hp / Math.max(1, u.maxHp);
const living = (k: Campaign): Unit[] => k.roster.filter(u => !u.dead);
const priceIn = (c: Choice): number => Number(/(\d+) gold/.exec(c.label)?.[1] ?? 0);

/** between nodes: retreat when a goer on Death's Door would face the next fight with too many injuries, or the squad is too worn */
export function shouldRetreat(goers: Unit[], next: string): boolean {
  const big = next === 'room' || next === 'boss';
  const hp = goers.reduce((a, u) => a + hpShare(u), 0) / Math.max(1, goers.length);
  const doomed = goers.some(u => u.deathsDoor && u.injuries.length >= 2);
  return doomed || (next !== 'check' && hp < (big ? 0.3 : 0.15));
}

const RISK_MAX = 0.9, TAVERN_AT = 55, GOLD_KEEP = 15, ROSTER_AIM = 8, BENCH = 2;

/** the squad a decent player sends: the most rested and least injured free mercs, avoiding Beneath me, then front-capable first */
export function squadFor(k: Campaign, q: Quest): Unit[] {
  const ok = living(k).filter(u => able(u) && !busy(k, u) && u.stress < 90 && !beneath(u.level, q.level)[0]); // a merc this close to 100 stays home
  const fit = ok.filter(u => u.injuries.length < 2), pool = fit.length >= q.size ? fit : ok; // two injuries: one Death's Door from the last
  const ranks = (u: Unit): number => { const fr = u.abilities.filter(a => u.equipped.includes(a.id)).flatMap(a => a.from); return fr.reduce((x, r) => x + r, 0) / Math.max(1, fr.length); };
  const order = (sq: Unit[]): Unit[] => sq.sort((a, b) => Number(actsFront(b)) - Number(actsFront(a)) || ranks(a) - ranks(b));
  const rested = (u: Unit): number => u.stress + 30 * u.injuries.length + 15 * Math.max(0, q.level - u.level) + (u.stress >= 75 ? 40 : 0);
  const strong = (u: Unit): number => -u.level * 20 + u.stress / 4 + 10 * u.injuries.length;
  const a = [...pool].sort((x, y) => rested(x) - rested(y)).slice(0, q.size), b = [...pool].sort((x, y) => strong(x) - strong(y)).slice(0, q.size);
  // the most rested squad, unless it is too weak for the quest and the strongest one isn't
  return order(a.length < q.size || questRisk(q, a) <= RISK_MAX || questRisk(q, b) > RISK_MAX ? a : b);
}

/** how far the quest sits above the squad: levels, stars, length, and the squad's wear (stress, injuries) */
export function questRisk(q: Quest, sq: Unit[]): number {
  const lv = sq.reduce((a, u) => a + u.level, 0) / sq.length, star = sq.reduce((a, u) => a + (u.star ?? 1), 0) / sq.length;
  const wear = sq.reduce((a, u) => a + u.stress / 200 + 0.15 * u.injuries.length, 0) / sq.length;
  return (q.level - lv) + (q.star - Math.max(1.5, star)) * 0.75 + ({ Short: 0, Medium: 0.3, Marathon: 1.2 } as Record<string, number>)[q.length]! + wear;
}

/** book the stay-at-homes: the Infirmary for the injured, the Tavern for the stressed (most in need first), keeping a little gold */
function bookHome(k: Campaign, cs: Choice[], squad: string[]): Choice | undefined {
  const home = living(k).filter(u => !squad.includes(u.id) && actionOf(k, u) === 'rest');
  const book = (action: 'infirmary' | 'tavern', who: Unit[]): Choice | undefined => {
    for (const u of who) {
      const c = cs.find(x => x.cmd.t === 'setAction' && x.cmd.action === action && x.cmd.merc === u.id);
      if (c && k.gold - priceIn(c) >= GOLD_KEEP) return c;
    }
    return undefined;
  };
  return book('infirmary', home.filter(u => u.injuries.length >= 2).sort((a, b) => b.injuries.length - a.injuries.length))
    ?? book('tavern', home.filter(u => u.stress >= 85).sort((a, b) => b.stress - a.stress))
    ?? book('infirmary', home.filter(u => u.injuries.length).sort((a, b) => b.injuries.length - a.injuries.length))
    ?? book('tavern', home.filter(u => u.stress >= TAVERN_AT).sort((a, b) => b.stress - a.stress));
}

/** a rough sensible player: take the richest quest the squad can handle, book the Infirmary and the Tavern for non-goers,
 *  retreat when a goer is near death, then level up, buy Prestige, hire to the beds, forge better kits, upgrade one building a week */
export function campaignPick(s: GameState, cs: Choice[], mem: AutoMem): Choice | undefined {
  if (!cs.length) return undefined;
  const by = (f: (c: Choice) => boolean): Choice | undefined => cs.find(f), id = (x: string): Choice | undefined => by(c => c.id === x);
  if (s.screen === 'fight' || !s.campaign) return fightPick(s, cs) ?? cs[0];
  const k = s.campaign;
  if (mem.week !== k.week || mem.phase !== k.phase) Object.assign(mem, newMem(), { week: k.week, phase: k.phase });
  switch (k.phase) {
    case 'week': {
      if (k.open) return id('back') ?? by(c => c.cmd.t === 'open' && c.cmd.place === null);
      let best: Choice | undefined, bestV = -Infinity;
      for (const c of cs) {
        if (c.cmd.t !== 'plan') continue;
        const q = findQuest(k, c.cmd.quest)!, sq = squadFor(k, q);
        if (sq.length < q.size) continue;
        const risk = questRisk(q, sq);
        if (risk > RISK_MAX) continue;
        const v = q.value * (q.deed ? 1.5 : 1) * (1 - 0.5 * Math.max(0, risk));
        if (v > bestV) { bestV = v; best = c; }
      }
      return best ?? bookHome(k, cs, []) ?? id('skip'); // a week off: the Tavern and the Infirmary still work
    }
    case 'prep': {
      const plan = k.plan!, q = findQuest(k, plan.quest!)!;
      if (plan.squad.length < q.size) {
        const want = squadFor(k, q).filter(u => !plan.squad.includes(u.id));
        const next = want[0] && by(c => c.cmd.t === 'squad' && c.cmd.op === 'add' && c.cmd.merc === want[0]!.id);
        return next ?? id('fill') ?? id('back');
      }
      return bookHome(k, cs, plan.squad) ?? id('go');
    }
    case 'quest': {
      const run = k.run!, goers = run.squad.map(g => k.roster.find(u => u.id === g)!).filter(u => u && !u.dead);
      const n = run.quest.nodes[run.at]!, kind = n.hidden && !run.revealed[run.at] ? 'fight' : n.kind;
      if (shouldRetreat(goers, kind)) return id('retreat');
      // the wounded step back: swap a hurt merc with a healthy one behind it when both still have an attack from the new rank
      const canFrom = (u: Unit, r: number): boolean => u.abilities.some(a => u.equipped.includes(a.id) && !!a.hit && a.from.includes(r as never));
      for (let i = 0; i + 1 < goers.length; i++) {
        const a = goers[i]!, b = goers[i + 1]!;
        if (hpShare(a) < 0.35 && hpShare(b) > 0.6 && canFrom(a, i + 2) && canFrom(b, i + 1)) { const c = id(`s${i + 1}${i + 2}`); if (c) return c; }
      }
      return id('go');
    }
    case 'result':
      return id('ok');
    case 'shop': {
      if (!k.open) {
        const next = SHOP_ROUTE.find(x => !mem.visited.includes(x) && id(x));
        if (!next) return id('done') ?? by(c => c.cmd.t === 'open' && c.cmd.place === 'Training Hall'); // D-0264: a level up owed blocks the week's end
        mem.visited.push(next); mem.onScreen = 0;
        return id(next);
      }
      if (++mem.onScreen > 40) return id('back');
      // gold kept for next week's Tavern seats (the most stressed mercs), before hires, tickets, forging and upgrades
      const pL = (L: number): number => P.camp.pUnit * (1 + P.camp.pSlope * (L - 1));
      const seats = P.base.slots + P.base.slotsPer * ((k.buildings.Tavern ?? 1) - 1);
      const tav = living(k).filter(u => u.stress >= TAVERN_AT + 10).sort((a, b) => b.stress - a.stress).slice(0, seats).reduce((a, u) => a + Math.round(P.base.calm * pL(u.level)), 0);
      const n = living(k).length, room = n < beds(k), short = shortHanded(k), spare = (c: Choice, keep: number): boolean => k.gold - priceIn(c) >= (short ? 0 : keep + tav);
      const act = by(c => c.cmd.t === 'levelUp' && c.cmd.stat === bestLevelStat(k.roster.find(u => u.id === (c.cmd as { merc: string }).merc)!)) // D-0252: the main skill's stat
        ?? by(c => c.cmd.t === 'levelUp')
        ?? by(c => c.cmd.t === 'prestige' && n >= squadSize(k.tier + 1) + BENCH) // a bench before bigger squads
        ?? by(c => c.cmd.t === 'pull' && (room || (k.tickets[c.cmd.ticket]?.kind === 'material')))
        ?? by(c => c.cmd.t === 'accept' && (k.pending?.find(p => p.id === (c.cmd as { pending: number }).pending)?.kind === 'material' || room))  // free (D-0270)
        ?? by(c => c.cmd.t === 'buy' && /recruit ticket ≥★ /.test(c.label) && n < Math.min(ROSTER_AIM, beds(k)) && !k.tickets.some(t => t.kind === 'recruit') && !(k.pending ?? []).some(p => p.kind === 'recruit') && spare(c, 30))
        ?? by(c => c.cmd.t === 'upgrade' && c.cmd.building === 'Barracks' && n >= beds(k) - 1 && n < ROSTER_AIM + 2 && spare(c, 0))
        ?? by(c => c.cmd.t === 'buy' && /material ticket/.test(c.label) && k.gold - priceIn(c) >= 150 && !(k.materials ?? []).length)
        ?? by(c => {
          if (c.cmd.t !== 'forge') return false;
          const made = Number(/into a Lv (\d+)/.exec(c.label)?.[1] ?? 0), worn = Number(/worn now Lv (\d+)/.exec(c.label)?.[1] ?? 0);
          return made > worn && spare(c, 20);
        })
        ?? by(c => c.cmd.t === 'upgrade' && !mem.upgraded && (c.cmd.building === 'Barracks' ? n >= beds(k) - 1 : true) && spare(c, 120));
      if (act?.cmd.t === 'upgrade') mem.upgraded = true;
      return act ?? id('back');
    }
  }
  return cs[0];
}
