// Building card (D-0303, D-0307, D-0308, D-0317, D-0320, D-0492; ui-language.md; the designer's "the BUILDING SCREN should be
// revamped"): a game sheet around ONE number. The head: Back, the name (no step pips: designer 2026-11-13 "remove that dot beside farm then"), the
// Prestige in use chip (its Drawer holds Disable and Enable), 🌳 Upgrades (its own upgrade screen, D-1192) and ⋯ (the theme, Rest). The hero: the current
// step's art and the key number from buildingKey on a Gauge (last week, this week's projection as the ghost, so a worker added moves
// it at once), the goods it makes, its toggles and its relic socket. Then the workers (JobSlots), a production building's tiles and
// its crop cards (D-0549, Tiles.tsx), the War Room's Hunt for toggles, and the Captive Yard's pens or the Training Pit's lessons.
// Display only: every press is a listed choice (or the outside-choice theme and makeUntil commands); every number is the engine's.

import { useRef, useState } from 'react';
import type { BuildingState, Choice, GameState } from '../../engine/types';
import type { BuildingKey } from '../../engine/index';
import { BUILDINGS, raceLabel } from '../../engine/data';
import { BuildingIcon } from '../BuildingIcon';
import { OFFICE, P, PIT, PENS, RESOURCE_GLYPH, CONTROL_ROOMS, buildingFlows, controlView, controlLine, needName, officeLines, assignAdd, figText, workNote, buildingKey, goodGlyph, penCap, pitXp, lessonsOf, lessonStatus, lessonLine, buildingTree, skillGlyph, treeOf, prestigeFormula, workDoes, specialBonus, leanIcon, gendersWord, looksLines, ticketShown, CAPTIVE_MARKET, timesText, RELIQUARY, relicMenuOpen, EMBASSY
} from '../../engine/index';

import { KIND_ICON, buildingImg, byId, cap, findChoice } from '../look';
import { ChoiceBtn } from '../ui';
import { Badge, Chip, CountUp, Drawer, Gauge, IconBtn, Panel, Pips, Popover, PortraitCard, ScreenHead, Slot, Toggle, num, signed, tip } from '../kit';
import { JobSlots } from './JobSlots';
import { CropCards, TileGrid } from './Tiles';
import { EmbassyFloor } from './Embassy';
import { GoodIcon, GoodLink } from '../GoodIcon';
import { PlaceBuys, Rest, UnitRelic, unitOf, walkToRelics } from './parts';
import { UpgradeBoard } from './Research';
const walkMenu = (cs: Choice[], act: ScreenProps['act']): void => walkToRelics(cs, act);
import type { ScreenProps } from './props';
import './building.css';
import './needs.css'; // the step bar (.nd-level), shared with the Needs screen's goods (D-1023)
import { SkillIcon } from '../SkillIcon';
import { reliquaryE } from '../../engine/roster/relics';
import { CONVERT_ING, convertProgress, weeksText } from '../../engine/index';
import { slotOf, combineView, combinatorOpen, decayRate, inventoryLine, starText, warehouseE, arsenalE, unlockedItems, BATTLE_ITEMS, SUPPLIES_NAME, activeNodes, toggleCap, toggleLevel, toggleShown, toggleText, toggleUnits, toggleWork, MIXES, boardMix, mixCards, mixOpen, mixText, mixUpgrade, mediumOpen } from '../../engine/index';
import './inventory.css';
import { RoomView } from '../hold/RoomView';

type Send = ScreenProps['send'];

/** The current step's art, 1:1 (the ground pattern while the file is missing). */
function Art({ name, tier }: { name: string; tier: number }) {
  const src = buildingImg(name, tier), [bad, setBad] = useState('');
  return bad === src ? <span className="bs-noart" aria-hidden="true" /> : <img src={src} alt="" draggable={false} onError={() => setBad(src)} />;
}

/** The display scale of the key Gauge: the larger of this week and last week stands at 80% (display only). */
const keyMax = (a: number, b: number): number => Math.max(1, a, b) * 1.25;

/** A good stopped for want of an input, in game words ('🍚 gruel needs 🌾 grain'): buildingKey's blocked. */
const blockedLine = (x: BuildingKey['blocked'][number]): string => `${x.icon} ${x.good} needs ${x.needs.map((g, i) => `${x.icons[i]} ${g}`).join(' and ')}`;

/** A work part's figure as the screens write it: a base part in work, an Effectiveness part in percent, a Prestige dim as a factor. */
const partFig = (p: BuildingKey['parts'][number]): string => (p.kind === 'base' ? (p.value < 0 ? '−' + figText(-p.value) : '+' + figText(p.value)) : p.label === 'Prestige short' ? '×' + p.value.toFixed(2) : (p.value < 0 ? '−' : '+') + Math.round(Math.abs(p.value) * 100) + '%');

/**
 * D-0664 (the designer: "need to be able to see formula for things", D-0637: nothing needed sits in a hover tip): how the building's
 * number adds up, in the open: its work as base × Effectiveness with every part that makes them, and a Prestige building's ◆ as its
 * sum (engine prestigeFormula: Prestige a point of work × its work, the unique bonus; D-0665, D-0666).
 */
