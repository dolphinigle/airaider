// Quest board (D-0305, D-0310, D-0320, D-0804; ui-ai.md "The weekly path"; ui-language.md): the contract posters (easy, medium, the hard
// and a standing nightmare with the War Room's upgrades; their locked places name the upgrade), then the picked poster
// over the squad panel; the mercs are the unit tray's cards (D-0700: a click adds one to the next free slot or takes it out, a drag
// puts it in a chosen slot or reorders). Every press is a listed choice: a poster or a tab (selectQuest), a slot or a tray card
// (squad add / remove / up), ↑ (squad up), Auto-pick (fill), Skip, Send (ok); anything else stays in Rest. Odds, check
// goers and costs are the engine's (estimateQuest, checkPreview, the ok choice's preview, awayCost); the GUI only shows them.
// D-1146 (D-1103 point 615), D-1150 (points 627-628): the board sits on the world map. The quests come first; the map is the board's
// background, dimmed behind the cards, and the base and this week's pins are framed in the window the cards leave open (under the posters;
// beside the picked poster, under the tabs). On a desktop window the whole board fits the screen, no scrolling (Send in view); each card names its place, direction and distance (its number on the pin) and a
// leader line runs from the card to its pin; the picked or hovered card's pin and route light up. Send plays the send-off on the
// poster while the squad's faces walk from the base to the pin on the map, at once; nothing on the screen waits on the walk.

import { useCallback, useLayoutEffect, useRef, useState, type ReactNode, type Ref, type RefObject } from 'react';
import type { Choice, Difficulty, Drop, GameState, Merc, Quest, QuestNode } from '../../engine/types';
import { JOBS } from '../../engine/data';
import { FACTION } from '../../engine/data/factions';
import {
  foeText, makeFoes,
  NEED_GLYPH, awayCost, checkPreview, checkStakeText, questDrops, effLevel, estimateQuest, fightMerc, gateChance, goldMult, jobOf, matchups, maxHp, nextSquadStep, power, questGold,
  attackOf, placeBonus, placeRule, shownSquad, hazardOf, HAZARD_WORD, targetingOpen, ticketShown, worldView, lockedPlaces, weeksLeft, P, type LockedPlace,
  BATTLE_ITEM, eliteLine, itemLabel, itemOptions, itemSlots, itemText, arsenalOpen, packOf, RARITY_COLOR, LOOT_RARITY, dropLabel, dropWords, type ItemOption,
  dealtStar, downCostText, downText, injuryLabel, injuryStarText, baseCell, questRoute, wonPlaces, atHome, HOME_LINE,
} from '../../engine/index';
import { answersWeird, broughtBy, factionOf, favourWords, weatherWord, weirdMerc, weirdNeeds, weirdText } from '../../engine/index'; // D-1124
import { dueText, threatLine } from '../../engine/events'; // D-1127
import { KIND_ICON, SKILL_ICON, byId, findChoice, foeIcon, foeTypeImg, goodIcon, pct } from '../look';
import { GoodIcon } from '../GoodIcon';
import { StarRow, TicketChips, starNum } from '../icons';
import { Chip, NodeChip, Pips, Popover, PortraitCard, Ring, ScreenHead, Slot, num, tip } from '../kit';
import { LibraryGuide } from './common';
import { ModChips, Rest, TypeChips } from './parts';
import type { ScreenProps } from './props';
import { useTrayDrag } from '../tray/drag';
import './board.css';
import { SkillIcon } from '../SkillIcon';
import { PosterWindow } from '../present/PosterWindow';
import { Briefing, type BriefingHandle } from '../present/Briefing';
import { MapBand, toPx, useWidth, type Clear, type PinSpec, type View, type WalkSpec } from './Map';

type Send = ScreenProps['send'];
const SKULLS: Record<string, number> = { easy: 1, medium: 2, hard: 3, nightmare: 4 };
const DIFF_NAME: Record<Difficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard', nightmare: 'Nightmare' };
/** The difficulty's skulls (four for the nightmare) and its name beside them. */
const Skulls = ({ d, level }: { d: Difficulty; level: number }) => <>
  <span className="qb-skulls"><Pips n={SKULLS[d] ?? 1} max={d === 'nightmare' ? 4 : 3} icon="☠" tone="bad" tip={[DIFF_NAME[d], `Level ${level}`]} /></span>
  <span className={`qb-diff d-${d}`}>{DIFF_NAME[d]}</span>
