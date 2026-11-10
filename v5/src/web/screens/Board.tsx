// Quest board (D-0305, D-0310, D-0320; ui-ai.md "The weekly path"; ui-language.md): three contract posters, then the squad picker
// (a roster grid of portrait tiles and a sticky squad bar). Every press is a listed choice: a poster or a tab (selectQuest), a tile
// (squad add / remove), ↑ (squad up), ⤒ (levelUp), Auto-pick (fill), Skip, Send (ok); anything else stays in Rest. Odds, check
// goers and costs are the engine's (estimateQuest, checkPreview, the ok choice's preview, awayCost); the GUI only shows them.

import { useState, type ReactNode } from 'react';
import type { Choice, Drop, GameState, Merc, Quest, QuestNode } from '../../engine/types';
import { JOBS } from '../../engine/data';
import {
  NEED_GLYPH, awayCost, checkPreview, effLevel, estimateQuest, fightMerc, gateChance, goldMult, jobOf, levelGate, loansOf, maxHp, nextSquadStep, power, questGold,
  shownSquad, targetingOpen, ticketShown, xpToNext,
} from '../../engine/index';
import { BATTLE_MOD } from '../../ai/prompts/common';
import { FAMILY_ICON, KIND_ICON, MOD_ICON, SKILL_ICON, TYPE_ICON, byId, findChoice, foeImg, goodIcon, pct } from '../look';
import { StarRow, TicketChips, WhoIcons, starNum } from '../icons';
import { Badge, Chip, Dock, Drawer, Gauge, NodeChip, Panel, Pips, PortraitCard, Ring, ScreenHead, Slot, Tabs, num, tip, type BadgeSpec } from '../kit';
import { EventBannerBox, LibraryGuide } from './common';
import { Rest } from './parts';
import type { ScreenProps } from './props';
import './board.css';

type Send = ScreenProps['send'];
const SKULLS: Record<string, number> = { easy: 1, medium: 2, hard: 3 };
/** Display bands for the poster's risk badges (display only, no rule): red from these shares of the test runs. */
const HURT_RED = 0.5, DEATH_RED = 0.1;

export function jobText(s: GameState, id: string): string {
  const j = jobOf(s, id);
  return j ? `${JOBS[j.building]?.[j.job]?.name ?? 'Job'} @ ${j.building}` : 'no Job';
}

/** The drawer's Job line: the building alone when it has one Job (its name says nothing more), else the Job @ the building. */
function jobLine(s: GameState, id: string): string {
  const j = jobOf(s, id);
  if (!j) return '💤 no Job';
  return (JOBS[j.building]?.length ?? 0) > 1 ? jobText(s, id) : j.building;
}

/** The squad an estimate is shown for: the engine's shownSquad, the same squad the text UI's board odds rate. */
const squadFor = (s: GameState, q: Quest): string[] => shownSquad(s, q);
const mercOf = (s: GameState, id: string): Merc | undefined => s.roster.mercs.find(m => m.id === id);
const first = (s: GameState, ids: string[]): string => ids.map(id => mercOf(s, id)?.name.split(' ')[0]).filter(Boolean).join(', ');

/** A drop in words for a tip: goods with their icon, an Unknown with its kind icon and its leans (D-0466, ticketShown). */
const dropTip = (d: Drop): string => (d.kind === 'goods' ? `${goodIcon(d.good)} ${d.qty} ${d.good}` : `${KIND_ICON[d.ticket.kind] ?? '❔'} ${ticketShown(d.ticket)}`);
/** A drop as an icon: goods as its icon and count, an Unknown as its kind icon, star row and lean chips (D-0467). */
function DropIcon({ d }: { d: Drop }) {
  return d.kind === 'goods'
    ? <span className="qb-drop" {...tip([`${d.qty} ${d.good}`])}><span aria-hidden="true">{goodIcon(d.good)}</span><b>{d.qty}</b></span>
    : <span className="qb-drop t"><TicketChips t={d.ticket} kindIcon={KIND_ICON[d.ticket.kind] ?? '❔'} /></span>;
}
const outcome = (o: { kind: string; amount: number }): string => (o.kind === 'fail' ? 'the quest ends' : `${o.kind === 'shrink' ? '−' : '+'}🪙 ${o.amount}`);