function AddsUp({ s, name, k }: { s: GameState; name: string; k: BuildingKey }) {
  const parts = k.parts.filter(p => Math.abs(p.value) > 1e-9), pf = k.kind === 'prestige' ? prestigeFormula(s, name) : null, does = specialBonus(s, name) ? null : workDoes(s, name); // point 1314: a Prestige building's bonus has its own box (SpecialBonus)
  if (!parts.length && !pf && !does && !k.goodsWhy) return null;
  return (
    <div className="bs-adds" data-testid="adds-up">
      <b className="bs-addsh">How it adds up</b>
      {pf && (
        <ul className="bs-addsl" data-testid="adds-prestige">
          <li className="sum"><span className="fig">{RESOURCE_GLYPH.prestige} {figText(pf.total)}</span><span>= {pf.parts.map(x => figText(x.amount)).join(' + ')}</span></li>
          {pf.parts.map(x => <li key={x.label}><span className="fig">{figText(x.amount)}</span><span>{x.label}<small> {x.how}</small></span></li>)}
        </ul>
      )}
      {does && <ul className="bs-addsl does" data-testid="adds-does">{does.map((l, i) => <li key={i}><span className="fig" aria-hidden="true">{i === 0 ? RESOURCE_GLYPH.work : ''}</span><span>{l}</span></li>)}</ul>}
      {parts.length > 0 && (
        <ul className="bs-addsl" data-testid="adds-work">
          <li className="sum"><span className="fig">{RESOURCE_GLYPH.work} {figText(k.wp)}</span><span>= base {figText(k.base)} × Effectiveness {k.effMult.toFixed(2)}</span></li>
          {parts.map((p, i) => <li key={i}><span className="fig">{partFig(p)}</span><span>{p.label}<small> {p.source}</small></span></li>)}
        </ul>
      )}
      {k.goodsWhy && <ul className="bs-addsl" data-testid="adds-biome"><li><span className="fig">{k.goodsWhy.split(' ')[0]}</span><span>{k.goodsWhy.slice(k.goodsWhy.indexOf(' ') + 1)}</span></li></ul>}
    </div>
  );
}

/** D-1103 point 1314 (the designer: "building menu on prestige buildings should tell what the special bonuses are"): a Prestige
 *  building's special bonus in its own box under the key number: the Effectiveness it adds now over its most (a gauge), what it grows
 *  with and where that stands. Nothing for any other building. */
function SpecialBonus({ s, name }: { s: GameState; name: string }) {
  const b = specialBonus(s, name);
  if (!b) return null;
  const pc = (x: number): string => `${Math.round(x * 1000) / 10}%`;
  return (
    <div className="bs-adds bs-bonus" data-testid="special-bonus">
      <b className="bs-addsh">✨ Special bonus: +{pc(b.eff)} Effectiveness <small>(up to +{pc(b.max)})</small></b>
      <Gauge tone="prestige" value={b.share} max={1} tip={['Special bonus', `+${pc(b.eff)} of +${pc(b.max)}`, `grows with ${b.grows}`]} />
      <span>More Prestige from its work, growing with {b.grows}. Now: {b.now}.</span>
    </div>
  );
}

/** The one key number (ui-language.md section 6) in big type over its Gauge: last week filled, this week's projection as the ghost. */
function KeyNumber({ s, name, cs }: { s: GameState; name: string; cs: Choice[] }) {
  const k = buildingKey(s, name), note = workNote(k, assignAdd(cs, name));
  const big = k.kind === 'need'
    ? <span className={`bs-big${k.serves ? '' : ' short'}`}><span className="bs-ic" aria-hidden="true">{k.serves ? k.icon : '❗'}</span><span className="bs-word">{k.serves ? `serves ${needName(k.need ?? '')}` : `${needName(k.need ?? '')} not served`}</span></span>
    : k.kind === 'housing'
      ? <span className="bs-big"><span className="bs-ic" aria-hidden="true">{k.icon}</span><span className="bs-n">{k.value}/{k.cap ?? k.slots}</span></span>
      : <span className="bs-big"><span className="bs-ic" aria-hidden="true">{k.kind === 'goods' && k.goods[0] ? <GoodIcon good={k.goods[0].good} /> : k.icon}</span><span className="bs-n">{k.kind === 'goods' ? '+' : k.staffless && k.kind !== 'prestige' ? '×' : ''}<CountUp n={k.value} /></span>{k.kind !== 'prestige' && <span className="bs-unit">/ wk</span>}
        {Math.abs(k.value - k.last) > 0.05 && <span className={`bs-d ${k.value > k.last ? 'up' : 'down'}`} {...tip(['Against last week', `${num(k.last)} → ${num(k.value)}`])}>{signed(k.value - k.last)}</span>}</span>;
  const [value, last] = k.kind === 'need' ? [k.wp, k.lastWp] : [k.value, k.last];
  const tone = k.kind === 'prestige' ? 'prestige' : k.kind === 'need' ? 'morale' : 'ok';
  return (
    <div className="bs-key" data-testid="key-number" {...tip(k.tip)}>
      <div className="bs-keyrow">
        {big}
        {k.eff != null && <Badge kind="lowEff" tip={['Efficiency', `${Math.round(k.eff * 100)}%`, 'Prestige short or an entry disabled']} />}
        {k.blocked.length > 0 && <span data-testid="key-blocked"><Badge kind="warn" tip={['Out of inputs', ...k.blocked.map(blockedLine)]} /></span>}
      </div>
      {k.kind === 'housing'
        ? <Gauge size="lg" tone="morale" value={k.value} max={Math.max(1, k.cap ?? k.slots)} tip={k.tip} />
        : <Gauge size="lg" tone={tone} value={last} ghost={value} max={keyMax(value, last)} tip={k.tip} />}
      {k.kind !== 'housing' && k.kind !== 'none' && !k.staffless && ( // D-1103 point 1050: no work line where nobody works
        <div className="bs-work" data-testid="work-line" {...tip(['Work a week', k.workText, ...k.parts.slice(0, 6).map(p => `${p.kind === 'base' ? (p.value < 0 ? '−' + figText(-p.value) : '+' + figText(p.value)) : p.label === 'Prestige short' ? '×' + p.value.toFixed(2) : '+' + Math.round(p.value * 100) + '%'} ${p.label} (${p.source})`)])}>
          <span aria-hidden="true">{RESOURCE_GLYPH.work}</span><b>{figText(k.wp)}</b><span className="bs-wsplit">base {figText(k.base)} × {k.effMult.toFixed(2)}</span>
          {Math.abs(k.wp - k.lastWp) > 0.005 && <span className={`bs-d ${k.wp > k.lastWp ? 'up' : 'down'}`} {...tip(['Against last week', `${figText(k.lastWp)} → ${figText(k.wp)}`])}>{k.wp > k.lastWp ? '+' : '−'}{figText(Math.abs(k.wp - k.lastWp))}</span>}
        </div>
      )}
      {note && <p className="bs-note" data-testid="work-note">{note}</p>}
      <SpecialBonus s={s} name={name} />
      {k.kind !== 'housing' && k.kind !== 'none' && !k.staffless && <AddsUp s={s} name={name} k={k} />}
      {k.kind === 'goods' && k.goods.length > 1 && (
        <div className="bs-goods">{k.goods.map(g => <Chip key={g.good} size="sm" icon={<GoodIcon good={g.good} />} n={g.units} tip={[g.good, `this week ${num(g.units)}`, `last week ${num(g.last)}`]} />)}</div>
      )}
    </div>
  );
}