</>;
/** D-0804, D-0828: a standing nightmare's clock and its one try, written on the card (not hover-only). */
const weeksText = (s: GameState, q: Quest): string => { if (q.threat) return dueText(s, q); const n = weeksLeft(s, q) ?? 0; return n <= 1 ? 'last week' : `${n} weeks left`; }; // D-1143: a threat card counts as the paper does
function Stays({ s, q }: { s: GameState; q: Quest }) {
  return <span className="qb-stays" data-testid="stays" {...tip(['Stays on the board', `up to ${P.quest.nightmareWeeks} weeks: ${weeksText(s, q)}`, 'One try: a new one the week after a squad is sent, won or lost'])}>
    <span aria-hidden="true">⏳</span>Stays: {weeksText(s, q)} · one try</span>;
}
/** D-1146: where a card's quest is, in words (no hover-only facts): its number (the same on its map pin), the place, the way from the base. */
function PlaceLine({ s, q, n, short }: { s: GameState; q: Quest; n: number; short?: boolean }) {
  const r = questRoute(s, q);
  // D-1103 point 887: a raid on the fort is fought at home: no pin, no route; the card says so (the text board's map line)
  if (!r && atHome(q)) return <span className={`qb-where home${short ? ' short' : ''}`} data-testid="card-place" data-n={n} {...tip(['At home', HOME_LINE])}>
    <b className="qb-pinno" aria-hidden="true">🏠</b><span><b>The fort is attacked</b>{short ? null : <> · fought in the hold · {weatherWord(q.place.weather)} outside, {String(q.place.hour).padStart(2, '0')}:00</>}</span></span>;
  if (!r) return null;
  return <span className={`qb-where${short ? ' short' : ''}`} data-testid="card-place" data-n={n}>
    <b className="qb-pinno" aria-label={`pin ${n}`}>{n}</b><span><b>{r.place.name}</b> · {r.where}{short ? null : <> · {weatherWord(q.place.weather)}, {String(q.place.hour).padStart(2, '0')}:00</>}</span></span>;
}
/** D-0804: a place the War Room's upgrades open, while it is not on the board: the upgrade that opens it, written. */
/** D-1150: `tiny` (beside the picked quest, where the board must fit the window) keeps the upgrade's name in a line; its full line shows
 *  on the week's first view of the board (the posters) and in the tip. */
function LockedCard({ l, small, tiny }: { l: LockedPlace; small?: boolean; tiny?: boolean }) {
  return (
    <div className={`qb-locked${small ? ' small' : ''}${tiny ? ' tiny' : ''}${l.next ? ' next' : ''}`} data-testid="locked-place" data-diff={l.difficulty} {...(tiny ? tip([l.title, l.line]) : {})}>
      <span className="qb-lhead"><span aria-hidden="true">{l.next ? '⏳' : '🔒'}</span><b>{l.title}</b></span>
      <span className="qb-lline">{tiny ? (l.next ? 'next week' : 'War Room upgrade') : l.line}</span>
    </div>
  );
}
/** Display bands for the poster's risk badges (display only, no rule): red from these shares of the test runs. */
const HURT_RED = 0.5;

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
const dropTip = (d: Drop): string => (d.kind === 'goods' ? `${goodIcon(d.good)} ${d.qty} ${d.good}` : d.kind === 'ticket' ? `${KIND_ICON[d.ticket.kind] ?? '❔'} ${ticketShown(d.ticket)}` : `${d.kind === 'box' ? '🎁' : '🧪'} ${dropLabel(d)}`);
/**
 * A drop slot of the reward (the designer, 2026-11-20: "a quest that deals 80 gold and 10 wood"), written: a material as its icon, count and
 * name; an Unknown as its kind icon, star row and lean chips (D-0467) and its kind in words. `short`: the count alone (the tabs).
 */
function DropIcon({ d, short }: { d: Drop; short?: boolean }) {
  // D-1098: a consumable and a lootbox show their rarity word as a coloured chip (ui-language.md); a box's contents stay hidden until it opens
  if (d.kind === 'item' || d.kind === 'box') {
    const word = LOOT_RARITY[d.tier] ?? 'Common', color = RARITY_COLOR[d.tier] ?? 'grey';
    const lines = d.kind === 'box' ? [`🎁 ${dropWords(d)} (${word})`, 'part of the reward: opened the moment its node is passed; what is inside shows then'] : [`🧪 ${itemLabel(d.item)}`, itemText(d.item), 'part of the reward: a consumable, comes home when its node is passed'];
    return <span className="qb-drop t" data-testid="reward-drop" data-kind={d.kind} {...tip(lines)}><span aria-hidden="true">{d.kind === 'box' ? '🎁' : '🧪'}</span>{!short && <b>{dropWords(d)}</b>} <span className={`rar rar-${color}`}>{word}</span></span>;
  }
  return d.kind === 'goods'
    ? <span className="qb-drop" data-testid="reward-drop" data-good={d.good} {...tip([`${d.qty} ${d.good}`, 'part of the reward: a build material, comes home whole when its node is passed'])}><span aria-hidden="true"><GoodIcon good={d.good} /></span><b>{d.qty}{short ? '' : ` ${d.good}`}</b></span>
    : <span className="qb-drop t" data-testid="reward-drop" data-kind={d.ticket.kind} {...tip([`${KIND_ICON[d.ticket.kind] ?? '❔'} ${ticketShown(d.ticket)}`, 'part of the reward: an Unknown, comes home when its node is passed'])}><TicketChips t={d.ticket} kindIcon={KIND_ICON[d.ticket.kind] ?? '❔'} />{!short && <b className="qb-dkind">{d.ticket.kind} Unknown</b>}</span>;
}
/** D-1174: a faction quest's free favour as reward chips, one a faction (a conflict's other side negative); none on a threat card. */
const FavourChips = ({ q }: { q: Quest }) => !q.faction || q.threat ? null : <>{Object.entries(q.faction.favour).map(([id, n]) => <span key={id} data-testid="reward-favour" data-faction={id}><Chip size="sm" icon="🤝" n={`${n >= 0 ? '+' : '−'}${Math.abs(n)}`} text={`${FACTION[id]?.name ?? id} favour`} tone={n >= 0 ? 'ok' : 'bad'} tip={['Favour on a win', `${n >= 0 ? '+' : '−'}${Math.abs(n)} ${FACTION[id]?.name ?? id} favour, free, outside the reward`]} /></span>)}</>;
/** The reward's gold tip (poster, tab, squad panel). */
const goldTip = (gold: number, mult?: number | null): string[] => ['Reward on a win', mult != null ? `🪙 ${gold} × ${mult.toFixed(2)} (the squad's CHA and traits)` : `🪙 ${gold} gold: the fights' as they are won, a gold prize at its check, the rest at the treasure`,
  'the finds beside it come home whole', "the squad's CHA scales the gold"];