/** The quest's path as round nodes: each fight ringed with its odds, each check with its goer's odds, 🎁 on a drop node. */
function Path({ s, q, sq }: { s: GameState; q: Quest; sq: string[] }) {
  const est = estimateQuest(s, q, sq), checks = checkPreview(s, q, sq);
  let f = 0, c = 0;
  return (
    <span className="qb-path" data-testid="path">
      {q.nodes.map((n: QuestNode, i) => {
        const drop = n.drop ? `🎁 ${dropTip(n.drop)}` : null;
        if (n.kind === 'fight') {
          const fe = est.fights[f++];
          const lines = [n.boss ? `☠ Boss fight: ${q.bossName}` : '⚔ Fight', `${n.foes} foes: ${q.foeNames.join(', ')}`,
            fe && fe.sims?.of ? `win ${pct(fe.win)} with ${first(s, sq)}, from ${fe.sims.of} test fights` : null, `🪙 ${n.gold} when won`, drop];
          return <NodeChip key={i} size="sm" icon={n.boss ? '☠' : '⚔'} corner={n.drop ? '🎁' : undefined} pct={fe?.sims?.of ? fe.win * 100 : undefined} tip={lines} />;
        }
        const ck = checks[c++];
        const lines = [`${SKILL_ICON[n.skill] ?? ''} ${n.skill} check`, ck?.unit ? `${ck.name} at ${ck.level}: ${pct(ck.chance)}` : 'nobody in the squad has it',
          `pass: ${outcome(n.pass)}`, `fail: ${outcome(n.fail)}`, drop];
        const gate = ck?.failsQuest ? ['☠ a failed check ends the quest', ...lines] : lines;
        return <NodeChip key={i} size="sm" icon={SKILL_ICON[n.skill] ?? '?'} corner={n.drop ? '🎁' : undefined} mark={ck?.failsQuest ? '☠' : undefined} pct={ck ? ck.chance * 100 : undefined} tip={gate} />;
      })}
    </span>
  );
}

/** The foe picture: the family's boss face (the art cuts), else its boss idle sheet cropped. */
function FoeArt({ q }: { q: Quest }) {
  const face = foeImg(q.family, 'face', true), idle = foeImg(q.family, 'idle', true);
  const [src, setSrc] = useState(face);
  return <img className={`qb-foe${src === idle ? ' idle' : ''}`} src={src} alt="" draggable={false} onError={() => { if (src !== idle) setSrc(idle); }} />;
}

