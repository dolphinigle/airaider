// Roster (D-0320; ui-language.md): a portrait-card grid in tabs (Mercs, Thralls, the Captives link to the pens when listed, else a
// count chip), sorted by an icon Tab (view only). Each card: the face (its open choice), star row, level, ⚔ Power and 🙂 Morale now → after (D-0542), an HP bar, a
// Morale (a thrall's Terror) bar with the next level's need as its tick and this week's projection as its ghost, an XP bar that
// turns into a glowing ⤒ when the level-up choice is listed (a 🔒 with the Morale it waits on when the bar is full and Morale is
// short), status Badges (away, injuries, hunger and thirst, red when leaving, level above what Morale supports, no Job) and its Job
// as the building's small art. Hover shows the battle abilities and the two best skills as icon chips. The fallen sit in a Drawer.
// Numbers are the engine's (power, maxHp, levelGate's XP bar, gate and projection, hungerStatus, jobOf, awayIds).

import { useState } from 'react';
import type { Choice, GameState, Merc } from '../../engine/types';
import { ABILITY_WORDS, JOBS, isWorkSkill } from '../../engine/data';
import { P, awayIds, bestSkill, fighterView, controlView, hungerStatus, improvisedText, injuryLabel, jobOf, levelGate, lockText, maxHp, power, skillAttrText, styleText, trainedLevel, unitStar, xpBar } from '../../engine/index';
import { SKILL_ICON, classIcon, buildingImg, findChoice, initials } from '../look';
import { SkillStars } from '../icons';
import { Chip, Drawer, Gauge, MoraleArrow, PortraitCard, ScreenHead, Tabs, num, tip, type BadgeSpec } from '../kit';
import { Rest } from './parts';
import type { ScreenProps } from './props';
import './roster.css';
import { SkillIcon } from '../SkillIcon';

type Send = ScreenProps['send'];
type Key = 'level' | 'power' | 'morale' | 'star' | 'name';
type Side = 'mercs' | 'thralls' | 'captives';

/** A merc's best work skills: by star, then trained level (show only). */
export const bestWork = (m: Merc, n = 2): string[] =>
  Object.entries(m.skills).filter(([k]) => isWorkSkill(k)).sort((a, b) => b[1]!.star - a[1]!.star || b[1]!.level - a[1]!.level).slice(0, n).map(([k]) => k);

/** The building's art at its current step; its initial while the file is missing. */
function JobArt({ name, tier }: { name: string; tier: number }) {
  const src = buildingImg(name, tier), [bad, setBad] = useState('');
  return bad === src ? <span className="ro-jini" aria-hidden="true">{name[0]}</span> : <img src={src} alt="" draggable={false} onError={() => setBad(src)} />;
}

/** The status badges, most urgent first (the card shows two, then `+`). */
function badgesOf(s: GameState, m: Merc, away: boolean, frozen: string): BadgeSpec[] {
  const bs: BadgeSpec[] = [];
  if (away) bs.push({ kind: 'away', tip: ['Away', 'on the quest or on loan this week'] });
  if (m.injuries.length) bs.push({ kind: 'hurt', n: m.injuries.length, tip: ['Injuries', ...m.injuries.map(injuryLabel)] });
  for (const h of hungerStatus(m)) {
    const word = h.need === 'Food' ? 'Hungry' : 'Thirsty';
    bs.push({ kind: `${h.need === 'Food' ? 'hungry' : 'thirsty'}${h.leaving ? 'Leaving' : ''}` as const, n: h.streak, tip: [`${word}${h.leaving ? ', leaving' : ''} ${h.streak}/${P.food.leaveAt}`, h.text] });
  }
  if (frozen) bs.push({ kind: 'warn', tip: ['Level above Morale', frozen] });
  if (!away && !jobOf(s, m.id)) bs.push({ kind: 'idle', tip: ['No Job', 'idle at home this week'] });
  return bs;
}

