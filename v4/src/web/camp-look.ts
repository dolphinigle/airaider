// Campaign presentation lookups: buildings, which choices belong to which building, sprite poses, check moments. No rules here.
import type { Choice, GameEvent, Quest, QuestRun, Unit } from '../engine/types';
import { FAMILIES } from '../engine/data/foes';
import { NODE_EMOJI, SKILL_EMOJI } from '../engine/text';
import { spriteKey, type Manifest } from './look';

export type Pose = 'idle' | 'attack' | 'hurt';
/** every placeholder sprite has three poses (D-0210): base, attacking, damaged */
export function poseUrl(m: Manifest | null, u: Unit, pose: Pose = 'idle'): string | null {
  const e = m?.[spriteKey(u)] as (Manifest[string] & { poses?: Record<string, string> }) | undefined;
  if (!e) return null;
  const file = pose === 'idle' ? e.file : e.poses?.[pose] ?? e.file;
  return `/sprites/${file}`;
}

export const stars = (n: number): string => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');

// ------------------------------------------------------------ buildings (base.md Buildings, D-0129)

export type BKey = 'board' | 'barracks' | 'recruit' | 'infirmary' | 'tavern' | 'merchant' | 'forge' | 'mine' | 'training' | 'prestige';
export interface BDef { key: BKey; name: string; icon: string; blurb: string; words: RegExp }
export const BUILDINGS: BDef[] = [
  { key: 'board', name: 'Notice Board', icon: '📜', blurb: 'Three quests a week and the reserve slot.', words: /^(plan|reserve|skipquest)\b|quest|board/ },
  { key: 'barracks', name: 'Barracks', icon: '🛏', blurb: 'The roster. Beds cap how many mercs the company keeps.', words: /barrack|bed|dismiss|equip|loadout/ },
  { key: 'recruit', name: 'Recruiting Hall', icon: '🎟', blurb: 'Spend a recruit ticket, meet the recruit, pay to hire.', words: /recruit|hire|pull|ticket/ },
  { key: 'infirmary', name: 'Infirmary', icon: '⚕', blurb: 'Treat one injury for gold and the merc’s week.', words: /infirm|treat|injur/ },
  { key: 'tavern', name: 'Tavern', icon: '🍺', blurb: 'A big stress drop for gold and the merc’s week.', words: /tavern|drink/ },
  { key: 'merchant', name: 'Merchant', icon: '🛒', blurb: 'Weekly stock: low-tier tickets and more.', words: /merchant|buy|sell|stock|wares/ },
  { key: 'forge', name: 'Forge', icon: '⚒', blurb: 'Forge a material into gear; upgrade gear.', words: /forge|gear|craft|upgrade|smith/ },
  { key: 'mine', name: 'Mine', icon: '⛏', blurb: 'Digs up low-tier material tickets every week.', words: /\bmine\b|dig/ },
  { key: 'training', name: 'Training Hall', icon: '⚔', blurb: 'Level ups, for gold. A level up takes no week.', words: /^levelup\b|level|train/ },
  { key: 'prestige', name: 'Company Prestige', icon: '🚩', blurb: 'The tier ladder: gold plus a deed.', words: /prestige|tier|deed/ },
];
const NAME_TO_KEY = new Map(BUILDINGS.map(b => [b.name.toLowerCase(), b.key]));
NAME_TO_KEY.set('prestige', 'prestige');

/** which building a choice belongs to: a command field naming a building, else its group and command tag; null = a plain order */
export function buildingOf(c: Choice): BKey | null {
  for (const v of Object.values(c.cmd)) if (typeof v === 'string' && NAME_TO_KEY.has(v.toLowerCase())) return NAME_TO_KEY.get(v.toLowerCase())!;
  const hay = `${c.cmd.t} ${c.group ?? ''}`.toLowerCase();
  for (const b of BUILDINGS) if (b.words.test(hay)) return b.key;
  return null;
}
export const BUILDING_FOR_GROUP = (cs: Choice[]): Record<BKey, Choice[]> => {
  const out = Object.fromEntries(BUILDINGS.map(b => [b.key, [] as Choice[]])) as Record<BKey, Choice[]>;
  for (const c of cs) { const k = buildingOf(c); if (k) out[k].push(c); }
  return out;
};

