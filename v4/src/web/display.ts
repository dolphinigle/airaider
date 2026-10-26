// What the battlefield shows while events play. Built from engine state, then patched from event fields only
// (amounts, flags, ranks the engine reports); snapped back to the real state when playback ends. No rules here.
import type { FightState, GameEvent, Side, StatusKey, Unit } from '../engine/types';

export interface Chip { key: string; status: StatusKey; plus: boolean; count: string; born: number; turns?: number } // turns: a stack's turns left (its longest instance)
export interface DUnit { hp: number; maxHp: number; shield: number; stress: number; dd: boolean; dead: boolean; corpse: boolean; gone: boolean; injuries: number; chips: Chip[] }
export interface Display {
  units: Record<string, DUnit>;
  lines: Record<Side, string[]>; // unique ids, front first
  acting: string | null;
  order: string[];               // who still acts this round, acting first
  round: number;
}

const uniq = (ids: string[]): string[] => [...new Set(ids)];

export function chipsOf(u: Unit): Chip[] {
  const out: Chip[] = [];
  for (const t of u.tokens) out.push({ key: t.kind + (t.plus ? '+' : ''), status: t.kind, plus: t.plus, count: t.copies > 1 ? String(t.copies) : '', born: 0 });
  for (const s of u.states) out.push({ key: s.kind, status: s.kind, plus: false, count: `${s.turns}t`, born: 0 });
  const by = new Map<string, number>(), turns = new Map<string, number>();
  for (const s of u.stacks) {
    by.set(s.kind, (by.get(s.kind) ?? 0) + s.potency); // what it does each tick (each instance its potency, then count −1)
    if (s.count != null) turns.set(s.kind, Math.max(turns.get(s.kind) ?? 0, s.count));
  }
  for (const [k, n] of by) out.push({ key: k, status: k as StatusKey, plus: false, count: String(n), born: 0, ...(turns.has(k) ? { turns: turns.get(k)! } : {}) });
  return out;
}

export function dUnit(u: Unit): DUnit {
  return { hp: u.hp, maxHp: u.maxHp, shield: u.shield, stress: u.stress, dd: u.deathsDoor, dead: u.dead && !u.corpse, corpse: u.corpse, gone: false, injuries: u.injuries.length, chips: chipsOf(u) };
}

export function fromFight(f: FightState): Display {
  const units: Record<string, DUnit> = {};
  for (const u of Object.values(f.units)) units[u.id] = dUnit(u);
  const order = uniq([...(f.acting ? [f.acting] : []), ...f.queue]).filter(id => !f.units[id]?.dead && !f.units[id]?.corpse);
  return { units, lines: { merc: uniq(f.lines.merc), foe: uniq(f.lines.foe) }, acting: f.acting, order, round: f.round };
}

/** a fresh fight whose opening events already ran: wind HP and shields back so the opening plays out */
export function rewind(d: Display, events: GameEvent[]): Display {
  const n = structuredClone(d);
  for (const e of [...events].reverse()) {
    const u = 'unit' in e && e.unit ? n.units[e.unit] : undefined;
    if (!u) continue;
    if (e.t === 'damage') { u.hp = Math.min(u.maxHp, u.hp + e.amount - e.absorbed); u.shield += e.absorbed; }
    else if (e.t === 'heal') u.hp = Math.max(0, u.hp - e.amount);
    else if (e.t === 'shield') u.shield = Math.max(0, u.shield - e.amount);
    else if (e.t === 'death') { u.dead = false; u.corpse = false; }
  }
  return n;
}

let born = 1;
const STATES = new Set<string>(['riposte', 'taunt', 'stealth', 'leech', 'steeled', 'frostguard', 'vengeful', 'guarded', 'marked', 'dread']);
const STACKS = new Set<string>(['bleed', 'poison', 'burn', 'chilled', 'shocked', 'regen']);

