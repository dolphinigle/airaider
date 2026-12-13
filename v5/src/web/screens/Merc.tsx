// Merc card as a hero sheet (D-0298, D-0319, D-0320; ui-language.md: one key number, the level bar with the Morale target, tips
// for every source). The splash column (sticky; the poses play as an idle animation, the strip on tap); the sheet: the level Badge,
// who icons and the ⚔ Power emblem (a captive: its 💰 price); the level block (XP, Morale toward the next level with its target
// tick and this week's ghost, Level up or the missing piece); vitals; five attribute tiles; the attack tile (class, move, mods, style);
// one bar a skill with its ⬆ star-up; traits and injuries as an icon grid; the room (cell) relic socket; Dismiss and
// every other listed choice in the ⋯ menu. Thralls use the same card (Terror for Morale). Numbers come from engine reads
// (levelGate, moraleParts, xpBar, skillBar, power, fightMerc, attrText, attrEffects, starUpRows, costView, hungerStatus, captivePrice).

import { TalkButton } from '../chat';
import { TrainButton } from './Training';
import { displayedEpithet, earnedEpithets, withEpithet } from '../../engine/names/epithets';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Choice, Command, GameState, Merc, StepResult } from '../../engine/types';
import { ATTRS, ATTR_NAME, JOBS, bodyShown, raceLabel, traitGlyph, RACE_ATTRS, TRAIT_ATTRS, isBattleSkill, type Attr, type Race, type SkillName } from '../../engine/data';
import { levelWords, mainSkill, originText } from '../../engine/index';
import {
  controlView, defianceOf,
  P, awayIds, jobOf, TYPE_GLYPH, quartersPicks, abilityLevel, attrEffects, attrTenths, attrText, captivePrice, marketSale, captiveWants, lessonsFor, lessonStatus, skillXpNeed, costView, effLevel, fightMerc,
  findCaptive, hungerStatus, levelGate, levelWhy, maxHp, moraleParts, moraleSources, power, signedTenths, skillAttr, skillAttrText, skillBar, skillSplit, starCap, worthLevel, starUpOpen, starUpRows,
  tenths, trainedLevel, unitStar, mercCardLine, wage, fighterView, mercRing, improvisedText, healFee, healFeeText, injuryFee, injuryLabel, injuryStarText, injuryTenths, worstInjury, type StarUpRow,
  captiveConvertHint, captiveConvertNote, xpBoostText, type AbilityView,
} from '../../engine/index';
import { CLASS_IMG, SKILL_ICON, TYPE_ICON, byId, mercFace, mercImg, mercPlay, pct, r1, type Act, type Mood, type Pose } from '../look';
import { GoodIcon } from '../GoodIcon';
import { ChoiceBtn, Frames, SpeechBubble, Splash, type Send } from '../ui';
import { StarRow, TraitIcon, JobWhoIcons } from '../icons';
import { TraitArt } from '../TraitArt';
import { AttrIcon } from '../AttrIcon';
import { Badge, Chip, Cost, Gauge, IconBtn, MoraleArrow, Popover, PortraitCard, ScreenHead, Slot, num, tip } from '../kit';
import { ATTR_DOES, ATTR_ICON, AheadChips, UnitRelic, traitIcon, unitOf } from './parts';
import type { ScreenProps } from './props';
import { Memories } from './Chronicle';
import { ArtPanel, Edit, LookLine, SizeChips, VoiceLines, WhoLines } from './MercArt';
import { Relations } from './Relations';
import './merc.css';
import { SkillIcon } from '../SkillIcon';
import { TypeIcon } from '../TypeIcon';

type Cs = { s: GameState; cs: Choice[]; send: Send };
const sign = (x: number): string => (x > 0 ? `+${x}` : x < 0 ? `−${Math.abs(x)}` : '±0');
const round1 = (x: number): number => Math.round(x * 10) / 10;
/** The Morale (Terror) gauge's display scale: the target tick inside the bar, at 80% when the need is the largest number (as the portrait bars). */
const gateMax = (need: number | null, a: number, b: number): number => Math.max(1, need ?? 0, a, b) * 1.25;
/** Ability mods as icons (display only; each mod chip shows its name, its tip what it does: fight/view.ts, D-1149; the run's foe card too). */
export const MOD_ICON: Record<string, string> = {
  Potent: '💥', Keen: '✴️', Quick: '⚡', Heavy: '🔨', Guarded: '🛡️', Leeching: '🩸', Poisonous: '🧪', Stunning: '💫', Weakening: '🥀',
  Strengthening: '💪', Berserking: '😤', Executioner: '🪓', 'Slow Start': '⏳', Lumbering: '🐢',
  Strong: '🏋️', Dexterous: '🤹', Clever: '🧠', Charming: '😊', Hardy: '🪨',
};
const WHO = ['avatar', 'race', 'gender', 'background'];

/** A trait's effect lines: its attribute shifts (race or trait data) and its Morale (moraleParts, the engine's projection parts). */
function traitLines(m: Merc, t: Merc['traits'][number], mor: { name: string; v: number }[]): string[] {
  const shifts = t.kind === 'race' ? RACE_ATTRS[t.name as Race] : TRAIT_ATTRS[t.name];
  const sh = Object.entries(shifts ?? {}).map(([a, n]) => `${ATTR_ICON[a] ?? ''} ${a} ${signedTenths(n as number)}`).join(' · ');
  const mo = mor.find(x => x.name === t.name)?.v;
  return [sh, mo ? `🙂 Morale ${sign(round1(mo))}` : '', t.skin ? `shown as ${t.skin}` : ''].filter(Boolean);
}

// ------------------------------------------------------------ the splash column