// ------------------------------------------------------------ quests

export function familyDefense(f: string): { weak: string[]; resist: string[]; twist: string } {
  const d = FAMILIES[f]?.defense ?? {};
  return {
    weak: Object.entries(d).filter(([, v]) => (v ?? 0) < 0).map(([k]) => k),
    resist: Object.entries(d).filter(([, v]) => (v ?? 0) > 0).map(([k]) => k),
    twist: FAMILIES[f]?.twist ?? '',
  };
}

export interface NodeView { icon: string; name: string; hidden: boolean; done: boolean; now: boolean; ticket: boolean; gold: number }
/** the node line as the card shows it: ??? stays hidden unless revealed or passed; a check shows its skill icon */
export function nodeViews(q: Quest, run?: QuestRun | null): NodeView[] {
  return q.nodes.map((n, i) => {
    const hidden = n.hidden && !(run && (run.revealed[i] || i < run.at));
    const icon = hidden ? NODE_EMOJI.hidden : n.kind === 'check' ? SKILL_EMOJI[n.check!.skill] ?? NODE_EMOJI.check : NODE_EMOJI[n.kind];
    const name = hidden ? '???' : n.kind === 'check' ? n.check!.skill : n.kind === 'fight' ? 'Fight' : n.kind === 'room' ? 'Room' : 'Boss';
    return { icon, name, hidden, done: !!run && i < run.at, now: !!run && i === run.at, ticket: n.ticket != null && !hidden, gold: n.gold };
  });
}

// ------------------------------------------------------------ the check moment

export interface CheckMoment { id: number; skill: string; line: string; merc: string; coins: number; heads: number; need: number; pct: number; pass: boolean; result: string; tag: string }

/** a check node's resolution from its events.
 *  Stopgap: the engine emits a check as `info` lines only (no structured check event yet), so the coin row is read from the
 *  line the engine prints for it; a future `{ t: 'check', merc, skill, coins, heads, need, pct, pass }` event is used first. */
export function checkFromEvents(events: GameEvent[], skill: string, id: number): CheckMoment | null {
  const ev = events.find(e => (e as { t: string }).t === 'check') as unknown as { merc?: string; unit?: string; skill: string; coins: number; heads: number; need: number; pct: number; pass: boolean; text?: string } | undefined;
  const infos = events.filter((e): e is Extract<GameEvent, { t: 'info' }> => e.t === 'info').map(e => e.text);
  const flipAt = infos.findIndex(t => /\bflips [●○]+ \d+\/\d+, needs \d+/.test(t));
  const resLine = infos.slice(Math.max(0, flipAt)).find(t => /^\s*[✔✘]/.test(t)) ?? '';
  const split = (t: string): [string, string] => { const s = t.trim().replace(/^[✔✘]\s*/, ''); const i = s.search(/\s{3,}/); return i > 0 ? [s.slice(0, i), s.slice(i).trim()] : [s, '']; };
  const [result, tag] = split(resLine);
  const head = flipAt > 0 ? infos[flipAt - 1]!.split(/\s{3,}/)[0]!.trim() : '';
  if (ev) return { id, skill: ev.skill, line: head, merc: ev.merc ?? ev.unit ?? '', coins: ev.coins, heads: ev.heads, need: ev.need, pct: ev.pct > 1 ? ev.pct / 100 : ev.pct, pass: ev.pass, result, tag };
  if (flipAt < 0) return null;
  const m = /^\s*(.+?) flips ([●○]+) (\d+)\/(\d+), needs (\d+) \((\d+)%\)/.exec(infos[flipAt]!);
  if (!m) return null;
  return { id, skill, line: head, merc: m[1]!, coins: Number(m[4]), heads: Number(m[3]), need: Number(m[5]), pct: Number(m[6]) / 100, pass: resLine.trim().startsWith('✔'), result, tag };
}
