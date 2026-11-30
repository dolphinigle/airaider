// Base report (D-0320; ui-ai.md "The weekly path"; ui-language.md): the week as result tiles. 'Week N' with the quest's result
// chip; three tiles (🪙 the new gold amount with the week's change, D-0590, ◆ the Prestige gauge from prestigeBar with its change, 🙂 the mercs' mean Morale with its
// change and '▲N can level' from levelSummary; ⛓ Terror as a fourth when thralls exist); each good's overall plus or minus
// this week (report.net: the stock before and after the week resolved); alerts as face
// D-1180: the topic sections (Sections: Level ups, Skill ups, Prestige, The quest, Work and rest, Needs and stock, The company, Around the
// base), each its facts written out, then the comments of the mercs it concerns (large faces, bubbles; the hunger alerts and the
// company's notices fold into them); the week at the
// base (D-0783, D-0786: up to 12 small animated scenes, each unit's most notable fact of the week: hurt this week, levelled up or can
// level, a skill up, joined, back from the quest, healing, training, serving a need, at work with what it made, on loan, no Job); then the work as building tiles (art, worker faces, output chips). Per-merc Morale is in a Drawer.
// D-0540: 'XP this week', a face per unit with its XP gained and bar (D-1180: the level-ups and skill-ups are written out in their sections).
// Everything is read from s.report (the engine wrote it when the week resolved), the week's history lines and engine reads.

import { useEffect, useState, type ReactNode } from 'react';
import { playOnce } from '../present/sound';
import { faceKey, useSpeakOnShow } from '../voice';
import type { GameState, Merc, ReportSkillUp, RungPaid, WorkLine } from '../../engine/types';
import { BUILDINGS } from '../../engine/data';
import { NEED_OF, P, moraleNeed, RESOURCE_GLYPH, RUNG_GLYPH, decayText, innResult, hungerStatus, isHalt, levelGain, levelNote, levelSummary, mpText, prestigeBar, reportSections, rungsPaid, standingAt, questRoute, type PrestigeBar } from '../../engine/index';
import { KIND_ICON, SKILL_ICON, buildingImg, byId, goodIcon, mercImg, mercPlay, r1, unitById, type Act, type Mood } from '../look';
import { GoodIcon } from '../GoodIcon';
import { TicketChips } from '../icons';
import { TypeIcon } from '../TypeIcon';
import { RewardPopup } from '../RewardPopup';
import { unseenBoxes, useBoxesSeen } from '../BoxReveal';
import { starNum } from '../icons';
import { ChoiceBtn, Face, Silhouette, Sprite } from '../ui';
import { Chip, Drawer, Gauge, MoraleArrow, PortraitCard, ScreenHead, signed, num, tip, useUnitCard, type Tone } from '../kit';

/** A face on the report opens its unit's card (read-only here: the popup lists no choices off a planning screen), on a click and a right-click. */
const cardPress = (open: (() => void) | undefined) => open ? {
  style: { cursor: 'pointer' }, onClick: open, onContextMenu: (e: { preventDefault: () => void }) => { e.preventDefault(); open(); },
} : {};
import { Rest } from './parts';
import type { ScreenProps } from './props';
import './results.css';
import { SkillIcon } from '../SkillIcon';
import { SkillXpBlock } from './SkillXpBlock';

/** The week's quest, as it ended (the engine's run result). */
const OUTCOME: Record<string, string> = { win: 'won', retreat: 'retreated', wipe: 'wiped out', failed: 'failed' };
const EPS = 0.05;
const P_ICON = RESOURCE_GLYPH.prestige;
const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const positive = (o: Record<string, number>) => Object.entries(o).filter(([, n]) => n > EPS);

/** What a Job that makes no goods did, as an icon chip with the line in its tip (the text UI's report says the same). */
function effectChip(s: GameState, w: WorkLine): { key: string; icon: ReactNode; text?: string; tone?: Tone; tip: string[] } | null {
  if (w.note === 'patient') return { key: 'patient', icon: '🛌', tip: ['Patients', 'resting in the Infirmary (healing)'] };
  if (w.note === 'lesson') return { key: `lesson-${w.skill}`, icon: w.skill ? <SkillIcon skill={w.skill} /> : '🎓', tip: ['Lesson', `learns ${w.skill}`] }; // D-0405
  if (w.note === 'trainee') return { key: 'trainee', icon: '🎓', tip: ['Trainees', 'training'] };
  if (w.building === 'Training Ground') return { key: 'teach', icon: '🎓', tip: ['Training Ground', 'teaches its students'] };
  const need = NEED_OF[w.building];
  if (need) return { key: 'need', icon: '✓', text: `${need} served`, tone: 'ok', tip: [w.building, `serves ${need}`] };
  if (isHalt(s) && P.calendar.haltBuildings.includes(w.building)) return { key: 'halt', icon: '❄', tip: ['Winter', 'gathers no food in winter'] }; // D-0426
  if (BUILDINGS[w.building]?.category === 'Prestige') return { key: 'prestige', icon: P_ICON, text: num(s.base.prestige.sources[w.building] ?? 0), tone: 'prestige', tip: [w.building, `part of ${P_ICON} held`] };
  // a gatherer or workshop whose work made no goods says so, as the text report's effectOf does
  const cat = BUILDINGS[w.building]?.category;
  if (cat === 'Gatherers' || cat === 'Workshops') return { key: 'nothing', icon: '⚠', text: 'made nothing', tone: 'warn', tip: [w.building, 'no ticked good it can make now: see its card'] };
  const said = ({ Inn: 'recruits: Strangers at the Inn next week', Embassy: 'made no favour (set its tiles to the factions it lobbies: see its card)', 'Training Pit': 'trains the Trainees and the captives\' lessons', 'Contracts Office': 'raises what next week\'s offers pay' } as Record<string, string>)[w.building];
  return said ? { key: 'said', icon: '✓', tip: [w.building, said] } : null;
}

