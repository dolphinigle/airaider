// Quest board (D-0305, D-0310, D-0320, D-0804; D-1103 point 964: the contract posters of mock A; ui-ai.md "The weekly path"; ui-language.md): the contract posters (easy, medium, the hard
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
// D-1103 point 1139: the board is the one quest menu: under the posters, the fetch quests (Fetch.tsx: the Contracts Office's offers but
// the Merc loans, the Broker's Hall's captive requests), filled from home; beside a picked quest they are one tab that shows the whole board.

import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref, type RefObject } from 'react';
import type { Choice, Difficulty, Drop, GameEvent, GameState, Merc, Quest, QuestNode, StepResult } from '../../engine/types';
import { JOBS, typeLabel } from '../../engine/data';
import { FACTION } from '../../engine/data/factions';
import {
  foeText, makeFoes,
  NEED_GLYPH, squadLack, awayCost, checkPreview, checkStakeText, questDrops, effLevel, estimateQuest, fightMerc, gateChance, goldMult, jobOf, matchups, modShort, modText, traitWants, maxHp, nextSquadStep, power, questGold,
  attackOf, placeBonus, placeRule, shownSquad, hazardOf, targetingOpen, ticketShown, worldView, lockedPlaces, weeksLeft, P, type LockedPlace,
  BATTLE_ITEM, eliteLine, itemLabel, itemOptions, itemSlots, itemText, arsenalOpen, packOf, RARITY_COLOR, LOOT_RARITY, dropLabel, dropWords, type ItemOption,
  dealtStar, downCostText, downText, injuryLabel, injuryStarText, baseCell, questRoute, wonPlaces, atHome, HOME_LINE,
} from '../../engine/index';
import { useEstimate } from '../estimate';
import { choices, onStall, stallCost } from '../../engine/index'; // D-1103 point 1315
import { answersWeird, broughtBy, factionOf, factionsOpen, favourWords, questWar, weirdMerc, weirdNeeds, weirdText } from '../../engine/index'; // D-1124
import { dueText } from '../../engine/events'; // D-1127
import { threatChips } from '../../engine/events/paper';
import { Chips } from './Paper';
import { KIND_ICON, MOD_ICON, TYPE_ICON, PROPS, byId, findChoice, foeTypeImg, pct, subtypeImg, typeImg } from '../look';
import { GoodIcon } from '../GoodIcon';
import { StarRow } from '../icons';
import { Chip, Popover, PortraitCard, ScreenHead, Slot, num, tip } from '../kit';
import { LibraryGuide } from './common';
import { Rest } from './parts';
import type { ScreenProps } from './props';
import { useTrayDrag } from '../tray/drag';
import './board.css';
import { SkillIcon } from '../SkillIcon';
import { PosterWindow } from '../present/PosterWindow';
import { Briefing, type BriefingHandle } from '../present/Briefing';
import { MapBand, toPx, useWidth, type Clear, type PinSpec, type View, type WalkSpec } from './Map';
import { Coin, FactionRibbon, Loot, Seat, Skull, Tack, factionDark, factionPaper } from './boardBits';
import { FetchStrip, FetchTab, FETCH_HANDLED, fetchQuests } from './Fetch';

