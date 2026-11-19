// Quest board (D-0305, D-0310, D-0320, D-0804; ui-ai.md "The weekly path"; ui-language.md): the contract posters (easy, medium, the hard
// and a standing nightmare with the War Room's upgrades; their locked places name the upgrade), then the picked poster
// over the squad panel; the mercs are the unit tray's cards (D-0700: a click adds one to the next free slot or takes it out, a drag
// puts it in a chosen slot or reorders). Every press is a listed choice: a poster or a tab (selectQuest), a slot or a tray card
// (squad add / remove / up), ↑ (squad up), Auto-pick (fill), Skip, Send (ok); anything else stays in Rest. Odds, check
// goers and costs are the engine's (estimateQuest, checkPreview, the ok choice's preview, awayCost); the GUI only shows them.

import { useState, type ReactNode } from 'react';
import type { Choice, Difficulty, Drop, GameState, Merc, Quest, QuestNode } from '../../engine/types';
import { JOBS } from '../../engine/data';
import {
  NEED_GLYPH, awayCost, checkPreview, effLevel, estimateQuest, fightMerc, gateChance, goldMult, jobOf, matchups, maxHp, nextSquadStep, power, payOf, payShare, scalePay,
  attackOf, placeBonus, placeRule, shownSquad, targetingOpen, ticketShown, worldView, lockedPlaces, weeksLeft, P, type LockedPlace,
  BATTLE_ITEM, eliteLine, itemLabel, itemOptions, itemSlots, arsenalOpen, packOf, rarityColor, type ItemOption,
} from '../../engine/index';
import { FAMILY_ICON, KIND_ICON, SKILL_ICON, byId, findChoice, foeImg, goodIcon, pct } from '../look';
import { GoodIcon } from '../GoodIcon';
import { StarRow, TicketChips, starNum } from '../icons';
import { Chip, NodeChip, Pips, Popover, PortraitCard, Ring, ScreenHead, Slot, num, tip } from '../kit';
import { EventBannerBox, LibraryGuide } from './common';
import { ModChips, PAY_GOODS_TIP, PayChips, Rest, TypeChips } from './parts';
import type { ScreenProps } from './props';
import { useTrayDrag } from '../tray/drag';
import './board.css';
import { SkillIcon } from '../SkillIcon';

type Send = ScreenProps['send'];
const SKULLS: Record<string, number> = { easy: 1, medium: 2, hard: 3, nightmare: 4 };
const DIFF_NAME: Record<Difficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard', nightmare: 'Nightmare' };
/** The difficulty's skulls (four for the nightmare) and its name beside them. */
const Skulls = ({ d, level }: { d: Difficulty; level: number }) => <>
  <span className="qb-skulls"><Pips n={SKULLS[d] ?? 1} max={d === 'nightmare' ? 4 : 3} icon="☠" tone="bad" tip={[DIFF_NAME[d], `Level ${level}`]} /></span>
  <span className={`qb-diff d-${d}`}>{DIFF_NAME[d]}</span>
</>;
/** D-0804, D-0828: a standing nightmare's clock and its one try, written on the card (not hover-only). */
const weeksText = (s: GameState, q: Quest): string => { const n = weeksLeft(s, q) ?? 0; return n <= 1 ? 'last week' : `${n} weeks left`; };
function Stays({ s, q }: { s: GameState; q: Quest }) {
  return <span className="qb-stays" data-testid="stays" {...tip(['Stays on the board', `up to ${P.quest.nightmareWeeks} weeks: ${weeksText(s, q)}`, 'One try: a new one the week after a squad is sent, won or lost'])}>
    <span aria-hidden="true">⏳</span>Stays: {weeksText(s, q)} · one try</span>;
}
/** D-0804: a place the War Room's upgrades open, while it is not on the board: the upgrade that opens it, written. */
function LockedCard({ l, small }: { l: LockedPlace; small?: boolean }) {
  return (
    <div className={`qb-locked${small ? ' small' : ''}${l.next ? ' next' : ''}`} data-testid="locked-place" data-diff={l.difficulty}>
      <span className="qb-lhead"><span aria-hidden="true">{l.next ? '⏳' : '🔒'}</span><b>{l.title}</b></span>
      <span className="qb-lline">{l.line}</span>
    </div>
  );
}
/** Display bands for the poster's risk badges (display only, no rule): red from these shares of the test runs. */
const HURT_RED = 0.5, DEATH_RED = 0.1;