/** The hover card: the class and its move (D-0631: a merc with no combat skill: its improvised attack, on the skill it uses) and the two best work skills. */
function Peek({ s, m }: { s: GameState; m: Merc }) {
  const ab = fighterView(s, m).ab; // D-1149: the ability's numbers in the tip (the merc card shows them in full)
  const nums = `${ab.hitText} · ${ab.dpsText} on one foe · ${ab.typeText}`, mods = ab.mods.map(x => `${x.name}: ${x.text}`);
  return (
    <span className="ro-peek" aria-hidden="true">
      <span className="ro-prow">
        {m.battle.map(b => <Chip key={b.skill} size="sm" icon={<SkillIcon skill={b.skill} />} n={trainedLevel(m, b.skill)} tip={[`${b.skill}: ${b.name}`, `${m.skills[b.skill]?.star ?? 0}★ · ${ABILITY_WORDS[b.ability] ?? ''}`, nums, ...mods, skillAttrText(b.skill), styleText(m)]} />)}
        {!m.battle.length && m.improvised && <Chip size="sm" icon={<SkillIcon skill={bestSkill(m)} />} n={trainedLevel(m, bestSkill(m))} text="improvised"
          tip={[`${m.improvised.skill}: ${m.improvised.name}`, `${ABILITY_WORDS[m.improvised.ability] ?? ''}`, nums, ...mods, `Improvised with ${bestSkill(m)}: ${improvisedText()}`]} />}
      </span>
      <span className="ro-prow">
        {bestWork(m).map(k => {
          const sk = k as Parameters<typeof trainedLevel>[1];
          return <Chip key={k} size="sm" icon={<SkillIcon skill={k} />} n={trainedLevel(m, sk)} tip={[k, `${m.skills[sk]?.star ?? 0}★ · ${skillAttrText(sk)}`]} />;
        })}
      </span>
    </span>
  );
}

/** One unit's card. */
function Card({ s, m, away, cs, send }: { s: GameState; m: Merc; away: boolean; cs: Choice[]; send: Send }) {
  const open = findChoice(cs, 'open', c => c.screen === 'merc' && c.id === m.id);
  const g = levelGate(s, m), xp = g.xp, mx = maxHp(m), job = jobOf(s, m.id);
  const stat = g.stat === 'Morale' ? '🙂' : '⛓';
  const held = xp.full && g.need != null && g.blockedBy === 'morale' && !xp.frozen;
  const jobName = job && (JOBS[job.building]?.length ?? 0) > 1 ? JOBS[job.building]?.[job.job]?.name : null;
  return (
    <div className="ro-card" data-testid="roster-card" data-unit={m.id}>
      <PortraitCard m={m} size="md" stars dim={away} badges={badgesOf(s, m, away, xp.frozen ? xp.why : '')} bars={{ hp: { hp: m.hp, max: mx }, [g.stat === 'Morale' ? 'morale' : 'terror']: g }}
        keyNumber={<span className="ro-key">{!m.thrall && <Chip size="sm" icon="⚔" n={power(s, m)} tip={['⚔ Power', 'abilities × damage × speed × HP']} />}
          <Chip size="sm" icon={stat} tone={m.thrall ? 'terror' : 'morale'} n={<MoraleArrow now={g.morale} after={g.projected} />}
            tip={[g.stat, `now ${num(g.morale)} → ${num(g.projected)} after this week`, ...(g.ahead.length ? g.ahead.map(a => `Lv ${a.level} needs ${a.need != null ? num(a.need) : '(out of reach)'}`) : ['top level'])]} /></span>}
        c={open} send={send} tip={[]} />
      <SkillStars m={m} max={4} />
      <span className="ro-foot">
        {job && <span className="ro-job" {...tip([job.building, jobName])}><JobArt name={job.building} tier={s.base.buildings[job.building]?.tier ?? 1} /></span>}
        <span className="ro-xp">{held
            ? <Chip size="sm" icon="🔒" n={`${num(g.morale)}/${num(g.need!)}`} tone="warn"
              tip={[`${stat} Lv ${m.level + 1} waits on ${g.stat}`, `needs ${num(g.need!)}, has ${num(g.morale)}`, `after this week ${num(g.projected)}`]} />
            : <Gauge size="sm" tone="xp" value={xp.need == null ? 1 : xp.xp} max={xp.need ?? 1}
              tip={['XP', xp.need == null ? 'top level' : `${num(xp.xp)} of ${num(xp.need)}`, xp.why || null]} />}</span>
 {lockText(s, m.id) && <span className="note small" data-testid="roster-lock">🔒 {lockText(s, m.id)}</span>}
      </span>
      <Peek s={s} m={m} />
    </div>
  );
}

const CAUSE: Record<string, { icon: string; word: string }> = {
  injury: { icon: '🪦', word: 'died' }, dismissed: { icon: '🚪', word: 'dismissed' }, hunger: { icon: '🚪', word: 'left: Food short' }, thirst: { icon: '🚪', word: 'left: Drink short' }, sold: { icon: '🪙', word: 'sold' },
};