/** A contract poster: the difficulty band, the foe art with Weak / Resist and the mods, the title and hook, the path, the payout. */
function Poster({ s, q, picked, c, send, wide }: { s: GameState; q: Quest; picked: boolean; c?: Choice; send: Send; wide?: boolean }) {
  const sq = squadFor(s, q), est = estimateQuest(s, q, sq), drops = q.nodes.flatMap(n => (n.drop ? [n.drop] : []));
  const sims = est.sims?.of ? `from ${est.sims.of} test fights` : null, who = first(s, sq), gate = gateChance(s, q, sq);
  const body = <>
    <span className="qb-band">
      <span className="qb-skulls"><Pips n={SKULLS[q.difficulty] ?? 1} max={3} icon="☠" tone="bad" tip={[`${q.difficulty === 'easy' ? 'Easy' : q.difficulty === 'medium' ? 'Medium' : 'Hard'}`, `Level ${q.level}`]} /></span>
      <StarRow n={q.star} size="xs" tip={[`Quest star ${starNum(q.star)}`, `Level ${q.level}`]} />
      <span className="qb-size" {...tip([`Squad of ${q.size}`])}><span aria-hidden="true">👤</span><b>{q.size}</b></span>
    </span>
    <span className="qb-art">
      <FoeArt key={q.family} q={q} />
      <span className="qb-fam" {...tip([q.family, `boss ${q.bossName}`])}>{FAMILY_ICON[q.family]}</span>
      <span className="qb-types">
        {q.weak && <Chip size="sm" tone="ok" icon={<><span className="qb-tri up">▲</span>{TYPE_ICON[q.weak]}</>} tip={[`Weak: ${q.weak}`, `${q.weak} hits harder`]} />}
        {q.resist && <Chip size="sm" tone="bad" icon={<><span className="qb-tri down">▼</span>{TYPE_ICON[q.resist]}</>} tip={[`${q.immune ? 'Immune' : 'Resist'}: ${q.resist}`, q.immune ? `${q.resist} does nothing` : `${q.resist} is resisted`]} />}
      </span>
      {q.mods.length > 0 && <span className="qb-mods">{q.mods.map(m => <Chip key={m} size="sm" icon={MOD_ICON[m] ?? '❔'} tip={[m, BATTLE_MOD[m]]} />)}</span>}
      {q.targeted && <span className="qb-ribbon" data-testid="target-ribbon" {...tip(['War Room target', 'this quest carries the wanted drop'])}>🎯</span>}
    </span>
    <span className="qb-text">
      <span className="qb-title">{q.title}</span>
      <span className="qb-hook" {...tip([q.hook])}>{q.hook}</span>
    </span>
    <Path s={s} q={q} sq={sq} />
    <span className="qb-foot">
      <span className="qb-gold" {...tip(['Gold', `🪙 ${questGold(q)} banked fight by fight`, 'the squad\'s CHA sets the final sum'])}><span aria-hidden="true">🪙</span>{num(questGold(q))}</span>
      {drops.length > 0 && <span className="qb-drops">{drops.map((d, i) => <DropIcon key={i} d={d} />)}</span>}
      <span className="qb-risk">
        {est.hurt >= 0.05 && <Chip icon="🩹" tone={est.hurt >= HURT_RED ? 'bad' : 'plain'}
          tip={['Injuries', `someone goes down in ${pct(est.hurt)} of runs`, `about ${num(est.downs)} a run`, sims]} />}
        {est.dies >= 0.01 && <Chip icon="☠" tone={est.dies >= DEATH_RED ? 'bad' : 'plain'}
          tip={['Deaths', `a merc dies in ${pct(est.dies)} of runs`, sims]} />}
        {gate < 1 && <span data-testid="gate"><Chip icon="⛔" text={pct(gate)} tone="bad"
          tip={['Checks that end the quest', `passes the checks that end it ${pct(gate)}`, 'the win odds leave these out']} /></span>}
        <span data-testid="win"><Ring size="sm" pct={est.win * 100} tip={[`Win ${pct(est.win)}`, who ? `with ${who}` : null,
          est.fights.length ? `per fight ${est.fights.map(x => pct(x.win)).join(' · ')}` : null, gate < 1 ? `passes the checks that end it ${pct(gate)}` : null, sims]} /></span>
      </span>
    </span>
  </>;
  const cls = `qb-poster${picked ? ' sel' : ''}${wide ? ' wide' : ''}${q.targeted ? ' targeted' : ''}`;
  return c && !picked
    ? <button type="button" className={cls} data-testid="poster" data-diff={q.difficulty} onClick={() => send(c)} aria-label={`${q.title}: ${c.label}`}>{body}</button>
    : <div className={cls} data-testid="poster" data-diff={q.difficulty} aria-current={picked || undefined}>{body}</div>;
}