const POSES: Pose[] = ['idle', 'walk', 'attack', 'hurt', 'celebrate', 'work'];
/** D-0565 art: every act playing (look.ts mercPlay), then the four faces. */
const ACTS: [Act, string][] = [['idle', 'Idle'], ['walk', 'Walk'], ['attack', 'Attack'], ['hurt', 'Hurt'], ['celebrate', 'Victory'], ['serious', 'Serious'], ['leisure', 'Leisure'], ['rest', 'Rest'], ['work', 'Work']];
const MOODS: [Mood, string][] = [['neutral', 'Neutral'], ['happy', 'Happy'], ['serious', 'Serious'], ['shocked', 'Shocked']];
/** The splash; the six poses play as a small idle loop in its corner, and a tap shows them as a strip. */
function Art({ m, children }: { m: Merc; children?: ReactNode }) {
  const [strip, setStrip] = useState(false);
  const has = !!mercImg(m, 'idle'), v2 = mercPlay(m, 'idle');
  return (
    <div className="mc-art">
      {/* D-0609: the splash zooms (Splash's own press); the poses' corner loop shows the strip */}
      <div className="mc-splash">
        <Splash m={m} name={m.name} className="mc-splashimg" />
        {has && <button type="button" className={`mc-loop${v2 ? ' v2' : ''}`} aria-pressed={strip} aria-label={`${m.name}: show the poses`} onClick={() => setStrip(x => !x)} {...tip([m.name, 'Tap for the poses'])}>
          {v2 ? <Frames play={v2} alt="" fx={m} /> : POSES.map((p, i) => <img key={p} className="cell" src={mercImg(m, p)!} alt="" style={{ animationDelay: `${i * 1.2}s` }} />)}
        </button>}
      </div>
      {has && strip && !v2 && <div className="mc-strip">{POSES.map(p => <img key={p} className="cell" src={mercImg(m, p)!} alt={p} {...tip([p])} />)}</div>}
      {v2 && strip && <div className="mc-strip v2">
        {ACTS.map(([a, label]) => <span key={a} className={`mc-act${a === 'attack' ? ' wide' : ''}`} {...tip([label])}><Frames play={a === 'attack' ? { ...mercPlay(m, a)!, ms: 520, loop: true } : mercPlay(m, a)!} alt={label} fx={m} /></span>)}
        {MOODS.map(([md, label]) => <img key={md} className="face big" src={mercFace(m, md)!} alt={label} {...tip([label])} />)}
      </div>}
      {children}
    </div>
  );
}

// ------------------------------------------------------------ the head: level, who, the key number

function Who({ s, m, children }: { s: GameState; m: Merc; children?: ReactNode }) {
  const mor = m.thrall || m.captive ? [] : moraleParts(s, m).traits;
  // D-0818: the race reads as a word too (four human peoples share no one face, so the icon alone would hide which)
  // D-1102 point 4 (the designer: "you want to put the traits all above, next to ghe dner and backgrounds"): every trait here, who it is first
  const who = [...m.traits.filter(t => WHO.includes(t.kind)), ...m.traits.filter(t => !WHO.includes(t.kind))];
  // D-1103 point 1263: the orientation (D-1123 point 436) beside the gender, a word chip; its tip says who they are drawn to
  const ori = m.orientation ?? 'Straight';
  const oriChip = <Chip key="orientation" size="sm" icon="💞" text={ori} tip={[ori, 'Orientation', ORI_TIP[ori]]} />;
  const chips = who.map(t => t.kind === 'race'
    ? <Chip key={t.name} size="sm" icon={<TraitArt kind={t.kind} name={t.name} />} text={raceLabel(t.name)} tip={[raceLabel(t.name), 'Race', traitLines(m, t, mor).join(' · ')]} />
    : t.kind === 'build' // D-1212: the Body type in words (it carries no stat)
      ? <Chip key={t.name} size="sm" icon={<TraitArt kind={t.kind} name={t.name} />} text={`Body type: ${bodyShown(t.name)}`} tip={['Body type', t.name, 'how they are drawn; no effect on skills']} />
      : t.kind === 'background' // D-1103 point 1002 (the designer: "background with 'shown as' should have it in the icon"): its icon and the name it is shown as
        ? <Chip key={t.name} size="sm" icon={<TraitArt kind={t.kind} name={t.name} />} text={t.skin ?? t.name} tip={[t.skin ?? t.name, t.skin ? `Background: ${t.name}` : 'Background', traitLines(m, t, mor).filter(x => !x.startsWith('shown as')).join(' · ')]} />
        : <TraitIcon key={t.name} kind={t.kind} name={t.name} extra={traitLines(m, t, mor).join(' · ')} />);
  const at = who.findIndex(t => t.kind === 'gender');
  chips.splice(at < 0 ? Math.min(chips.length, 2) : at + 1, 0, oriChip);
  return <span className="mc-who" data-testid="traits-who">{chips}{children}</span>;
}

const ORI_TIP: Record<string, string> = {
  Straight: 'drawn to the other gender',
  Bisexual: 'drawn to either gender',
  Gay: 'drawn to their own gender',
  Asexual: 'rarely falls in love',
};

function PowerEmblem({ s, m }: { s: GameState; m: Merc }) {
  const fm = fightMerc(s, m, maxHp(m));
  return (
    <span className="mc-emblem" data-testid="merc-power" {...tip(['⚔ Power', `crit ${pct(fm.crit)}`])}>
      <span className="mc-eic" aria-hidden="true">⚔</span><b className="mc-en">{power(s, m)}</b>
    </span>
  );
}

function EpithetLine({ m, send }: { m: Merc; send: Send }) {
  const selected = displayedEpithet(m);
  if (!selected) return null;
  return <div className="mc-epithets" data-testid="merc-epithet">{earnedEpithets(m).map(t =>
    <p className="mc-epithet" key={m.id + t.id}>
      <b>{t.word || 'Unnamed epithet'}</b>
      {' '}<small className="note">· {t.why}</small>{' '}
      {t.id === selected.id ? <small>Displayed</small> :
        <button type="button" className="btn small" onClick={() => send({ id: 'epithet', label: 'Display epithet', cmd: { t: 'epithet', merc: m.id, milestone: t.id } })}>Display</button>}
    </p>
  )}</div>;
}

/** D-0344 and ui-language.md 4 (AI lines): the Bio, then the Persona, as one italic muted line cut to one line; the tip holds the
 * whole Bio and Persona. Nothing when the unit has none (older saves). D-0598: the merc's own words are the card's speech bubble. */
function Bio({ m, send }: { m: Merc; send?: Send }) {
  const line = [m.backstory, m.persona && !/[.!?]$/.test(m.persona) ? `${m.persona}.` : m.persona].filter(Boolean).join(' '); // D-0619: the Persona is a phrase, a full stop joins it
  if (!line) return null;
  // D-1103 point 1047: the bio takes a pencil like the other lines (the persona's is in Voice and lines, point 1259)
  const edit = !!send && !m.captive; // D-1103 point 1086: a thrall edits its bio as a merc does
  return <p className="mc-bio" data-testid="merc-bio" {...tip([m.backstory, m.persona])}>{edit ? <Edit m={m} field="bio" send={send!} what="bio" initial={m.backstory}>{line}</Edit> : line}</p>;
}