/** The quest's path as round nodes: each fight ringed with its odds, each check with its goer's odds, 🎁 on a drop node. */
function Path({ s, q, sq }: { s: GameState; q: Quest; sq: string[] }) {
  const est = estimateQuest(s, q, sq, undefined, packOf(s, q)), checks = checkPreview(s, q, sq); // D-0993: the ring counts the pack
  let f = 0, c = 0;
  return (
    <span className="qb-path" data-testid="path">
      {q.nodes.map((n: QuestNode, i) => {
        if (n.kind === 'fight') {
          const fe = est.fights[f++];
          const lines = [n.boss ? `☠ Boss fight: ${q.bossName}` : n.elite ? '⚔ Elite fight' : '⚔ Fight', ...makeFoes(q, i).map(foeText), // E-0387: each foe as dealt
            fe && fe.sims?.of ? `win ${pct(fe.win)} with ${first(s, sq)}, from ${fe.sims.of} test fights` : null, n.gold ? `🪙 ${n.gold} when won` : null];
          return <NodeChip key={i} size="sm" icon={n.boss ? '☠' : '⚔'} pct={fe?.sims?.of ? fe.win * 100 : undefined} tip={lines} />;
        }
        // D-1103 point 153: the treasure after the last fight holds the rest of the reward (no roll)
        if (n.kind === 'treasure') return <NodeChip key={i} size="sm" icon="💰" tip={['💰 Treasure, after the last fight', `🪙 ${n.gold}`, ...n.drops.map(d => `🎁 ${dropTip(d)}`)]} />;
        const ck = checks[c++];
        const lines = [`${SKILL_ICON[n.skill] ?? ''} ${n.place}: ${n.skill} check`, ck?.unit ? `${ck.name} at ${ck.level}: ${pct(ck.chance)}` : 'nobody in the squad has it',
          n.prize ? `🎁 prize: ${n.prize.kind === 'gold' ? `🪙 ${n.prize.amount}` : dropTip(n.prize.drop)}` : null, checkStakeText(n)];
        const gate = ck?.failsQuest ? ['☠ a failed check ends the quest', ...lines] : lines;
        return <NodeChip key={i} size="sm" icon={<SkillIcon skill={n.skill} />} corner={n.prize ? '🎁' : undefined} mark={ck?.failsQuest ? '☠' : undefined} pct={ck ? ck.chance * 100 : undefined} tip={gate} />;
      })}
    </span>
  );
}

/** The foe picture: the enemy type's face (E-0388, cut from its idle), else its idle cropped; a type without a sheet shows its
 * nearest family's boss face (look.ts), else that boss idle (the art cuts). */
function FoeArt({ q }: { q: Quest }) {
  const face = foeTypeImg(q.foeType, 'face', true), idle = foeTypeImg(q.foeType, 'idle', true);
  const [src, setSrc] = useState(face);
  return <img className={`qb-foe${src === idle ? ' idle' : ''}`} src={src} alt="" draggable={false} onError={() => { if (src !== idle) setSrc(idle); }} />;
}

// ------------------------------------------------------------ D-1103 point 960: the gamified poster (the designer: "pls gamify the quest board")

const HAZARD_ICON: Record<string, string> = { gate: '⛔', wound: '🩸', injure: '💥', healing: '💚', strengthen: '💪', weaken: '🥀' };
/** A check's stake in two or three words (the full sentence stays in its tip). */
function stakeShort(n: Extract<QuestNode, { kind: 'check' }>): { icon: ReactNode; text: string; tone: 'ok' | 'bad' | 'warn' } {
  if (n.prize) return { icon: '🎁', text: n.prize.kind === 'gold' ? `${n.prize.amount} 🪙` : 'prize', tone: 'ok' };
  const { kind, h } = hazardOf(n), pc = (x: number): number => Math.round(x * 100), hp = pc(h * P.foes.fightShare);
  const text = kind === 'gate' ? 'ends the quest' : kind === 'wound' ? 'an injury' : kind === 'injure' ? `−${hp}% HP` : kind === 'healing' ? `heal ${hp}%`
    : kind === 'strengthen' ? `+${pc(h)}% dmg` : `−${pc(1 - 1 / (1 + h))}% dmg`;
  return { icon: HAZARD_ICON[kind] ?? '⚠', text: `${HAZARD_WORD[kind]}: ${text}`, tone: kind === 'healing' || kind === 'strengthen' ? 'ok' : kind === 'gate' || kind === 'wound' ? 'bad' : 'warn' };
}
/** The poster's checks as chips: the skill, who takes it and the odds big, then what is at stake; the sentence in the tip. */
function CheckChips({ s, q, sq }: { s: GameState; q: Quest; sq: string[] }) {
  const nodes = q.nodes.filter((n): n is Extract<QuestNode, { kind: 'check' }> => n.kind === 'check'), cks = checkPreview(s, q, sq, packOf(s, q));
  if (!cks.length) return null;
  return <>{cks.map((c, i) => {
    const n = nodes[i]!, st = stakeShort(n), odds = c.unit ? (c.chance >= 0.8 ? 'ok' : c.chance >= 0.5 ? 'warn' : 'bad') : 'bad';
    return <span key={i} className={`qb-ck ${odds}`} data-testid="check-line" {...tip([`${c.place}: ${c.skill} check`, c.unit ? `${c.name} at ${c.level}: ${pct(c.chance)}` : 'nobody in the squad has it', c.stake], { named: true })}>
      <SkillIcon skill={c.skill} /><span className="qb-ck-who">{c.unit ? c.name.split(' ')[0] : 'nobody'}</span>
      <b className="qb-ck-pct">{c.unit ? pct(c.chance) : '—'}</b>
      <span className={`qb-ck-stake ${st.tone}`}><span aria-hidden="true">{st.icon}</span> {st.text}</span>
    </span>;
  })}</>;
}
/** The odds in a word under the ring (Claude's bands). */
const verdict = (w: number): { word: string; tone: string } =>
  w >= 0.9 ? { word: 'Sure thing', tone: 'ok' } : w >= 0.7 ? { word: 'Good odds', tone: 'ok' } : w >= 0.4 ? { word: 'Risky', tone: 'warn' } : { word: 'Deadly', tone: 'bad' };