/** A shrunk poster while another quest is picked: its skulls, title, gold and win; a press picks it. */
function QuestTab({ s, q, c, send }: { s: GameState; q: Quest; c?: Choice; send: Send }) {
  const sq = squadFor(s, q), est = estimateQuest(s, q, sq), gate = gateChance(s, q, sq);
  return (
    <button type="button" className="qb-qtab" data-testid="quest-tab" data-diff={q.difficulty} disabled={!c} onClick={() => c && send(c)} {...tip([q.title, c?.label ?? 'not enough mercs free'], { named: true })}>
      <span className="qb-skulls"><Pips n={SKULLS[q.difficulty] ?? 1} max={3} icon="☠" tone="bad" tip={[`Level ${q.level}`]} /></span>
      <span className="qb-qtitle">{q.title}</span>
      <span className="qb-qgold"><span aria-hidden="true">🪙</span>{num(questGold(q))}</span>
      <Ring size="sm" pct={est.win * 100} tip={[`Win ${pct(est.win)}`, gate < 1 ? `passes the checks that end it ${pct(gate)}` : null]} />
    </button>
  );
}

/** A press button for a listed choice with a test id (ChoiceBtn's look). Disabled without the choice, `why` then in its tip. */
function Act({ c, send, kind, testid, why, tipLines, children }: { c?: Choice; send: Send; kind?: string; testid: string; why?: string; tipLines?: string[]; children: ReactNode }) {
  return (
    <button type="button" className={`btn${kind ? ` ${kind}` : ''}`} data-testid={testid} disabled={!c} onClick={() => c && send(c)}
      {...tip(c ? (tipLines ?? [c.label]) : [why], { named: true })}>{children}</button>
  );
}

// ------------------------------------------------------------ the squad picker

interface MercActs { toggle?: Choice; up?: Choice; lv?: Choice; open?: Choice }
const mercActs = (cs: Choice[], m: Merc, on: boolean): MercActs => ({
  toggle: findChoice(cs, 'squad', c => c.unit === m.id && c.op === (on ? 'remove' : 'add')),
  up: findChoice(cs, 'squad', c => c.unit === m.id && c.op === 'up'),
  lv: findChoice(cs, 'levelUp', c => c.unit === m.id),
  open: findChoice(cs, 'open', c => c.screen === 'merc' && c.id === m.id),
});

/** The merc's damage types from its full abilities (fightMerc, after conversions): the poster's Weak glows on a tile that has it. */
const typesOf = (s: GameState, m: Merc): Set<string> => new Set(fightMerc(s, m, m.hp).abilities.filter(a => !a.weak).map(a => a.damageType));