// ------------------------------------------------------------ the level block

/** D-0541 (RimWorld's mood list): where the Morale (Terror) after this week comes from, one row a source (moraleSources), the
 * total, and the next level's need with the shortfall. Opened by the level block's gauge, on the card and the inspector alike. */
function MoraleList({ s, m, at, onClose }: { s: GameState; m: Merc; at: HTMLElement | null; onClose: () => void }) {
  return (
    <Popover anchor={at} open={!!at} onClose={onClose} title={m.thrall ? 'Terror' : 'Morale'} testid="morale-list">
      {at && <MoodRows s={s} m={m} />}
    </Popover>
  );
}

/** The list's rows (D-0541; D-1103 point 1264, RimWorld's mood list; point 1393: a need a row, "Food +3 · from" its goods' pictures), the total and
 *  the next level's need: in the gauge's popover and in the card's own Morale (Terror) panel. */
function MoodRows({ s, m }: { s: GameState; m: Merc }) {
  const ms = moraleSources(s, m);
  const sg = (v: number): string => (Math.abs(v) < 0.05 ? '0' : `${v > 0 ? '+' : '−'}${num(Math.abs(v))}`);
  return (
      <div className="mc-ml">
        {ms.rows.map((r, k) => (
          <div key={`${r.kind}-${r.label}-${k}`} className={`mc-mlrow ${r.value > 0.04 ? 'up' : r.value < -0.04 ? 'down' : 'zero'}`} data-testid="morale-row" {...tip([r.label, ...r.tip])}>
            <span className="mc-mlic" aria-hidden="true">{r.icon}</span>
            <span className="mc-mlname">{r.label}{r.goods?.length ? <small className="mc-mlwhy mc-mlfrom">from {r.goods.map(g => <GoodIcon key={g} good={g} />)}{r.from?.endsWith('staff') ? ' and staff' : ''}</small> : r.from ? <small className="mc-mlwhy">from {r.from}</small> : r.value <= 0.04 && r.value >= -0.04 && r.tip[0] ? <small className="mc-mlwhy">{r.tip[0]}</small> : null}</span>
            <b className="mc-mlv">{sg(r.value)}</b>
          </div>
        ))}
        <div className="mc-mlrow total" data-testid="morale-total" {...tip(['Total', 'after this week as planned', `now ${num(ms.now)}`])}><span className="mc-mlic" aria-hidden="true">{ms.stat === 'Terror' ? '⛓' : '🙂'}</span><span className="mc-mlname">Total</span><b className="mc-mlv"><MoraleArrow now={ms.now} after={ms.total} /></b></div>
        <div className="mc-mlneed" data-testid="morale-need">{`Supports ${levelWords(ms.support)} · `}{ms.level >= P.roster.topLevel ? 'Top level' : ms.need == null ? `Lv ${ms.level + 1} out of reach` : `Lv ${ms.level + 1} needs ${num(ms.need)}${ms.short > 0 ? ` · ${num(ms.short)} short` : ' ✓'}`}</div>
      </div>
  );
}

/** D-1094 point 33: the top skill's XP, then Morale (Terror) toward the next level: its target tick, this week's ghost; 🔒 with the missing piece. */
function LevelBlock({ s, m }: { s: GameState; m: Merc; lv?: Choice; send?: Send }) {
  const g = levelGate(s, m), x = g.xp, terror = g.stat === 'Terror', icon = terror ? '⛓' : '🙂';
  const parts = moraleParts(s, m), [at, setAt] = useState<HTMLElement | null>(null);
  const short = g.need != null && g.morale < g.need;
  const moraleTip = [
    g.stat, `now ${num(g.morale)} → ${num(g.projected)} after this week`, ...(g.ahead.length ? g.ahead.map(a => `Lv ${a.level} needs ${a.need != null ? num(a.need) : '(out of reach)'}`) : ['top level']),
    `needs ${num(parts.total - parts.own)}${parts.traits.map(t => ` · ${t.name} ${sign(round1(t.v))}`).join('')}${parts.relic ? ` · relic ${sign(round1(parts.relic))}` : ''}${parts.unmet.map(x => ` · no ${x.need} ${sign(round1(x.v))}`).join('')}${parts.control ? ` · Control short ${sign(round1(parts.control))}` : ''}${parts.prestige ? ` · Prestige short ${sign(round1(parts.prestige))}` : ''}${parts.moodlets.map(x => ` · ${x.label} ${sign(x.morale)}`).join('')}`,
    terror ? `Defiance ${num(defianceOf(m))} (its level); ${controlView(s).text}` : null, // D-1063
  ];
  const boost = xpBoostText(m); // D-1158: the top skill's XP is faster while it sits 2+ levels under its level cap
  const missing = g.blockedBy === 'xp' ? `✦ ${num(x.xp)} / ${num(x.need ?? 0)}` : g.blockedBy === 'morale' && g.need != null ? `${icon} ${num(g.morale)} / ${num(g.need)}` : null;
  return (
    <div className="mc-level" data-testid="level-block">
      <span className="mc-gl" aria-hidden="true">✦</span>
      <Gauge tone="xp" value={x.need == null ? 1 : x.xp} max={x.need ?? 1} label={x.need == null ? 'top' : x.full ? 'full' : `${num(x.xp)} / ${num(x.need)}${boost ? ` · ${boost.split(' ')[1]}` : ''}`}
        tip={['XP', x.need == null ? 'top level' : `top skill ${num(x.xp)} of ${num(x.need)}: Lv ${m.level + 1} when a skill passes the rest`, boost ? `${boost}: Job and quest XP` : null, x.why || null]} />
      <span className="mc-gl" aria-hidden="true">{icon}</span>
      <button type="button" className={`mc-morale${terror ? ' terror' : ''}`} data-testid="morale-gauge" aria-label={`${g.stat}: where it comes from`} onClick={e => setAt(e.currentTarget)}>
        <Gauge tone={terror ? 'terror' : 'morale'} size="lg" value={g.morale} max={gateMax(g.need, g.morale, g.projected)} ghost={g.projected}
          target={g.need ?? undefined} label={<><MoraleArrow now={g.morale} after={g.projected} />{g.need == null ? '' : short ? ` / ${num(g.need)}` : ' ✓'}</>} tip={moraleTip} />
      </button>
      <MoraleList s={s} m={m} at={at} onClose={() => setAt(null)} />
      {g.ahead.length > 0 && <span className="mc-ahead"><AheadChips g={g} /></span>}{/* D-1189 (D-1103 point 774): Lv +1 and +2's needs in the open */}
      <span className="mc-lvbtn">
        {missing ? <span className="mc-lock" data-testid="level-lock" {...tip([`Lv ${m.level + 1}`, x.why || (g.blockedBy === 'xp' ? 'XP not full yet' : `needs ${g.stat} ${num(g.need ?? 0)}`)])}>🔒 {missing}</span>
            : null}
      </span>
    </div>
  );
}