/** One short badge (a fact in a few words, the sentence in its tip). */
const Tag = ({ icon, text, tone, testid, tipLines }: { icon: ReactNode; text: ReactNode; tone?: string; testid: string; tipLines: (string | null)[] }) =>
  <span className={`qb-tag${tone ? ` ${tone}` : ''}`} data-testid={testid} {...tip(tipLines.filter((x): x is string => !!x), { named: true })}><span aria-hidden="true">{icon}</span>{text}</span>;

/** A contract poster: the difficulty band, the foe art with Weak / Resist and the mods, the title and hook, the path, the payout. */
function Poster({ s, q, n, picked, c, send, wide, brief, hot, mine, onOpen }: { s: GameState; q: Quest; n: number; picked: boolean; c?: Choice; send: Send; wide?: boolean; brief?: Ref<BriefingHandle>; hot?: (id: string | null) => void; mine?: boolean; onOpen?: () => void }) {
  const sq = squadFor(s, q), est = estimateQuest(s, q, sq, undefined, packOf(s, q)), drops = questDrops(q);
  const el = eliteLine(q);
  const sims = est.sims?.of ? `from ${est.sims.of} test fights` : null, who = first(s, sq), gate = gateChance(s, q, sq);
  const fac = factionOf(q.faction), fd = q.faction;
  const body = <>
    {/* D-1124 (D-1103 point 397): a faction quest's plain decoration, a code-drawn stand-in: the banner's colours as a top band and its name */}
    {fac && <span data-testid="faction-band" style={{ display: 'block', height: 8, background: `linear-gradient(90deg, ${fac.banner[0]} 50%, ${fac.banner[1]} 50%)` }} aria-hidden="true" />}
    {fac && <span className="qb-slotsline" data-testid="faction-name"><b>{fac.name}</b></span>}
    <span className="qb-band">
      <Skulls d={q.difficulty} level={q.level} />
      <span className="qb-size" {...tip([`Squad of ${q.size}`])}><span aria-hidden="true">👤</span><b>{q.size}</b></span>
    </span>
    {/* D-1117: the window onto the place (a cached still); the picked poster's window is the live briefing stage */}
    {(() => {
      const chips = <>
        <span className="qb-fam" {...tip([q.foeType, q.difficulty === 'easy' ? null : `boss ${q.bossName}`].filter((x): x is string => !!x))}>{foeIcon(q.foeType)}</span>
        <span className="qb-types">
          <TypeChips q={q} />
        </span>
        {q.mods.length > 0 && <span className="qb-mods"><ModChips q={q} /></span>}
        {q.targeted && <span className="qb-ribbon" data-testid="target-ribbon" {...tip(['War Room target', 'its loot leans to the kinds ticked at the War Room'])}>🎯</span>}
      </>;
      return brief
        ? <Briefing ref={brief} s={s} q={q} squad={s.quest.plan.squad}>{chips}</Briefing>
        : <span className="qb-art"><PosterWindow q={q} s={s} fallback={<FoeArt key={q.foeType} q={q} />} />{chips}</span>;
    })()}
    <span className="qb-text">
      <span className="qb-title">{q.title}</span>
      <PlaceLine s={s} q={q} n={n} />
      <span className="qb-hook" {...tip([q.hook])}>{q.hook}</span>
      {q.threat && <span className="qb-elite" data-testid="threat">⚔ {threatLine(s, q)}</span>}{/* D-1127: a threat card's deadline and stakes, written on the card */}
      {(() => { // the card's facts as badges (point 960); each sentence in its badge's tip
        const tags = [
          fd && !q.threat ? <Tag key="f" icon="📜" text={broughtBy(fd).replace(/^brought by /i, '')} testid="faction-foot" tipLines={[broughtBy(fd), `free favour on a win: ${favourWords(fd)}`]} /> : null,
          fd?.weird ? <Tag key="w" icon="✦" text={weirdNeeds(fd.weird)} tone="gold" testid="weird-mod" tipLines={['Weird mod', weirdText(fd.weird)]} /> : null,
          q.conds?.length ? <Tag key="c" icon="⚖" text={q.conds.join(', ')} tone="warn" testid="card-conds" tipLines={[q.conds.join(', '), q.foeMult ? `foes ×${q.foeMult}` : null, q.rewardMult ? `rewards ×${q.rewardMult}` : null, q.goldMult ? `gold ×${q.goldMult}` : null]} /> : null,
          el ? <Tag key="e" icon="☠" text={el.mod} tone="bad" testid="elite" tipLines={[`${el.mod}: ${el.text}`, `${el.softener} (${el.who}) answers it: ${el.answered}`]} /> : null,
          <Tag key="i" icon="🎒" text={itemSlots(q) ? (arsenalOpen(s) ? '1 item each' : 'items: build the Arsenal') : 'no items'} tone={itemSlots(q) && arsenalOpen(s) ? undefined : 'dim'} testid="items-tag"
            tipLines={[itemSlots(q) ? `one battle item a merc${arsenalOpen(s) ? '' : ' (build the Arsenal)'}` : 'no battle items on this quest', itemSlots(q) && q.difficulty === 'easy' ? 'rarely needed' : null]} />,
        ].filter(Boolean);
        return <span className="qb-tags"><CheckChips s={s} q={q} sq={sq} />{tags}</span>; {/* the checks first, then the facts, in one wrapping row */}
      })()}
      {q.stands != null && !q.threat && <Stays s={s} q={q} />}
    </span>
    <Path s={s} q={q} sq={sq} />
    <span className="qb-foot">
      <span className="qb-gold" data-testid="pay-gold" {...tip(goldTip(questGold(q)))}><span aria-hidden="true">🪙</span>{num(questGold(q))}</span>
      {drops.length > 0 && <span className="qb-drops">{drops.map((d, i) => <DropIcon key={i} d={d} />)}</span>}
      <FavourChips q={q} />
      <span className="qb-risk">
        <span data-testid="down-cost"><Chip icon="🩹" text={`${pct(est.hurt)} hurt`} tone={est.hurt >= HURT_RED ? 'bad' : 'plain'}
          tip={['Injuries', `someone goes down in ${pct(est.hurt)} of runs`, `an injury: ${injuryStarText(dealtStar(q))}`, downCostText(q), est.hurt >= 0.05 ? `about ${num(est.downs)} a run` : null, sims]} /></span>
        {gate < 1 && <span data-testid="gate"><Chip icon="⛔" text={pct(gate)} tone="bad"
          tip={['Checks that end the quest', `passes the checks that end it ${pct(gate)}`, 'the win odds leave these out']} /></span>}
        <span data-testid="win" className={`qb-win ${verdict(est.win).tone}`}><Ring size="sm" pct={est.win * 100} tip={[`Win ${pct(est.win)}`, who ? `with ${who}` : null,
          est.fights.length ? `per fight ${est.fights.map(x => pct(x.win)).join(' · ')}` : null, gate < 1 ? `passes the checks that end it ${pct(gate)}` : null, sims]} /><b className="qb-verdict" data-testid="verdict">{verdict(est.win).word}</b></span>
      </span>
    </span>
  </>;
  const cls = `qb-poster${picked ? ' sel' : ''}${wide ? ' wide' : ''}${brief ? ' brief' : ''}${q.targeted ? ' targeted' : ''}${q.difficulty === 'nightmare' ? ' nightmare' : ''}`;
  const on = hot ? { onMouseEnter: () => hot(q.id), onMouseLeave: () => hot(null), onFocus: () => hot(q.id), onBlur: () => hot(null) } : {};
  const ribbon = mine ? <span className="qb-mine" data-testid="poster-mine" aria-hidden="true">✔ Your pick</span> : null; // D-1103 point 960: the overview marks the quest being planned
  if (onOpen) return <button type="button" className={`${cls}${mine ? ' mine' : ''}`} data-testid="poster" data-diff={q.difficulty} data-qid={q.id} onClick={onOpen} aria-label={`${q.title}: back to its squad`} {...on}>{ribbon}{body}</button>;
  return c && !picked
    ? <button type="button" className={`${cls}${mine ? ' mine' : ''}`} data-testid="poster" data-diff={q.difficulty} data-qid={q.id} onClick={() => send(c)} aria-label={`${q.title}: ${c.label}`} {...on}>{ribbon}{body}</button>
    : <div className={cls} data-testid="poster" data-diff={q.difficulty} data-qid={q.id} aria-current={picked || undefined} {...on}>{body}</div>;
}