type Send = ScreenProps['send'];
/** D-1103 point 1479: buy an item's missing goods at the stall right here, then pack it for its merc (no trip to the Market). */
type BuyNow = (goods: Record<string, number>, pack: { unit: string; item: string }) => void;
const SKULLS: Record<string, number> = { easy: 1, medium: 2, hard: 3, nightmare: 4 };
const DIFF_NAME: Record<Difficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard', nightmare: 'Nightmare' };
/** D-0804, D-0828: a standing nightmare's clock and its one try, written on the card (not hover-only). */
const weeksText = (s: GameState, q: Quest): string => { if (q.threat) return dueText(s, q); const n = weeksLeft(s, q) ?? 0; return n <= 1 ? 'last week' : `${n} weeks left`; }; // D-1143: a threat card counts as the paper does
/** D-1146: where a card's quest is, in words (no hover-only facts): its number (the same on its map pin), the place, the way from the base. */
/** `bare` (the poster at rest, D-1103 point 969): the title already names the place, so only the pin and the way there; the name in the tip. */
function PlaceLine({ s, q, n, short, bare }: { s: GameState; q: Quest; n: number; short?: boolean; bare?: boolean }) {
  const r = questRoute(s, q);
  // D-1103 point 887: a raid on the fort is fought at home: no pin, no route; the card says so (the text board's map line)
  if (!r && atHome(q)) return <span className={`qb-where home${short ? ' short' : ''}`} data-testid="card-place" data-n={n} {...tip(['At home', HOME_LINE])}>
    <b className="qb-pinno" aria-hidden="true">🏠</b><span><b>The fort is attacked</b>{short ? null : <> · fought in the hold</>}</span></span>;
  if (!r) return null;
  return <span className={`qb-where${short ? ' short' : ''}`} data-testid="card-place" data-n={n} {...(bare ? tip([r.place.name, r.where]) : {})}>
    <b className="qb-pinno" aria-label={`pin ${n}`}>{n}</b><span>{bare ? r.where.replace(' of the base,', ',').replace(/^./, c => c.toUpperCase()) : <><b>{r.place.name}</b> · {r.where}</>}</span></span>;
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
export function jobText(s: GameState, id: string): string {
  const j = jobOf(s, id);
  return j ? `${JOBS[j.building]?.[j.job]?.name ?? 'Job'} @ ${j.building}` : 'no Job';
}

/** The drawer's Job line: the building alone when it has one Job (its name says nothing more), else the Job @ the building. */

/** The squad an estimate is shown for: the engine's shownSquad, the same squad the text UI's board odds rate. */
const squadFor = (s: GameState, q: Quest): string[] => shownSquad(s, q);
/** A squad unit: a merc, or a thrall (D-1103 point 1124: thralls quest too; point 1247: the seats and the walk find them). */
const mercOf = (s: GameState, id: string): Merc | undefined => s.roster.mercs.find(m => m.id === id) ?? s.roster.thralls.find(m => m.id === id);
const first = (s: GameState, ids: string[]): string => ids.map(id => mercOf(s, id)?.name.split(' ')[0]).filter(Boolean).join(', ');

/** A drop in words for a tip: goods with their icon, an Unknown with its kind icon and its leans (D-0466, ticketShown). */
const dropTip = (d: Drop): string => (d.kind === 'goods' ? `${d.qty} ${d.good}` : d.kind === 'ticket' ? `${KIND_ICON[d.ticket.kind] ?? '❔'} ${ticketShown(d.ticket)}` : `${d.kind === 'box' ? '🎁' : '🧪'} ${dropLabel(d)}`);
/** D-1174: a faction quest's free favour as reward chips, one a faction (a conflict's other side negative); none on a threat card. */
const FavourChips = ({ q }: { q: Quest }) => !q.faction || q.threat ? null : <>{Object.entries(q.faction.favour).map(([id, n]) => <span key={id} data-testid="reward-favour" data-faction={id}><Chip size="sm" icon="🤝" n={`${n >= 0 ? '+' : '−'}${Math.abs(n)}`} text={`${FACTION[id]?.name ?? id} favour`} tone={n >= 0 ? 'ok' : 'bad'} tip={['Favour on a win', `${n >= 0 ? '+' : '−'}${Math.abs(n)} ${FACTION[id]?.name ?? id} favour, free, outside the reward`]} /></span>)}</>;
/** The reward's gold tip (poster, tab, squad panel). */
const goldTip = (gold: number, mult?: number | null): string[] => ['Reward on a win', mult != null ? `🪙 ${gold} × ${mult.toFixed(2)} (the squad's CHA and traits)` : `🪙 ${gold} gold: the fights' as they are won, a gold prize at its check, the rest at the treasure`,
  'the finds beside it come home whole', "the squad's CHA scales the gold"];
/** The foe picture: the enemy type's face (E-0388, cut from its idle), else its idle cropped; a type without a sheet shows its
 * nearest family's boss face (look.ts), else that boss idle (the art cuts). */
function FoeArt({ q }: { q: Quest }) {
  const face = foeTypeImg(q.foeType, 'face', true), idle = foeTypeImg(q.foeType, 'idle', true);
  const [src, setSrc] = useState(face);
  return <img className={`qb-foe${src === idle ? ' idle' : ''}`} src={src} alt="" draggable={false} onError={() => { if (src !== idle) setSrc(idle); }} />;
}

// ------------------------------------------------------------ D-1103 point 964: the contract poster (mock A of the canvas "Quest board mocks")
// At rest a card says only what the player picks by: the foe and the place, the odds as one seal and a word, the injuries to expect, the
// reward as pictures, the squad's size as empty seats, and at most a flag or two for what changes the quest (a threat, an elite boss, a
// faction's need, a standing nightmare's clock). The route, the checks and the squad come when it is picked.

/** The difficulty on the art: its skulls (four for the nightmare) and its name. */
// D-1103 point 1233 (the designer: "quests should have their estimated merc level displayed"): the level its foes are made for, on its face
const DiffPill = ({ q }: { q: Quest }) => <span className={`qb-dpill d-${q.difficulty}`} {...tip([DIFF_NAME[q.difficulty], `Made for mercs of level ${q.level}`])}>
  {Array.from({ length: SKULLS[q.difficulty] ?? 1 }, (_, i) => <Skull key={i} on />)}<b>{DIFF_NAME[q.difficulty]}</b><b className="qb-dlv" data-testid="quest-level">Lv {q.level}</b></span>;

/** The odds in a word (Claude's bands). */
const verdict = (w: number): { word: string; tone: 'ok' | 'warn' | 'bad' } =>
  w >= 0.9 ? { word: 'Sure thing', tone: 'ok' } : w >= 0.7 ? { word: 'Good odds', tone: 'ok' } : w >= 0.4 ? { word: 'Risky', tone: 'warn' } : { word: 'Deadly', tone: 'bad' };
/** The injuries in words: the downs a run expects (the estimate's mean), never a bare share. */
function knocked(e: { hurt: number; downs: number }): { text: string; tone: 'ok' | 'warn' | 'bad' } {
  const n = Math.round(e.downs);
  return n >= 1 ? { text: `Expect ${n} knocked out`, tone: n >= 3 ? 'bad' : 'warn' } : e.hurt >= 0.25 ? { text: 'Someone may get hurt', tone: 'warn' } : { text: 'Nobody gets hurt', tone: 'ok' };
}
/** D-1103 point 966 (the designer: "the injury chance should be shown"): the share of runs where someone goes down, in its band's colour. */
const hurtTone = (h: number): 'ok' | 'warn' | 'bad' => (h >= 0.5 ? 'bad' : h >= 0.15 ? 'warn' : 'ok');
/** The win seal: a ring filled to the odds in its verdict's colour, the share big inside. */
const Seal = ({ win, big, tipLines }: { win: number; big?: boolean; tipLines: (string | null)[] }) =>
  <span className={`qb-seal ${verdict(win).tone}${big ? ' big' : ''}`} style={{ '--p': `${Math.round(win * 360)}deg` } as CSSProperties} role="img" aria-label={`${pct(win)} to win`}
    {...tip(tipLines.filter((x): x is string => !!x))}><span className="qb-seal-in"><b>{pct(win)}</b></span></span>;

/** A flag on the poster's art: one thing that changes the quest, in a few words; the sentence in its tip. */
const Flag = ({ tone, testid, tipLines, children }: { tone: 'bad' | 'gold' | 'dark' | 'event'; testid: string; tipLines: (string | null)[]; children: ReactNode }) =>
  <span className={`qb-flag ${tone}`} data-testid={testid} {...tip(tipLines.filter((x): x is string => !!x), { named: true })}>{children}</span>;
/** D-1103 point 1167 (the designer: "if quest are effected by event mods (eg +25% gold in tundra) it should be indicated in the quest board"):
 *  what the week's events do to this card, in words ("gold +25%"), and the events' names; '' when none touches it. */
const pctWord = (m: number | undefined): string => (m == null || m === 1 ? '' : `${m > 1 ? '+' : '−'}${Math.round(Math.abs(m - 1) * 100)}%`);
export function eventMods(q: Quest): { names: string; parts: string[] } | null {
  const parts = [pctWord(q.goldMult) && `gold ${pctWord(q.goldMult)}`, pctWord(q.rewardMult) && `rewards ${pctWord(q.rewardMult)}`, pctWord(q.foeMult) && `foes ${pctWord(q.foeMult)}`].filter(Boolean) as string[];
  return parts.length ? { names: (q.conds ?? []).join(', '), parts } : null;
}
function Flags({ s, q }: { s: GameState; q: Quest }) {
  const el = eliteLine(q), w = q.faction?.weird, war = q.threat ? null : questWar(s, q.faction);
  const out = [
    // D-1103 point 1339 (the designer: "quests that originates from conflicts should be marked"): a quest one side of a conflict deals, its two sides named
    war ? <Flag key="war" tone="bad" testid="conflict-mark" tipLines={[`${war.shape}: ${war.client.name} against ${war.foe.name}`, `taking ${war.client.name}'s side`, `a win: ${favourWords(q.faction!)}`]}>⚔️ {war.shape} · vs {war.foe.name}</Flag> : null,
    eventMods(q) ? <Flag key="ev" tone="event" testid="event-mods" tipLines={[eventMods(q)!.names, `this week's events: ${eventMods(q)!.parts.join(', ')}`]}>📣 {eventMods(q)!.names} · {eventMods(q)!.parts.join(' · ')}</Flag> : null,
    q.threat ? <Flag key="t" tone="bad" testid="threat" tipLines={['One try', ...threatChips(q).map(c => c.text).filter(x => /^−|gone/.test(x)).map((x, k) => `if left or lost: ${x}${k ? ' Morale, everyone' : /^−/.test(x) ? ' gold' : ''}`)]}>Threat · {dueText(s, q)}</Flag> : null,
    el ? <Flag key="e" tone="bad" testid="elite" tipLines={[`${el.mod}: ${el.text}`, `${el.softener} (${el.who}) answers it: ${el.answered}`]}>{el.mod}</Flag> : null,
    w ? <Flag key="w" tone="gold" testid="weird-mod" tipLines={['Weird mod', weirdText(w)]}>{w.kind === 'skill' ? <SkillIcon skill={w.skill} /> : null}{weirdNeeds(w).replace(/^needs: /, 'Needs ')}</Flag> : null,
    q.stands != null && !q.threat ? <Flag key="n" tone="dark" testid="stays" tipLines={['Stays on the board', `up to ${P.quest.nightmareWeeks} weeks: ${weeksText(s, q)}`, 'One try: a new one the week after a squad is sent, won or lost']}>{weeksText(s, q)} · one try</Flag> : null,
  ].filter(Boolean);
  return out.length ? <span className="qb-flags">{out}</span> : null;
}

/**
 * D-1103 point 969 (the designer, 2026-12-04: "the new quest page should have the mods shown too? in particular what is weakness/resists
 * are?"): the foes' element weakness, their resist and the battle mods as worded chips on the poster, never icon-only. Full (the picked
 * poster): each with its rule in words and the squad's faces it helps (green ring) or hurts (red ring), from matchups.
 */
function FoeTraits({ s, q, sq, full }: { s: GameState; q: Quest; sq?: string[]; full?: boolean }) {
  const T = (x: Quest['weak']): string => typeLabel(x);
  const items: { key: string; tone: 'ok' | 'bad' | 'mod'; icon: ReactNode; lab?: string; name: string; short: string; rule: string; mod?: string }[] = [
    ...(q.weak ? [{ key: `Weak to ${T(q.weak)}`, tone: 'ok' as const, icon: TYPE_ICON[q.weak], lab: 'Weak to', name: T(q.weak), short: `×${P.fight.typeWeak} damage`, rule: `${T(q.weak)} hits deal x${P.fight.typeWeak}` }] : []),
    ...(q.resist ? [{ key: `Resists ${T(q.resist)}`, tone: 'bad' as const, icon: TYPE_ICON[q.resist], lab: 'Resists', name: T(q.resist), short: `×${P.fight.typeResist} damage`, rule: `${T(q.resist)} hits deal x${P.fight.typeResist}`, mod: 'Resist' }] : []),
    ...q.mods.map(m => ({ key: m, tone: 'mod' as const, icon: MOD_ICON[m] ?? '❔', name: m, short: modShort(m), rule: modText(m, q), mod: m })),
  ];
  if (!items.length) return null;
  const wants = traitWants(q), squad = full ? (sq ?? []).map(id => mercOf(s, id)).filter((m): m is Merc => !!m).map(m => ({ m, ch: matchups(fightMerc(s, m, m.hp), q) })) : [];
  return <span className={`qb-foes${full ? ' full' : ''}`} data-testid="foe-traits">
    {items.map(it => {
      const who = squad.flatMap(({ m, ch }) => ch.filter(c => c.trait === it.key).map(c => ({ m, good: c.good, why: c.why })));
      const want = wants.find(w => w.trait === it.key)?.wants;
      return <span key={it.key} className={`qb-ftrait ${it.tone}`} data-testid={it.mod ? 'mod-chip' : 'foe-weak'} {...(it.mod ? { 'data-mod': it.mod } : {})}
        {...tip([it.lab ? `${it.lab} ${it.name}` : it.name, it.rule, want && want !== it.rule ? want : null].filter((x): x is string => !!x), { named: true })}>
        {it.lab && !full && <small className="qb-flab">{it.tone === 'ok' ? '▲' : '▼'} {it.lab}</small>}
        <span className="qb-fname"><span className="qb-fic" aria-hidden="true">{it.icon}</span><b>{full && it.lab ? `${it.lab} ${it.name}` : it.name}</b>
          {full && <span className="qb-frule">{it.short}</span>}</span>
        {who.length > 0 && <span className="qb-fwho">{who.map(w => <span key={w.m.id} className={`qb-fface ${w.good ? 'ok' : 'bad'}`} {...tip([w.m.name, w.why])}><PortraitCard m={w.m} size="xs" name={false} level={false} /></span>)}</span>}
      </span>;
    })}
  </span>;
}

/** The gold and the drops as pictures, and a faction's favour. */
const Reward = ({ q, gold, mult }: { q: Quest; gold: number; mult?: number | null }) => <span className="qb-reward">
  <span className="qb-gold" data-testid="pay-gold" {...tip(goldTip(questGold(q), mult))}><Coin />{num(gold)}</span>
  {questDrops(q).map((d, i) => <Loot key={i} d={d} />)}
  <FavourChips q={q} />
</span>;

/** A check's stake in a few words (the full sentence stays in its tip). */
const HAZARD_TONE: Record<string, 'ok' | 'bad' | 'warn'> = { gate: 'bad', wound: 'bad', injure: 'warn', healing: 'ok', strengthen: 'ok', weaken: 'warn' };
function stakeShort(n: Extract<QuestNode, { kind: 'check' }>): { text: string; tone: 'ok' | 'bad' | 'warn' } {
  if (n.prize) return { text: n.prize.kind === 'gold' ? `Prize: ${n.prize.amount} gold` : `Prize: ${dropWords(n.prize.drop)}`, tone: 'ok' };
  const { kind, h } = hazardOf(n), pc = (x: number): number => Math.round(x * 100), hp = pc(h * P.foes.fightShare);
  const text = kind === 'gate' ? 'A fail ends the quest' : kind === 'wound' ? 'A fail: an injury' : kind === 'injure' ? `A fail: −${hp}% HP` : kind === 'healing' ? `Pass: heal ${hp}%`
    : kind === 'strengthen' ? `Pass: +${pc(h)}% damage` : `A fail: −${pc(1 - 1 / (1 + h))}% damage`;
  return { text, tone: HAZARD_TONE[kind] ?? 'warn' };
}
const oddsTone = (p: number): 'ok' | 'warn' | 'bad' => (p >= 0.8 ? 'ok' : p >= 0.5 ? 'warn' : 'bad');
/** The picked quest's route as drawn stops: each fight's foe and its odds, each check's skill, who takes it, its odds and its stake, the treasure. */
function Route({ s, q, sq }: { s: GameState; q: Quest; sq: string[] }) {
  const est = useEstimate(s, q, sq, packOf(s, q))!, checks = checkPreview(s, q, sq, packOf(s, q));
  let f = 0, c = 0;
  return (
    <ol className="qb-route" data-testid="path">
      {q.nodes.map((n: QuestNode, i) => {
        if (n.kind === 'fight') {
          const fe = est.fights[f++], foes = makeFoes(q, i), won = fe?.sims?.of ? fe.win : null;
          return <li key={i} className={`qb-stop${n.boss ? ' boss' : ''}`} {...tip([n.boss ? `Boss fight: ${q.bossName}` : n.elite ? 'Elite fight' : 'Fight', ...foes.map(foeText),
            won != null ? `win ${pct(won)} with ${first(s, sq)}, from ${fe!.sims!.of} test fights` : null, n.gold ? `${n.gold} gold when won` : null].filter((x): x is string => !!x))}>
            <span className="qb-spic foe"><FoeArt q={q} /></span>
            <b className="qb-skind">{n.boss ? 'Boss' : n.elite ? 'Elite fight' : 'Fight'}</b>
            <span className="qb-sdet">{n.boss ? q.bossName : `${foes.length} foe${foes.length === 1 ? '' : 's'}`}</span>
            {won != null && <b className={`qb-sodds ${oddsTone(won)}`}>{pct(won)}</b>}
          </li>;
        }
        if (n.kind === 'treasure') return <li key={i} className="qb-stop gold" {...tip(['Treasure, after the last fight', `${n.gold} gold`, ...n.drops.map(dropTip)])}>
          <span className="qb-spic"><img src={PROPS.chest} alt="" draggable={false} /></span>
          <b className="qb-skind">Treasure</b><span className="qb-sdet">{n.gold} gold{n.drops.length ? ` + ${n.drops.length}` : ''}</span>
        </li>;
        const ck = checks[c++], m = ck?.unit ? mercOf(s, ck.unit) : undefined, st = stakeShort(n), p = ck?.unit ? ck.chance : 0;
        return <li key={i} className={`qb-stop check${ck?.failsQuest ? ' gate' : ''}`} data-testid="check-line" {...tip([`${n.place}: ${n.skill} check`, ck?.unit ? `${ck.name} at ${ck.level}: ${pct(ck.chance)}` : 'nobody in the squad has it', checkStakeText(n)], { named: true })}>
          <span className="qb-spic"><SkillIcon skill={n.skill} /></span>
          <b className="qb-skind">{n.skill} check</b>
          <span className="qb-sdet">{n.place}</span>
          <span className="qb-sline"><b className={`qb-sodds ${ck?.unit ? oddsTone(p) : 'bad'}`}>{ck?.unit ? pct(p) : '—'}</b>
            <span className="qb-swho">{m ? <><PortraitCard m={m} size="xs" name={false} level={false} />{m.name.split(' ')[0]}</> : 'nobody'}</span></span>
          <span className={`qb-stake ${st.tone}`}>{st.text}</span>
        </li>;
      })}
    </ol>
  );
}

/** D-1103 point 966 (the designer: "it should show the checks and the probabilities at first glance"): the route on the poster at rest, one
 *  small stop a node with its odds under it: a fight's foe, a check's skill (who takes it, the stake in its tip), the treasure. */
function MiniRoute({ s, q, sq }: { s: GameState; q: Quest; sq: string[] }) {
  const est = useEstimate(s, q, sq, packOf(s, q))!, checks = checkPreview(s, q, sq, packOf(s, q));
  let f = 0, c = 0;
  return (
    <span className="qb-mroute" data-testid="path">
      {q.nodes.map((n: QuestNode, i) => {
        if (n.kind === 'fight') {
          const fe = est.fights[f++], won = fe?.sims?.of ? fe.win : null;
          return <span key={i} className={`qb-mstop${n.boss ? ' boss' : ''}`} {...tip([n.boss ? `Boss fight: ${q.bossName}` : n.elite ? 'Elite fight' : 'Fight', won != null ? `win ${pct(won)} with ${first(s, sq)}` : null].filter((x): x is string => !!x))}>
            <span className="qb-mpic foe"><FoeArt q={q} /></span><b className={won != null ? oddsTone(won) : ''}>{won != null ? pct(won) : ''}</b></span>;
        }
        if (n.kind === 'treasure') return <span key={i} className="qb-mstop gold" {...tip(['Treasure, after the last fight', `${n.gold} gold`, ...n.drops.map(dropTip)])}>
          <span className="qb-mpic"><img src={PROPS.chest} alt="" draggable={false} /></span><b aria-hidden="true">&nbsp;</b></span>;
        const ck = checks[c++], p = ck?.unit ? ck.chance : 0;
        return <span key={i} className={`qb-mstop check${ck?.failsQuest ? ' gate' : ''}`} data-testid="check-line" {...tip([`${n.place}: ${n.skill} check`, ck?.unit ? `${ck.name} at ${ck.level}: ${pct(ck.chance)}` : 'nobody in the squad has it', checkStakeText(n)], { named: true })}>
          <span className="qb-mpic"><SkillIcon skill={n.skill} /></span><b className={ck?.unit ? oddsTone(p) : 'bad'}>{ck?.unit ? pct(p) : '—'}</b></span>;
      })}
    </span>
  );
}

/** A contract poster. At rest: the place and the foe, the difficulty, the flags, the title and place, the win seal and its word, the
 *  injuries to expect, the reward and the squad's seats. Picked (wide): the live briefing stage, the hook, Weak / Resist and the mods,
 *  the reward, then the route. */
function Poster({ s, q, n, picked, c, send, wide, brief, hot, mine, onOpen }: { s: GameState; q: Quest; n: number; picked: boolean; c?: Choice; send: Send; wide?: boolean; brief?: Ref<BriefingHandle>; hot?: (id: string | null) => void; mine?: boolean; onOpen?: () => void }) {
  const sq = squadFor(s, q), est = useEstimate(s, q, sq, packOf(s, q))!, gate = gateChance(s, q, sq);
  const v = verdict(est.win), ko = knocked(est), who = first(s, sq), sims = est.sims?.of ? `from ${est.sims.of} test fights` : null;
  const fac = factionOf(q.faction), fd = fac ? q.faction : undefined;
  // D-1103 point 1199 (E-0469 direction A): the ribbon names the faction, so the line under the title names only who brought it
  const facTip = fac && fd ? [broughtBy(fd), q.threat ? 'collecting its debt: no favour either way' : `free favour on a win: ${favourWords(fd)}`] : undefined;
  const by = fac && fd ? broughtBy(fd).replace(` of ${fac.name}`, '') : '';
  const art = brief
    ? <Briefing ref={brief} s={s} q={q} squad={s.quest.plan.squad}><DiffPill q={q} /><Flags s={s} q={q} /></Briefing>
    : <span className="qb-art"><PosterWindow q={q} s={s} fallback={<FoeArt key={q.foeType} q={q} />} />
      <span className="qb-medal" {...tip([q.foeType, q.difficulty === 'easy' ? null : `boss ${q.bossName}`].filter((x): x is string => !!x))}><FoeArt q={q} /></span>
      <DiffPill q={q} /><Flags s={s} q={q} />
      {!wide && <span className="qb-seats" {...tip([`Squad of ${q.size}`])}>{Array.from({ length: q.size }, (_, i) => <Seat key={i} />)}<span>{q.size === 1 ? '1 merc' : `${q.size} mercs`}</span></span>}
      {q.targeted && <span className="qb-ribbon" data-testid="target-ribbon" {...tip(['War Room target', 'its loot leans to the kinds ticked at the War Room'])}>🎯</span>}
    </span>;
  const body = wide ? <>
    {fd && <FactionRibbon d={fd} tipLines={facTip} />}
    {art}
    <span className="qb-text">
      <span className="qb-title">{q.title}</span>
      <PlaceLine s={s} q={q} n={n} />
      {fac && fd && <span className="qb-fac" data-testid="faction-foot" {...tip(facTip!)}>{by}</span>}
      <span className="qb-hook">{q.hook}</span>
      {q.threat && <Chips s={s} chips={threatChips(q)} size="md" />}
      <FoeTraits s={s} q={q} sq={sq} full />
      <span className="qb-chips">
        {eventMods(q) ? <span className="qb-event" data-testid="card-conds" {...tip([eventMods(q)!.names, eventMods(q)!.parts.join(', ')])}>📣 {eventMods(q)!.names}: {eventMods(q)!.parts.join(', ')}</span>
          : q.conds?.length ? <span className="qb-conds" data-testid="card-conds" {...tip([q.conds.join(', ')])}>{q.conds.join(', ')}</span> : null}</span>
    </span>
    <Route s={s} q={q} sq={sq} />
  </> : <>
    {art}
    {fd ? <FactionRibbon d={fd} tipLines={facTip} /> : <Tack />}
    <span className="qb-text">
      <span className="qb-title">{q.title}</span>
      {fac ? <span className="qb-fac" data-testid="faction-foot" {...tip(facTip!)}>{by}</span> : factionsOpen(s) ? <span className="qb-fac">Company work</span> : null}
      <PlaceLine s={s} q={q} n={n} bare />
      <FoeTraits s={s} q={q} />
    </span>
    <span className="qb-odds">
      <span data-testid="win" className={`qb-win ${v.tone}`}><Seal win={est.win} tipLines={[`Win ${pct(est.win)}`, who ? `with ${who}` : null,
        est.fights.length ? `per fight ${est.fights.map(x => pct(x.win)).join(' · ')}` : null, gate < 1 ? `passes the checks that end it ${pct(gate)}` : null, sims]} /></span>
      <span className="qb-oddsw">
        <b className={`qb-verdict ${v.tone}`} data-testid="verdict">{v.word}</b>
        <span className={`qb-ko ${hurtTone(est.hurt)}`} data-testid="down-cost" {...tip(['Injuries', `someone goes down in ${pct(est.hurt)} of runs`, ko.text, `an injury: ${injuryStarText(dealtStar(q))}`, downCostText(q), sims].filter((x): x is string => !!x))}>Injury chance {pct(est.hurt)}</span>
        {gate < 1 && <span className="qb-ko bad" data-testid="gate" {...tip(['Checks that end the quest', `passes them ${pct(gate)}`, 'the win odds leave these out'])}>{pct(1 - gate)}: a check ends it</span>}
      </span>
    </span>
    <MiniRoute s={s} q={q} sq={sq} />
    <Reward q={q} gold={questGold(q)} />
  </>;
  const cls = `qb-poster${fac ? ' fac' : ''}${factionDark(fd) ? ' dark' : ''}${picked ? ' sel' : ''}${wide ? ' wide' : ''}${brief ? ' brief' : ''}${q.targeted ? ' targeted' : ''}${q.difficulty === 'nightmare' ? ' nightmare' : ''}${est.win < 0.4 ? ' deadly' : ''}`;
  const paper = factionPaper(fd); // point 1245: the faction's colours on its poster
  const on = hot ? { onMouseEnter: () => hot(q.id), onMouseLeave: () => hot(null), onFocus: () => hot(q.id), onBlur: () => hot(null) } : {};
  const ribbon = mine ? <span className="qb-mine" data-testid="poster-mine" aria-hidden="true">✔ Your pick</span> : null; // D-1103 point 960: the overview marks the quest being planned
  if (onOpen) return <button type="button" className={`${cls}${mine ? ' mine' : ''}`} data-testid="poster" data-diff={q.difficulty} data-qid={q.id} style={paper} onClick={onOpen} aria-label={`${q.title}: back to its squad`} {...on}>{ribbon}{body}</button>;
  return c && !picked
    ? <button type="button" className={`${cls}${mine ? ' mine' : ''}`} data-testid="poster" data-diff={q.difficulty} data-qid={q.id} style={paper} onClick={() => send(c)} aria-label={`${q.title}: ${c.label}`} {...on}>{ribbon}{body}</button>
    : <div className={cls} data-testid="poster" data-diff={q.difficulty} data-qid={q.id} style={paper} aria-current={picked || undefined} {...on}>{body}</div>;
}

/** A shrunk poster while another quest is picked: its skulls, title, gold and loot, and its win seal; a press picks it. */
function QuestTab({ s, q, n, c, send, hot }: { s: GameState; q: Quest; n: number; c?: Choice; send: Send; hot: (id: string | null) => void }) {
  const sq = squadFor(s, q), est = useEstimate(s, q, sq, packOf(s, q))!, gate = gateChance(s, q, sq);
  return (
    <button type="button" className={`qb-qtab${q.faction && factionOf(q.faction) ? ' fac' : ''}${factionDark(q.faction) ? ' dark' : ''}`} style={factionPaper(q.faction)} data-testid="quest-tab" data-diff={q.difficulty} data-qid={q.id} disabled={!c} onClick={() => c && send(c)}
      onMouseEnter={() => hot(q.id)} onMouseLeave={() => hot(null)} onFocus={() => hot(q.id)} onBlur={() => hot(null)} {...tip([q.title, c?.label ?? 'not enough mercs free'], { named: true })}>
      <span className="qb-qpips"><DiffPill q={q} /></span>
      <span className="qb-qtitle"><b className="qb-pinno" aria-label={`pin ${n}`}>{n}</b> {!q.threat && questWar(s, q.faction) && <span data-testid="tab-conflict" aria-label="conflict quest">⚔️ </span>}{q.title}</span>
      <span className="qb-qgold" data-testid="tab-pay" {...tip(goldTip(questGold(q)))}><Coin size={18} />{num(questGold(q))}
        {questDrops(q).map((d, i) => <Loot key={i} d={d} short />)}
        {q.stands != null && <b className="qb-qstays">{weeksText(s, q)}</b>}
        {eventMods(q) && <b className="qb-qevent" data-testid="tab-event" {...tip([eventMods(q)!.names, eventMods(q)!.parts.join(', ')])}>📣 {eventMods(q)!.parts.join(' · ')}</b>}</span>
      <Seal win={est.win} tipLines={[`Win ${pct(est.win)}`, gate < 1 ? `passes the checks that end it ${pct(gate)}` : null]} />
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
const HANDLED = ['selectQuest', 'squad', 'fillSquad', 'clearSquad', 'confirmPlan', 'skipQuest', 'packItem', ...FETCH_HANDLED]; // D-1103 point 1139: and the fetch quests' presses

/** A battle item's icon: the good it is made of (a two-good item shows both). */
const ItemIcon = ({ id }: { id: string }) => <span className="qb-iic" aria-hidden="true">{(BATTLE_ITEM[id]?.goods ?? []).map(g => <GoodIcon key={g} good={g} />)}</span>;

/**
 * D-0993: a squad merc's battle item, under its slot: one square, empty (+) until the player packs something (the designer
 * 2026-11-20: nothing is packed by default), else the item's icon and name. A press opens a grid of item icons (Popover, a bottom
 * sheet on a phone): None, then every item the Arsenal unlocked that it can carry, each with its name, its goods, what it does, the
 * card's mods it counters or helps against (D-1001) and the win odds it would read; greyed with the reason when it cannot be packed.
 * Every pick is a listed packItem choice.
 */
function ItemPicker({ s, q, id, cs, send, buy }: { s: GameState; q: Quest; id: string; cs: Choice[]; send: Send; buy?: BuyNow }) {
  const [at, setAt] = useState<HTMLElement | null>(null);
  const opts = itemOptions(s, id), cur = s.quest.plan.items?.[id], def = cur ? BATTLE_ITEM[cur] : undefined;
  if (!itemSlots(q)) return null;
  if (!opts.length) return arsenalOpen(s) ? <span className="qb-item none" data-testid="item-none">no item it can carry</span> : null;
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
            const c = pickOf(o);
            return (
              <span key={o.id} className="qb-icell">
              <button type="button" className={`qb-iopt${o.picked ? ' picked' : ''}${o.ok ? '' : ' dim'}`} data-testid="item-opt" data-item={o.id} disabled={!c}
                onClick={() => pick(c)}>
                <span className="qb-isq"><ItemIcon id={o.id} /></span>
                <span className="qb-iname">{o.name}{o.picked ? ' ✓' : ''}</span>
                <span className="qb-icost">{o.costText}{o.ok && !o.picked ? <OptOdds s={s} q={q} sq={sq} items={{ ...items, [id]: o.id }} /> : null}</span>
                <span className="qb-itext">{o.text}</span>
                {o.counters.length > 0 && <span className="qb-itag counters" data-testid="item-counters">counters {o.counters.join(', ')}</span>}
                {o.helps.length > 0 && <span className="qb-itag helps" data-testid="item-helps">helps {o.helps.join(', ')}</span>}
                {o.why && !buyable(s, o) && <span className="qb-iwhy">{o.why}</span>}
              </button>
              <BuyChip s={s} o={o} buy={buy} unit={id} done={() => setAt(null)} />
              </span>
            );
          })}
        </span>
      </Popover>
    </span>
  );
}