// ------------------------------------------------------------ vitals and attributes

function Vitals({ m }: { m: Merc }) {
  const mx = maxHp(m);
  return (
    <div className="mc-vitals">
      <span className="mc-hp"><span className="mc-gl" aria-hidden="true">❤</span>
        <Gauge tone="hp" value={m.hp} max={mx} label={`${num(m.hp)}/${num(mx)}`} tip={['HP', `${num(m.hp)} of ${num(mx)}`, null]} /></span>
      {!m.thrall && <Chip icon="🪙" n={wage(m)} tip={['Wage', 'gold a week']} />}
      {hungerStatus(m).map(h => <Badge key={h.need} kind={h.need === 'Food' ? 'hungry' : 'thirsty'} n={h.streak} tip={[h.need === 'Food' ? 'Hungry' : 'Thirsty', h.text]} />)}
    </div>
  );
}

/** The five attribute tiles, each in its colour with its short name (the designer 2026-11-20: "color code it, eg str red"); a skill
 *  row under the pointer, focus or a tap lights its attribute's tile (merc.css, `:has()` on the sheet). */
function Attrs({ m }: { m: Merc }) {
  return (
    <div className="mc-attrs" data-testid="attrs">{ATTRS.map((a: Attr) => {
      const e = attrEffects(m, a), d = round1(e.own * 100), k = round1(e.skills * 100), own = attrTenths(m, a, false);
      return (
        <span key={a} className="mc-attr" data-attr={a} data-testid="attr" {...tip([`${a} (${ATTR_NAME[a]})`, attrText(m, a), `${sign(d)}% ${ATTR_DOES[a]}`, `${sign(k)}% its skills`, own !== m.attrs[a] ? `rolled ${tenths(m.attrs[a])}` : null])}>
          <span className="mc-aic" aria-hidden="true"><AttrIcon attr={a} /></span><small className="mc-aab" aria-hidden="true">{a}</small><b>{tenths(attrTenths(m, a))}</b>
        </span>
      );
    })}</div>
  );
}

// ------------------------------------------------------------ battle

/** D-0556 item 13: the merc's one attack: class (icon, star, level), the move with its rule in plain words, mods, style and weapon.
 *  D-0631: a merc with no combat skill shows the same card for its improvised attack (its class, move, mods and name; the icon,
 *  star and level of the skill it uses, no style) with an IMPROVISED tag: −50% effectiveness. */
/** D-1149 (D-1103 point 626): an ability's numbers, shown on every card with an ability: its damage type, its hit ("8 every 2s"), its
 *  single-target damage a second, what its effect gives, and its mods as named chips whose tip says what each does (tap or hover). */
export function AbilityNums({ a }: { a: AbilityView }) {
  return (
    <>
      <span className="mc-arow mc-ahit" data-testid="ability-hit">
        <span className="mc-atype" {...tip([`${a.typeText} damage`, 'its damage type: a foe weak to it takes more, one that resists it less'])}><span aria-hidden="true">{TYPE_ICON[a.type] ?? ''}</span>{a.typeText}</span>
        <b>{a.hitText}</b>
        <span className="mc-adps" data-testid="ability-dps" {...tip([a.dpsText, 'on one foe: its hit and any DoT on the front foe, before crits and its place'])}>{a.dpsText}</span>
      </span>
      {a.gives && <span className="mc-arow mc-agive">{a.gives}</span>}
      {a.mods.length > 0 && <span className="mc-arow">{a.mods.map((x, i) => (
        <span key={i} className="mc-mod" data-testid="ability-mod" tabIndex={0} {...tip([x.name, x.text], { named: true })}>
          <span className="mc-modi" aria-hidden="true">{x.mod === 'to' ? TYPE_ICON[x.type ?? ''] ?? '✨' : MOD_ICON[x.mod] ?? '✨'}</span>{x.name}
        </span>))}</span>}
    </>
  );
}

function Abilities({ s, m, send }: { s: GameState; m: Merc; send?: Send }) {
  const f = fighterView(s, m), a = f.ab, sk = (f.improvised ? f.skill : f.cls) as SkillName, v = m.skills[sk];
  return (
    <div className="mc-abils" data-testid="abilities">
      <span className="mc-abil" {...tip([f.moveName, `${f.cls}: ${f.classRule}`, f.improvised ? `Improvised: no combat skill, ${f.improvised}` : null, `${f.generic}: ${f.moveRule}`,
        `${a.hitText} · ${a.dpsText} on one foe · fights at Lv ${r1(f.level)}`, f.style ? `Style: ${f.style}${f.weapon ? ` (${f.weapon})` : ''}` : null])}>
        <span className="mc-abic" aria-hidden="true"><SkillIcon skill={sk} /></span>
        <span className="mc-abody">
          <b className="mc-aname">{send && !m.captive ? <Edit m={m} field="ability" send={send} what="ability name">{f.moveName}</Edit> : f.moveName}</b>{/* D-1103 point 1148 */}
          <span className="mc-arow">{`${f.cls} · ${f.improvised ? f.skill : f.style}`}</span>
          <span className="mc-arow">{v && <StarRow n={v.star} size="xs" tip={false} />}<span className="mc-lvb">{trainedLevel(m, sk)}</span>
            {f.improvised && <span className="mc-improv" data-testid="improvised" {...tip(['Improvised', improvisedText(), `no combat skill: fights as ${f.cls} with ${f.skill}`])}>IMPROVISED</span>}</span>
          <span className="mc-arow">{f.moveRule}</span>
          <AbilityNums a={a} />
        </span>
      </span>
    </div>
  );
}

// ------------------------------------------------------------ skills