/** The Inn's result in the open (the designer: "end of week should also show inn results right?"): the Unknown its work brought,
 *  waiting for next week, or that nobody came and why. */
function InnResult({ s }: { s: GameState }) {
  const r = innResult(s);
  if (!r) return null;
  return (
    <div className={`wr-new wr-inn${r.came.length ? ' ok' : ''}`} data-testid="report-inn">
      <span aria-hidden="true">🍺</span>
      <span>{r.line}</span>
      {r.came.map(t => <TicketChips key={t.id} t={t} kindIcon={KIND_ICON[t.kind] ?? '❔'} />)}
    </div>
  );
}

/** The building's art at its current step, the ground pattern while the file is missing. */
function Art({ name, tier }: { name: string; tier: number }) {
  const src = buildingImg(name, tier), [bad, setBad] = useState('');
  return bad === src ? <span className="wr-noart" aria-hidden="true" /> : <img src={src} alt="" draggable={false} onError={() => setBad(src)} />;
}

/** One building that worked this week: art, its output chips, the workers' faces (each one's work in the tip). */
function WorkTile({ s, name, lines }: { s: GameState; name: string; lines: WorkLine[] }) {
  const made: Record<string, number> = {};
  for (const w of lines) for (const [g, n] of Object.entries(w.made)) made[g] = (made[g] ?? 0) + n;
  const goods = positive(made).sort((a, b) => b[1] - a[1]);
  const effects = new Map<string, NonNullable<ReturnType<typeof effectChip>>>();
  if (!goods.length) for (const w of lines) { const e = effectChip(s, w); if (e && !effects.has(e.key)) effects.set(e.key, e); }
  const jobs = new Set(lines.map(w => w.job)).size;
  const quiet = !goods.length && !effects.size;
  return (
    <div className={`wr-btile${quiet ? ' quiet' : ''}`} data-testid="work-tile" data-building={name}>
      <span className="wr-bart"><Art name={name} tier={s.base.buildings[name]?.tier ?? 1} /></span>
      <span className="wr-bout">
        {goods.map(([g, n]) => <Chip key={g} size="sm" icon={<GoodIcon good={g} />} n={n} tip={[g, 'made this week']} />)}
        {[...effects.values()].map(e => <Chip key={e.key} size="sm" icon={e.icon} text={e.text} tone={e.tone} tip={e.tip} />)}
      </span>
      <span className="wr-bfoot">
        <span className="wr-faces">{lines.map((w, i) => {
          const m = unitById(s, w.unit), who = m?.name ?? w.unit;
          const lt = [who, jobs > 1 ? w.job : null, `${r1(w.wp)} work`, ...positive(w.made).map(([g, n]) => `${goodIcon(g)} ${r1(n)} ${g}`)];
          return m ? <PortraitCard key={i} m={m} size="xs" level={false} tip={lt} /> : <span key={i} className="wr-who" {...tip(lt)}>{who.split(' ')[0]}</span>;
        })}</span>
        <b className="wr-bname">{name}</b>
      </span>
    </div>
  );
}

// ------------------------------------------------------------ the week at the base (D-0783)