/** D-1103 point 1113 (the designer: "it hsould very critically show the goods plus/minus produced there"): this week's goods at this
 *  building, the first thing under its key number: each good's net in big type (made green, used red), what it makes and uses, the stock,
 *  and the reason a draw came up short. The text UI prints buildingFlowsText on the card. */
function Flows({ s, name }: { s: GameState; name: string }) {
  const fs = buildingFlows(s, name);
  if (!fs.length) return null;
  return (
    <Panel className="bs-flows" testid="building-flows">
      <b className="bs-flowsh">This week here</b>
      <div className="bs-flowsl">
        {fs.map(x => (
          <span key={x.good} className={`bs-flow${x.net > 0.005 ? ' up' : x.net < -0.005 ? ' down' : ''}${x.short ? ' short' : ''}`} data-testid="building-flow" data-good={x.good}
            {...tip([cap(x.good), x.made > 0.005 && `made here +${num(x.made)}`, x.used > 0.005 && `used here −${num(x.used)}`, `${num(x.stock)} in stock`, x.short && `short: ${x.short}`])}>
            <span className="bs-flowic" aria-hidden="true"><GoodIcon good={x.good} /></span>
            <b className="bs-flown">{x.net > 0.005 ? '+' : x.net < -0.005 ? '−' : ''}{num(Math.abs(x.net))}</b>
            <span className="bs-flowsub">{cap(x.good)} {x.made > 0.005 && x.used > 0.005 ? `made +${num(x.made)}, used −${num(x.used)}` : x.made > 0.005 ? 'made here' : x.used > 0.005 ? 'used here' : x.short ? 'needed here' : ''} · {num(x.stock)} held</span>
            {x.short && <span className="bs-flowshort">⚠ {x.short}</span>}
          </span>
        ))}
      </div>
    </Panel>
  );
}

/** The building's toggles as icon switches (the tree's toggle nodes; a good it uses is its icon). D-1023, D-1024: an output toggle has
 *  its step bar beside it, the Needs screen's − and + (needs.css .nd-level): each step shows the Effectiveness it adds (twice its net)
 *  and draws goods worth its net of the base work; a step past the cap is locked behind the building's supplies upgrade. */
export function Toggles({ s, name, cs, send, items }: { s: GameState; name: string; cs: Choice[]; send: Send; items?: boolean }) {
  // D-1103 point 1014 (the designer: "thrall item toggles arent really toggles, they should be in the same \"needs\" category"): a need's items
  // (merc and thrall needs alike) are their own row, "Serves", apart from the output toggles
  const ts = cs.filter(c => c.cmd.t === 'toggle' && !!treeOf(name).find(x => x.id === (c.cmd as { toggle: string }).toggle)?.item === !!items), b = s.base.buildings[name];
  if (!ts.length || !b) return null;
  const act = activeNodes(s, b), cap = toggleCap(act), work = toggleWork(s, name);
  return <span className="bs-toggles">{ts.map(c => {
    const cmd = c.cmd as { toggle: string; on: boolean }, n = treeOf(name).find(x => x.id === cmd.toggle);
    const icon = n?.consumes?.length ? <GoodIcon good={n.consumes[0]!} /> : '⚙️';
    const sw0 = <Toggle key={c.id} on={!cmd.on} icon={icon} c={c} send={send} tip={[n?.label ?? cmd.toggle, n?.consumes?.length ? `uses ${n.consumes.join(' or ')}` : null, c.label]} />;
    // D-1103 point 1421 (the designer: "needs / toggles should be able to click the item to know where it is produced"): each good the toggle
    // uses, a link to its card beside the switch
    const sw = n?.consumes?.length ? <span key={c.id} className="bs-tw">{sw0}{n.consumes.map(g => <GoodLink key={g} good={g} className="bs-tgood">ⓘ</GoodLink>)}</span> : sw0;
    if (!n || n.item) return sw;
    const l = toggleLevel(b, n, act), g = n.consumes?.[0];
    const up = findChoice(cs, 'toggleLevel', x => x.toggle === n.id && (x.level as number) > l), down = findChoice(cs, 'toggleLevel', x => x.toggle === n.id && (x.level as number) < l);
    const why = !up && l < 4 ? `buy ${SUPPLIES_NAME(l + 1)} on its upgrades (🌳) to raise it` : null;
    return (
      <span key={c.id} className="bs-tstep" data-testid={`tstep-${n.label}`} {...tip([n.label, toggleText(n, l), g ? `${num(toggleUnits(g, work, l))} ${g} a week now` : null, up ? `+ ${toggleText(n, l + 1)}` : why, down ? `− ${toggleText(n, l - 1)}` : null])}>
        {sw}
        <span className="nd-level">
          {n.tier < 4 && <button type="button" className="nd-lv-btn" disabled={!down} aria-label={`lower ${n.label}`} onClick={down ? () => send(down) : undefined}>−</button>}
          {[2, 3, 4].filter(t => t >= n.tier).map(t => <span key={t} className={`nd-lv-step bs-tpct${t <= l ? ' on' : t <= cap ? ' open' : ' locked'}`}>+{Math.round(toggleShown(t) * 100)}%</span>)}
          {n.tier < 4 && <button type="button" className="nd-lv-btn" disabled={!up} aria-label={`raise ${n.label}`} onClick={up ? () => send(up) : undefined}>+</button>}
        </span>
      </span>
    );
  })}</span>;
}

