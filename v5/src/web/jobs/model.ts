// The jobs module's reads (D-1198, E-0427 v6; D-1103 point 917): one model for the Jobs screen and the hold's Jobs layer. A building's
// group on the board, its one number, its seats (each a drop target of the existing assign / unassign drops, tray/drag.tsx and
// screens/jobdrag.ts), and where a held unit fits: each building's best legal seat with the work it adds, read off the drop plans
// (the board's own assign choice and its preview). Display only: nothing here is a rule; a seat the engine refuses keeps its words.

import type { BuildingState, GameState, Merc } from '../../engine/types';
import type { SkillName } from '../../engine/data/content';
import { JOBS, RESOURCE_GLYPH } from '../../engine/data';
import { GATHERERS, LESSON_BUILDINGS, activeNodes, activeSlots, buildingKey, jobOutput, sectorOf, starCap, trainedLevel, type BuildingKey } from '../../engine/index';
import { dropKey, type JobAt, type Plan } from '../screens/jobdrag';
import { unitById } from '../look';

export type Group = 'gather' | 'craft' | 'needs' | 'prestige' | 'company' | 'thralls';
/** The board's groups by function (E-0427 v3-v6, the designer: "group by function"), in order, with their plain labels. */
export const GROUPS: { key: Group; title: string; sub: string }[] = [
  { key: 'gather', title: 'Gathering', sub: 'raw goods' }, { key: 'craft', title: 'Crafting', sub: 'goods into better goods' },
  { key: 'needs', title: 'Needs', sub: 'what the company lives on' }, { key: 'prestige', title: 'Prestige', sub: '' },
  { key: 'company', title: 'Company', sub: '' }, { key: 'thralls', title: 'Thralls', sub: '' },
];
const GATHER = new Set<string>(GATHERERS);
export function groupOf(name: string, k: BuildingKey): Group {
  if (sectorOf(name) === 'thralls') return 'thralls';
  if (k.kind === 'goods') return GATHER.has(name) ? 'gather' : 'craft';
  if (k.kind === 'need' || k.kind === 'housing') return 'needs';
  if (k.kind === 'prestige') return 'prestige';
  return 'company';
}

/** The card's one number (E-0427 v4: work, a need, Prestige or rooms): its text, label (the tip's words), icon (the card shows it after the
 *  number, D-1103 point 1027: "just put it when yo hover over it"), and whether it is a red one. */
export function keyNumber(k: BuildingKey): { n: string; label: string; icon: string; bad: boolean; zero: boolean; none?: boolean } {
  const f1 = (x: number): string => (Math.round(x * 10) / 10).toFixed(1), G = RESOURCE_GLYPH;
  // D-1103 point 1050 (the designer: "arsenal has work there, which is a bug?" / "same withw arehouse"): a building with no worker Job shows
  // no work: the Warehouse, Arsenal and Reliquary their Effectiveness (×E, the engine's value), the rest nothing
  if (k.kind === 'prestige' && k.staffless) return { n: f1(k.value), label: '◆ Prestige', icon: G.prestige, bad: false, zero: !k.value }; // D-1103 point 1826: the Gate
  if (k.staffless) return k.icon !== G.work ? { n: `×${k.value.toFixed(2)}`, label: 'Effectiveness', icon: '✨', bad: false, zero: false } : { n: '', label: '', icon: '', bad: false, zero: true, none: true };
  if (k.kind === 'housing') return { n: `${k.value}/${k.cap ?? k.slots}`, label: k.icon === '⛓️' ? 'cells' : 'rooms', icon: k.icon === '⛓️' ? G.cell : G.room, bad: false, zero: !k.value };
  if (k.kind === 'need') return { n: f1(k.wp), label: k.serves ? `${k.need ?? 'need'} served` : `${k.need ?? 'need'} not served`, icon: G.morale, bad: !k.serves, zero: !k.wp };
  if (k.kind === 'prestige') return { n: f1(k.value), label: '◆ Prestige', icon: G.prestige, bad: false, zero: !k.value };
  return { n: f1(k.wp), label: 'work', icon: '🔨', bad: false, zero: !k.wp };
}

/** One seat: a worker in a Job's place, or a free usable place. Its drop target is the jobdrag one. */
export interface Seat { at: JobAt; job: number; unit?: Merc; skill: SkillName | null; level: number | null; capped: boolean }
/** A building's seats, Job by Job: its workers, then its free usable places (bought places whose upgrade is dark are left out). */
export function seatsOf(s: GameState, b: BuildingState): Seat[] {
  const out: Seat[] = [];
  b.jobs.forEach((js, k) => {
    if ((LESSON_BUILDINGS as readonly string[]).includes(b.name) && k === 0) return; // D-1103 point 1472: no Trainer seat
    const j = JOBS[b.name]?.[k], skill = (j?.skill ?? null) as SkillName | null;
    for (const id of js.workers) {
      const m = unitById(s, id), st = m && skill ? m.skills[skill] : undefined;
      out.push({ at: { building: b.name, job: k, unit: id }, job: k, unit: m, skill, level: m && skill ? trainedLevel(m, skill) : null, capped: !!st && st.level >= starCap(st.star) });
    }
    const free = Math.max(0, activeSlots(activeNodes(s, b), k, b.name) - js.workers.length);
    for (let i = 0; i < free; i++) out.push({ at: { building: b.name, job: k }, job: k, skill, level: null, capped: false });
  });
  return out;
}

/** Where a held unit goes in one building: its best legal seat, the work it adds there (less the worker it replaces) and the building's
 *  work after; `swap`: the worker it replaces. */
export interface Fit { building: string; at: JobAt; gain: number; wp: number | null; to: number | null; swap?: string; note?: string }
type Preview = { wp?: number; to?: number; level?: number };
/** Each building's best legal seat for `unit` (the drop plans of the held unit, tray/drag.tsx), best first. */
export function fitsOf(s: GameState, plans: Map<string, Plan> | null, unit: string): Fit[] {
  if (!plans) return [];
  const best = new Map<string, Fit>();
  for (const b of Object.values(s.base.buildings)) for (const seat of seatsOf(s, b)) {
    const p = plans.get(dropKey(seat.at));
    if (!p?.ok) continue;
    const a = p.steps.find(c => c.cmd.t === 'assign' && c.cmd.unit === unit), pv = (a?.preview ?? {}) as Preview;
    const lost = seat.at.unit ? jobOutput(s, seat.at.unit, b.name, seat.job) : 0;
    const f: Fit = { building: b.name, at: seat.at, gain: (pv.wp ?? 0) - lost, wp: pv.wp ?? null, to: pv.to ?? null, swap: seat.at.unit, note: p.note };
    const was = best.get(b.name);
    if (!was || f.gain > was.gain + 1e-9 || (Math.abs(f.gain - was.gain) < 1e-9 && was.swap && !f.swap)) best.set(b.name, f);
  }
  return [...best.values()].sort((a, z) => z.gain - a.gain);
}

/** The target a press on a card's body sends a held unit to: its best legal seat, else its first seat (so the refusal shows). */
export function cardTarget(s: GameState, b: BuildingState, fit: Fit | undefined): JobAt | null {
  return fit?.at ?? seatsOf(s, b)[0]?.at ?? null;
}

/** The buildings on the board: every built one with a Job. */
export const boardBuildings = (s: GameState): BuildingState[] => Object.values(s.base.buildings).filter(b => b.jobs.length > 0);
export const keyOf = (s: GameState, name: string): BuildingKey => buildingKey(s, name);