/** The ⬆ star-up at a bar's end: listed, it opens a confirm with the Cost (costView); not listed, grey with the reason. */
function StarUp({ s, r, c, send }: { s: GameState; r: StarUpRow; c?: Choice; send: Send }) {
  const [at, setAt] = useState<HTMLElement | null>(null);
  const lines = [c?.label ?? `Raise ${r.skill}`, r.costText];
  return (
    <span className="mc-su" data-testid="starup">
      {c
        ? <span onClick={e => setAt(e.currentTarget)}><IconBtn icon="⬆" size="sm" tip={lines} onClick={() => undefined} /></span>
        : <IconBtn icon="⬆" size="sm" tip={[`Raise ${r.skill}`, r.costText]} send={send} why={r.why ?? undefined} />}
      <Popover anchor={at} open={!!at} onClose={() => setAt(null)} title={<><SkillIcon skill={r.skill} /> {r.skill}</>} testid="starup-pop">
        <div className="mc-suconf">
          <span className="mc-suto"><StarRow n={r.from} size="sm" tip={false} /> → <StarRow n={r.to} size="sm" tip={false} /></span>
          <Cost items={costView(s, r.cost)} />
          <span data-testid="starup-ok"><ChoiceBtn c={c} send={c ? x => { setAt(null); send(x); } : send} kind="go">⬆ Raise</ChoiceBtn></span>
        </div>
      </Popover>
    </span>
  );
}

function Skills({ s, cs, send, m, max }: Cs & { m: Merc; max?: number }) {
  const main = mainSkill(m); // D-1103 point 1019: the main skill first, marked
  const keys = (Object.keys(m.skills) as SkillName[]).sort((a, b) => Number(b === main) - Number(a === main) || Number(isBattleSkill(b)) - Number(isBattleSkill(a)) || m.skills[b]!.star - m.skills[a]!.star || m.skills[b]!.level - m.skills[a]!.level).slice(0, max);
  const rows = new Map(starUpRows(s, m).map(r => [r.skill, r]));
  const open = starUpOpen(s);
  const [lit, setLit] = useState<SkillName | null>(null); // a tap on a touch screen lights the skill's attribute until the next tap
  return (
    <div className="mc-skills" data-testid="skills">{keys.map(k => {
      const v = m.skills[k]!, sb = skillBar(m, k), t = m.captive ? v.level : trainedLevel(m, k), cap = starCap(v.star);
      const idle = isBattleSkill(k) && k !== m.battle[0]?.skill; // D-0585: a second combat skill counts outside a fight only
      const eff = isBattleSkill(k) && !idle ? abilityLevel(m, k) : effLevel(m, k), r = rows.get(k), a = skillAttr(k);
      const w = m.captive ? worthLevel(m, k) : { level: v.level, cut: 0 }; // D-1103 point 1061: a captive's worth counts the skill at most at its Obedience, "3 − 2"
      const sp = w.cut ? { base: w.level, bonus: -w.cut, text: `${w.level} − ${w.cut}` } : skillSplit(m, k, m.captive ? t : eff); // D-1103 point 1034: "4 + 1.5", the bonus explicit
      const lines = [
        `${k} Lv ${v.level}${t < v.level ? ` (Morale holds it at ${t})` : ''}`,
        w.cut ? `its worth counts Lv ${w.level}: Obedience ${w.level} (−${w.cut})` : null,
        `${ATTR_ICON[a]} ${skillAttrText(k)}${sp.bonus ? `: ${sp.text} (${levelWhy(m, k)})` : ''}`,
        `cap ${v.star >= 5 ? 'none' : cap}`,
        sb.need != null ? `XP ${r1(sb.xp)} / ${sb.need}` : 'top level',
        xpBoostText(m, k) || null, // D-1158
        sb.frozen ? 'XP stops: above what Morale supports' : sb.full ? 'bar full: held for the next level' : null,
        k === main ? 'Main skill: its ability is built on it; fixed' : null,
        idle ? 'Combat skill: does not fight (only the main skill fights); counts for Jobs and checks' : isBattleSkill(k) ? 'Battle skill' : null,
      ];
      return (
        <div key={k} className={`mc-skill${isBattleSkill(k) ? ' battle' : ''}${idle ? ' idle' : ''}${k === main ? ' main' : ''}${lit === k ? ' lit' : ''}`} data-attr={a} data-skill={k}>
          <span className="mc-sk" tabIndex={0} {...tip(lines)} onPointerUp={e => { if (e.pointerType !== 'mouse') setLit(l => (l === k ? null : k)); }}>
            <span className="mc-sic" aria-hidden="true"><SkillIcon skill={k} /></span>
            <span className="mc-sbody">
              <span className="mc-sline">
                <span className="mc-sname">{k}</span>
                <StarRow n={v.star} size="xs" tip={false} />
                {k === main && <small className="mc-main" data-testid="main-skill">MAIN</small>}
                {idle && <small className="mc-nofight">no fight</small>}
              </span>
              <span className="mc-xpline"><Gauge tone="xp" size="sm" value={sb.need == null ? 0 : sb.xp} max={sb.need ?? 1} /></span>
            </span>
            <span className={`mc-slv${t < v.level ? ' held' : ''}`} data-testid="skill-level">
              <b>{r1(sp.base)}</b><span className={`mc-sbonus${sp.bonus < 0 ? ' neg' : ''}`}>{sp.bonus !== 0 ? `${sp.bonus > 0 ? '+' : '−'} ${r1(Math.abs(sp.bonus))}` : ''}</span>
            </span>
          </span>
          {!m.captive && (r ? <StarUp s={s} r={r} c={byId(cs, r.id)} send={send} /> : open ? <span className="mc-su" /> : null)}
        </div>
      );
    })}</div>
  );
}

// ------------------------------------------------------------ traits, injuries, relics

/** The injuries (the traits sit in the who row above, D-1102 point 4). */
function Traits({ s, m }: { s: GameState; m: Merc }) {
  const max = P.roster.maxInjuries, n = m.injuries.length;
  if (!n) return null;
  return (
    <div className="mc-traits" data-testid="traits">
      {m.injuries.map((x, i) => <span key={`i${i}`} className="mc-trait inj" data-testid="injury" {...tip([`✚ ${injuryLabel(x)}`, `${x.attr} ${signedTenths(injuryTenths(x))} until healed`, `treatment ${injuryFee(x.star)} gold`, 'a bed in the Infirmary heals the worst one a week for its fee'])}><span aria-hidden="true">✚</span> {injuryStarText(x.star)}</span>)}
      {n > 0 && <span className="mc-injpips" role="img" {...tip(['Injuries', `${n} of ${max}`, `past ${max}, a down stacks on a held one`])}>
        ✚ {Array.from({ length: max }, (_, i) => <span key={i} className={`mc-ip${i < n ? ' on' : ''}`} />)}
      </span>}
      {n > 0 && !m.thrall && !m.captive && <span className={`mc-injfee${s.gold < healFee(m) ? ' short' : ''}`} data-testid="heal-fee" {...tip(['Treatment fee', `${injuryLabel(worstInjury(m)!)} next: ${healFee(m)} gold`, 'a bed heals the worst injury a week', 'short of gold, it waits in the bed'])}>🩹 {healFeeText(s, m)}</span>}
    </div>
  );
}