/** The most cards the strip shows (D-0786: "need more"): two rows at the card's width. */
const STRIP_CAP = 10; // D-0796: two rows at 1366 (the designer: "two")
/** A scene's kind, most notable first: one unit fitting several shows the first (so the notable cards are never crowded out). */
const SCENE_KINDS = ['hurt', 'level', 'skill', 'joined', 'quest', 'heal', 'train', 'serve', 'work', 'loan', 'leisure'] as const;
type SceneKind = typeof SCENE_KINDS[number];
interface Scene { kind: SceneKind; unit: string; act: Act; building?: string; text: string; made?: [string, number][]; skill?: string; also?: string }
/** A small string hash (FNV-1a): who a scene shows is dealt by the seed, the week and the kind or unit, so faces change week to week. */
const hash = (k: string): number => { let h = 2166136261; for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

/** A unit's one scene this week: its most notable fact the report holds (null: nothing to show). Every caption is a true fact. */
function sceneOf(s: GameState, m: Merc, ready: Set<string>): Scene | null {
  const sc = sceneOf1(s, m, ready);
  if (!sc) return sc;
  // D-1103 point 732: a unit's other big fact of the week (hurt, a level, a skill up) shows as a small tag on its scene
  const r = s.report!, x = r.xp?.[m.id], hurt = m.injuries.find(i => i.week === r.week), up = (r.skillUps ?? []).find(k => k.unit === m.id);
  const also = [hurt && sc.kind !== 'hurt' ? `hurt: ${hurt.name}` : '', x?.leveled && sc.kind !== 'level' ? `Lv ${x.leveled.from} → ${x.leveled.to}` : '',
    up && sc.kind !== 'skill' && !(sc.kind === 'hurt' && x?.leveled) ? `${up.skill} ${up.from} → ${up.to}` : ''].filter(Boolean);
  return also.length ? { ...sc, also: also[0] } : sc;
}
function sceneOf1(s: GameState, m: Merc, ready: Set<string>): Scene | null {
  const r = s.report!, x = r.xp?.[m.id], w = r.work.find(l => l.unit === m.id), u = m.id;
  const hurt = m.injuries.find(i => i.week === r.week), up = (r.skillUps ?? []).find(k => k.unit === u);
  if (hurt) return { kind: 'hurt', unit: u, act: 'hurt', text: `hurt: ${hurt.name}` };
  if (x?.leveled) return { kind: 'level', unit: u, act: 'celebrate', text: `Lv ${x.leveled.from} → ${x.leveled.to}` };
  if (ready.has(u)) return { kind: 'level', unit: u, act: 'celebrate', text: 'can level up' };
  if (up) return { kind: 'skill', unit: u, act: 'celebrate', skill: up.skill, text: `${up.skill} ${up.from} → ${up.to}` };
  if (m.joined === r.week) return { kind: 'joined', unit: u, act: 'walk', text: 'joined this week' };
  if (x?.did === 'quest') return { kind: 'quest', unit: u, act: r.quest?.outcome === 'win' ? 'celebrate' : 'hurt', text: r.quest ? `${OUTCOME[r.quest.outcome] ?? r.quest.outcome}: ${r.quest.title}` : 'on the quest' };
  if (w?.note === 'patient') { const n = m.injuries.length; return { kind: 'heal', unit: u, act: 'rest', building: w.building, text: `healing in the ${w.building}${n ? ` · ${n} ${n > 1 ? 'injuries' : 'injury'} left` : ''}` }; }
  if (w && (w.note === 'lesson' || w.note === 'trainee')) return { kind: 'train', unit: u, act: 'serious', building: w.building, text: w.skill ? `learns ${w.skill}` : `trains at the ${w.building}` };
  if (w && !w.note && !positive(w.made).length && NEED_OF[w.building]) return { kind: 'serve', unit: u, act: 'work', building: w.building, text: `serves ${NEED_OF[w.building]} at the ${w.building}` };
  if (w && !w.note && positive(w.made).length) return { kind: 'work', unit: u, act: 'work', building: w.building, text: `at the ${w.building}`, made: positive(w.made) };
  if (w && !w.note) return { kind: 'work', unit: u, act: 'work', building: w.building, text: `works at the ${w.building}` }; // a Job that makes no goods (Prestige, a service)
  if (x?.did === 'loan') return { kind: 'loan', unit: u, act: 'walk', text: 'out on loan' };
  if (x?.did === 'idle') return { kind: 'leisure', unit: u, act: 'leisure', text: 'no Job this week' };
  return null;
}

/** The week's scenes (D-0783, D-0786): every unit's one scene, then a card for each kind that happened (dealt by the seed, the week
 *  and the kind, those with frames for the act first), then the room left up to STRIP_CAP dealt among the rest by the seed, the week
 *  and the unit. A unit is on one card at most; the cards stand in kind order, the notable first. */
function weekScenes(s: GameState): Scene[] {
  const r = s.report!, ready = new Set(levelSummary(s).ready);
  const all = [...s.roster.mercs, ...s.roster.thralls].map(m => sceneOf(s, m, ready)).filter((x): x is Scene => !!x);
  const pick: Scene[] = [], used = new Set<string>();
  for (const k of SCENE_KINDS) {
    const of = all.filter(x => x.kind === k);
    if (!of.length || pick.length >= STRIP_CAP) continue;
    // D-1103 point 497: a failed quest shows its whole squad (all of them came back from it), up to the cap
    if (k === 'quest' && r.quest && r.quest.outcome !== 'win') { for (const sc of of.slice(0, STRIP_CAP - pick.length)) { pick.push(sc); used.add(sc.unit); } continue; }
    const framed = of.filter(x => mercPlay(unitById(s, x.unit), x.act)), pool = framed.length ? framed : of;
    const sc = pool[hash(`${s.seed}:${r.week}:${k}`) % pool.length]!;
    pick.push(sc); used.add(sc.unit);
  }
  const rest = all.filter(x => !used.has(x.unit)).sort((a, b) => hash(`${s.seed}:${r.week}:${a.unit}`) - hash(`${s.seed}:${r.week}:${b.unit}`));
  pick.push(...rest.slice(0, Math.max(0, STRIP_CAP - pick.length)));
  return pick.sort((a, b) => SCENE_KINDS.indexOf(a.kind) - SCENE_KINDS.indexOf(b.kind));
}

/** The gap between two cards coming in (D-1103 point 732). */
const STEP_MS = 180;
/** A scene's moment, over its stage (D-1103 point 732): a hurt card's injury, a level-up's banner, a skill up's skill; none for the rest. */
function sceneFx(sc: Scene): ReactNode {
  if (sc.kind === 'hurt') return <b className="wr-fx-hurt">{sc.text.replace(/^hurt: /, '')}</b>;
  if (sc.kind === 'level') return <b className="wr-fx-lv">{sc.text.startsWith('can') ? 'can level' : 'LEVEL UP'}</b>;
  if (sc.kind === 'skill' && sc.skill) return <b className="wr-fx-sk"><SkillIcon skill={sc.skill} /> up</b>;
  return null;
}

/** The week at the base (D-0783; the designer: "a cute section where you put animations in, e.g., someone working and how much its
 *  producing, someone resting, someone leisuring"): a small scene per kind of week, the unit's frames playing over its building's
 *  art (a plain ground where there is none), the caption written under it. A click or right-click on a scene opens the unit's card. */
function WeekStrip({ s }: { s: GameState }) {
  const card = useUnitCard(), scenes = weekScenes(s), week = s.report?.week;
  // D-1103 point 732: the cards come in one after another, each playing its moment; a hurt card's thud, a level-up's fanfare as it lands
  useEffect(() => {
    const ts = scenes.flatMap((sc, i) => sc.kind === 'hurt' ? [setTimeout(() => playOnce('hit-flesh', 0.6), i * STEP_MS + 350)]
      : sc.kind === 'level' && !sc.text.startsWith('can') ? [setTimeout(() => playOnce('level-up'), i * STEP_MS + 450)] : []);
    return () => ts.forEach(clearTimeout);
  }, [week]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!scenes.length) return null;
  return (
    <div className="wr-week" data-testid="week-strip">
      {scenes.map((sc, i) => {
        const m = unitById(s, sc.unit)!, b = sc.building ? s.base.buildings[sc.building] : undefined, fx = sceneFx(sc);
        return (
          <figure key={sc.unit} className={`wr-scene k-${sc.kind}`} style={{ '--i': i } as React.CSSProperties} data-testid="week-scene" data-kind={sc.kind} data-card={m.id} {...cardPress(() => card.openUnit(m.id))}
            {...tip([m.name, sc.text, 'click: the card'])}>
            <span className="wr-stage">
              {b ? <img className="wr-bg" src={buildingImg(b.name, b.tier)} alt="" draggable={false} /> : <span className="wr-ground" aria-hidden="true" />}
              <span className="wr-fig"><Sprite m={m} pose={sc.act} name={m.name} /></span>
              {fx && <span className="wr-fx" aria-hidden="true">{fx}</span>}
            </span>
            <figcaption>
              <b>{m.name.split(' ')[0]}</b>
              <span className="wr-fact">{sc.skill && <span className="wr-sk" aria-hidden="true"><SkillIcon skill={sc.skill} /></span>}{sc.text}</span>
              {sc.also && <span className="wr-also" data-testid="week-scene-also">{sc.also}</span>}
              {sc.made && sc.made.length > 0 && <span className="wr-made">{sc.made.map(([g, n]) => <Chip key={g} size="sm" icon={<GoodIcon good={g} />} n={n} tip={[g]} />)}</span>}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

/** One result tile: the icon, the big number, its change and whatever sits under it. */
function Tile({ icon, n, delta, tone, tipLines, testid, children }: { icon: string; n: ReactNode; delta?: number; tone: Tone; tipLines: (string | false | null | undefined)[]; testid: string; children?: React.ReactNode }) {
  return (
    <div className={`wr-tile t-${tone}`} data-testid={testid}>
      <span className="wr-tkey" tabIndex={0} {...tip(tipLines)}>
        <span className="wr-tic" aria-hidden="true">{icon}</span><b className="wr-tn">{n}</b>
        {delta != null && Math.abs(delta) >= EPS && <span className={`k-d ${delta > 0 ? 'up' : 'down'}`}>{signed(delta)}</span>}
      </span>
      {children}
    </div>
  );
}

/** The Morale menu, a row a unit (the designer, 2026-11-14: "morale menu should just show max level of each", "and next morale for
 *  next ma level"): the highest level its Morale (a thrall's Terror) supports, then its score and the score the next level needs. */
function MoraleList({ s }: { s: GameState }) {
  const r = s.report!;
  return (
    <div className="wr-mlist">{r.morale.map(x => {
      const m = unitById(s, x.unit), word = m?.thrall ? 'Terror' : 'Morale', ic = m?.thrall ? '⛓' : '🙂', nx = m ? moraleNeed(m, x.level + 1) : (P.morale.forLevel[x.level + 1] ?? Infinity), need = Number.isFinite(nx) ? nx : undefined; // D-0840: higher while over the manpower limit
      return (
        <span key={x.unit} className={`wr-mrow${m?.thrall ? ' thrall' : ''}`} data-testid="morale-row">
          {m ? <PortraitCard m={m} size="xs" level={false} /> : null}
          <b>{m?.name ?? x.unit}</b>
          <span className="wr-marr" {...tip([`${word} ${r1(x.after)}`, `supports up to Lv ${x.level}`, need != null ? `Lv ${x.level + 1} needs ${word} ${r1(need)}` : 'the highest level'])}>
            Max Lv {x.level}{need != null && <span className="wr-mnext"> · {ic} {r1(x.after)} / {r1(need)} for Lv {x.level + 1}</span>}
          </span>
        </span>
      );
    })}</div>
  );
}

/** What the unit did this week, for the face's tip (D-0540). */
const DID: Record<string, string> = { quest: 'on the quest', work: 'worked', lesson: 'a lesson', patient: 'resting in the Infirmary', loan: 'on loan', idle: 'no Job' };

/**
 * D-0540: 'XP this week': a face per merc that gained XP or holds a full bar (a thrall only when it gained), '+N' and its XP bar
 * (this week's gain in green); a unit that levelled at the week's end glows (D-0544). D-1180: its level-up, a held one and its skill-ups
 * are written out in the Level ups and Skill ups sections (Sections), with the comments.
 */
function XpStrip({ s }: { s: GameState }) {
  const r = s.report!, xp = r.xp;
  if (!xp) return null;
  const ups = r.skillUps ?? [];
  const units = [...s.roster.mercs, ...s.roster.thralls].filter(m => { const x = xp[m.id]; return x && (x.got > 0 || x.leveled || ups.some(u => u.unit === m.id) || (!m.thrall && x.need != null && x.after >= x.need)); });
  if (!units.length) return null;
  return (
    <div className="wr-xp" data-testid="xp-strip">
      <span className="wr-xp-h" {...tip(['XP this week', "each unit's XP gained and its bar toward the next level"])}>XP this week</span>
      {units.map(m => {
        const x = xp[m.id]!, lv = x.leveled, n = levelNote(s, m), max = x.need ?? Math.max(1, x.after);
        const from = lv ? 0 : x.before; // D-0544: a new level's bar starts empty
        const lines = [m.name, `${DID[x.did] ?? x.did}${x.at ? `: ${x.at}` : ''}`, `+${x.got} XP · ${x.after}${x.need != null ? ` / ${x.need}` : ''}`, lv && `Levelled up: Lv ${lv.from} → ${lv.to}`, n.line];
        return (
          <figure key={m.id} className={`wr-xpc${lv ? ' ready' : n.state ? ` ${n.state}` : ''}`} data-testid="xp-unit" data-unit={m.id}>
            <PortraitCard m={m} size="xs" tip={lines} />
            <b className="wr-xpn">+{x.got}</b>
            <Gauge size="sm" tone="xp" value={x.after} max={max} segments={[{ n: Math.min(from, max) }, { n: Math.max(0, Math.min(x.after, max) - from), tone: 'ok' }]} tip={lines} />
          </figure>
        );
      })}
    </div>
  );
}

/** D-0590: the face for what the week was about. */
const TALK_MOOD: Partial<Record<string, Mood>> = { healed: 'happy', leveled: 'happy', skill: 'happy', win: 'happy', hurt: 'shocked', loss: 'serious', hungry: 'serious', held: 'serious',
  shortage: 'serious', runout: 'serious', request: 'happy', rare: 'happy', death: 'serious' }; // D-0629, D-0630: the new kinds
/** D-0638: a bubble's colour by what the line is about (the note's kind): green good news, red bad news, yellow commentary (the rest). */
const TALK_TONE: Partial<Record<string, 'good' | 'bad'>> = { leveled: 'good', skill: 'good', win: 'good', rung: 'good', rich: 'good', ticket: 'good', newcomer: 'good', built: 'good', cheered: 'good', rare: 'good', loan: 'good', healed: 'good',
  held: 'bad', death: 'bad', left: 'bad', hurt: 'bad', loss: 'bad', hungry: 'bad', sank: 'bad', shortage: 'bad', runout: 'bad' };
/**
 * D-1180 (D-1103 point 714; the designer: "there are sections to level up, skill xp up, new prestige reached, and idle work etc. Mercs
 * should COMMENT on context"; "the dialogue is not the content"): the week's talk in topic sections (engine reportSections). Each card
 * says plainly what happened first (its facts, each a line with its icon and the unit's small face), then the mercs it concerns
 * comment under them: a large face and a bubble with the name and the line (the AI's when it arrived, else the stock comment; flavor
 * only, D-0467). D-0607: a level-up held by Morale makes its card and bubble the loud red. A card shows even when nobody comments.
 */
function Sections({ s }: { s: GameState }) {
  const secs = reportSections(s.report!), card = useUnitCard();
  const first = secs.flatMap(x => x.talk)[0], fm = first ? unitById(s, first.unit) : undefined;
  useSpeakOnShow(fm, first ? faceKey((first.face as Mood | undefined) ?? TALK_MOOD[first.about ?? ''] ?? 'neutral') : null, `${s.report!.week}:${first?.unit}`); // D-0785
  if (!secs.length) return null;
  return (
    <div className="wr-topics" data-testid="report-topics">{secs.map(x => (
      <section key={x.topic} className={`wr-topic t-${x.topic}${x.warn ? ' warn' : ''}`} data-testid="report-topic" data-topic={x.topic} data-warn={x.warn || undefined}>
        <h3 className="wr-topic-h"><span className="wr-topic-ic" aria-hidden="true">{x.icon}</span>{x.title}{x.key != null && <b className="wr-topic-n" data-testid="topic-key">{x.key}</b>}</h3>
        {x.facts.length > 0 && <ul className="wr-facts">{x.facts.map((f, i) => {
          const m = f.unit ? unitById(s, f.unit) : undefined;
          return (
            <li key={i} className={`wr-fact2${f.tone ? ` ${f.tone}` : ''}`} data-testid="topic-fact" data-unit={f.unit}>
              <span className="wr-fic" aria-hidden="true">{f.skill ? <SkillIcon skill={f.skill} /> : f.icon}</span>
              {m && <span className="wr-fface" {...cardPress(() => card.openUnit(m.id))}><PortraitCard m={m} size="xs" level={false} /></span>}
              <span className="wr-ftext">{f.text}</span>
            </li>
          );
        })}</ul>}
        {x.talk.length > 0 && <div className="wr-talk" data-testid="report-talk">{x.talk.map((t, i) => {
          const m = unitById(s, t.unit), n = m?.name ?? t.unit, held = t.about === 'held', tone = TALK_TONE[t.about ?? ''] ?? 'note';
          return (
            <div key={`${t.unit}:${i}`} className={`wr-say ${tone}${held ? ' warn' : ''}`} data-testid="report-say" data-unit={t.unit} data-tone={tone} data-warn={held || undefined}>
              <span className="wr-sayface" data-card={m ? t.unit : undefined} {...cardPress(m ? () => card.openUnit(t.unit) : undefined)}><Face m={m} name={n} big mood={(t.face as Mood | undefined) ?? TALK_MOOD[t.about ?? ''] ?? 'neutral'} /></span>
              <div className="wr-sayb">
                <b className="wr-sayn">{n}</b>
                <p>{t.line}</p>
              </div>
            </div>
          );
        })}</div>}
      </section>
    ))}</div>
  );
}

/** A report line that changes the roster or pays out (a merc leaves or dies, a Prestige prize, a contract's result, no medicine): its icon; null for the routine lines. */
function newsIcon(l: string): string | null {
  if (/ LEFT: /.test(l)) return '🚪';
  if (/\b(dies|died)\b/.test(l)) return '☠';
  if (/^Prestige \d+ reached: /.test(l)) return '🎁';
  if (/^Contracts: /.test(l)) return '📜';
  if (/^No medicine: /.test(l)) return '🩹';
  if (/ is healed: treatment \d+ gold\.$/.test(l)) return '💚'; // D-0662: the treatment fee paid
  if (/ is ready to heal: \d+ gold short/.test(l)) return '🩹'; // ... or short of gold
  return null;
}

// ------------------------------------------------------------ D-0593: the week's reward popups

/** Which week's popups were shown, and how many of them (a re-render or a reload does not replay them): a module copy and a
 *  per-browser one (view state only, never the game's). */
const POP_KEY = 'airaider.v5.popSeen';
interface PopSeen { seed: number; week: number; done: number }
let popSeen: PopSeen | null = null;
function readSeen(): PopSeen | null {
  if (popSeen) return popSeen;
  try { const v = JSON.parse(localStorage.getItem(POP_KEY) ?? 'null') as PopSeen | null; if (v && typeof v.seed === 'number' && typeof v.week === 'number') popSeen = v; } catch { /* storage off */ }
  return popSeen;
}
function saveSeen(v: PopSeen): void {
  popSeen = v;
  try { localStorage.setItem(POP_KEY, JSON.stringify(v)); } catch { /* storage off: the module copy holds it for the session */ }
}

/** A rung's reward as its picture: the good's or the relic Type's image, a ticket's kind icon, the gold coin. */
function RungArt({ r }: { r: RungPaid }) {
  if (r.kind === 'goods' && r.good) return <GoodIcon good={r.good} />;
  if (r.kind === 'relic') return <TypeIcon type={r.type} />;
  return <span aria-hidden="true">{KIND_ICON[r.kind] ?? RUNG_GLYPH[r.kind] ?? '🎁'}</span>;
}

/** One unit's card in the week's growth popup: the splash art, the name, 'Lv 4 → 5' and what the level gave (levelGain: HP, Power,
 *  wage) when it leveled, then each skill it raised this week (the designer, 2026-11-14: skill level-ups are popup news too). */
function LevelCard({ s, m, lv, skills }: { s: GameState; m: Merc; lv?: { from: number; to: number }; skills: ReportSkillUp[] }) {
  const g = lv ? levelGain(s, m, lv.from) : null, src = mercImg(m, 'splash') ?? mercImg(m, 'celebrate'); // the designer, 2026-11-15: "level up popup probably better use splash art?" (the celebrate pose only when a unit has no splash)
  const rows: [string, string, [number, number]][] = !g ? [] : [['❤', 'HP', g.hp], ...(m.thrall ? [] : [['⚔', 'Power', g.power], ['🪙', 'Wage', g.wage]] as [string, string, [number, number]][])];
  return (
    <figure className="rwp-unit" data-testid="levelup-unit" data-unit={m.id} style={{ margin: 0 }}>
      <span className="rwp-ufig"><span className="rwp-rays" aria-hidden="true" />{src ? <img src={src} alt={`${m.name}, splash art`} /> : <Silhouette name={m.name} tone={m.thrall ? 'cap' : 'merc'} pose="celebrate" />}</span>
      <b className="rwp-uname">{m.name}</b>
      {lv && <span className="rwp-ulv"><span className="from">Lv {lv.from}</span>→<span className="to">Lv {lv.to}</span></span>}
      <span className="rwp-ugain">
        {rows.filter(([, , [a, b]]) => a !== b).map(([ic, label, [a, b]]) => (
          <span key={label} {...tip([label, `${num(a)} → ${num(b)}`])}><span><span aria-hidden="true">{ic}</span> {label}</span><span>{num(a)} → <b>{num(b)}</b></span></span>
        ))}
        {skills.map(k => (
          <span key={k.skill} data-testid="skillup-row" {...tip([k.skill, `skill level ${num(k.from)} → ${num(k.to)}`])}><span><SkillIcon skill={k.skill} /> {k.skill}</span><span>{num(k.from)} → <b>{num(k.to)}</b></span></span>
        ))}
      </span>
    </figure>
  );
}

/**
 * D-0593: as the report opens, one popup a Prestige rung paid this week (report.rungs; a big prize louder), then one popup for all
 * the week's level-ups (report.xp's `leveled`). Each shows once a save's week.
 */
function WeekPopups({ s, pb }: { s: GameState; pb: PrestigeBar }) {
  useBoxesSeen();
  const r = s.report!, rungs = r.rungs ?? [];
  const sk = r.skillUps ?? [];
  const ups = [...s.roster.mercs, ...s.roster.thralls].flatMap(m => {
    const lv = r.xp?.[m.id]?.leveled, skills = sk.filter(k => k.unit === m.id);
    return lv || skills.length ? [{ m, lv, skills }] : [];
  });
  const leveled = ups.filter(u => u.lv).length;
  const n = rungs.length + (ups.length ? 1 : 0);
  const [i, setI] = useState(() => { const v = readSeen(); return v && v.seed === s.seed && v.week === r.week ? v.done : 0; });
  if (i >= n || unseenBoxes(s) > 0) return null; // D-1099: the week's lootbox reveals first
  const close = () => { saveSeen({ seed: s.seed, week: r.week, done: i + 1 }); setI(i + 1); };
  const j = i;
  if (j < rungs.length) {
    const i = j, g = rungs[i]!, after = rungs[i + 1] ?? (pb.open ? pb.next : null);
    const k = rungsPaid(s) - (rungs.length - 1 - i), st = standingAt(k), fresh = st.index > standingAt(k - 1).index; // D-0629: the standing at this rung
    return (
      <RewardPopup key={i} open onClose={close} testid="rung-popup" loud={g.prize} sound="success" button={g.prize ? 'Wonderful!' : 'Nice!'}
        title={<>{P_ICON} Prestige {num(g.at)} reached</>} art={<RungArt r={g} />} headline={g.reward}
        lines={[<span key="st" className="rwp-line" data-testid="rung-standing">🏅 {fresh ? `A new standing: ${st.name}!` : st.name}</span>, g.prize ? '🎁 A big prize' : null, g.detail ?? null, g.limit != null ? <span key="mp" className="rwp-line" data-testid="rung-manpower">👥 The manpower limit rises to {mpText(g.limit)}</span> : null, after ? <span className="rwp-line next" data-testid="rung-next">next: {P_ICON} {num(after.at)}: {after.reward}</span> : null]} />
    );
  }
  return (
    <RewardPopup key={i} open onClose={close} testid="levelup-popup" wide={ups.length > 1} sound="levelUp" button="Nice!" title={leveled ? '⤒ Level up!' : '⤒ Skills improved'}
      lines={[ups.length > 1 ? `${ups.length} units grew stronger this week` : `${ups[0]!.m.name} grew stronger this week`]}>
      <div className="rwp-units">{ups.map(u => <LevelCard key={u.m.id} s={s} m={u.m} lv={u.lv} skills={u.skills} />)}</div>
    </RewardPopup>
  );
}

export function Report({ s, cs, send, aiWait, prepping }: ScreenProps) {
  const r = s.report, next = byId(cs, 'next');
  const [moraleOpen, setMoraleOpen] = useState(false);
  // D-1101 point 2 (the designer: "end of week disable next week until the net week is written"): Next week waits, disabled, until next week's
  // quest cards are back; with the AI off it never waits
  const cta = <div className="row end">{aiWait || prepping
    ? <button type="button" className="btn go big" disabled data-testid="next-wait" {...tip(['Writing next week\'s quests', 'Next week opens once they are written'], { named: true })}><span className="tray-spin" aria-hidden="true" /> ✍ Writing next week…</button>
    : <ChoiceBtn c={next} send={send} kind="go big">Next week ▸</ChoiceBtn>}</div>;
  if (!r) return <section className="screen wr">{cta}</section>;
  const h = s.history.find(x => x.week === r.week), was = s.history.find(x => x.week === r.week - 1);

  // 🪙 the week's own change (the report's gold as the week resolved, as the CLI's result line), its parts in the tip
  const run = r.quest && s.quest.run?.quest.id === r.quest.quest ? s.quest.run : null;
  const questGold = run ? run.paid ?? run.banked.gold : 0;
  const goldD = r.gold ? r.gold.after - r.gold.before : null;
  const treat = r.treatment ?? 0; // D-0662: treatment fees paid
  const infl = r.decay?.gold ?? 0; // D-0790: the week's inflation
  const rest = goldD == null ? 0 : goldD - questGold + r.wages + treat + infl;
  const goldTip = ['Gold this week', r.gold && `🪙 ${r.gold.before} → ${r.gold.after}`, run && `quest +${num(questGold)}`, `wages −${num(r.wages)}`, treat > 0 && `treatment −${num(treat)}`,
    infl > 0 && `inflation −${num(infl)}`, Math.abs(rest) >= 0.5 && `loans and the rest ${rest > 0 ? '+' : '−'}${num(Math.abs(rest))}`];

  // ◆ Prestige held with its change and the gauge (in use hatched, free bright, the next rung as the tick)
  const pb = prestigeBar(s), held = r.prestige.held, free = held - r.prestige.inUse, presD = was ? held - was.prestigeHeld : undefined;
  const pmax = Math.max(pb.next.at, held, 1) * 1.05;
  const presTip = ['Prestige', `held ${num(held)} · in use ${num(r.prestige.inUse)} · free ${num(free)}`, was && `last week ${num(was.prestigeHeld)}`, pb.open && `next rung ${P_ICON} ${num(pb.next.at)}: ${pb.next.reward}`];

  // 🙂 the mercs' mean Morale (the week's history line, as the CLI's result line) and who can level
  const thrallIds = new Set(s.roster.thralls.map(t => t.id));
  const mercRows = r.morale.filter(x => !thrallIds.has(x.unit)), thrallRows = r.morale.filter(x => thrallIds.has(x.unit));
  const moraleNow = h ? h.moraleAvg : mean(mercRows.map(x => x.after));
  const moraleWas = was ? was.moraleAvg : mean(mercRows.map(x => x.before)); // D-0590: the tile reads 'last week → now', as a unit's Morale does (D-0542)
  const lv = levelSummary(s);
  const lvNames = lv.ready.map(id => unitById(s, id)?.name ?? id);
  const terrorNow = mean(thrallRows.map(x => x.after)), terrorD = terrorNow - mean(thrallRows.map(x => x.before));

  // goods: one chip per good with its overall change this week (the engine's stock before and after: the quest's goods, made,
  // used; an old save's report has made − used), the losses first
  const brought = run?.banked.goods ?? {};
  const goods = [...new Set([...Object.keys(r.net ?? {}), ...Object.keys(r.made), ...Object.keys(r.used)])]
    .map(g => ({ g, made: r.made[g] ?? 0, used: r.used[g] ?? 0, quest: brought[g] ?? 0, decayed: r.decay?.goods[g] ?? 0, net: r.net ? r.net[g] ?? 0 : (r.made[g] ?? 0) - (r.used[g] ?? 0) }))
    .filter(x => Math.abs(x.net) >= EPS && (x.made > EPS || x.used > EPS || x.quest > EPS)).sort((a, b) => a.net - b.net); // D-0790: decay alone is the line below
  const decayed = decayText(r.decay);

  // the work, building by building in the report's order
  const byBuilding = new Map<string, WorkLine[]>();
  for (const w of r.work) byBuilding.set(w.building, [...(byBuilding.get(w.building) ?? []), w]);

  // the lines the tiles and chips do not already show (deaths, leaves, prizes, contracts, lessons …)
  const shown = new Set([...s.roster.mercs.map(m => `${m.name} can level up.`), ...s.roster.mercs.flatMap(m => hungerStatus(m).map(x => `${m.name}: ${x.text}.`))]);
  const lines = r.lines.filter((l, i) => !(i === 0 && /^Gold -?\d+ → -?\d+\.$/.test(l)) && !shown.has(l));
  // the lines that change the roster or pay out stay open, each with its icon; the routine ones (lessons, Pit, fed again) go behind 📜
  // D-1180: a rung paid is the Prestige section's and a leave The company's, so they are not repeated here
  const news = lines.filter(l => !/^Prestige \d+ reached: /.test(l) && !/ LEFT: \w+ was short /.test(l)).map(l => ({ l, icon: newsIcon(l) })).filter((x): x is { l: string; icon: string } => x.icon != null);
  const notes = lines.filter(l => newsIcon(l) == null);
  const name = (id: string): string => unitById(s, id)?.name ?? id;

  return (
    <section className="screen wr">
      <ScreenHead title={`Week ${r.week}`} cs={cs} send={send}
        right={r.quest && (() => { const way = run ? questRoute(s, run.quest) : null; /* D-1146: where the squad went, in words */ return <span data-testid="report-where"><Chip icon="⚔"
          text={`${OUTCOME[r.quest.outcome] ?? r.quest.outcome}${way ? ` · ${way.place.name}, ${way.where}` : ''}`} tone={r.quest.outcome === 'win' ? 'ok' : 'bad'} tip={["This week's quest", r.quest.title, way?.line]} /></span>; })()} />
      {r.events?.length ? <div className="wr-events">{r.events.map(e => <Chip key={e} size="sm" icon="📣" text={e} tip={['This week\'s event', e]} />)}</div> : null}
      <div className="wr-tiles" data-testid="result-tiles">
        <Tile testid="tile-gold" icon="🪙" tone="gold" n={num(r.gold ? r.gold.after : s.gold)} delta={goldD ?? undefined} tipLines={goldTip}>
          {r.gold && <span className="wr-tsub mono" data-testid="gold-was">was {num(r.gold.before)}{infl > 0 ? ` · inflation −${num(infl)}` : ''}</span>}
        </Tile>
        <Tile testid="tile-prestige" icon={P_ICON} tone="prestige" n={num(held)} delta={presD} tipLines={presTip}>
          {pb.open && <Gauge size="md" tone="prestige" value={held} max={pmax} target={{ at: pb.next.at, icon: pb.next.prize ? '🎁' : undefined }}
            segments={[{ n: Math.min(r.prestige.inUse, held), hatch: true }, { n: Math.max(0, free) }]} tip={presTip} />}
          {pb.open && <span className="wr-tsub">{num(free)} free</span>}
        </Tile>
        <Tile testid="tile-morale" icon="🙂" tone="morale" n={<MoraleArrow now={moraleWas} after={moraleNow} />} tipLines={['Morale', 'the mercs\' mean', was && h && `last week ${num(was.moraleAvg)}`]}>
          <span className="wr-tsub">
            {lv.ready.length > 0 && <span className="wr-lv" data-testid="can-level-n" {...tip(['Can level up', ...lvNames])}>▲{lv.ready.length} can level</span>}
            <button type="button" className="btn small wr-mbtn" data-testid="morale-drawer" onClick={() => setMoraleOpen(true)}>🙂 Morale ▸</button>
          </span>
        </Tile>
        {thrallRows.length > 0 && <Tile testid="tile-terror" icon="⛓" tone="terror" n={<MoraleArrow now={terrorNow - terrorD} after={terrorNow} />} tipLines={['Terror', 'the thralls\' mean']} />}
      </div>
      {goods.length > 0 && (
        <div className="wr-goods" data-testid="goods-net" {...tip(['Goods this week', 'each good\'s stock change'])}>{goods.map(x => (
          <span key={x.g} data-good={x.g} data-net={x.net > 0 ? 'up' : 'down'}><Chip size="sm" icon={<GoodIcon good={x.g} />} n={`${x.net > 0 ? '+' : '−'}${num(Math.abs(x.net))}`} tone={x.net > 0 ? 'ok' : 'bad'}
            tip={[`${x.g} ${x.net > 0 ? '+' : '−'}${num(Math.abs(x.net))}`, x.quest > EPS && `from the quest +${num(x.quest)}`, x.made > EPS && `made +${num(x.made)}`, x.used > EPS && `used −${num(x.used)}`, x.decayed > EPS && `decayed −${num(x.decayed)}`]} /></span>
        ))}</div>
      )}
      {decayed && <p className="note small" data-testid="report-decay">🕸 {decayed}</p>}
      <XpStrip s={s} />
      <SkillXpBlock s={s} title="Skill XP this week" did={id => { const x = r.xp?.[id]; return x ? `${DID[x.did] ?? x.did}${x.at ? `: ${x.at}` : ''}` : ''; }} /> {/* D-1020 */}
      <Sections s={s} />
      <WeekStrip s={s} />
      {byBuilding.size > 0 && <div className="wr-work" data-testid="work-tiles">{[...byBuilding].map(([b, lines]) => <WorkTile key={b} s={s} name={b} lines={lines} />)}</div>}
      <InnResult s={s} />
      {news.length > 0 && <div className="wr-news" data-testid="report-news">{news.map((x, i) => <div key={i} className="wr-new"><span aria-hidden="true">{x.icon}</span> {x.l.replace(/ \(D-\d+\)/g, '')}</div>)}</div>}
      {notes.length > 0 && <details className="rw-log"><summary {...tip(['This week\'s notes', `${notes.length} lines`])}>📜 {notes.length}</summary><div className="log">{notes.map((l, i) => <div key={i}>{l}</div>)}</div></details>}
      <Drawer open={moraleOpen} onClose={() => setMoraleOpen(false)} title="Morale" icon="🙂" testid="morale-list"><MoraleList s={s} /></Drawer>
      <WeekPopups key={`${s.seed}:${r.week}`} s={s} pb={pb} />
      <Rest cs={cs} send={send} handled={['continue']} />
      {cta}
    </section>
  );
}