/** A shrunk poster while another quest is picked: its skulls, title, gold and win; a press picks it. */
function QuestTab({ s, q, n, c, send, hot }: { s: GameState; q: Quest; n: number; c?: Choice; send: Send; hot: (id: string | null) => void }) {
  const sq = squadFor(s, q), est = estimateQuest(s, q, sq, undefined, packOf(s, q)), gate = gateChance(s, q, sq);
  return (
    <button type="button" className="qb-qtab" data-testid="quest-tab" data-diff={q.difficulty} data-qid={q.id} disabled={!c} onClick={() => c && send(c)}
      onMouseEnter={() => hot(q.id)} onMouseLeave={() => hot(null)} onFocus={() => hot(q.id)} onBlur={() => hot(null)} {...tip([q.title, c?.label ?? 'not enough mercs free'], { named: true })}>
      <span className="qb-qpips"><Skulls d={q.difficulty} level={q.level} /></span>
      <span className="qb-qtitle">{q.title}</span>
      <PlaceLine s={s} q={q} n={n} short />
      <span className="qb-qgold" data-testid="tab-pay" {...tip(goldTip(questGold(q)))}><span aria-hidden="true">🪙</span>{num(questGold(q))}
        {questDrops(q).map((d, i) => <DropIcon key={i} d={d} short />)}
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

/** D-1103 point 953, the designer: "the need 'athletics' mod when staffed should indicate whtehrt the participating merc will deal less or
 *  more damage. in particular, only merc whose ability is BASED on athletics do that": a faction quest's weird mod (D-1124) on each squad
 *  member, its damage factor as the fight takes it (weirdMerc: the squad's x0.6, a merc that answers it x2.4 more, a skill answer at its
 *  level in that skill): ▲ more or ▼ less. */
function WeirdFit({ s, m, q }: { s: GameState; m: Merc; q: Quest }) {
  const w = q.faction!.weird!, f = fightMerc(s, m, m.hp), k = f.dps > 0 ? weirdMerc(m, f, w).dps / f.dps : 0, yes = answersWeird(m, w), more = k > 1;
  const what = w.kind === 'skill' ? w.skill : 'race';
  const why = yes ? (w.kind === 'skill' ? `fights with its ${w.skill} (Lv ${num(effLevel(m, w.skill as Parameters<typeof effLevel>[1]))}) in place of its battle skill` : 'answers it with its race') : `has no ${what}: only the squad's cut`;
  return <span data-testid="squad-weird" data-more={more ? 'yes' : 'no'}><Chip size="sm" tone={more ? 'ok' : 'bad'} icon={more ? '▲' : '▼'} n={`×${k.toFixed(2)}`}
    tip={[weirdNeeds(w), `${more ? 'deals more' : 'deals less'} damage: ×${k.toFixed(2)}`, why, weirdText(w)]} /></span>;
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
        <span data-testid="squad-down"><Chip size="sm" icon="🩹" n={m.injuries.length} tone={m.injuries.length ? 'bad' : 'plain'} tip={['A down', downText(m, dealtStar(q)), ...m.injuries.map(injuryLabel)]} /></span>
        {matchups(fightMerc(s, m, m.hp), q).map(c => <Chip key={c.trait} size="sm" tone={c.good ? 'ok' : 'bad'} icon={c.good ? '▲' : '▼'} tip={[c.trait, c.why]} />)}
        {q.faction?.weird && <WeirdFit s={s} m={m} q={q} />}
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
function SquadPanel({ s, q, cs, send, onSend }: { s: GameState; q: Quest; cs: Choice[]; send: Send; onSend?: () => void }) {
  const plan = s.quest.plan, ok = byId(cs, 'ok'), fill = byId(cs, 'fill'), skip = byId(cs, 'skip');
  const est = plan.squad.length ? estimateQuest(s, q, plan.squad, undefined, packOf(s, q)) : null;
  const pv = ok?.preview as { goldMult?: number; gold?: number; away?: ReturnType<typeof awayCost> } | undefined;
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
          est.hurt >= 0.05 ? `🩹 someone goes down in ${pct(est.hurt)} of runs` : null, `🩹 ${downCostText(q)}`, sims]} /> : null}
        {est ? <span data-testid="squad-hurt"><Chip size="sm" icon="🩹" text={`${pct(est.hurt)} injury`} tone={est.hurt >= HURT_RED ? 'bad' : 'plain'}
          tip={['Injury chance', `someone goes down in ${pct(est.hurt)} of runs`, downCostText(q), sims]} /></span> : null}
        {mult != null && <span data-testid="squad-cha"><Chip size="sm" icon="💖" text={`CHA × ${mult.toFixed(2)}`} tone={mult >= 1 ? 'ok' : 'bad'}
          tip={["The squad's CHA and traits", `× ${mult.toFixed(2)} on the reward's gold`]} /></span>}
        <span className="qb-dgold" data-testid="squad-gold" {...tip(goldTip(questGold(q), mult))}>
          <span aria-hidden="true">🪙</span>{num(pv?.gold ?? questGold(q))}</span>
        <span className="qb-drops">{questDrops(q).map((d, i) => <DropIcon key={i} d={d} />)}</span>
        <FavourChips q={q} />
        {(away?.needs ?? []).map(n => <Chip key={n.need} size="sm" icon={NEED_GLYPH[n.need] ?? '❗'} n="✖" short tip={[`${n.need} unserved`, n.text]} />)}
        {away?.prestige ? <Chip size="sm" icon="◆" n={`−${away.prestige}`} tone="prestige" short tip={['Prestige held next week', `−${away.prestige}: the squad leaves Prestige Jobs idle`]} /> : null}
      </span>
      <span className="qb-verbs">
        {fill && <Act c={fill} send={send} kind="small" testid="squad-fill">Auto-pick</Act>}
        <Act c={skip} send={send} kind="small" testid="skip" tipLines={skip ? [skip.label] : undefined}>Skip</Act>
        {/* D-1117, D-1146: Send plays the send-off on the briefing stage while the squad walks out on the map behind, then sends the listed choice */}
        <Act c={ok} send={c => (onSend ? onSend() : send(c))} kind="go" testid="squad-send" why={`Pick ${q.size - plan.squad.length} more`}>Send ▸</Act>
      </span>
    </section>
  );
}