export function jobText(s: GameState, id: string): string {
  const j = jobOf(s, id);
  return j ? `${JOBS[j.building]?.[j.job]?.name ?? 'Job'} @ ${j.building}` : 'no Job';
}

/** The drawer's Job line: the building alone when it has one Job (its name says nothing more), else the Job @ the building. */

/** The squad an estimate is shown for: the engine's shownSquad, the same squad the text UI's board odds rate. */
const squadFor = (s: GameState, q: Quest): string[] => shownSquad(s, q);
const mercOf = (s: GameState, id: string): Merc | undefined => s.roster.mercs.find(m => m.id === id);
const first = (s: GameState, ids: string[]): string => ids.map(id => mercOf(s, id)?.name.split(' ')[0]).filter(Boolean).join(', ');

/** A drop in words for a tip: goods with their icon, an Unknown with its kind icon and its leans (D-0466, ticketShown). */
const dropTip = (d: Drop): string => (d.kind === 'goods' ? `${goodIcon(d.good)} ${d.qty} ${d.good}` : `${KIND_ICON[d.ticket.kind] ?? '❔'} ${ticketShown(d.ticket)}`);
/** A drop as an icon: goods as its icon and count, an Unknown as its kind icon, star row and lean chips (D-0467). */
function DropIcon({ d }: { d: Drop }) {
  return d.kind === 'goods'
    ? <span className="qb-drop" {...tip([`${d.qty} ${d.good}`])}><span aria-hidden="true"><GoodIcon good={d.good} /></span><b>{d.qty}</b></span>
    : <span className="qb-drop t"><TicketChips t={d.ticket} kindIcon={KIND_ICON[d.ticket.kind] ?? '❔'} /></span>;
}
/** An amount of the card's gold on the line (a fight's, a check's gain or stake) as its share of the card's reward, in a tip line. */
const partLine = (s: GameState, q: Quest, amount: number): string => {
  const p = payOf(s, q), k = payShare(p, amount), x = scalePay(p, k);
  return `${Math.round(k * 100)}% of the reward: 🪙 ${x.gold}${Object.entries(x.materials).map(([g, n]) => ` · ${goodIcon(g)} ${num(n)}`).join('')}`;
};
const outcome = (s: GameState, q: Quest, o: { kind: string; amount: number }): string => (o.kind === 'fail' ? 'the quest ends' : `${o.kind === 'shrink' ? '−' : '+'}${partLine(s, q, o.amount)}`);
/** The reward's gold tip on the poster and the tab. */
const payTip = (p: { kind: string; gold: number }): string[] => ['Reward on a win', `🪙 ${p.gold} gold, banked fight by fight`, p.kind === 'materials' ? `and the chips beside it: ${PAY_GOODS_TIP}` : 'all in gold', "the squad's CHA and traits scale it all"];