/** D-1103 point 1244: the War Room's Quests dealt: each mix of weekly cards its upgrades opened, one picked (the bm choices; the locked ones name their upgrade). */
const MIX_NAME: Record<string, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard', nightmare: 'Nightmare' };
const MIX_DOT: Record<string, string> = { easy: 'e', medium: 'm', hard: 'h', nightmare: 'n' };
function QuestsDealt({ s, cs, send }: { s: GameState; cs: Choice[]; send: Send }) {
  if (!mediumOpen(s)) return null;
  const now = boardMix(s);
  return (
    <Panel title="Quests dealt" icon="📜" testid="quests-dealt">
      <span className="bs-mixes">{MIXES.map(({ id: d, name, nightmare }, i) => {
        const open = mixOpen(s, d), c = byId(cs, `bm${i + 1}`), cards = [...mixCards(s, d), ...(nightmare ? ['nightmare' as const] : [])];
        const body = <>{cards.map((x, k) => <span key={k} className={`bs-mixc ${MIX_DOT[x]}`}>{MIX_NAME[x]!.charAt(0)}</span>)}</>;
        const words = [name, open ? `${mixText(s, d)}${d === now ? ': dealt from next week' : ''}` : `opens with ${mixUpgrade(d)}`];
        return <button key={d} type="button" data-testid={`mix-${d}`} className={`bs-mix${d === now ? ' on' : ''}${open ? '' : ' locked'}`} disabled={!c}
          onClick={() => c && send(c)} {...tip(words)}>{open ? body : <>🔒 {body}</>}</button>;
      })}</span>
      <p className="note small">Next week&apos;s board: {mixText(s, now)}. Medium and harder quests take a squad of three.</p>
    </Panel>
  );
}

/** D-1103 point 1116: the skip choices' kinds by their id (tx1..tx5, TARGET_KINDS' order). */
const TARGET_ORDER = ['gold', 'recruit', 'captive', 'relic', 'goods'];
/** The War Room's Hunt for: a Toggle per reward kind (the tg choices); D-1099 point 6: each ticked kind leans its loot row. */
function HuntFor({ cs, send }: { s: GameState; cs: Choice[]; send: Send }) {
  const kinds = cs.filter(c => c.cmd.t === 'target'), offs = cs.filter(c => c.cmd.t === 'targetOff');
  if (!kinds.length) return null;
  const KICON: Record<string, string> = { gold: RESOURCE_GLYPH.gold, recruit: KIND_ICON.recruit!, captive: KIND_ICON.captive!, relic: KIND_ICON.relic!, goods: '📦' };
  return (
    <Panel title="Hunt for" icon="🎯" testid="hunt-for">
      <span className="bs-toggles">{kinds.map(c => {
        const cmd = c.cmd as { kind: string; on: boolean };
        return <Toggle key={c.id} on={!cmd.on} icon={KICON[cmd.kind] ?? '❔'} c={c} send={send} tip={[cmd.kind.charAt(0).toUpperCase() + cmd.kind.slice(1), c.label]} />;
      })}</span>
      {/* D-1103 points 1116, 1138: Do not drop (War Room T3): one kind, never gold, 80% less likely; one at a time */}
      {offs.length > 0 && <div className="bs-skip" data-testid="hunt-skip"><span className="note small">Do not drop:</span>
        <span className="bs-toggles">{offs.map(c => {
          const cmd = c.cmd as { kind: string | null }, kind = cmd.kind ?? (c.id ? TARGET_ORDER[Number(c.id.slice(2)) - 1] : '') ?? '', on = cmd.kind === null;
          return <span key={c.id} className={`bs-skipk${on ? ' on' : ''}`}><Toggle on={on} icon={<>{KICON[kind] ?? '❔'}{on && <span className="bs-skipx" aria-hidden="true">🚫</span>}</>} c={c} send={send} tip={[`Do not drop ${kind}`, c.label]} /></span>;
        })}</span></div>}
    </Panel>
  );
}

/**
 * D-0669, D-0690, D-0939: the Wanted notice (the Inn's; D-1068 the Captive Market's too), once bought: the skill it looks for in the open
 * (or "any") and a picker (the sk choices, icon and name) with Stop (skx). A free lean on every Unknown it brings.
 */