/** One roster tile: the face, its level and stars, the HP bar, ⚔ Power, the quest fit (Weak type, each check skill's level). */
function Tile({ s, m, q, at, acts, goes, send, away, onInfo }: {
  s: GameState; m: Merc; q: Quest; at: number; acts: MercActs; goes: Set<string>; send: Send; away: boolean; onInfo: () => void;
}) {
  const on = at >= 0, mx = maxHp(m), skills = [...new Set(q.nodes.flatMap(n => (n.kind === 'check' ? [n.skill] : [])))];
  const fitsWeak = !!q.weak && typesOf(s, m).has(q.weak);
  const badges: BadgeSpec[] = [];
  if (away) badges.push({ kind: 'away', tip: ['On loan', 'away this week'] });
  if (m.injuries.length) badges.push({ kind: 'hurt', n: m.injuries.length, tip: ['Injuries', ...m.injuries.map(x => x.name)] });
  if (!jobOf(s, m.id) && !away) badges.push({ kind: 'idle', tip: ['No Job', 'idle at home this week'] });
  const lines = [m.name, `Level ${m.level} · ⚔ Power ${power(s, m)}`, `❤ ${m.hp} of ${mx}`, m.wound ? '✚ unhealed: no medicine' : null,
    on ? (at === 0 ? 'front: takes the hits' : `slot ${at + 1}`) : null, acts.toggle?.label ?? (away ? 'on loan' : on ? null : 'the squad is full'), 'right-click: details'];
  return (
    <div className={`qb-tile${on ? ' on' : ''}${m.wound ? ' unhealed' : ''}${away ? ' away' : ''}`} data-testid="merc-tile" data-merc={m.id}
      onContextMenu={e => { e.preventDefault(); onInfo(); }}>
      <PortraitCard m={m} size="md" stars selected={on} dim={away} badges={badges} bars={{ hp: { hp: m.hp, max: mx } }}
        keyNumber={<Chip size="sm" icon="⚔" n={power(s, m)} tip={['⚔ Power', 'abilities × damage × speed × HP']} />}
        onClick={acts.toggle ? () => send(acts.toggle!) : undefined} tip={lines} testid={`tile-${m.id}`} />
      {on && <span className="qb-order" aria-hidden="true">{at === 0 ? '🛡' : at + 1}</span>}
      {acts.lv && <button type="button" className="qb-lv" data-testid="tile-lv" onClick={() => send(acts.lv!)} {...tip(['Level up', acts.lv.label], { named: true })}><Badge kind="level" /></button>}
      <button type="button" className="qb-info" data-testid="tile-info" onClick={onInfo} {...tip(['Details'], { named: true })} aria-label={`Details: ${m.name}`}>⋯</button>
      <span className="qb-fit">
        {m.wound ? <span className="qb-unhealed" data-testid="unhealed" {...tip(['✚ Unhealed', `${m.wound} HP short of max`, 'every Medicine good was out when the squad came home; it carries until a week with Medicine in stock'])}>✚</span> : null}
        {fitsWeak && <Chip size="sm" tone="ok" icon={TYPE_ICON[q.weak!]} tip={[`${q.weak} attack`, 'hits this quest\'s Weak']} />}
        {skills.map(k => {
          const lv = effLevel(m, k);
          return lv >= 1 ? <Chip key={k} size="sm" tone={goes.has(`${k}:${m.id}`) ? 'ok' : 'plain'} icon={SKILL_ICON[k]} n={Math.floor(lv)}
            tip={[`${k} ${num(lv)}`, goes.has(`${k}:${m.id}`) ? 'takes this check' : 'for this quest\'s check']} /> : null;
        })}
      </span>
    </div>
  );
}

