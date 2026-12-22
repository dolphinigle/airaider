// Milestones belong to the unit. The AI supplies only the nickname, and the player chooses which one to wear. D-1103 point 1284 (the
// designer: "epithet should not be changeable but instead a merc has a LIST of obtained epiteht they can switch between" / "by default
// they use their first epithet, if any"): no rename; an award takes a word from the epithet pool by the deed it was earned for at once (the
// offline game's word; keyed by the deed: the skill or twenty years' service), and the week's report call names it once in its place.
import { remember, memoryText } from '../chronicle';
import POOL from '../data/pools/epithets.json';
import { P } from '../params';
import type { Command, EarnedEpithet, EpithetNaming, GameEvent, GameState, Merc } from '../types';
import { allUnits, err, hash, info } from '../util';

const EPITHETS = POOL as Record<string, string[]>;

/** the epithet pool's key for an earned title: the skill it was earned in ("star-Cooking", "reached Cooking level 10"), or "service" */
const deedKey = (t: { id: string; why: string }): string =>
  t.id === 'service' ? 'service' : t.id.startsWith('star-') ? t.id.slice(5) : /^reached (.+) level \d+$/.exec(t.why)?.[1] ?? '';

/** an untaken word from the pool of the deed it was earned for (else every deed's), by hash of the seed, unit and milestone; '' with none */
export function pooledEpithet(s: GameState, m: Merc, t: { id: string; why: string }): string {
  const own = EPITHETS[deedKey(t)] ?? [], xs = own.length ? own : Object.values(EPITHETS).flat();
  const taken = new Set([...allUnits(s), ...(s.roster.pens ?? []), ...s.roster.met].flatMap(u => earnedEpithets(u).map(e => e.word.toLowerCase())));
  for (let i = 0; i < Math.min(xs.length, 50); i++) {
    const w = xs[hash(`${s.seed}:${m.id}:${t.id}:epithet:${i}`) % xs.length]!;
    if (!taken.has(w.toLowerCase())) return w;
  }
  return '';
}

export function earnedEpithets(m: Merc): EarnedEpithet[] {
  if (m.epithets) return m.epithets;
  if (!m.epithet) return [];
  const skill = /^(.+) reached 5★$/.exec(m.epithet.why)?.[1];
  const id = skill ? `star-${skill}` : m.epithet.why.endsWith(' reached level 10') ? 'level-10' : 'legacy';
  return [{ ...m.epithet, id }];
}

export function displayedEpithet(m: Merc): EarnedEpithet | undefined {
  const titles = earnedEpithets(m);
  return titles.find(t => t.id === m.displayedEpithet) ?? titles[0];
}

export function withEpithet(m: Merc): string {
  const word = displayedEpithet(m)?.word;
  if (!word) return m.name;
  const i = m.name.indexOf(' '); // D-1103 point 1003 (the designer: 'Blidger "Rownapelt" Stonehand'): the epithet in quotes after the first name
  return i < 0 ? `${m.name} "${word}"` : `${m.name.slice(0, i)} "${word}"${m.name.slice(i)}`;
}

/** Capture the first skill at the instant it levels, including when the award must wait. */
export function recordSkillMilestone(m: Merc, skill: string, level: number): void {
  if (!P.epithets.levels.includes(level) || !(skill in m.skills)) return;
  if (!m.firstSkillAt?.[level]) m.firstSkillAt = { ...m.firstSkillAt, [level]: skill };
}

interface Milestone { id: string; why: string; feat: string; rarity: number }