function WantedRow({ s, name, cs, send }: { s: GameState; name: string; cs: Choice[]; send: Send }) {
  const [at, setAt] = useState<HTMLElement | null>(null);
  const picks = cs.filter(c => c.cmd.t === 'innSeek' && c.cmd.skill), stop = byId(cs, 'skx');
  if (!picks.length && !stop) return null;
  const now = s.base.buildings[name]?.seek ?? null;
  return (
    <div className="bs-seekline" data-testid="inn-seek-skill">
      <span className="bs-seekwhat">Skill:</span>
      {now ? <b className="bs-seeknow"><SkillIcon skill={now} /> {now} <span className="bs-seekodds">{Math.round(P.tickets.strength[P.quest.innSeekStrength] * 100)}%</span></b> : <span className="bs-seeknow off">any</span>}
      <span className="bs-seekbtns">
        <button type="button" className="btn small go" data-testid="inn-seek-pick-skill" onClick={e => setAt(e.currentTarget)}>{now ? 'Change ▸' : 'Name a skill ▸'}</button>
        {stop && <ChoiceBtn c={stop} send={send} kind="small">Stop</ChoiceBtn>}
      </span>
      <Popover anchor={at} open={!!at} onClose={() => setAt(null)} title="Look for a skill" testid="inn-seek-pop-skill">
        <div className="jb-picks bs-seekpicks">{picks.map(c => {
          const v = (c.cmd as { skill: string }).skill;
          return <button key={c.id} type="button" className="jb-pick" {...tip([c.label], { named: true })} onClick={() => { setAt(null); send(c); }}><SkillIcon skill={v} /><span className="jb-pname">{v}</span></button>;
        })}</div>
      </Popover>
    </div>
  );
}
/**
 * D-1068: the Kin notice (the Inn's and the Captive Market's), once bought: a Toggle per race and gender (rc / gd), the scope (its own
 * Unknowns or every one of its kind: ksa / kso) and, with the Sharp or Exact notice, the strength (kst). The engine's lines say what it does.
 */