/** The old Pick content as a Drawer: abilities, skills, Morale toward the next level, Job; with the tile's own choices. */
function MercDrawer({ s, m, acts, onClose, send }: { s: GameState; m: Merc | undefined; acts: MercActs; onClose: () => void; send: Send }) {
  if (!m) return null;
  const g = levelGate(s, m), mx = maxHp(m);
  const battle = new Set<string>(m.battle.map(b => b.skill));
  const skills = Object.entries(m.skills).sort((a, b) => Number(battle.has(b[0])) - Number(battle.has(a[0])) || (b[1]?.star ?? 0) - (a[1]?.star ?? 0) || (b[1]?.level ?? 0) - (a[1]?.level ?? 0));
  const gmax = Math.max(1, g.need ?? 0, g.morale, g.projected) * 1.25;
  return (
    <Drawer open onClose={onClose} title={m.name} testid="merc-drawer">
      <div className="qb-dhead">
        <PortraitCard m={m} size="lg" stars name={false} bars={{ hp: { hp: m.hp, max: mx }, xp: { xp: m.xp, need: xpToNext(m) } }} />
        <span className="qb-dstats">
          <Chip size="lg" icon="⚔" n={power(s, m)} tip={['⚔ Power']} />
          <Chip icon="❤" n={`${m.hp}/${mx}`} short={!!m.wound} tip={['HP', m.wound ? '✚ unhealed: no medicine' : null]} />
          <WhoIcons m={m} />
          <Gauge tone="morale" value={g.morale} max={gmax} ghost={g.projected} target={g.need ?? undefined} label={g.need != null && g.morale < g.need ? `🙂 ${num(g.morale)} / ${num(g.need)}` : `🙂 ${num(g.morale)}${g.need != null ? ' ✓' : ''}`}
            tip={['Morale', `now ${num(g.morale)}, after this week ${num(g.projected)}`, g.need != null ? `Lv ${m.level + 1} needs ${num(g.need)}` : 'top level']} />
          <span className="qb-djob">{jobLine(s, m.id)}</span>
        </span>
      </div>
      <Panel title="Abilities" icon="⚔">
        <span className="qb-dlist">
          {m.battle.map(b => <span className="qb-dskill" key={b.skill}><b>{SKILL_ICON[b.skill]} {b.skill}</b><span>{b.name}</span></span>)}
          {m.weak.map(w => <span className="qb-dskill weak" key={`w:${w.base}`} {...tip(['Weak ability', 'half power'])}><b>{SKILL_ICON[w.base]} {w.base}</b><span>{w.name} · weak</span></span>)}
        </span>
      </Panel>
      <Panel title="Skills" icon="📜">
        <span className="qb-dlist">{skills.map(([k, v]) => <span className={`qb-dskill${battle.has(k) ? ' battle' : ''}`} key={k}>
          <b>{SKILL_ICON[k]} {k}</b><span><StarRow n={v?.star ?? 0} size="xs" /> Lv {Math.floor(v?.level ?? 0)}</span>
        </span>)}</span>
      </Panel>
      <div className="row">
        {acts.toggle && <Act c={acts.toggle} send={send} testid="drawer-toggle">{acts.toggle.cmd.t === 'squad' && (acts.toggle.cmd as { op?: string }).op === 'remove' ? 'Remove' : 'Add'}</Act>}
        {acts.up && <Act c={acts.up} send={send} testid="drawer-up">↑ Forward</Act>}
        {acts.lv && <Act c={acts.lv} send={send} testid="drawer-lv">⤒ Level up</Act>}
        {acts.open && <Act c={acts.open} send={send} testid="drawer-card">Open card</Act>}
      </div>
    </Drawer>
  );
}

type Sort = 'power' | 'fit';
/** The commands the board draws itself (posters, tiles, the squad bar); every other listed choice stays in Rest. */
const HANDLED = ['selectQuest', 'squad', 'fillSquad', 'confirmPlan', 'skipQuest'];
/** The fit sort (display only): has the quest's Weak type, then the summed levels of its check skills, then Power. */
function fitScore(s: GameState, m: Merc, q: Quest): number {
  const skills = [...new Set(q.nodes.flatMap(n => (n.kind === 'check' ? [n.skill] : [])))];
  return (q.weak && typesOf(s, m).has(q.weak) ? 1000 : 0) + skills.reduce((a, k) => a + effLevel(m, k), 0);
}