// ------------------------------------------------------------ the screen

/** The walk from the base to the pin, at any distance (D-1125: distance never matters). */
const WALK_MS = 2600;
type Leader = { id: string; x1: number; y1: number; x2: number; y2: number; lit: boolean };

/** D-1146, D-1150: a line from each card to its pin (wide screens; on a phone the numbers match them), from the card's edge nearest the
 *  pin. Measured from the laid-out cards (data-qid) and the map's frame; drawn under the cards, so only the part over the map shows. */
function useLeaders(world: RefObject<HTMLDivElement>, frame: { f: View; k: number } | null, cells: Record<string, number>, lit: string | null, key: string): Leader[] {
  const [lines, setLines] = useState<Leader[]>([]);
  useLayoutEffect(() => {
    const el = world.current;
    if (!el || !frame) return;
    const calc = (): void => {
      const wr = el.getBoundingClientRect(), out: Leader[] = [];
      if (wr.width >= 700) el.querySelectorAll<HTMLElement>('[data-qid]').forEach(c => {
        const id = c.dataset.qid!, cell = cells[id];
        if (cell == null) return;
        const r = c.getBoundingClientRect(), [x2, y2] = toPx(frame.f, frame.k, cell);
        const l = r.left - wr.left, t = r.top - wr.top, x1 = Math.max(l + 6, Math.min(l + r.width - 6, x2)), y1 = Math.max(t + 6, Math.min(t + r.height - 6, y2));
        out.push({ id, x1, y1, x2, y2, lit: id === lit });
      });
      setLines(prev => (JSON.stringify(prev) === JSON.stringify(out) ? prev : out));
    };
    calc();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [world, frame, lit, key]); // eslint-disable-line react-hooks/exhaustive-deps
  return lines;
}

/** D-1150: the window the cards leave open (the .qb-hole box), in the board's pixels: the map frames the places in it. */
function useHole(world: RefObject<HTMLDivElement>, hole: RefObject<HTMLDivElement>, key: string): Clear | null {
  const [c, setC] = useState<Clear | null>(null);
  useLayoutEffect(() => {
    const w = world.current, h = hole.current;
    if (!w || !h) return;
    const read = (): void => {
      const a = w.getBoundingClientRect(), b = h.getBoundingClientRect();
      const n = { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height };
      setC(p => (p && Math.abs(p.x - n.x) < 1 && Math.abs(p.y - n.y) < 1 && Math.abs(p.w - n.w) < 1 && Math.abs(p.h - n.h) < 1 ? p : n));
    };
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(w); ro.observe(h);
    return () => ro.disconnect();
  }, [world, hole, key]);
  return c;
}

export function Board({ s, cs, send }: ScreenProps) {
  const plan = s.quest.plan, sel = s.quest.board.find(q => q.id === plan.quest);
  const skip = byId(cs, 'skip'), wp = byId(cs, 'weekplan'), pick = (q: Quest) => findChoice(cs, 'selectQuest', x => x.quest === q.id);
  const brief = useRef<BriefingHandle>(null);
  const mapC = byId(cs, 'map');
  const t = s.quest.target, targetOn = targetingOpen(s) && t.kinds.length > 0, wv = worldView(s), locked = lockedPlaces(s);
  // what the screen shows itself (the tray holds the unit card); the rest of the list stays reachable in Rest
  const shown = new Set(['weekplan', 'skip', 'ok', 'fill', 'map']);
  for (const c of cs) if (c.cmd.t === 'open' && c.cmd.screen === 'merc') shown.add(c.id); // level-up stays in Rest (the tray's photos carry no buttons)

  // D-1146: the map behind the cards. Each card's number is its place on the board, the same on its pin.
  const world = useRef<HTMLDivElement>(null), hole = useRef<HTMLDivElement>(null), W = useWidth(world);
  const [hot, setHot] = useState<string | null>(null), [frame, setFrame] = useState<{ f: View; k: number; H: number } | null>(null);
  const [walk, setWalk] = useState<WalkSpec | null>(null);
  // D-1103 point 960 (the designer: "add a way to look at the overall quest board again"): with a quest picked, All quests shows every
  // poster again (the pick marked); a press on another picks it and goes back to the squad, on the pick (or Esc) just goes back
  const [all, setAll] = useState(false), overview = !!sel && all;
  useLayoutEffect(() => { if (!overview) return; const k = (e: KeyboardEvent): void => { if (e.key === 'Escape') setAll(false); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [overview]);
  const walking = !!walk && !!sel && walk.key.startsWith(`${sel.id}:`); // the squad is on its way: its route stays lit, whatever the pointer is over
  const base = baseCell(s), won = wonPlaces(s), lit = (walking ? sel?.id : hot ?? sel?.id) ?? null;
  const routes = s.quest.board.map((q, i) => ({ q, n: i + 1, r: questRoute(s, q) })).filter((x): x is { q: Quest; n: number; r: NonNullable<ReturnType<typeof questRoute>> } => !!x.r);
  const cells: Record<string, number> = Object.fromEntries(routes.map(x => [x.q.id, x.r.place.cell]));
  const pins: PinSpec[] = routes.map(({ q, n, r }) => {
    const c = pick(q);
    return { key: q.id, cell: r.place.cell, n, label: `${n} · ${r.place.name}`, won: won[r.place.id] ?? 0, quest: q, planned: q.id === sel?.id && plan.squad.length > 0,
      tone: lit ? (q.id === lit ? 'lit' : 'quiet') : undefined, onClick: c ? () => send(c) : undefined };
  });
  const litRoute = lit && base != null && cells[lit] != null ? [{ key: lit, from: base, to: cells[lit]!, lit: true }] : [];
  const onFrame = useCallback((f: View, k: number, H: number) => setFrame({ f, k, H }), []);
  const layout = `${sel?.id ?? ''}:${overview}:${s.quest.board.length}:${locked.length}`, clear = useHole(world, hole, layout);
  const leaders = useLeaders(world, frame, cells, lit, `${layout}:${clear ? `${clear.x},${clear.y},${clear.w},${clear.h}` : ''}`);
  // Send: the send-off on the poster and the squad's walk on the map, at once; the listed Send goes when the send-off is done (a click
  // on the poster or the map skips it). Whatever the player pressed meanwhile stands: the choice goes only while it is still listed.
  const live = useRef({ cs, on: true });
  live.current.cs = cs;
  useLayoutEffect(() => { live.current.on = true; return () => { live.current.on = false; }; }, []);
  const onSend = (): void => {
    if (!sel) return;
    const mercs = plan.squad.map(id => s.roster.mercs.find(m => m.id === id)).filter((m): m is Merc => !!m), to = cells[sel.id];
    if (base != null && to != null && mercs.length) setWalk({ key: `${sel.id}:${Date.now()}`, from: base, to, mercs, ms: WALK_MS, label: `${first(s, plan.squad)} walking to ${questRoute(s, sel)?.place.name ?? sel.title}` });
    const go = (): void => { const c = live.current.on ? byId(live.current.cs, 'ok') : undefined; if (c) send(c); };
    // D-1150: on a desktop screen the board fits the window (the walk is in view); a phone scrolls the map's window into view if it is not
    const hr = hole.current?.getBoundingClientRect();
    if (hr && (hr.top < 0 || hr.bottom > window.innerHeight)) hole.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (brief.current) brief.current.sendOff(go); else go();
  };
  return (
    <section className="screen qb-screen">
      <ScreenHead title="Quest board" icon="⚔️" cs={cs} send={send} right={<>
        {wv && <span data-testid="world-chip"><Chip icon="🛡" text={wv.line} tone={wv.band >= wv.threat ? 'ok' : 'warn'}
          tip={['Threat', "The land's threat grows with your Prestige; quests are set to it."]} /></span>}
        {targetOn && <span data-testid="target-chip"><Chip icon="🎯" text={t.kinds.map(k => KIND_ICON[k] ?? (k === 'gold' ? '🪙' : k === 'goods' ? '📦' : k)).join(' ')}
          tip={['War Room target', `next week's loot leans to: ${t.kinds.join(', ') || 'none'}`, 'set it on the War Room\'s card']} /></span>}
        {wp && <Act c={wp} send={send} kind="small" testid="weekplan">Week plan</Act>}
        {mapC && <Act c={mapC} send={send} kind="small" testid="map-open">🗺️ Map</Act>}
        {sel && <button type="button" className={`btn small${overview ? ' go' : ''}`} data-testid="board-overview" aria-pressed={overview} onClick={() => setAll(x => !x)}
          {...tip(overview ? ['Back to the squad', `${sel.title} (Esc)`] : ['All quests', 'see every quest on the board again; your pick stays'], { named: true })}>{overview ? '↩ Back to the squad' : '🗂 All quests'}</button>}
        {!sel && <Act c={skip} send={send} kind="small" testid="skip" tipLines={skip ? [skip.label] : undefined}>Skip</Act>}
      </>} />
      <LibraryGuide s={s} cs={cs} send={send} />
      {/* D-1150 (D-1103 point 627): the quests first, the map behind them; the places framed in the window the cards leave open (.qb-hole) */}
      <div className={`qb-world${sel && !overview ? ' picked' : ' list'}`} ref={world} data-testid="board-map">
        {base != null && <MapBand s={s} cells={[base, ...Object.values(cells)]} pins={pins} routes={litRoute} walk={walking ? walk : null}
          clear={clear} onFrame={onFrame} className="qb-mapband" testid="board-band" onClick={() => brief.current?.skip()} homeLabels={W >= 700}>
          {clear && <div className="qb-dim" aria-hidden="true" style={{ left: clear.x, top: clear.y, width: clear.w, height: clear.h }} />}
        </MapBand>}
        {leaders.length > 0 && <svg className="qb-leaders" aria-hidden="true" data-testid="leaders">
          {leaders.map(l => <line key={l.id} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} className={l.lit ? "lit" : ""} data-leader={l.id} />)}
        </svg>}
        <div className="qb-cards">
          {sel && !overview ? (
            <>
              <div className="qb-main">
                <Poster key={sel.id} s={s} q={sel} n={s.quest.board.indexOf(sel) + 1} picked wide send={send} brief={brief} hot={setHot} />
                <SquadPanel s={s} q={sel} cs={cs} send={send} onSend={onSend} />
              </div>
              <div className="qb-side">
                <span className="qb-tabs">{s.quest.board.map((q, i) => (q.id === sel.id ? null : <QuestTab key={q.id} s={s} q={q} n={i + 1} c={pick(q)} send={send} hot={setHot} />))}
                  {locked.map(l => <LockedCard key={l.difficulty} l={l} small tiny />)}</span>
                <div className="qb-hole" ref={hole} data-testid="map-window" />
              </div>
            </>
          ) : (
            <>
              <div className={`qb-posters c${s.quest.board.length}`}>{s.quest.board.map((q, i) => <Poster key={q.id} s={s} q={q} n={i + 1} picked={false} c={pick(q)} hot={setHot}
                mine={q.id === sel?.id} onOpen={q.id === sel?.id ? () => setAll(false) : undefined} send={c => { setAll(false); send(c); }} />)}</div>
              <div className="qb-side">
                {locked.length > 0 && <div className="qb-locks">{locked.map(l => <LockedCard key={l.difficulty} l={l} small />)}</div>}
                <div className="qb-hole" ref={hole} data-testid="map-window" />
              </div>
            </>
          )}
        </div>
      </div>
      <Rest cs={cs} send={send} handled={HANDLED} skip={[...shown]} />
    </section>
  );
}