/** patch the display from one event's fields */
export function applyEvent(d0: Display, e: GameEvent, f: FightState): Display {
  const d: Display = { ...d0, units: { ...d0.units }, lines: { merc: [...d0.lines.merc], foe: [...d0.lines.foe] } };
  const touch = (id: string): DUnit | undefined => {
    let u = d.units[id];
    if (!u) { const src = f.units[id]; if (!src) return undefined; u = dUnit(src); }
    u = { ...u, chips: [...u.chips] };
    d.units[id] = u;
    return u;
  };
  // the fallen fade where they stood; the line closes up when the next turn starts (the engine already closed it)
  if (e.t === 'turn' || e.t === 'round' || e.t === 'fightEnd') {
    for (const side of ['merc', 'foe'] as const) d.lines[side] = d.lines[side].filter(id => !(d.units[id]?.dead || d.units[id]?.gone));
  }
  switch (e.t) {
    case 'round': d.round = e.round; break;
    case 'turnOrder': d.order = e.order.filter(id => f.units[id] && !d.units[id]?.dead); break;
    case 'turn': {
      d.acting = e.unit;
      const i = d.order.indexOf(e.unit);
      d.order = i >= 0 ? d.order.slice(i) : [e.unit, ...d.order];
      break;
    }
    case 'damage': {
      const u = touch(e.unit); if (!u) break;
      u.shield = Math.max(0, u.shield - e.absorbed);
      u.hp = Math.max(0, u.hp - (e.amount - e.absorbed));
      break;
    }
    case 'heal': { const u = touch(e.unit); if (u) u.hp = Math.min(u.maxHp, u.hp + e.amount); if (u && e.amount > 0) u.dd = false; break; }
    case 'shield': { const u = touch(e.unit); if (u) u.shield += e.amount; break; }
    case 'stress': { const u = touch(e.unit); if (u) u.stress = e.total; break; }
    case 'deathsDoor': { const u = touch(e.unit); if (u) { u.dd = true; u.hp = 0; } break; }
    case 'injury': { const u = touch(e.unit); if (u) u.injuries = e.count; break; }
    case 'death': {
      const u = touch(e.unit); if (!u) break;
      u.dead = true; u.dd = false; u.hp = 0; u.shield = 0; u.chips = [];
      d.order = d.order.filter(id => id !== e.unit);
      break;
    }
    case 'corpse': {
      const u = touch(e.unit); if (!u) break;
      if (e.gone) { u.corpse = false; u.gone = true; }
      else { u.dead = false; u.corpse = true; u.hp = f.units[e.unit]?.corpse ? f.units[e.unit]!.hp : Math.max(1, Math.ceil(u.maxHp / 4)); }
      break;
    }
    case 'status': {
      const u = touch(e.unit); if (!u) break;
      const key = e.status + (e.plus ? '+' : '');
      const i = u.chips.findIndex(c => c.key === key || c.status === e.status);
      if (e.change === 'gained') {
        const prev = i >= 0 ? u.chips[i]! : null;
        let count = prev?.count ?? '';
        if (STATES.has(e.status)) count = e.n != null ? `${e.n}t` : count;
        else if (STACKS.has(e.status) && e.potency != null) count = String((Number(prev?.count) || 0) + e.potency);
        else count = String((Number(prev?.count) || (prev ? 1 : 0)) + (e.n ?? 1));
        if (count === '1') count = '';
        const t = STACKS.has(e.status) && e.n != null && e.status !== 'shocked' ? Math.max(prev?.turns ?? 0, e.n) : prev?.turns;
        const chip: Chip = { key, status: e.status, plus: !!e.plus, count, born: born++, ...(t != null ? { turns: t } : {}) };
        if (i >= 0) u.chips[i] = chip; else u.chips.push(chip);
      } else if (e.change === 'spent' && e.n != null && e.n > 0 && i >= 0) {
        u.chips[i] = { ...u.chips[i]!, count: e.n > 1 ? String(e.n) : '' };
      } else if (e.change !== 'resisted' && e.change !== 'warded' && i >= 0) {
        u.chips.splice(i, 1);
      }
      break;
    }
    case 'tick': {
      const u = touch(e.unit); if (!u) break;
      const i = u.chips.findIndex(c => c.status === e.status);
      if (i >= 0) { const c = u.chips[i]!; u.chips[i] = { ...c, born: born++, ...(c.turns != null ? { turns: Math.max(0, c.turns - 1) } : {}) }; } // the per-tick number holds; the real state snaps back after playback
      break;
    }
    case 'move': {
      const side = f.units[e.unit]?.side; if (!side) break;
      const ids = d.lines[side], i = ids.indexOf(e.unit);
      if (i < 0) break;
      ids.splice(i, 1);
      ids.splice(Math.max(0, Math.min(ids.length, i + (e.to - e.from))), 0, e.unit);
      break;
    }
    case 'swap': {
      const side = f.units[e.a]?.side; if (!side) break;
      const ids = d.lines[side], i = ids.indexOf(e.a), j = ids.indexOf(e.b);
      if (i >= 0 && j >= 0) { ids[i] = e.b; ids[j] = e.a; }
      break;
    }
    case 'summon': {
      const src = f.units[e.unit]; if (!src) break;
      d.units[e.unit] = dUnit(src);
      if (!d.lines[src.side].includes(e.unit)) d.lines[src.side].push(e.unit);
      break;
    }
    default: break;
  }
  return d;
}

/** rank span of each unit on a line: [first, last] (size-2 bodies take two) */
export function rankSpans(ids: string[], f: FightState): Record<string, [number, number]> {
  const out: Record<string, [number, number]> = {};
  let r = 1;
  for (const id of ids) { const s = f.units[id]?.size ?? 1; out[id] = [r, r + s - 1]; r += s; }
  return out;
}