/** The sticky squad bar: the slots front to back, ↑ to move forward, the win Ring, the gold, the warnings, then the three verbs. */
function SquadBar({ s, q, cs, send }: { s: GameState; q: Quest; cs: Choice[]; send: Send }) {
  const plan = s.quest.plan, ok = byId(cs, 'ok'), fill = byId(cs, 'fill'), skip = byId(cs, 'skip');
  const est = plan.squad.length ? estimateQuest(s, q, plan.squad) : null;
  const pv = ok?.preview as { goldMult?: number; gold?: number; brink?: string[]; away?: ReturnType<typeof awayCost> } | undefined;
  const away = pv?.away ?? (plan.squad.length ? awayCost(s, plan.squad) : null);
  const mult = plan.squad.length ? (pv?.goldMult ?? goldMult(plan.squad.map(id => mercOf(s, id)).filter((m): m is Merc => !!m))) : null;
  const step = nextSquadStep(s);
  const sims = est?.sims?.of ? `from ${est.sims.of} test fights` : null;
  return (
    <Dock className="qb-dock" testid="squad-bar">
      <span className="qb-slots">
        {Array.from({ length: q.size }, (_, i) => {
          const id = plan.squad[i], m = id ? mercOf(s, id) : undefined;
          const x = m && findChoice(cs, 'squad', c => c.unit === m.id && c.op === 'remove'), up = m && findChoice(cs, 'squad', c => c.unit === m.id && c.op === 'up');
          return (
            <span key={i} className="qb-slot">
              {i === 0 && <span className="qb-front" {...tip(['Front', 'takes the hits'])}>🛡</span>}
              {m ? <Slot state="filled" size="sm" label={m.name} tip={[m.name, i === 0 ? 'front: takes the hits' : `slot ${i + 1}`, x ? 'press to remove' : null]} onClick={x ? () => send(x) : undefined} testid="squad-slot">
                <PortraitCard m={m} size="sm" name={false} bars={{ hp: { hp: m.hp, max: maxHp(m) } }} />
              </Slot>
                : <Slot state="empty" size="sm" tip={['Empty', 'press a merc in the grid']} testid="squad-slot" />}
              {up && <button type="button" className="qb-up" data-testid="squad-up" onClick={() => send(up)} {...tip(['Forward', up.label], { named: true })}>↑</button>}
            </span>
          );
        })}
        {step && step.size > q.size && <Slot state="locked" size="sm" testid="squad-locked"
          tip={['Locked', `a Lv ${step.level} fighter opens this slot`, `your ${step.size === 2 ? '2nd' : '3rd'} best fighter is Lv ${step.best}`]} />}
      </span>
      <span className="qb-sum">
        {est ? <Ring pct={est.win * 100} size="sm" tip={[`Win ${pct(est.win)}`, est.fights.length ? `per fight ${est.fights.map(f => pct(f.win)).join(' · ')}` : null,
          est.hurt >= 0.05 ? `🩹 someone goes down in ${pct(est.hurt)} of runs` : null, est.dies >= 0.01 ? `☠ a merc dies in ${pct(est.dies)} of runs` : null, sims]} /> : null}
        <span className="qb-dgold" data-testid="squad-gold" {...tip(['Gold', mult != null ? `🪙 ${questGold(q)} × ${mult.toFixed(2)} (the squad's CHA and traits)` : `🪙 ${questGold(q)} before the squad's CHA`])}>
          <span aria-hidden="true">🪙</span>{num(pv?.gold ?? questGold(q))}</span>
        {(pv?.brink ?? []).map(n => <Chip key={n} size="sm" icon="☠" short tip={['The next injury kills', n]} />)}
        {(away?.needs ?? []).map(n => <Chip key={n.need} size="sm" icon={NEED_GLYPH[n.need] ?? '❗'} n="✖" short tip={[`${n.need} unserved`, n.text]} />)}
        {away?.prestige ? <Chip size="sm" icon="◆" n={`−${away.prestige}`} tone="prestige" short tip={['Prestige held next week', `−${away.prestige}: the squad leaves Prestige Jobs idle`]} /> : null}
      </span>
      <span className="qb-verbs">
        {fill && <Act c={fill} send={send} kind="small" testid="squad-fill">Auto-pick</Act>}
        <Act c={skip} send={send} kind="small" testid="skip" tipLines={skip ? [skip.label] : undefined}>Skip</Act>
        <Act c={ok} send={send} kind="go" testid="squad-send" why={`Pick ${q.size - plan.squad.length} more`}>Send ▸</Act>
      </span>
    </Dock>
  );
}