function milestones(m: Merc, week: number, owned: EarnedEpithet[]): Milestone[] {
  const found: Milestone[] = [];
  const skills = Object.entries(m.skills);
  for (const level of P.epithets.levels) {
    // A hire or an existing company can already meet a threshold at its first check.
    let skill = m.firstSkillAt?.[level];
    if (!skill) {
      skill = skills.find(([, v]) => v && v.level >= level)?.[0];
      if (!skill) continue;
      recordSkillMilestone(m, skill, level);
    }
    // Announce the earlier level first if both titles have been waiting.
    if (found.length || owned.some(t => t.id === `level-${level}`)) continue;
    const top = level >= 20; // point 1450: the level-20 title is the mastery one (the only one now; a level-10 title earned before stays)
    found.push({ id: `level-${level}`, why: `reached ${skill} level ${level}`, feat: `${top ? 'mastered' : 'became accomplished at'} ${skill}`, rarity: top ? 8 : 4 });
  }
  for (const [skill, v] of skills) {
    if (v && v.star >= P.epithets.stars) found.push({ id: `star-${skill}`, why: `has ${P.epithets.stars}★ ${skill}`, feat: `has a legendary gift for ${skill}`, rarity: 6 });
  }
  if (week - m.joined >= P.epithets.serviceYears * P.calendar.yearWeeks) {
    found.push({ id: 'service', why: `served ${P.epithets.serviceYears} years with the company`, feat: 'served the company for twenty years', rarity: 8 });
  }
  return found;
}

export function epithetWeek(s: GameState): { naming: EpithetNaming; line: string } | undefined {
  let best: { m: Merc; feat: Milestone } | undefined;
  for (const m of allUnits(s)) {
    const owned = earnedEpithets(m);
    if (owned.some(e => e.week === s.week)) return;
    const feats = milestones(m, s.week, owned);
    if (s.week - m.joined < P.epithets.minWeeks) continue;
    for (const feat of feats) {
      if (owned.some(e => e.id === feat.id)) continue;
      if (!best || feat.rarity > best.feat.rarity || (feat.rarity === best.feat.rarity && m.joined < best.m.joined)) best = { m, feat };
    }
  }
  if (!best) return;
  const { m, feat } = best;
  const word = pooledEpithet(s, m, feat);
  m.epithets = [...earnedEpithets(m), { id: feat.id, why: feat.why, word, week: s.week, rarity: feat.rarity, ...(word ? { pooled: true } : {}) }];
  delete m.epithet;
  const memory = remember(s, { kind: 'epithet', people: [{ id: m.id, role: 'who' }], about: { ref: feat.id, ...(word ? { name: word } : {}) }, line: feat.why, rarity: feat.rarity });
  const detail = m.backstory || // D-1103 point 1039: m.lore is now the image generation instructions, not a story line
     m.persona || m.traits.find(t => t.kind === 'background')?.name || '';
  const naming = { unit: m.id, milestone: feat.id, name: m.name, feat: feat.feat, detail };
  return { naming, line: memoryText(s, memory) };
}

/** Update the earned title wherever the award is shown. Chronicle entries are shared by step's input and output. */
export function nameEpithet(s: GameState, m: Merc, id: string, name: string): boolean {
  const titles = earnedEpithets(m), title = titles.find(t => t.id === id);
  if (!title) return false;
  const living = [...allUnits(s), ...(s.roster.pens ?? []), ...s.roster.met];
  const taken = living.some(u => earnedEpithets(u).some(t => (u.id !== m.id || t.id !== id) && t.word.toLowerCase() === name.toLowerCase()));
  if (taken) return false;
  title.word = name;
  delete title.pooled;
  m.epithets = titles;
  delete m.epithet;
  const log = s.chronicle ?? [];
  const index = log.findIndex(e => e.kind === 'epithet' && e.week === title.week && e.people.some(p => p.id === m.id));
  const entry = log[index];
  if (!entry) return true;
  log[index] = { ...entry, about: { ...entry.about, name } };
  const report = s.report;
  if (report?.epithet?.unit !== m.id || report.epithet.milestone !== id || !report.company?.length) return true;
  // The award is the final company notice. A player may also have renamed the unit since it was announced.
  const last = report.company.length - 1, previous = report.company[last];
  const updated = memoryText(s, log[index]);
  report.company[last] = updated;
  for (const fact of report.topics?.company ?? []) if (fact.text === previous) fact.text = updated;
  return true;
}

export function editEpithet(_s: GameState, m: Merc, cmd: Extract<Command, { t: 'epithet' }>, ev: GameEvent[]): void {
  const title = earnedEpithets(m).find(t => t.id === cmd.milestone);
  if (!title) return err(ev, 'Choose an earned epithet.');
  m.displayedEpithet = title.id;
  return info(ev, `Displaying the epithet for ${title.why}.`);
}