function Relics({ s, cs, m, act }: Cs & { m: Merc; act: (cmd: Command) => StepResult | null }) {
  const qs = quartersPicks(s, m); // D-1136 (D-1103 points 538-540, 982): its own Quarters goods, one a tier, optional extras
  return (
    <div className="mc-relics">
      <span className="mc-rel" {...tip(['Relic', `its mods that fit ${m.name} work on it`, 'the Reliquary\'s Effectiveness multiplies them'])}><span className="mc-gl" aria-hidden="true">🏺</span><UnitRelic s={s} u={m} cs={cs} act={act} /></span>
      {qs.length > 0 && (
        <span className="mc-quarters" data-testid="quarters-picks" {...tip(['Quarters: its own room goods', 'extras beside the Dormitory\'s own goods', 'each served once the Dormitory has its tier\'s goods, while the stock holds it'])}>
          {[2, 3, 4].map(t => <span key={t} className="mc-qt">T{t} {qs.filter(q => q.tier === t).map(q => <span key={q.good} className={`mc-q${q.open && q.held && q.on ? ' on' : ''}`} {...tip([q.why ? `${q.good} (${q.why})` : q.good, !q.on ? 'switched off for this merc' : q.open ? (q.held ? 'served this week' : 'not in stock') : `opens with the Dormitory's tier ${t} goods`])}>{q.icon} {q.good}</span>)}</span>)}
        </span>
      )}
    </div>
  );
}

// ------------------------------------------------------------ D-0601: the switcher (the head strip)

/** The ids of the switcher's listed choices (week's mercRing, mprev, mnext): the strip draws them, the ⋯ menu leaves them out. */
const SWITCH_ID = /^(m\d+|th\d+|cpo\d+|mprev|mnext)$/;
/**
 * D-0601 (the designer: "quickly swap seeing other mercs from the merc detail screen"): the roster's faces in a strip (the one shown
 * lit), ◀ ▶ at its ends, the ← → keys (not while typing or while an overlay is open). Every press is a listed open choice.
 */
function Switcher({ s, cs, send }: Cs) {
  const ring = mercRing(s), here = s.screen.id, prev = byId(cs, 'mprev'), next = byId(cs, 'mnext');
  const units = [...s.roster.mercs, ...s.roster.thralls, ...(s.roster.pens ?? [])];
  const strip = useRef<HTMLDivElement>(null);
  const keys = useRef({ prev, next, send }); keys.current = { prev, next, send };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, select, [contenteditable="true"]') || document.querySelector('.k-layer')) return;
      const c = e.key === 'ArrowLeft' ? keys.current.prev : keys.current.next;
      if (c) { e.preventDefault(); keys.current.send(c); }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);
  useEffect(() => { strip.current?.querySelector<HTMLElement>('.k-pc.sel')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, [here]);
  if (!prev && !next) return null;
  return (
    <nav className="mc-switch" data-testid="merc-switch" aria-label="Switch unit">
      {prev && <ChoiceBtn c={prev} send={send} kind="small mc-swarrow">◀</ChoiceBtn>}
      <div className="mc-swstrip" ref={strip}>{ring.map(x => {
        const m = units.find(u => u.id === x.unit), c = byId(cs, x.id);
        if (!m) return null;
        const on = x.unit === here;
        return <span key={x.unit} className={`mc-swface${on ? ' on' : ''}${m.thrall ? ' thrall' : m.captive ? ' captive' : ''}`} data-testid="merc-switch-face" data-unit={x.unit}>
          <PortraitCard m={m} size="xs" selected={on} onClick={c ? () => send(c) : undefined} tip={[m.name, m.captive ? 'captive' : `Level ${m.level}${m.thrall ? ' thrall' : ''}`, on ? 'shown' : '← → switch']} />
        </span>;
      })}</div>
      {next && <ChoiceBtn c={next} send={send} kind="small mc-swarrow">▶</ChoiceBtn>}
    </nav>
  );
}

// ------------------------------------------------------------ the ⋯ menu

/** Dismiss (two steps) and every listed choice this card draws no widget for (text parity). */
function More({ cs, send, dm, name, handled }: { cs: Choice[]; send: Send; dm?: Choice; name: string; handled: string[] }) {
  const [at, setAt] = useState<HTMLElement | null>(null);
  const [sure, setSure] = useState(false);
  const rest = cs.filter(c => c.id !== 'back' && !SWITCH_ID.test(c.id) && !handled.includes(c.cmd.t));
  if (!dm && !rest.length) return null;
  return (
    <>
      <span className="mc-more" onClick={e => setAt(e.currentTarget)} data-testid="merc-more"><IconBtn icon="⋯" tip={['More']} onClick={() => undefined} /></span>
      <Popover anchor={at} open={!!at} onClose={() => { setAt(null); setSure(false); }} title="More">
        <div className="mc-menu">
          {rest.map(c => <button key={c.id} type="button" className="btn small" {...tip([`[${c.id}]`], { named: true })} onClick={() => { setAt(null); send(c); }}>{c.label}</button>)}
          {dm && (!sure
            ? <button type="button" className="btn small danger" onClick={() => setSure(true)}>Dismiss…</button>
            : <span className="mc-sure"><span className="warnline">Dismiss {name} for good?</span><ChoiceBtn c={dm} send={send} kind="small danger">Yes, dismiss</ChoiceBtn>
              <button type="button" className="btn small" onClick={() => setSure(false)}>Keep</button></span>)}
        </div>
      </Popover>
    </>
  );
}

// ------------------------------------------------------------ the cards