function KinRow({ cs, send }: { cs: Choice[]; send: Send }) {
  const ticks = cs.filter(c => c.cmd.t === 'kinTick'), scope = cs.find(c => c.cmd.t === 'kinScope'), sts = cs.filter(c => c.cmd.t === 'kinStrength');
  if (!ticks.length) return null;
  const toggle = (axis: 'race' | 'gender') => ticks.filter(c => (c.cmd as { axis: string }).axis === axis).map(c => {
    const cmd = c.cmd as { value: string; on: boolean };
    const name = axis === 'race' ? raceLabel(cmd.value) : gendersWord(cmd.value).charAt(0).toUpperCase() + gendersWord(cmd.value).slice(1);
    return <Toggle key={c.id} on={!cmd.on} icon={leanIcon({ group: 'Trait', kind: axis, name: cmd.value })} c={c} send={send} tip={[name, c.label]} />;
  });
  const all = scope ? !(scope.cmd as { all: boolean }).all : false;
  return (
    <>
      <div className="bs-seekline" data-testid="kin-race"><span className="bs-seekwhat">Races:</span><span className="bs-toggles">{toggle('race').length ? toggle('race') : <span style={{ color: 'var(--muted)' }}>none yet: a faction's search blueprint (the Embassy) adds its race</span>}</span></div>
      <div className="bs-seekline" data-testid="kin-gender"><span className="bs-seekwhat">Genders:</span><span className="bs-toggles">{toggle('gender')}</span></div>
      <div className="bs-seekline" data-testid="kin-scope">
        <span className="bs-seekwhat">On:</span><b className="bs-seeknow">{all ? 'every Unknown of its kind' : 'its own only'}</b>
        {scope && <span className="bs-seekbtns"><ChoiceBtn c={scope} send={send} kind="small">{all ? 'Own only' : 'Every one'}</ChoiceBtn></span>}
      </div>
      {sts.length > 0 && <div className="bs-seekline" data-testid="kin-strength">
        <span className="bs-seekwhat">Lean:</span>
        <span className="bs-seekbtns">{sts.map(c => <ChoiceBtn key={c.id} c={c} send={send} kind="small">{Math.round(P.tickets.strength[(c.cmd as { strength: 'likely' }).strength] * 100)}%</ChoiceBtn>)}</span>
      </div>}
    </>
  );
}
function WantedNotice({ s, name, cs, send }: { s: GameState; name: string; cs: Choice[]; send: Send }) {
  if (!cs.some(c => c.cmd.t === 'innSeek' || c.cmd.t === 'kinTick')) return null;
  return (
    <Panel title="Notices" icon="📜" testid="inn-seek">
      <WantedRow s={s} name={name} cs={cs} send={send} />
      <KinRow cs={cs} send={send} />
      {looksLines(s, name).map(l => <p key={l} className="note" data-testid="inn-seek-now">{l}</p>)}
    </Panel>
  );
}
/** D-1236, D-1238: the Reliquary's key number: its Effectiveness, which multiplies every held relic's mods (1 + 10% a tier step). */
function ReliquaryKey({ s }: { s: GameState }) {
  const e = reliquaryE(s), held = s.roster.relics.filter(r => r.holder).length;
  return (
    <div className="bs-key" data-testid="reliquary-key" {...tip(['Effectiveness on relics', `every held relic's mods ×${e.toFixed(2)}`, 'grows with each tier step'])}>
      <div className="bs-keyrow"><span className="bs-big"><span className="bs-ic" aria-hidden="true">✨</span><span className="bs-n">×{e.toFixed(2)}</span><span className="bs-unit">on every relic&apos;s mods</span></span></div>
      <Gauge size="lg" tone="prestige" value={e - 1} max={Math.max(0.01, P.base.tierStepMod * 3)} tip={['Effectiveness', `×${e.toFixed(2)}`]} />
      <p className="bs-note">🏺 {held} relic{held === 1 ? '' : 's'} held</p>
    </div>
  );
}
export function InUse({ s, name, cs, send }: { s: GameState; name: string; cs: Choice[]; send: Send }) {
  const [open, setOpen] = useState(false);
  const entries = s.base.prestige.entries.filter(e => e.building === name);
  if (!entries.length) return null;
  const used = entries.filter(e => !e.disabled).reduce((a, e) => a + e.cost, 0);
  return (
    <>
      <Chip icon={RESOURCE_GLYPH.prestige} n={used} text="in use" tone="prestige" onClick={() => setOpen(true)} tip={['Prestige in use here', `${entries.length} entr${entries.length === 1 ? 'y' : 'ies'}`, 'Tap for Disable and Enable']} />
      <Drawer open={open} onClose={() => setOpen(false)} title="Prestige in use" icon={RESOURCE_GLYPH.prestige} testid="inuse-drawer">
        <div className="bs-entries">{entries.map(e => {
          const c = findChoice(cs, e.disabled ? 'enable' : 'disable', x => x.entry === e.id);
          return (
            <div key={e.id} className={`bs-entry${e.disabled ? ' off' : ''}`}>
              <span className="bs-elabel">{e.label.replace(`${name}: `, '')}</span>
              <Chip size="sm" icon={RESOURCE_GLYPH.prestige} n={e.cost} tone="prestige" tip={['Prestige', `${e.cost} in use`]} />
              {!e.disabled && e.eff < 1 && <Badge kind="lowEff" tip={['Efficiency', `${Math.round(e.eff * 100)}%`]} />}
              <ChoiceBtn c={c} send={send} kind="small" title={e.disabled ? c?.label : 'It stays built, goes dark and frees its Prestige; nothing refunds.'} why={e.disabled ? `Needs ◆${e.cost} free` : ''}>{e.disabled ? 'Enable' : 'Disable'}</ChoiceBtn>
            </div>
          );
        })}</div>
      </Drawer>
    </>
  );
}

// The theme command carries free text, so it is outside choices() by design (index.ts OUTSIDE_CHOICES); the base module checks it.
function Theme({ s, name, send }: { s: GameState; name: string; send: Send }) {
  const b = s.base.buildings[name]!, [text, setText] = useState('');
  return (
    <div className="bs-theme">
      {b.theme && <p><b>{b.theme.title}</b> <span className="flav">"{b.theme.text}"</span></p>}
      <form className="row" onSubmit={e => { e.preventDefault(); if (text.trim()) { send({ id: 'theme', label: 'Set theme', cmd: { t: 'theme', building: name, text: text.trim() } }); setText(''); } }}>
        <input className="txt" value={text} maxLength={200} placeholder="a smoky dwarven forge…" aria-label="Theme" onChange={e => setText(e.target.value)} />
        <button type="submit" className="btn small" disabled={!text.trim()}>Theme</button>
      </form>
    </div>
  );
}

/** The open choices the sheet draws itself (Back, 🌳 Upgrades, the Yard's Pens); the rest go to ⋯. */
const SHOWN = ['back', 'research', 'pens', 'bprev', 'bnext'];
const HANDLED = ['combine', 'buy', 'buyAndUpgrade', 'boost', 'goldLevel', 'toggle', 'buyTile', 'assign', 'unassign', 'relicNotice', 'disable', 'enable', 'target', 'boardMix', 'makeUntil', 'autoTiles', 'autoKey', 'autoFloor', 'autoPrio', 'pitLesson', 'innSeek', 'kinTick', 'kinScope', 'kinStrength', 'passCaptive'];

/** ⋯: the theme (with the AI on) and every listed choice the sheet draws nowhere else (Rest). */
function Menu({ s, name, cs, send, aiOn }: { s: GameState; name: string; cs: Choice[]; send: Send; aiOn: boolean }) {
  const [open, setOpen] = useState(false);
  const at = useRef<HTMLSpanElement>(null);
  const theme = aiOn && name !== 'Dormitory';
  const rest = cs.filter(c => !SHOWN.includes(c.id) && !HANDLED.includes(c.cmd.t));
  if (!theme && !rest.length) return null;
  return (
    <span className="bs-menu" ref={at} data-testid="building-more">
      <IconBtn icon="⋯" tip={['More']} onClick={() => setOpen(o => !o)} />
      <Popover anchor={at} open={open} onClose={() => setOpen(false)} title="More" testid="building-menu">
        {theme && <Theme s={s} name={name} send={send} />}
        <Rest cs={cs} send={c => { setOpen(false); send(c); }} handled={HANDLED} skip={SHOWN} open />
      </Popover>
    </span>
  );
}

/** D-1103 point 1445 (the designer: "there should be a [bfeore] [next] buttons in building card to go to previous/nnext building"): the
 *  buildings before and after this one, in the hold's order (the engine's bprev, bnext). */
function Walk({ cs, send }: { cs: Choice[]; send: Send }) {
  const prev = byId(cs, 'bprev'), next = byId(cs, 'bnext');
  if (!prev && !next) return null;
  const name = (c: Choice): string => (c.cmd.t === 'open' ? c.cmd.id ?? '' : '');
  return (
    <span className="bs-walk" data-testid="building-walk">
      {prev && <button type="button" className="btn small" data-testid="building-prev" {...tip(['Before', name(prev)], { named: true })} onClick={() => send(prev)}>◀ {name(prev)}</button>}
      {next && <button type="button" className="btn small" data-testid="building-next" {...tip(['Next', name(next)], { named: true })} onClick={() => send(next)}>{name(next)} ▶</button>}
    </span>
  );
}

/** D-0428, D-1063: the Prison's pens (faces on Pips, the door to the Pens screen) and the Training Pit's captive lessons. */
function Captives({ s, name, cs, send }: { s: GameState; name: string; cs: Choice[]; send: Send }) {
  const [at, setAt] = useState<HTMLElement | null>(null), [who, setWho] = useState<string | null>(null);
  if (name === PENS) {
    const pens = byId(cs, 'pens'), n = s.roster.pens.length, cap = penCap(s);
    return (
      <Panel title="Pens" icon="⛓️" right={<ChoiceBtn c={pens} send={send} kind="small go">Open ▸</ChoiceBtn>} testid="yard-pens">
        <div className="bs-crow">
          <Pips n={n} max={cap} tip={['Captives in the pens', `${n} of ${cap}`]} />
          {s.roster.pens.map(c => <PortraitCard key={c.id} m={c} size="xs" level={false} tip={[c.name, 'captive']} />)}
        </div>
      </Panel>
    );
  }
  if (name !== PIT) return null;
  // D-1096 point 40: the Pit's one trainee and its Trainers' lessons; they are set on the Pens (its trainees live there)
  const ls = lessonsOf(s, PIT), xp = pitXp(s), pens = byId(cs, 'pit'), trainee = ls[0] ? s.roster.pens.find(c => c.id === ls[0]!.student) ?? s.roster.thralls.find(c => c.id === ls[0]!.student) : undefined;
  return (
    <Panel title="Lessons" icon="🎓" right={<>{pens && <ChoiceBtn c={pens} send={send} kind="small go">Lessons ▸</ChoiceBtn>}<Chip size="sm" icon="✦" n={xp} text="/ wk" tone="xp" tip={['Skill XP this week', `${xp} from the Trainers' lessons`]} /></>} testid="pit-lessons">
      <div className="bs-crow">
        {trainee ? <PortraitCard m={trainee} size="sm" level={false} tip={[trainee.name, 'the trainee']} /> : <span className="note">No trainee: set one on its Lessons screen</span>}
        {ls.map(l => {
          // D-1103 point 1467 (the designer: "training pit preview of orders should indicate how many weeks left"): each order's weeks left;
          // a conversion shows its own icon and progress (it has no skill level to reach)
          const st = lessonStatus(s, l), p = l.convert ? convertProgress(s, l) : null;
          const left = p ? (p.full ? '✓' : p.total - p.done > 0 ? `${p.total - p.done} wk` : '∞') : st.weeks == null ? '∞' : `${weeksText(st.weeks).replace(/ weeks?$/, '')} wk`;
          return (
            <span key={l.trainer} className="bs-seat" data-testid="pit-seat" {...tip([lessonLine(s, l)])}>
              {(() => { const t = s.roster.mercs.find(m => m.id === l.trainer) ?? s.roster.thralls.find(m => m.id === l.trainer); return t ? <PortraitCard m={t} size="xs" level={false} name={false} badges={[{ kind: 'training', tip: ['Trainer', `${t.name} teaches from its own place`] }]} /> : null; })()}
              <span className="bs-seatsk">{p ? <>{l.convert === 'thrall' ? '⛓' : '🤝'} {CONVERT_ING[l.convert!]}</> : <>{l.skill === 'Obedience' ? '⛓' : <SkillIcon skill={l.skill} />}{st.level}→{l.target}</>}</span>
              <span data-testid="pit-seat-weeks"><Chip size="sm" icon="⏳" n={left} tip={p ? ['Weeks left', p.text] : ['Weeks left', st.weeks == null ? 'no progress at this pace' : `${weeksText(st.weeks)} to Lv ${st.reach}`]} /></span>
              {!st.teaching && <Badge kind="warn" tip={['Paused', st.reason]} />}
            </span>
          );
        })}
      </div>
    </Panel>
  );
}

const pct = (x: number): string => `${Math.round(x * 1000) / 10}%`;
/** D-0968: the Warehouse: its effectiveness on decay, the Inventory line and the combinator (its relics, gold, why not, and its listed wc / wcx choices). */
function Warehouse({ s, cs, send }: { s: GameState; cs: Choice[]; send: Send }) {
  const e = warehouseE(s), cv = combineView(s), on = cs.filter(c => c.cmd.t === 'combine' && (c.cmd as { on: boolean }).on), off = cs.filter(c => c.cmd.t === 'combine' && !(c.cmd as { on: boolean }).on);
  return (
    <div data-testid="warehouse">
      <p className="note">Effectiveness <b>{pct(e)}</b>: every decay rate × 1/{Math.round(e * 100) / 100} (gold {pct(P.base.decay.gold / e)}, goods {pct(decayRate(s, 'wood'))}, perishable {pct(P.base.decay.perishable / e)} a week).</p>
      <p className="note">🎒 {inventoryLine(s)}</p>
      <h4 className="uh">Combinator</h4>
      {!combinatorOpen(s) ? <p className="note">A tier-3 upgrade (its upgrades, 🌳): two loose relics combine into one new relic as the week ends, for gold.</p> : <>
        <p className="note" data-testid="combine-state">{cv.relics.length ? cv.relics.map(x => `${x.name} (${x.type}, ${starText(x.star)})`).join(' + ') : 'Empty.'}
          {cv.cost != null && ' → combines as the week ends, free.'}{cv.why && ` (${cv.why})`}</p>
        {off.length > 0 && <div className="wh-row">{off.map(c => <ChoiceBtn key={c.id} c={c} send={send} kind="small">{c.label}</ChoiceBtn>)}</div>}
        {on.length > 0 && <div className="wh-row">{on.map(c => <ChoiceBtn key={c.id} c={c} send={send} kind="small">{c.label}</ChoiceBtn>)}</div>}
      </>}
    </div>
  );
}

/**
 * D-0978: the Arsenal's card: its effectiveness on the items' goods, the battle items it unlocked (who carries each, its goods, what it
 * does) and the upgrades still to buy by tier. Its upgrades are bought on its own upgrade screen (gold and goods, no Prestige); items are packed on
 * the quest board.
 */
function Arsenal({ s }: { s: GameState }) {
  const e = arsenalE(s), on = unlockedItems(s);
  return (
    <div data-testid="arsenal">
      <p className="note">Effectiveness <b>{pct(e)}</b>: every packed battle item takes × 1/{Math.round(e * 100) / 100} of its goods (+{pct(P.items.tierStep)} a tier step).</p>
      <p className="note">🎒 {on.length} of {BATTLE_ITEMS.length} battle items unlocked. Pack them on the quest board: one a merc on medium and harder quests; its goods come out of this week's stock.</p>
    </div>
  );
}
/** D-0978: the Arsenal's items under its card: each unlocked one (who carries it, its goods, what it does), then what is still to unlock. */
function ArsenalItems({ s }: { s: GameState }) {
  const on = unlockedItems(s), rest = [...new Set(BATTLE_ITEMS.filter(d => !on.includes(d)).map(d => `${d.unlock} (tier ${d.tier})`))];
  return (
    <Panel className="ar-panel">
      <h4 className="uh">Unlocked battle items</h4>
      {on.length ? <div className="ar-items">{on.map(d => (
        <span key={d.id} className="ar-item" data-testid="arsenal-item">
          <b>{d.name}</b><span className="ar-who">{d.who === 'any' ? 'anyone' : d.who}</span><span className="ar-goods">{d.goods.map(g => <GoodIcon key={g} good={g} />)} {d.goods.join(' + ')}</span><span className="ar-text">{d.text}</span>
        </span>))}</div> : <p className="note">Nothing yet: buy an upgrade on its upgrades (🌳; gold and goods, no Prestige).</p>}
      {rest.length > 0 && <p className="note">Still to unlock: {rest.join(', ')}.</p>}
    </Panel>
  );
}

export function Building({ s, cs, send, act, aiOn }: ScreenProps) {
  const name = s.screen.id ?? '', b = s.base.buildings[name], def = BUILDINGS[name];
  if (!b || !def) return <section className="screen"><ScreenHead title={name || 'Building'} cs={cs} send={send} /><p className="note">Not built.</p></section>;
  return (
    <section className="screen bsheet" data-testid="building-card">
      <ScreenHead title={<span className="bs-title"><BuildingIcon name={name} tier={s.base.buildings[name]?.tier} />{name}</span>} cs={cs} send={send}
        right={<><Walk cs={cs} send={send} /><InUse s={s} name={name} cs={cs} send={send} /><Menu s={s} name={name} cs={cs} send={send} aiOn={aiOn} /></>} />
      <div className="bs-hero">
        <div className="bs-heroleft">
        <span className="bs-art bs-room" {...tip([name, b.theme?.title ?? null, def.base.text && !/^(Unlocks around tier|Keep from tier)/.test(def.base.text) ? def.base.text : null])}>{/* point 918: the room as the hold draws it */}{slotOf(s, name)[0] ? <RoomView s={s} name={name} /> : <Art name={name} tier={b.tier} />}</span>
        {b.tiles.length === 0 && <Flows s={s} name={name} />}{/* point 1119: a production building's goods sit beside its tiles */}
        </div>
        <Panel className="bs-headline">
          {name === P.inventory.building ? <Warehouse s={s} cs={cs} send={send} /> : name === P.items.building ? <Arsenal s={s} /> : name === RELIQUARY ? <ReliquaryKey s={s} /> : <KeyNumber s={s} name={name} cs={cs} />}{/* D-0968: no Job, no work: its decay and combinator are its key */}
          {cs.some(c => c.cmd.t === 'toggle') && <div className="bs-mods">
            {(() => { const need = treeOf(name).find(n => n.item)?.item; return need ? <span className="bs-serves" data-testid="building-serves"><b {...tip(['Serves', `the ${needName(need)} need: the items it hands out (the Needs screen sets them too)`])}>🧺 {needName(need)}</b><Toggles s={s} name={name} cs={cs} send={send} items /></span> : null; })()}
            <Toggles s={s} name={name} cs={cs} send={send} /></div>}
        </Panel>
      </div>
      {name === P.items.building && <ArsenalItems s={s} />}
      <div className="bs-body">
        {b.jobs.length > 0 && <Panel className="bs-workers" testid="workers"><JobSlots s={s} b={b} cs={cs} send={send} /><PlaceBuys s={s} name={name} cs={cs} send={send} /></Panel>} {/* point 1113: no relic row (the Relic menu holds them) */}
        {!b.jobs.length && b.rooms.length > 0 && <Panel className="bs-workers" testid="rooms"><PlaceBuys s={s} name={name} cs={cs} send={send} /></Panel>}
        {name === EMBASSY ? <EmbassyFloor s={s} b={b} cs={cs} send={send} /> : <>{/* the Embassy's tiles sit beside its favour rows (Mock C) */}
          {b.tiles.length > 0 && <TileGrid s={s} b={b} cs={cs} send={send} />}
          {b.tiles.length > 0 && <CropCards s={s} b={b} cs={cs} send={send} />}</>}
        {name === 'War Room' && <QuestsDealt s={s} cs={cs} send={send} />}
        <HuntFor s={s} cs={cs} send={send} />
        {(name === 'Inn' || name === CAPTIVE_MARKET) && <WantedNotice s={s} name={name} cs={cs} send={send} />}
        {name === RELIQUARY && relicMenuOpen(s) && <Panel className="bs-office" testid="reliquary-menu"><p className="note">🏺 Give, swap, sell, use orbs and hunt mods on the Relic menu.</p><button type="button" className="btn small go" data-testid="reliquary-to-menu" onClick={() => walkMenu(cs, act)}>🏺 Relic menu ▸</button></Panel>}
        <Captives s={s} name={name} cs={cs} send={send} />
        {CONTROL_ROOMS.includes(name) && (() => { const h = controlView(s); return <Panel className="bs-office" testid="control"><p className={h.share < 1 ? 'warnline' : 'note'}>🔗 {controlLine(s)}</p><p className="note">Control is {P.captives.controlPerWp} × the Thrall masters&apos; work (their skill, their building&apos;s effectiveness and its switched-on goods), added up over {CONTROL_ROOMS.join(', ')}. Each thrall&apos;s Defiance grows with its level; short of Control, every thrall&apos;s Terror falls in proportion.</p></Panel>; })()}
        {name === OFFICE && <Panel className="bs-office" testid="office-tiers">{officeLines(s).map(l => <p key={l} className="note">📜 {l}</p>)}</Panel>}
      </div>
      <Panel className="bs-upgrades" testid="building-upgrades" icon="🌳" title={`${name}'s upgrades`}><UpgradeBoard s={s} cs={cs} send={send} name={name} /></Panel>{/* D-1103 point 1445 */}
    </section>
  );
}