function Picker({ s, q, cs, send }: { s: GameState; q: Quest; cs: Choice[]; send: Send }) {
  const [sort, setSort] = useState<Sort>('power');
  const [info, setInfo] = useState<string | null>(null);
  const plan = s.quest.plan, loaned = new Set(loansOf(s).map(o => o.unit));
  const goes = new Set(checkPreview(s, q, plan.squad).flatMap(c => (c.unit ? [`${c.skill}:${c.unit}`] : [])));
  const list = [...s.roster.mercs].sort((a, b) => (sort === 'fit' ? fitScore(s, b, q) - fitScore(s, a, q) : 0) || power(s, b) - power(s, a));
  const im = info ? mercOf(s, info) : undefined;
  return (
    <>
      <div className="qb-sort">
        <Tabs value={sort} onChange={k => setSort(k as Sort)} items={[{ key: 'power', icon: '⚔', label: 'Power' }, { key: 'fit', icon: '🎯', label: 'Fit', tip: ['Fit', 'the Weak type, then the check skills'] }]} />
      </div>
      <div className="qb-grid" data-testid="roster-grid">
        {list.map(m => {
          const at = plan.squad.indexOf(m.id);
          return <Tile key={m.id} s={s} m={m} q={q} at={at} acts={mercActs(cs, m, at >= 0)} goes={goes} send={send} away={loaned.has(m.id)} onInfo={() => setInfo(m.id)} />;
        })}
      </div>
      {im && <MercDrawer s={s} m={im} acts={mercActs(cs, im, plan.squad.includes(im.id))} onClose={() => setInfo(null)} send={send} />}
    </>
  );
}

// ------------------------------------------------------------ the screen

export function Board({ s, cs, send }: ScreenProps) {
  const plan = s.quest.plan, sel = s.quest.board.find(q => q.id === plan.quest);
  const skip = byId(cs, 'skip'), wp = byId(cs, 'weekplan'), pick = (q: Quest) => findChoice(cs, 'selectQuest', x => x.quest === q.id);
  const t = s.quest.target, targetOn = targetingOpen(s) && (t.kinds.length > 0 || !!t.good);
  // what the screen shows itself; the rest of the list stays reachable in Rest
  const shown = new Set(['weekplan', 'skip', 'ok', 'fill']);
  if (sel) for (const m of s.roster.mercs) { const a = mercActs(cs, m, plan.squad.includes(m.id)); for (const c of [a.lv, a.open]) if (c) shown.add(c.id); }
  return (
    <section className="screen qb-screen">
      <ScreenHead title="Quest board" icon="⚔️" cs={cs} send={send} right={<>
        {targetOn && <span data-testid="target-chip"><Chip icon="🎯" text={[...t.kinds.map(k => KIND_ICON[k] ?? (k === 'gold' ? '🪙' : k === 'goods' ? '📦' : k)), t.good ? goodIcon(t.good) : ''].join(' ')}
          tip={['War Room target', `next week: ${t.kinds.join(', ') || 'none'}${t.good ? `, wanted ${t.good}` : ''}`, 'set it on the War Room\'s card']} /></span>}
        {wp && <Act c={wp} send={send} kind="small" testid="weekplan">Week plan</Act>}
        {!sel && <Act c={skip} send={send} kind="small" testid="skip" tipLines={skip ? [skip.label] : undefined}>Skip</Act>}
      </>} />
      <LibraryGuide s={s} cs={cs} send={send} />
      <EventBannerBox s={s} cs={cs} send={send} />
      {sel ? (
        <>
          <div className="qb-top">
            <Poster s={s} q={sel} picked wide send={send} />
            <span className="qb-tabs">{s.quest.board.filter(q => q.id !== sel.id).map(q => <QuestTab key={q.id} s={s} q={q} c={pick(q)} send={send} />)}</span>
          </div>
          <Picker s={s} q={sel} cs={cs} send={send} />
          <Rest cs={cs} send={send} handled={HANDLED} skip={[...shown]} />
          <SquadBar s={s} q={sel} cs={cs} send={send} />
        </>
      ) : (
        <>
          <div className="qb-posters">{s.quest.board.map(q => <Poster key={q.id} s={s} q={q} picked={false} c={pick(q)} send={send} />)}</div>
          <Rest cs={cs} send={send} handled={HANDLED} skip={[...shown]} />
        </>
      )}
    </section>
  );
}