/** D-0428: a captive's card: the 💰 price in place of Power, no level block or vitals; the lesson Slot opens Pens. */
function CaptiveCard({ s, cs, send, m }: Cs & { m: Merc }) {
  const pens = byId(cs, 'pens'), ls = lessonsFor(s, m.id), st = ls.map(l => ({ l, st: lessonStatus(s, l) })), ob = m.obedience ?? { level: 1, xp: 0, star: 1 }, wants = captiveWants(s, m);
  return (
    <section className="screen">
      <ScreenHead title={<><Edit m={m} field="name" send={send} what="name">{m.name}</Edit> <StarRow n={unitStar(m)} size="sm" focus /></>} cs={cs} send={send} right={<More cs={cs} send={send} name={m.name} handled={['open', 'artKeep']} />} />
      <Switcher s={s} cs={cs} send={send} />
      <div className="mcard mc" data-testid="captive-card">
        <Art m={m}><ArtPanel s={s} cs={cs} send={send} m={m} /></Art>
        <div className="mc-sheet">
          <div className="mc-head">
            <Who s={s} m={m}><SizeChips m={m} send={send} /></Who>
            <span className="mc-emblem gold" data-testid="captive-price" {...tip(['💰 Worth', `${captivePrice(m)} gold: its star and the XP its skills hold`, `the Captive Market pays half: ${marketSale(m)}`])}><span className="mc-eic" aria-hidden="true">💰</span><b className="mc-en">{captivePrice(m)}</b></span>
            <span className="mc-emblem" data-testid="captive-obedience" {...tip(['⛓ Obedience', `Lv ${ob.level}: every captive request asks it at the request's level`, `XP ${num(Math.round(ob.xp))} / ${num(skillXpNeed(ob.level))}`, 'Trained at the Training Pit by a Trainer on Intimidation'])}><span className="mc-eic" aria-hidden="true">⛓</span><b className="mc-en">{ob.level}</b></span>
            <span data-testid="captive-lesson">
              <Slot state={ls.length ? 'filled' : 'empty'} size="sm" icon="🎓" label="Lesson" onClick={pens ? () => send(pens) : undefined}
                tip={['Lesson', st.length ? st.map(x => `${x.l.skill} → ${x.l.target}${x.st.teaching ? `: +${num(Math.round(x.st.xpWeek))} XP a week` : `: paused, ${x.st.reason}`}`).join(' · ') : 'none', 'Tap to open the Pens']}>
                {ls[0] && ls[0].skill !== 'Obedience' && <span className="mc-lesson" aria-hidden="true"><SkillIcon skill={ls[0].skill as SkillName} /></span>}
                {ls[0] && ls[0].skill === 'Obedience' && <span className="mc-lesson" aria-hidden="true">⛓</span>}
              </Slot>
            </span>
          </div>
          {wants.map(w => <p key={w} data-testid="captive-want">⚖️ {w}</p>)}
          <p className={captiveConvertNote(s, m) ? 'warnline' : 'note'} data-testid="captive-convert">⛓ {captiveConvertNote(s, m) || captiveConvertHint(s, m)}</p>
          <SpeechBubble m={m} line={mercCardLine(s, m)} testid="merc-say" />
          <EpithetLine m={m} send={send} />
          <Bio m={m} send={send} />
          <WhoLines m={m} send={send} />
          <VoiceLines s={s} m={m} send={send} />
          <LookLine m={m} send={send} />
          <Attrs m={m} />
          <Skills s={s} cs={cs} send={send} m={m} />
          <Traits s={s} m={m} />
        </div>
      </div>
    </section>
  );
}

/**
 * The inspector (the designer 2026-11-10: "in the base screen, when clicking a merc it should show the details somewhere, maybe like
 * in yugioh"): the merc as a card, hovered or tapped anywhere a face shows: the splash, name and stars, Level, Power, the Job it holds,
 * XP and Morale toward the next level, HP, the five attributes, the skill bars, traits and injuries. Display only; `open` is the full
 * card, `onClose` the × of a pinned one. The same parts as the card, nothing new to compute.
 */
export function MercInspect({ s, m, open, onClose, actions }: { s: GameState; m: Merc; open?: () => void; onClose?: () => void; actions?: ReactNode }) {
  const job = jobOf(s, m.id), away = awayIds(s).includes(m.id), noCs: Choice[] = [];
  return (
    <div className={`mi tier${Math.min(5, unitStar(m))}`} data-testid="inspect" data-unit={m.id}>
      <header className="mi-head">
        <span className="mc-lvbadge" {...tip([`Level ${m.level}`, m.thrall ? 'thrall' : 'merc'])}>{m.level}</span>
        <b className="mi-name">{withEpithet(m)}</b>
        <StarRow n={unitStar(m)} size="xs" tip={false} />
        {!m.thrall && <PowerEmblem s={s} m={m} />}
        {onClose && <button type="button" className="mi-x" aria-label="Close" {...tip(['Close'])} onClick={onClose}>✕</button>}
      </header>
      <Splash m={m} name={m.name} className="mi-art" />
      <div className="mi-body">
        <div className="mi-job" data-testid="inspect-job">
          <span aria-hidden="true">{away ? '⚔️' : job ? '⚒️' : '💤'}</span>
          <span>{away ? 'Away this week' : job ? `${job.building}${(JOBS[job.building]?.length ?? 0) > 1 ? ` · ${JOBS[job.building]![job.job]?.name ?? ''}` : ''}` : 'No Job'}</span>
          {!away && job && JOBS[job.building]?.[job.job] && <JobWhoIcons j={JOBS[job.building]![job.job]!} small />}
          <Who s={s} m={m}><SizeChips m={m} /></Who>
        </div>
        <LevelBlock s={s} m={m} send={() => undefined} />
        <Vitals m={m} />
        <Attrs m={m} />
        {!m.thrall && <Abilities s={s} m={m} />}{/* D-1102 point 2 (the designer: "right clicking a merc and showing its card should also show its attack") */}
        <Skills s={s} cs={noCs} send={() => undefined} m={m} max={4} />
        <Traits s={s} m={m} />
        {(actions || open) && <div className="mi-acts">{actions}{open && <button type="button" className="btn sm mi-open" data-testid="inspect-open" onClick={open}>Open card ▸</button>}</div>}
      </div>
    </div>
  );
}

/** The inspector for a unit that is not in the roster (D-0545): a captive in the pens (its 💰 price) or a met Stranger. The
 * captive card's own parts: no Job, no level block, no Power. */