/** The quest's path as round nodes: each fight ringed with its odds, each check with its goer's odds, 🎁 on a drop node. */
function Path({ s, q, sq }: { s: GameState; q: Quest; sq: string[] }) {
  const est = estimateQuest(s, q, sq, undefined, packOf(s, q)), checks = checkPreview(s, q, sq); // D-0993: the ring counts the pack
  let f = 0, c = 0;
  return (
    <span className="qb-path" data-testid="path">
      {q.nodes.map((n: QuestNode, i) => {
        const drop = n.drop ? `🎁 ${dropTip(n.drop)}` : null;
        if (n.kind === 'fight') {
          const fe = est.fights[f++];
          const lines = [n.boss ? `☠ Boss fight: ${q.bossName}` : '⚔ Fight', `${n.foes} foes: ${q.foeNames.join(', ')}`,
            fe && fe.sims?.of ? `win ${pct(fe.win)} with ${first(s, sq)}, from ${fe.sims.of} test fights` : null, `when won: ${partLine(s, q, n.gold)}`, drop];
          return <NodeChip key={i} size="sm" icon={n.boss ? '☠' : '⚔'} corner={n.drop ? '🎁' : undefined} pct={fe?.sims?.of ? fe.win * 100 : undefined} tip={lines} />;
        }
        const ck = checks[c++];
        const lines = [`${SKILL_ICON[n.skill] ?? ''} ${n.skill} check`, ck?.unit ? `${ck.name} at ${ck.level}: ${pct(ck.chance)}` : 'nobody in the squad has it',
          `pass: ${outcome(s, q, n.pass)}`, `fail: ${outcome(s, q, n.fail)}`, drop];
        const gate = ck?.failsQuest ? ['☠ a failed check ends the quest', ...lines] : lines;
        return <NodeChip key={i} size="sm" icon={<SkillIcon skill={n.skill} />} corner={n.drop ? '🎁' : undefined} mark={ck?.failsQuest ? '☠' : undefined} pct={ck ? ck.chance * 100 : undefined} tip={gate} />;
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
  const sq = squadFor(s, q), est = estimateQuest(s, q, sq, undefined, packOf(s, q)), drops = q.nodes.flatMap(n => (n.drop ? [n.drop] : []));
  const el = eliteLine(q);
  const sims = est.sims?.of ? `from ${est.sims.of} test fights` : null, who = first(s, sq), gate = gateChance(s, q, sq);
  const body = <>
    <span className="qb-band">
      <Skulls d={q.difficulty} level={q.level} />
      <span className="qb-size" {...tip([`Squad of ${q.size}`])}><span aria-hidden="true">👤</span><b>{q.size}</b></span>
    </span>
    <span className="qb-art">
      <FoeArt key={q.family} q={q} />
      <span className="qb-fam" {...tip([q.family, `boss ${q.bossName}`])}>{FAMILY_ICON[q.family]}</span>
      <span className="qb-types">
        <TypeChips q={q} />
      </span>
      {q.mods.length > 0 && <span className="qb-mods"><ModChips q={q} /></span>}
      {q.targeted && <span className="qb-ribbon" data-testid="target-ribbon" {...tip(['War Room target', 'this quest carries the wanted drop'])}>🎯</span>}
    </span>
    <span className="qb-text">
      <span className="qb-title">{q.title}</span>
      <span className="qb-hook" {...tip([q.hook])}>{q.hook}</span>
      {q.stands != null && <Stays s={s} q={q} />}
      {el && <span className="qb-elite" data-testid="elite">☠ {el.mod}: {el.text} · softened by {el.softener} ({el.who})</span>}
      {q.itemDrop && <span className="qb-cdrop" data-testid="consumable-drop"><span className={`rar rar-${rarityColor(q.itemDrop)}`}>{itemLabel(q.itemDrop)}</span> on a win</span>}
      <span className="qb-slotsline">{itemSlots(q) ? `🎒 one battle item a merc${arsenalOpen(s) ? '' : ' (build the Arsenal)'}${q.difficulty === 'easy' ? ' · rarely needed' : ''}` : '🎒 no items'}</span>
    </span>
    <Path s={s} q={q} sq={sq} />
    <span className="qb-foot">
      <PayChips p={payOf(s, q)} goldTip={payTip(payOf(s, q))} />
      {drops.length > 0 && <span className="qb-drops"><span className="qb-dropmark" {...tip(['Finds on the path', 'on top of the reward'])}>🎁</span>{drops.map((d, i) => <DropIcon key={i} d={d} />)}</span>}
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
  const cls = `qb-poster${picked ? ' sel' : ''}${wide ? ' wide' : ''}${q.targeted ? ' targeted' : ''}${q.difficulty === 'nightmare' ? ' nightmare' : ''}`;
  return c && !picked
    ? <button type="button" className={cls} data-testid="poster" data-diff={q.difficulty} onClick={() => send(c)} aria-label={`${q.title}: ${c.label}`}>{body}</button>
    : <div className={cls} data-testid="poster" data-diff={q.difficulty} aria-current={picked || undefined}>{body}</div>;
}

/** A shrunk poster while another quest is picked: its skulls, title, gold and win; a press picks it. */
function QuestTab({ s, q, c, send }: { s: GameState; q: Quest; c?: Choice; send: Send }) {
  const sq = squadFor(s, q), est = estimateQuest(s, q, sq, undefined, packOf(s, q)), gate = gateChance(s, q, sq);
  return (
    <button type="button" className="qb-qtab" data-testid="quest-tab" data-diff={q.difficulty} disabled={!c} onClick={() => c && send(c)} {...tip([q.title, c?.label ?? 'not enough mercs free'], { named: true })}>
      <span className="qb-qpips"><Skulls d={q.difficulty} level={q.level} /></span>
      <span className="qb-qtitle">{q.title}</span>
      <span className="qb-qgold" data-testid="tab-pay" {...tip(payTip(payOf(s, q)))}><span aria-hidden="true">🪙</span>{num(payOf(s, q).gold)}
        {Object.entries(payOf(s, q).materials).map(([g, n]) => <i key={g} className="qb-qgood"><GoodIcon good={g} />{num(n)}</i>)}
        {q.stands != null && <b className="qb-qstays">⏳ {weeksText(s, q)}</b>}</span>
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

// ------------------------------------------------------------ the squad panel

/** The commands the board draws itself (posters, the squad panel); every other listed choice stays in Rest. */
const HANDLED = ['selectQuest', 'squad', 'fillSquad', 'confirmPlan', 'skipQuest', 'packItem'];

/** A battle item's icon: the good it is made of (a two-good item shows both). */
const ItemIcon = ({ id }: { id: string }) => <span className="qb-iic" aria-hidden="true">{(BATTLE_ITEM[id]?.goods ?? []).map(g => <GoodIcon key={g} good={g} />)}</span>;

/**
 * D-0993: a squad merc's battle item, under its slot: one square, empty (+) until the player packs something (the designer
 * 2026-11-20: nothing is packed by default), else the item's icon and name. A press opens a grid of item icons (Popover, a bottom
 * sheet on a phone): None, then every item the Arsenal unlocked that it can carry, each with its name, its goods, what it does, the
 * card's mods it counters or helps against (D-1001) and the win odds it would read; greyed with the reason when it cannot be packed.
 * Every pick is a listed packItem choice.
 */
function ItemPicker({ s, q, id, cs, send }: { s: GameState; q: Quest; id: string; cs: Choice[]; send: Send }) {
  const [at, setAt] = useState<HTMLElement | null>(null);
  const opts = itemOptions(s, id), cur = s.quest.plan.items?.[id], def = cur ? BATTLE_ITEM[cur] : undefined;
  if (!itemSlots(q)) return null;
  if (!opts.length) return <span className="qb-item none" data-testid="item-none">{arsenalOpen(s) ? 'no item it can carry' : 'items: build the Arsenal'}</span>;
  const pickOf = (o: ItemOption | null): Choice | undefined => findChoice(cs, 'packItem', c => c.unit === id && c.item === (o ? o.id : null));
  const pick = (c?: Choice): void => { if (c) { send(c); setAt(null); } };
  const sq = s.quest.plan.squad, items = s.quest.plan.items ?? {}, none = pickOf(null), name = mercOf(s, id)?.name.split(' ')[0] ?? '';
  return (
    <span className="qb-item" data-testid="item-picker">
      <button type="button" className={`qb-itembtn${def ? ' on' : ''}`} data-testid="item-open" aria-expanded={!!at}
        aria-label={def ? `${name}'s item: ${def.name}` : `Pack an item for ${name}`} onClick={e => setAt(at ? null : e.currentTarget)}>
        <span className="qb-isq">{def ? <ItemIcon id={def.id} /> : <span className="qb-iplus" aria-hidden="true">+</span>}</span>
        <span className="qb-ilabel">{def ? def.name : 'Item'}</span>
      </button>
      <Popover anchor={at} open={!!at} onClose={() => setAt(null)} title={`${name}'s item`} testid="item-list">
        <span className="qb-igrid">
          <button type="button" className={`qb-iopt${cur ? '' : ' picked'}`} data-testid="item-clear" disabled={!none} onClick={() => pick(none)}>
            <span className="qb-isq"><span className="qb-iplus" aria-hidden="true">✖</span></span>
            <span className="qb-iname">None{cur ? '' : ' ✓'}</span>
            <span className="qb-icost">{cur ? 'leave it home' : 'nothing packed'}</span>
          </button>
          {opts.map(o => {
            const c = pickOf(o), odds = o.ok && !o.picked ? estimateQuest(s, q, sq, undefined, { ...items, [id]: o.id }).win : null;
            return (
              <button type="button" key={o.id} className={`qb-iopt${o.picked ? ' picked' : ''}${o.ok ? '' : ' dim'}`} data-testid="item-opt" data-item={o.id} disabled={!c}
                onClick={() => pick(c)}>
                <span className="qb-isq"><ItemIcon id={o.id} /></span>
                <span className="qb-iname">{o.name}{o.picked ? ' ✓' : ''}</span>
                <span className="qb-icost">{o.costText}{odds != null ? ` → ${pct(odds)}` : ''}</span>
                <span className="qb-itext">{o.text}</span>
                {o.counters.length > 0 && <span className="qb-itag counters" data-testid="item-counters">counters {o.counters.join(', ')}</span>}
                {o.helps.length > 0 && <span className="qb-itag helps" data-testid="item-helps">helps {o.helps.join(', ')}</span>}
                {o.why && <span className="qb-iwhy">{o.why}</span>}
              </button>
            );
          })}
        </span>
      </Popover>
    </span>
  );
}

/** One squad slot: the face (a drop target for a tray card, D-0700; it drags to another slot or back to the tray; a click takes it
 *  out), the name, ⚔ Power, the merc's fit to the quest (Weak / Resist, each check skill's level) and its place passive. */
function SquadSlot({ s, q, i, cs, send, goes }: { s: GameState; q: Quest; i: number; cs: Choice[]; send: Send; goes: Set<string> }) {
  const d = useTrayDrag(), id = s.quest.plan.squad[i], m = id ? mercOf(s, id) : undefined;
  const at = { squad: i, unit: id }, mine = !!id && d.hold?.unit === id, st = mine ? null : d.state(at);
  const x = m && findChoice(cs, 'squad', c => c.unit === m.id && c.op === 'remove'), up = m && findChoice(cs, 'squad', c => c.unit === m.id && c.op === 'up');
  const place = m ? Math.round(placeBonus(m, i === 0) * 100) : 0; // D-0583: the class's place passive in this slot
  const skills = [...new Set(q.nodes.flatMap(n => (n.kind === 'check' ? [n.skill] : [])))];
  const where = i === 0 ? 'front: takes the hits' : `slot ${i + 1}`;
  const click = (): void => { if (d.hold) { if (mine) d.put(); else d.drop(at); } else if (x) send(x); };
  return (
    <span className="qb-slot">
      {i === 0 && <span className="qb-front" {...tip(['Front', 'takes the hits'])}>🛡</span>}
      {m ? <Slot state="filled" size="md" drop={at} unit={m.id} label={m.name} tip={[m.name, where, x ? 'click: take out · drag: move' : null]} testid="squad-slot"
          lit={st?.lit} dim={st?.dim} over={st?.over} held={mine} onPointerDown={d.grab(m.id, 'squad')} onClick={click}>
          <PortraitCard m={m} size="md" name={false} bars={{ hp: { hp: m.hp, max: maxHp(m) } }} />
        </Slot>
        : <Slot state="empty" size="md" drop={at} label={`Empty: ${where}`} tip={['Empty', 'click a card in the tray, or drag one here']} testid="squad-slot"
          lit={st?.lit} dim={st?.dim} over={st?.over} onClick={click} />}
      {m && place ? <span className="qb-place" data-testid="squad-place"><Chip size="sm" icon="⚔" delta={place}
        tip={['Place', `${place > 0 ? '+' : '−'}${Math.abs(place)}% damage ${i === 0 ? 'at the front' : 'behind'}`, `${attackOf(m)!.skill}: ${placeRule(attackOf(m)!.skill)}`]} /></span> : null}
      {up && <button type="button" className="qb-up" data-testid="squad-up" onClick={() => send(up)} {...tip(['Forward', up.label], { named: true })}>↑</button>}
      <span className="qb-sname">{m ? m.name.split(' ')[0] : i === 0 ? 'Front' : `Slot ${i + 1}`}</span>
      {m && <ItemPicker s={s} q={q} id={m.id} cs={cs} send={send} />}
      {m && <span className="qb-fit">
        <Chip size="sm" icon="⚔" n={power(s, m)} tip={['⚔ Power', 'abilities × damage × speed × HP']} />
        {matchups(fightMerc(s, m, m.hp), q).map(c => <Chip key={c.trait} size="sm" tone={c.good ? 'ok' : 'bad'} icon={c.good ? '▲' : '▼'} tip={[c.trait, c.why]} />)}
        {skills.map(k => {
          const lv = effLevel(m, k);
          return lv >= 1 ? <Chip key={k} size="sm" tone={goes.has(`${k}:${m.id}`) ? 'ok' : 'plain'} icon={<SkillIcon skill={k} />} n={Math.floor(lv)}
            tip={[`${k} ${num(lv)}`, goes.has(`${k}:${m.id}`) ? 'takes this check' : 'for this quest\'s check']} /> : null;
        })}
      </span>}
    </span>
  );
}

/** The squad panel under the picked poster: the slots front to back, the win Ring, the gold, the warnings, then the three verbs. */
function SquadPanel({ s, q, cs, send }: { s: GameState; q: Quest; cs: Choice[]; send: Send }) {
  const plan = s.quest.plan, ok = byId(cs, 'ok'), fill = byId(cs, 'fill'), skip = byId(cs, 'skip');
  const est = plan.squad.length ? estimateQuest(s, q, plan.squad, undefined, packOf(s, q)) : null;
  const pv = ok?.preview as { goldMult?: number; gold?: number; brink?: string[]; away?: ReturnType<typeof awayCost> } | undefined;
  const away = pv?.away ?? (plan.squad.length ? awayCost(s, plan.squad) : null);
  const mult = plan.squad.length ? (pv?.goldMult ?? goldMult(plan.squad.map(id => mercOf(s, id)).filter((m): m is Merc => !!m))) : null;
  const next = nextSquadStep(s);
  const sims = est?.sims?.of ? `from ${est.sims.of} test fights` : null;
  const goes = new Set(checkPreview(s, q, plan.squad).flatMap(c => (c.unit ? [`${c.skill}:${c.unit}`] : [])));
  return (
    <section className="qb-squad" data-testid="squad-bar">
      <span className="qb-slots">
        {Array.from({ length: q.size }, (_, i) => <SquadSlot key={i} s={s} q={q} i={i} cs={cs} send={send} goes={goes} />)}
        {next && next.size > q.size && <span className="qb-slot locked">
          <Slot state="locked" size="md" testid="squad-locked" tip={['Locked', `Squad size ${next.size} ${next.line}`]} />
          <span className="qb-lockwhy">{next.short}</span>
        </span>}
      </span>
      <span className="qb-sum">
        {est ? <Ring pct={est.win * 100} size="md" tip={[`Win ${pct(est.win)}`, est.fights.length ? `per fight ${est.fights.map(f => pct(f.win)).join(' · ')}` : null,
          est.hurt >= 0.05 ? `🩹 someone goes down in ${pct(est.hurt)} of runs` : null, est.dies >= 0.01 ? `☠ a merc dies in ${pct(est.dies)} of runs` : null, sims]} /> : null}
        {mult != null && <span data-testid="squad-cha"><Chip size="sm" icon="💖" text={`CHA × ${mult.toFixed(2)}`} tone={mult >= 1 ? 'ok' : 'bad'}
          tip={["The squad's CHA and traits", `× ${mult.toFixed(2)} on the reward's gold and materials`]} /></span>}
        <PayChips p={scalePay(payOf(s, q), mult ?? 1)} goldClass="qb-dgold" goldTestid="squad-gold"
          goldTip={['Reward on a win', mult != null ? `🪙 ${payOf(s, q).gold} × ${mult.toFixed(2)} (the squad's CHA and traits)` : `🪙 ${payOf(s, q).gold} before the squad's CHA`, payOf(s, q).kind === 'materials' ? `the materials too: ${PAY_GOODS_TIP}` : 'all in gold']} />
        {(pv?.brink ?? []).map(n => <Chip key={n} size="sm" icon="☠" short tip={['The next injury kills', n]} />)}
        {(away?.needs ?? []).map(n => <Chip key={n.need} size="sm" icon={NEED_GLYPH[n.need] ?? '❗'} n="✖" short tip={[`${n.need} unserved`, n.text]} />)}
        {away?.prestige ? <Chip size="sm" icon="◆" n={`−${away.prestige}`} tone="prestige" short tip={['Prestige held next week', `−${away.prestige}: the squad leaves Prestige Jobs idle`]} /> : null}
      </span>
      <span className="qb-verbs">
        {fill && <Act c={fill} send={send} kind="small" testid="squad-fill">Auto-pick</Act>}
        <Act c={skip} send={send} kind="small" testid="skip" tipLines={skip ? [skip.label] : undefined}>Skip</Act>
        <Act c={ok} send={send} kind="go" testid="squad-send" why={`Pick ${q.size - plan.squad.length} more`}>Send ▸</Act>
      </span>
    </section>
  );
}

// ------------------------------------------------------------ the screen

export function Board({ s, cs, send }: ScreenProps) {
  const plan = s.quest.plan, sel = s.quest.board.find(q => q.id === plan.quest);
  const skip = byId(cs, 'skip'), wp = byId(cs, 'weekplan'), pick = (q: Quest) => findChoice(cs, 'selectQuest', x => x.quest === q.id);
  const t = s.quest.target, targetOn = targetingOpen(s) && (t.kinds.length > 0 || !!t.good), wv = worldView(s), locked = lockedPlaces(s);
  // what the screen shows itself (the tray holds the unit card); the rest of the list stays reachable in Rest
  const shown = new Set(['weekplan', 'skip', 'ok', 'fill']);
  for (const c of cs) if (c.cmd.t === 'open' && c.cmd.screen === 'merc') shown.add(c.id); // level-up stays in Rest (the tray's photos carry no buttons)
  return (
    <section className="screen qb-screen">
      <ScreenHead title="Quest board" icon="⚔️" cs={cs} send={send} right={<>
        {wv && <span data-testid="world-chip"><Chip icon="🛡" text={wv.line} tone={wv.band >= wv.threat ? 'ok' : 'warn'}
          tip={['Threat', "The land's threat grows with your Prestige; quests are set to it."]} /></span>}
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
            <span className="qb-tabs">{s.quest.board.filter(q => q.id !== sel.id).map(q => <QuestTab key={q.id} s={s} q={q} c={pick(q)} send={send} />)}
              {locked.map(l => <LockedCard key={l.difficulty} l={l} small />)}</span>
          </div>
          <SquadPanel s={s} q={sel} cs={cs} send={send} />
          <Rest cs={cs} send={send} handled={HANDLED} skip={[...shown]} />
        </>
      ) : (
        <>
          <div className={`qb-posters c${s.quest.board.length}${locked.length ? ' locks' : ''}`}>{s.quest.board.map(q => <Poster key={q.id} s={s} q={q} picked={false} c={pick(q)} send={send} />)}
            {locked.length > 0 && <div className="qb-locks">{locked.map(l => <LockedCard key={l.difficulty} l={l} />)}</div>}</div>
          <Rest cs={cs} send={send} handled={HANDLED} skip={[...shown]} />
        </>
      )}
    </section>
  );
}