export function Roster({ s, cs, send }: ScreenProps) {
  const [key, setKey] = useState<Key>('level');
  const [side, setSide] = useState<Side>('mercs');
  const [fallen, setFallen] = useState(false);
  const ro = s.roster, away = new Set(awayIds(s));
  const pens = findChoice(cs, 'open', c => c.screen === 'pens'), held = ro.pens?.length ?? 0;
  const chronicle = findChoice(cs, 'open', c => c.screen === 'chronicle'); // D-1121
  const val = (m: Merc): number | string => (key === 'name' ? m.name : key === 'level' ? m.level * 1000 + xpBar(m).xp : key === 'power' ? (m.thrall ? -1 : power(s, m)) : key === 'morale' ? m.morale : unitStar(m));
  const sort = (xs: Merc[]): Merc[] => [...xs].sort((a, b) => { const x = val(a), y = val(b); return typeof x === 'string' ? x.localeCompare(String(y)) : (y as number) - x; });
  // D-1103 point 771 (the designer: "add a thrall menu under roster ... if so just captive menu"): the captives are a Roster tab of their own,
  // the pens' and the met ones waiting on the Unknowns screen
  const caps = [...(ro.pens ?? []), ...ro.met.filter(m => m.captive)], waiting = ro.met.filter(m => m.captive).length;
  const shown = side === 'thralls' && ro.thralls.length ? ro.thralls : side === 'captives' && caps.length ? caps : ro.mercs;
  const units = [
    { key: 'mercs', icon: '🧑', label: 'Mercs', count: ro.mercs.length },
    ...(ro.thralls.length ? [{ key: 'thralls', icon: '⛓', label: 'Thralls', count: ro.thralls.length }] : []),
    ...(caps.length || pens ? [{ key: 'captives', icon: '🔒', label: 'Captives', count: caps.length, tip: ['Captives', `${held} in the pens${waiting ? `, ${waiting} waiting on the Unknowns screen` : ''}`] }] : []),
  ];
  const sorts = [
    { key: 'level', icon: '⤒', tip: ['Sort by level'] }, { key: 'power', icon: '⚔', tip: ['Sort by Power'] }, { key: 'morale', icon: '🙂', tip: ['Sort by Morale'] },
    { key: 'star', icon: '★', tip: ['Sort by stars'] }, { key: 'name', icon: 'A–Z', tip: ['Sort by name'] },
  ];
  return (
    <section className="screen roster" data-testid="roster">
      <ScreenHead title="Roster" cs={cs} send={send} right={<Tabs items={sorts} value={key} onChange={k => setKey(k as Key)} />} />
      <div className="ro-bar">
        <Tabs items={units} value={shown === ro.thralls ? 'thralls' : shown === caps ? 'captives' : 'mercs'} onChange={k => setSide(k as Side)} />
        {shown === caps && pens && <button type="button" className="ro-fbtn" data-testid="roster-pens" onClick={() => send(pens)}>⛓ The pens ▸</button>}
        {ro.fallen.length > 0 && <button type="button" className="ro-fbtn" data-testid="fallen" onClick={() => setFallen(true)}>▸ Fallen ({ro.fallen.length})</button>}
        {chronicle && <button type="button" className="ro-fbtn" data-testid="chronicle-open" onClick={() => send(chronicle)}>📜 Chronicle</button>}
      </div>
      {shown === ro.thralls && (() => { const h = controlView(s); return <p className={h.share < 1 ? 'warnline' : 'note'} data-testid="thrall-control">🔗 {h.text}</p>; })()}
      {shown === caps && waiting > 0 && <p className="note" data-testid="roster-waiting">🔒 {waiting} captive{waiting > 1 ? 's' : ''} waiting on the Unknowns screen: keep or sell {waiting > 1 ? 'them' : 'it'} there.</p>}
      <div className="ro-grid" data-testid="roster-cards">
        {sort(shown).map(m => <Card key={m.id} s={s} m={m} away={away.has(m.id)} cs={cs} send={send} />)}
      </div>
      <Drawer open={fallen} onClose={() => setFallen(false)} title="Fallen" icon="🪦" testid="fallen-drawer">
        <div className="ro-fallen">
          {[...ro.fallen].reverse().map(f => {
            const c = CAUSE[f.cause] ?? { icon: '🚪', word: f.cause };
            return (
              <span key={f.id} className="ro-ghost" {...tip([f.name, `${c.word}, week ${f.week}`])}>
                <span className="ro-gface" aria-hidden="true">{initials(f.name)}<span className="ro-gmark">{c.icon}</span></span>
                <span className="ro-gname">{f.name}</span>
              </span>
            );
          })}
        </div>
      </Drawer>
      <Rest cs={cs} send={send} handled={['open']} />
    </section>
  );
}