export function OtherInspect({ s, m, open }: { s: GameState; m: Merc; open?: () => void }) {
  const noCs: Choice[] = [], penned = (s.roster.pens ?? []).some(c => c.id === m.id);
  return (
    <div className={`mi tier${Math.min(5, unitStar(m))}`} data-testid="inspect" data-unit={m.id}>
      <header className="mi-head">
        <b className="mi-name">{withEpithet(m)}</b>
        <StarRow n={unitStar(m)} size="xs" tip={false} />
        {m.captive && <span className="mc-emblem gold" {...tip(['💰 Price', penned ? 'its sale price in the pens' : 'its price as a captive'])}><span className="mc-eic" aria-hidden="true">💰</span><b className="mc-en">{captivePrice(m)}</b></span>}
      </header>
      <Splash m={m} name={m.name} className="mi-art" />
      <div className="mi-body">
        <div className="mi-job"><span aria-hidden="true">{penned ? '⛓️' : '❔'}</span><span>{penned ? 'Captive in the pens' : 'Met Stranger'}</span><Who s={s} m={m} /></div>
        <Attrs m={m} />
        <Skills s={s} cs={noCs} send={() => undefined} m={m} max={4} />
        <Traits s={s} m={m} />
        {open && <div className="mi-acts"><button type="button" className="btn sm mi-open" data-testid="inspect-open" onClick={open}>Open card ▸</button></div>}
      </div>
    </div>
  );
}

export function MercCard({ s, cs, send, act }: ScreenProps) {
  const m = unitOf(s, s.screen.id ?? '');
  const captive = m ? undefined : findCaptive(s, s.screen.id ?? '');
  if (captive) return <CaptiveCard s={s} cs={cs} send={send} m={captive} />;
  if (!m) return <section className="screen"><ScreenHead title="Gone" cs={cs} send={send} /></section>;
  const dm = byId(cs, 'dm');
  return (
    <section className="screen mscreen">
      <ScreenHead title={<><Edit m={m} field="name" send={send} what="name"><span data-testid="merc-name">{withEpithet(m)}</span></Edit> <StarRow n={unitStar(m)} size="sm" focus /></>} cs={cs} send={send}
        right={<More cs={cs} send={send} dm={dm} name={m.name} handled={['dismiss', 'starUp', 'toPens', 'artKeep']} />} />
      <Switcher s={s} cs={cs} send={send} />
      <MercSheet s={s} cs={cs} send={send} act={act} m={m} />
    </section>
  );
}

/**
 * The merc's full card below its head strip: the splash column and the sheet. The card screen draws it, and so does the unit card popup
 * (unitcard.tsx; D-1103 point 913, the designer: "just use the same exact thing /c ode includes text etc"), with the choices listed
 * where the popup opened: a press the card screen lists (Level up, a star-up) shows there only when it is listed here too.
 */
/** A titled frame of the card (D-1103 point 943): the game's panel look, its icon and name on a band. */
function Panel({ icon, title, cls, children }: { icon: ReactNode; title: string; cls: string; children?: ReactNode }) {
  return <section className={`mc-pan ${cls}`}><h4 className="mc-ph"><span className="mc-pi" aria-hidden="true">{icon}</span>{title}</h4>{children}</section>;
}

/**
 * The unit's card (the card screen and the right-click popup alike). D-1103 point 943, the designer: "the merc card thing needs
 * gamifying, i have to scroll to see their skills not acceptable", "just rmb to make space used well", "relationship its ok to scroll",
 * "the core info is not": a head band (level, who, power, its own words), then framed panels: Level, stats and relic (with the injuries), Skills,
 * Fights with (the attack), Story (bio, archetype, lore, look, origin); the Memories button in the head; the Relations under them, the one part
 * that may scroll. The panels sit three across on a wide card, two on a narrow one (merc.css, a container query).
 */
export function MercSheet({ s, cs, send, act, m }: Cs & { act: (cmd: Command) => StepResult | null; m: Merc }) {
  const lv = byId(cs, 'lv'), pb = cs.find(c => c.cmd.t === 'toPens' && c.cmd.unit === m.id);
  return (
      <div className="mcard mc">
        <Art m={m}><ArtPanel s={s} cs={cs} send={send} m={m} /></Art>
        <div className="mc-sheet mc-g">
          <div className="mc-head">
            <span className="mc-lvbadge" {...tip([`Level ${m.level}`, m.thrall ? 'thrall' : 'merc'])}>{m.level}</span>
            <Who s={s} m={m}><SizeChips m={m} send={send} /></Who>
            <Memories s={s} id={m.id} />
            <TalkButton m={m} />{/* D-1103 point 1446 */}
            {!m.captive && <TrainButton s={s} act={act} m={m} small />}{/* D-1103 point 1472 */}
            {!m.thrall && <PowerEmblem s={s} m={m} />}
          </div>
          <div className="mc-voice">
            <SpeechBubble m={m} line={mercCardLine(s, m)} testid="merc-say" />
            <EpithetLine m={m} send={send} />
          </div>
          {pb && <p className="row" data-testid="to-pens"><ChoiceBtn c={pb} send={send} kind="small" title={pb.label}>↩ Back to the pens</ChoiceBtn><span className="note small"> free: keeps its skills and traits, loses its level; frees its cell</span></p>}
          <div className="mc-panels">
            <div className="mc-col a">
            <Panel icon="✦" title="Level, stats and relic" cls="mc-p-stats">
              <LevelBlock s={s} m={m} lv={lv} send={send} />
              <Vitals m={m} />
              <Attrs m={m} />
              <Traits s={s} m={m} />
              <Relics s={s} cs={cs} send={send} m={m} act={act} />
            </Panel>
            <Panel icon="📜" title="Story" cls="mc-p-story">
              <Bio m={m} send={send} />
              <WhoLines m={m} send={send} />
              <VoiceLines s={s} m={m} send={send} />
              <LookLine m={m} send={send} />
              <p className="note small" data-testid="merc-origin" {...tip(['Origin', 'the faction this unit comes from: flavour'])}>Origin: {originText(s, m)}</p>
            </Panel>
            </div>
            <div className="mc-col b">
            <Panel icon="📈" title="Skills" cls="mc-p-skills"><Skills s={s} cs={cs} send={send} m={m} /></Panel>
            <Panel icon="⚔" title="Fights with" cls="mc-p-fight">
              <Abilities s={s} m={m} send={send} />
            </Panel>
            {!m.captive && <Panel icon={m.thrall ? '⛓' : '🙂'} title={m.thrall ? 'Terror' : 'Morale'} cls="mc-p-mood"><MoodRows s={s} m={m} /></Panel>}{/* D-1103 point 1264 */}
            </div>
          </div>
          <Relations s={s} id={m.id} />
        </div>
      </div>
  );
}