/** An item short only of goods the stall sells (point 1315): its lack can be bought at the Market. */
const buyable = (s: GameState, o: ItemOption): boolean => { const gs = Object.keys(o.short); return gs.length > 0 && gs.every(g => onStall(s, g)); };
/**
 * D-1103 point 1315 (the designer: "add a shortcut from quest menu to buy from market rss for cmbat items", then "should have much much
 * better ui"): under a short item's tile, one chip: 🛒, each missing good as its icon and count, the gold, "Buy". D-1103 point 1479 (the
 * designer: "the "buy" from the battle items shortcut should immediately buy it there instead of going to market"): a press buys what it
 * lacks at the stall and packs the item for the merc, on the spot.
 */
function BuyChip({ s, o, buy, unit, done }: { s: GameState; o: ItemOption; buy?: BuyNow; unit: string; done: () => void }) {
  if (!buy || !buyable(s, o)) return null;
  const gs = Object.entries(o.short), gold = Math.round(gs.reduce((a, [g, n]) => a + stallCost(s, g, n), 0)), afford = s.gold >= gold;
  return (
    <button type="button" className="qb-ibuy" data-testid="item-market-buy" data-item={o.id}
      disabled={!afford} {...tip([`Short for ${o.name}`, ...gs.map(([g, n]) => `${n} ${g}: you have ${Math.max(0, Math.floor((s.stock[g] ?? 0) * 10) / 10)}`), `🪙${gold} at the Market's stall`, afford ? 'Buys them now and packs the item' : `short of gold (have ${s.gold})`])}
      onClick={() => { buy(Object.fromEntries(gs), { unit, item: o.id }); done(); }}>
      <span className="qb-ibcart" aria-hidden="true">🛒</span>
      {gs.map(([g, n]) => <span key={g} className="qb-ibgood"><GoodIcon good={g} />×{n}</span>)}
      <span className="qb-ibgold">🪙{gold}</span>
      <span className="qb-ibgo">Buy</span>
    </button>
  );
}

/** D-1103 point 953, the designer: "the need 'athletics' mod when staffed should indicate whtehrt the participating merc will deal less or
 *  more damage. in particular, only merc whose ability is BASED on athletics do that": a faction quest's weird mod (D-1124) on each squad
 *  member, its damage factor as the fight takes it (weirdMerc: the squad's x0.6, a merc whose ability is built on the skill x3 net (point 1521; a race x2.4),
 *  point 963): ▲ more or ▼ less. */
function WeirdFit({ s, m, q }: { s: GameState; m: Merc; q: Quest }) {
  const w = q.faction!.weird!, f = fightMerc(s, m, m.hp), k = f.dps > 0 ? weirdMerc(m, f, w).dps / f.dps : 0, yes = answersWeird(m, w), more = k > 1;
  const what = w.kind === 'skill' ? w.skill : 'race';
  const why = yes ? (w.kind === 'skill' ? `its ability is built on ${w.skill}` : 'answers it with its race') : (w.kind === 'skill' ? `its ability is not built on ${what}: only the squad's cut` : `not of the race: only the squad's cut`);
  return <span data-testid="squad-weird" data-more={more ? 'yes' : 'no'}><Chip size="sm" tone={more ? 'ok' : 'bad'} icon={more ? '▲' : '▼'} n={`×${k.toFixed(2)}`}
    tip={[weirdNeeds(w), `${more ? 'deals more' : 'deals less'} damage: ×${k.toFixed(2)}`, why, weirdText(w)]} /></span>;
}

/** One squad slot: the face (a drop target for a tray card, D-0700; it drags to another slot or back to the tray; a click takes it
 *  out), the name, ⚔ Power, the merc's fit to the quest (Weak / Resist, each check skill's level) and its place passive. */
function SquadSlot({ s, q, i, cs, send, goes, buy }: { s: GameState; q: Quest; i: number; cs: Choice[]; send: Send; goes: Set<string>; buy?: BuyNow }) {
  const d = useTrayDrag(), id = s.quest.plan.squad[i], m = id ? mercOf(s, id) : undefined;
  const at = { squad: i, unit: id }, mine = !!id && d.hold?.unit === id, st = mine ? null : d.state(at);
  const x = m && findChoice(cs, 'squad', c => c.unit === m.id && c.op === 'remove'), up = m && findChoice(cs, 'squad', c => c.unit === m.id && c.op === 'up');
  const place = m ? Math.round(placeBonus(m, i) * 100) : 0; // D-0583: the class's place passive in this slot
  const skills = [...new Set(q.nodes.flatMap(n => (n.kind === 'check' ? [n.skill] : [])))];
  const where = i === 0 ? 'front: takes the hits' : `slot ${i + 1}`;
  const click = (): void => { if (d.hold) { if (mine) d.put(); else d.drop(at); } else if (x) send(x); };
  return (
    <span className="qb-slot">
      {i === 0 && <span className="qb-front" {...tip(['Front', 'takes the hits'])}>🛡</span>}
      {m ? <Slot state="filled" size="md" drop={at} unit={m.id} label={m.name} tip={[m.name, where, x ? 'click: take out · drag: move' : null]} testid="squad-slot"
          lit={st?.lit} dim={st?.dim} held={mine} onPointerDown={d.grab(m.id, 'squad')} onClick={click}>
          <PortraitCard m={m} size="md" name={false} bars={{ hp: { hp: m.hp, max: maxHp(m) } }} />
        </Slot>
        : <Slot state="empty" size="md" drop={at} label={`Empty: ${where}`} tip={['Empty', 'click a card in the tray, or drag one here']} testid="squad-slot"
          lit={st?.lit} dim={st?.dim} onClick={click} />}
      {m && place ? <span className="qb-place" data-testid="squad-place"><Chip size="sm" icon="⚔" delta={place}
        tip={['Place', `${place > 0 ? '+' : '−'}${Math.abs(place)}% damage ${i === 0 ? 'at the front' : `at position ${i + 1}`}`, `${attackOf(m)!.skill}: ${placeRule(attackOf(m)!.skill)}`]} /></span> : null}
      {up && <button type="button" className="qb-up" data-testid="squad-up" onClick={() => send(up)} {...tip(['Forward', up.label], { named: true })}>↑</button>}
      <span className="qb-sname">{m ? m.name.split(' ')[0] : i === 0 ? 'Front' : `Slot ${i + 1}`}</span>
      {m && <ItemPicker s={s} q={q} id={m.id} cs={cs} send={send} buy={buy} />}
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

/** An item option's win odds with it packed, worked out after the picker shows (D-1103 point 1570): nothing until it is in. */
function OptOdds({ s, q, sq, items }: { s: GameState; q: Quest; sq: string[]; items: Record<string, string> }) {
  const e = useEstimate(s, q, sq, items, true);
  return e ? <>{` → ${pct(e.win)}`}</> : null;
}

/** The squad panel under the picked poster: the slots front to back, the win Ring, the gold, the warnings, then the three verbs. */
function SquadPanel({ s, q, cs, send, onSend, buy }: { s: GameState; q: Quest; cs: Choice[]; send: Send; onSend?: () => void; buy?: BuyNow }) {
  const plan = s.quest.plan, ok = byId(cs, 'ok'), fill = byId(cs, 'fill'), clear = byId(cs, 'clear');
  const est0 = useEstimate(s, q, plan.squad, packOf(s, q), !plan.squad.length), est = plan.squad.length ? est0 : null;
  const pv = ok?.preview as { goldMult?: number; gold?: number; away?: ReturnType<typeof awayCost> } | undefined;
  const away = pv?.away ?? (plan.squad.length ? awayCost(s, plan.squad) : null);
  const mult = plan.squad.length ? (pv?.goldMult ?? goldMult(plan.squad.map(id => mercOf(s, id)).filter((m): m is Merc => !!m))) : null;
  const next = nextSquadStep(s), lack = squadLack(s, q.size);
  const sims = est?.sims?.of ? `from ${est.sims.of} test fights` : null;
  const goes = new Set(checkPreview(s, q, plan.squad).flatMap(c => (c.unit ? [`${c.skill}:${c.unit}`] : [])));
  return (
    <section className="qb-squad" data-testid="squad-bar">
      <span className="qb-slots">
        {Array.from({ length: q.size }, (_, i) => <SquadSlot key={i} s={s} q={q} i={i} cs={cs} send={send} goes={goes} buy={buy} />)}
        {next && next.size > q.size && <span className="qb-slot locked">
          <Slot state="locked" size="md" testid="squad-locked" tip={['Locked', `Squad size ${next.size} ${next.line}`]} />
          <span className="qb-lockwhy">{next.short}</span>
        </span>}
      </span>
      <span className="qb-sum">
        {est ? (() => {
          const v = verdict(est.win), ko = knocked(est), fn = q.nodes.filter((x): x is Extract<QuestNode, { kind: 'fight' }> => x.kind === 'fight');
          const lo = est.fights.reduce((k, x, i) => (x.win < (est.fights[k]?.win ?? 1) ? i : k), 0), lf = fn[lo], low = est.fights[lo];
          return <span className="qb-bigodds" data-testid="squad-win">
            <Seal win={est.win} big tipLines={[`Win ${pct(est.win)}`, est.fights.length ? `per fight ${est.fights.map(f => pct(f.win)).join(' · ')}` : null, sims]} />
            <span className="qb-oddsw">
              <b className={`qb-verdict ${v.tone}`}>{v.word}</b>
              <span className={`qb-ko ${hurtTone(est.hurt)}`} data-testid="squad-hurt" {...tip(['Injuries', `someone goes down in ${pct(est.hurt)} of runs`, downCostText(q), sims].filter((x): x is string => !!x))}>Injury chance {pct(est.hurt)}{est.downs >= 0.5 ? ` · ${ko.text.replace(/^Expect/, 'expect')}` : ''}</span>
              {low && lf && est.fights.length > 1 && low.win < 0.97 ? <span className="qb-risk">{lf.boss ? 'The boss' : lf.elite ? 'The elite fight' : `Fight ${lo + 1}`} is the risk: {pct(low.win)}</span> : null}
            </span>
          </span>;
        })() : <span className="qb-bigodds empty">Pick {q.size === 1 ? 'a merc' : `${q.size} mercs`}: click the cards on the right, or Auto-pick</span>}
        {lack && plan.squad.length === q.size && <b className="qb-needmerc" data-testid="squad-needs-merc">All thralls: at least one merc must go</b>}{/* point 2200 */}
        <span className="qb-spay">
          <span className="qb-dgold" data-testid="squad-gold" {...tip(goldTip(questGold(q), mult))}><Coin />{num(pv?.gold ?? questGold(q))}</span>
          {mult != null && <span className={`qb-cha ${mult >= 1 ? 'ok' : 'bad'}`} data-testid="squad-cha" {...tip(["The squad's charm (CHA and traits)", `×${mult.toFixed(2)} on the reward's gold: ${questGold(q)} on the board`])}>×{mult.toFixed(2)} charm</span>}
          {questDrops(q).map((d, i) => <Loot key={i} d={d} short />)}
          <FavourChips q={q} />
          {(away?.needs ?? []).map(n => <Chip key={n.need} size="sm" icon={NEED_GLYPH[n.need] ?? '❗'} n="✖" short tip={[`${n.need} unserved`, n.text]} />)}
          {away?.prestige ? <Chip size="sm" icon="◆" n={`−${away.prestige}`} tone="prestige" short tip={['Prestige held next week', `−${away.prestige}: the squad leaves Prestige Jobs idle`]} /> : null}
        </span>
        <span className="qb-verbs">
          {fill && <Act c={fill} send={send} kind="small" testid="squad-fill">Auto-pick</Act>}
          {clear && <Act c={clear} send={send} kind="small" testid="squad-clear">Clear</Act>}
          {/* D-1117, D-1146: Send plays the send-off on the briefing stage while the squad walks out on the map behind, then sends the listed choice */}
          <Act c={ok} send={c => (onSend ? onSend() : send(c))} kind="go big" testid="squad-send" why={lack && plan.squad.length === q.size ? 'At least one merc must go' : `Pick ${q.size - plan.squad.length} more`}>Send the squad</Act>
        </span>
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

export function Board({ s, cs, send, act, toast }: ScreenProps) {
  // D-1103 point 1479: the battle item's Buy chip buys at the stall here (buyGoods takes any amount, outside the choices), then packs the item
  const buyNow: BuyNow = (goods, pack) => {
    const evs: GameEvent[] = [];
    let last: StepResult | null = null;
    for (const [good, qty] of Object.entries(goods)) { const r = act({ t: 'buyGoods', good, qty }); if (!r) break; evs.push(...r.events); last = r; }
    if (last && !evs.some(e => e.t === 'error')) {
      const c = choices(last.state).find(x => x.cmd.t === 'packItem' && x.cmd.unit === pack.unit && x.cmd.item === pack.item);
      const r = c ? act(c.cmd) : null; if (r) { evs.push(...r.events); last = r; }
    }
    toast(evs, s, last?.state ?? null);
  };
  const plan = s.quest.plan, sel = s.quest.board.find(q => q.id === plan.quest);
  const skip = byId(cs, 'skip'), wp = byId(cs, 'weekplan'), pick = (q: Quest) => findChoice(cs, 'selectQuest', x => x.quest === q.id);
  const brief = useRef<BriefingHandle>(null);
  const mapC = byId(cs, 'map');
  const t = s.quest.target, targetOn = targetingOpen(s) && t.kinds.length > 0, wv = worldView(s), locked = lockedPlaces(s);
  // what the screen shows itself (the tray holds the unit card); the rest of the list stays reachable in Rest
  const shown = new Set(['weekplan', 'skip', 'ok', 'fill', 'clear', 'map']);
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
  const layout = `${sel?.id ?? ''}:${overview}:${s.quest.board.length}:${locked.length}:${fetchQuests(s).length}`, clear = useHole(world, hole, layout);
  const leaders = useLeaders(world, frame, cells, lit, `${layout}:${clear ? `${clear.x},${clear.y},${clear.w},${clear.h}` : ''}`);
  // Send: the send-off on the poster and the squad's walk on the map, at once; the listed Send goes when the send-off is done (a click
  // on the poster or the map skips it). Whatever the player pressed meanwhile stands: the choice goes only while it is still listed.
  const live = useRef({ cs, on: true });
  live.current.cs = cs;
  useLayoutEffect(() => { live.current.on = true; return () => { live.current.on = false; }; }, []);
  const onSend = (): void => {
    if (!sel) return;
    const mercs = plan.squad.map(id => mercOf(s, id)).filter((m): m is Merc => !!m), to = cells[sel.id];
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
          tip={['Quest level', 'Your Prestige tier sets it: tier 8, quests Lv 8', 'Too hard? Less Prestige held means easier quests']} /></span>}
        {targetOn && <span data-testid="target-chip"><Chip icon="🎯" text={t.kinds.map(k => KIND_ICON[k] ?? (k === 'gold' ? '🪙' : k === 'goods' ? '📦' : k)).join(' ')}
          tip={['War Room target', `next week's loot leans to: ${t.kinds.join(', ') || 'none'}`, 'set it on the War Room\'s card']} /></span>}
        {wp && <Act c={wp} send={send} kind="small" testid="weekplan">Week plan</Act>}
        {mapC && <Act c={mapC} send={send} kind="small" testid="map-open">🗺️ Map</Act>}
        {sel && <button type="button" className={`btn small${overview ? ' go' : ''}`} data-testid="board-overview" aria-pressed={overview} onClick={() => setAll(x => !x)}
          {...tip(overview ? ['Back to the squad', `${sel.title} (Esc)`] : ['All quests', 'see every quest on the board again; your pick stays'], { named: true })}>{overview ? '↩ Back to the squad' : '🗂 All quests'}</button>}
        {!sel || overview ? <Act c={skip} send={send} kind="small" testid="skip" tipLines={skip ? [skip.label] : undefined}>Skip</Act> : null}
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
                <SquadPanel s={s} q={sel} cs={cs} send={send} onSend={onSend} buy={buyNow} />
              </div>
              <div className="qb-side">
                <span className="qb-tabs">{s.quest.board.map((q, i) => (q.id === sel.id ? null : <QuestTab key={q.id} s={s} q={q} n={i + 1} c={pick(q)} send={send} hot={setHot} />))}
                  <FetchTab s={s} cs={cs} onOpen={() => setAll(true)} />{/* D-1103 point 1139: the fetch quests, one tab; a press shows them on the whole board */}
                  {locked.map(l => <LockedCard key={l.difficulty} l={l} small tiny />)}</span>
                <div className="qb-hole" ref={hole} data-testid="map-window" />
              </div>
            </>
          ) : (
            <>
              <div className={`qb-posters c${s.quest.board.length}`} style={{ '--n': s.quest.board.length } as CSSProperties}>{s.quest.board.map((q, i) => <Poster key={q.id} s={s} q={q} n={i + 1} picked={false} c={pick(q)} hot={setHot}
                mine={q.id === sel?.id} onOpen={q.id === sel?.id ? () => setAll(false) : undefined} send={c => { setAll(false); send(c); }} />)}</div>
              {/* D-1103 point 1139: the fetch quests (the Contracts Office's supply and faction asks, the Broker's Hall's captive requests) under the posters */}
              <FetchStrip s={s} cs={cs} send={send} />
              <div className="qb-side">
                {/* point 964: the locked places as one-line tags over the map's window (the upgrade's full line in each tip) */}
                {locked.length > 0 && <div className="qb-locks">{locked.map(l => <LockedCard key={l.difficulty} l={l} small tiny />)}</div>}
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
