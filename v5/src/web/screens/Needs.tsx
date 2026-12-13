// The Morale and Terror screens (D-1103 point 1082; before: one Needs screen; D-0291, D-0299, D-0300, D-0320, D-0450; ui-language.md sections 5 and 6; the designer's "morale esp need to show the
// desired morale for next level up"): a row of need dials (this week's projected score with now → after, the core building's picture under it, a red ring
// when not served), a need's Drawer of who draws which good (D-1189: the engine's everyone / nobody / custom per good, new recruits under custom), and the
// level-up strip: each merc's Morale gauge with the next level's tick (levelGate), the next two levels' needs as chips (D-1189) and this week's projection as its ghost.

import { useEffect, useState } from 'react';
import type { Choice, GameState, Merc } from '../../engine/types';
import { DREADS, NEEDS, NEED_BUILDING } from '../../engine/data';
import { NEED_GLYPH, P, PORTIONS_NAME, SHORTAGE_RULE, accessView, goodLevel, levelCap, levelText, controlView, controlLine, needName, accessLock, buildingKey, choices, drainMult, goodGlyph, hasAccess, hungerStatus, levelGate, moraleBreakdown, moraleParts, needItems, needToggles, futureNeedItems, needScore, needNotes, unmetMercs, rationItems, servedItems, needFree, buildingTree, laneOf, type LevelGate, type MoraleBreakdown } from '../../engine/index';
import { buildingImg, byId, findChoice } from '../look';
import { Badge, Chip, Delta, Drawer, Gauge, MoraleArrow, Panel, Pips, PortraitCard, Tabs, num, tip } from '../kit';
import { ScreenHead } from './common';
import { AheadChips, Rest } from './parts';
import type { ScreenProps } from './props';
import { walkToResearch } from '../researchView';
import './needs.css';
import { GoodIcon, GoodLink } from '../GoodIcon';

const isDread = (need: string): boolean => (DREADS as readonly string[]).includes(need);
/** The engine's note in game words: no decision ids, no shouting capitals (display only; the CLI keeps its own lines). */
const gameWords = (t: string): string => {
  const x = t.replace(/\s*\(D-\d{4}(?:[,\s]+D-\d{4})*\)/g, '').replace(/\b[A-Z]{2,}(?:\s+[A-Z]{2,})*\b/g, w => w.toLowerCase());
  return x.charAt(0).toUpperCase() + x.slice(1);
};
const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const unitsOf = (s: GameState, need: string): Merc[] => (isDread(need) ? s.roster.thralls : s.roster.mercs);

// ------------------------------------------------------------ the breakdown (D-0591)

const signedN = (x: number): string => (Math.abs(x) < 0.05 ? '0' : `${x < 0 ? '−' : '+'}${num(Math.abs(x))}`);

/** The base's mean Morale (Terror) now → after this week, "=" a tile a source (moraleBreakdown), the tiles adding up to the after. */
function Breakdown({ b }: { b: MoraleBreakdown }) {
  const who = b.stat === 'Terror' ? 'thralls' : 'mercs', icon = b.stat === 'Terror' ? '⛓' : '🙂';
  const keyTip = [b.stat, `the ${who}' mean`, `now ${num(b.now)} → ${num(b.after)} after this week`, 'the tiles add up to the after'];
  return (
    <div className="mb-line" data-testid={`breakdown-${who}`}>
      <span className="mb-key" tabIndex={0} {...tip(keyTip)}><span className="mb-ic" aria-hidden="true">{icon}</span><MoraleArrow now={b.now} after={b.after} /></span>
      <span className="mb-eq" aria-hidden="true">=</span>
      <span className="mb-tiles">
        {b.rows.map(r => (
          <span key={r.label} className={`mb-tile ${r.value >= 0.05 ? 'up' : r.value <= -0.05 ? 'down' : 'zero'}`} data-testid="morale-source" tabIndex={0}
            {...tip([`${r.icon} ${r.label}`, `${signedN(r.value)} ${b.stat}`, `mean of ${b.n} ${who}`, r.low.length ? `least: ${r.low.join(', ')}` : null])}>
            <span className="mb-top"><span className="mb-ti" aria-hidden="true">{r.icon}</span><b>{signedN(r.value)}</b></span>
            <span className="mb-label">{r.label}</span>
          </span>
        ))}
      </span>
    </div>
  );
}

// ------------------------------------------------------------ the need dials

/** The building's picture at its step (greyed with a 🔒 until built); a missing file falls back to the ground colour. */
function Thumb({ name, tier, locked }: { name: string; tier: number; locked: boolean }) {
  const src = buildingImg(name, tier), [bad, setBad] = useState('');
  return (
    <span className={`nd-thumb${locked ? ' locked' : ''}`}>
      {bad !== src && <img src={src} alt="" draggable={false} onError={() => setBad(src)} />}
      {locked && <span className="nd-lock"><Badge kind="lock" tip={[`Build the ${name}`]} /></span>}
    </span>
  );
}

/** A score dial in the kit Ring's look: the ring fills with the share of the need's items served, the score at its centre. */
function ScoreDial({ frac, tone }: { frac: number; tone: string }) {
  const r = 16, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, frac));
  return (
    <span className={`k-ring md t-${tone}`} aria-hidden="true">
      <span className="k-dial">
        <svg viewBox="0 0 40 40">
          <circle className="k-rtrack" cx="20" cy="20" r={r} />
          {v > 0 && <circle className="k-rfill" cx="20" cy="20" r={r} strokeDasharray={`${c * v} ${c}`} transform="rotate(-90 20 20)" />}
          <circle className="k-redge" cx="20" cy="20" r={r + 2.5} />
        </svg>
      </span>
    </span>
  );
}

function NeedDial({ s, need, selected, onOpen }: { s: GameState; need: string; selected: boolean; onOpen: () => void }) {
  const bname = NEED_BUILDING[need as keyof typeof NEED_BUILDING], b = s.base.buildings[bname], icon = NEED_GLYPH[need] ?? '•';
  const k = buildingKey(s, bname), sc = needScore(s, need);
  const free = needFree(s, need), served = b ? servedItems(s, need, free) : [], all = needItems(need), drain = drainMult(s, need);
  const short = !!b && k.serves === false;
  const streak = need === 'Food' || need === 'Drink' ? Math.max(0, ...s.roster.mercs.flatMap(m => hungerStatus(m).filter(h => h.need === need).map(h => h.streak))) : 0;
  const goods = served.slice(0, 6).map(i => `${i.label}${i.goods.length ? ` ${i.goods.map(g => `${goodGlyph(g)} ${num(s.stock[g] ?? 0)}`).join(' ')}` : ''}`);
  const lines = [
    `${icon} ${needName(need)}${isDread(need) ? " (thralls)" : ""}`,
    `score now ${num(sc.now)} → ${num(sc.projected)} after this week`,
    b ? null : `Build the ${bname}`,
    ...(b ? k.tip.slice(1) : []),
    ...goods,
    served.length > 6 ? `+${served.length - 6} more` : null,
    free ? `met free by the week's event: every item on, nothing drawn` : null, // D-0406
    drain > 1 && !free ? `this week's event: draws ×${num(drain)}` : null,
    ...needNotes(s, need, unmetMercs(s)[need]).map(gameWords), // D-0546: the mercs it leaves unmet this week
  ];
  return (
    <button type="button" className={`ndial${short ? ' short' : ''}${selected ? ' sel' : ''}`} data-testid={`need-${need}`} {...tip(lines)} onClick={onOpen}>
      <span className="nd-ring">
        <ScoreDial frac={all.length ? served.length / all.length : 0} tone={short ? 'bad' : isDread(need) ? 'terror' : 'morale'} />
        <span className="nd-icon" aria-hidden="true">{icon}</span>
        {short && <span className="nd-badge"><Badge kind="short" tip={[`${needName(need)} not served`]} /></span>}
        {!short && free && <span className="nd-badge"><Badge kind="new" tip={[`${needName(need)} met free this week`]} /></span>}
        {!short && drain > 1 && !free && <span className="nd-badge"><Badge kind="warn" tip={[`draws ×${num(drain)} this week`]} /></span>}
      </span>
      {/* D-1103 point 1062: no score number or its change on the dial ("confusing and useless"); the tip keeps it */}
      <Thumb name={bname} tier={b?.tier ?? 1} locked={!b} />
      {streak > 0 && <Pips n={streak} max={P.food.leaveAt} tone="bad" tip={[`${need} short ${streak} weeks in a row`, `at ${P.food.leaveAt} a merc leaves`]} />}
    </button>
  );
}

// ------------------------------------------------------------ the toggles list (D-1103 point 1392)

/** D-1103 point 1421 (the designer: "needs / toggles should be able to click the item to know where it is produced"): a row's goods, each a
 *  link to its card (where it is made, what uses it). */
const GoodLinks = ({ goods }: { goods: string[] }) => <span className="nt-goods">{goods.map(g => <GoodLink key={g} good={g}><GoodIcon good={g} /></GoodLink>)}</span>;

const TOGGLE_STATE = { on: { icon: '✅', word: 'on' }, partial: { icon: '◐', word: 'partial' }, off: { icon: '⛔', word: 'off' } } as const;
/** D-1103 point 1392 (the designer: "the morale screen should have a list of activated needs toggles (ie which ones are activated,
 *  disabled, or partial)", "and how much each gives"): every item the need buildings have, by need: on, partial or off, its goods, and
 *  the Morale (Terror) it adds after this week (the mercs' mean, the breakdown's scale). A press opens the need's drawer. */
function ToggleList({ s, who, onOpen }: { s: GameState; who: 'mercs' | 'thralls'; onOpen: (need: string) => void }) {
  const rows = needToggles(s, who), stat = who === 'thralls' ? 'Terror' : 'Morale', future = futureNeedItems(s, who);
  const [ahead, setAhead] = useState(false); // D-1103 point 1405: the items not had yet, on a press
  if (!rows.length && !future.length) return null;
  const count = (k: string): number => rows.filter(r => r.state === k).length;
  return (
    <Panel className="nt-list" testid="need-toggles">
      <h3 className="nt-h">🎚 {who === 'thralls' ? 'Dread' : 'Need'} items <span className="nt-sum">✅ {count('on')} · ◐ {count('partial')} · ⛔ {count('off')}</span>
        {future.length > 0 && <button type="button" className={`nt-fbtn${ahead ? ' on' : ''}`} data-testid="need-future-open" aria-pressed={ahead} onClick={() => setAhead(a => !a)}
          {...tip(['Future items', `${future.length} ${who === 'thralls' ? 'dread' : 'need'} items not had yet`, 'what each gives and what opens it'], { named: true })}>🔮 Future {future.length}</button>}</h3>
      {/* D-1103 point 1418 (the designer: "need items should also be grouped per needs", "the future needs screen should be grouped per need"):
          a group a need, its name and what it gives over its items */}
      <div className="nt-groups">{[...new Set(rows.map(r => r.need))].map(need => {
        const its = rows.filter(r => r.need === need), sum = its.reduce((a, r) => a + r.gives, 0);
        return (
          <section key={need} className="nt-fgroup" data-testid="need-toggle-group" data-need={need}>
            <h4 className="nt-fgh" {...tip([needName(need), `its items give ${sum >= 0.05 ? `+${num(sum)}` : '0'} ${stat} a week together (the ${who}' mean)`])}><span aria-hidden="true">{NEED_GLYPH[need] ?? '•'}</span> {needName(need)} <span className="nt-sum">{sum >= 0.05 ? `+${num(sum)}` : '0'} {stat}</span></h4>
            <div className="nt-rows">{its.map(r => {
              const st = TOGGLE_STATE[r.state], sg = r.gives >= 0.05 ? `+${num(r.gives)}` : '0';
              return (
                <div key={`${r.need}-${r.label}`} className={`nt-row ${r.state}${r.state !== 'off' && r.gives < 0.05 ? ' none' : ''}`} data-testid="need-toggle" data-state={r.state}>
                  <button type="button" className="nt-main" onClick={() => onOpen(r.need)}
                    {...tip([`${r.label} (${needName(r.need)})`, `${st.word}${r.fixed ? ', comes with the ' + r.building : ''}`, `gives ${sg} ${stat} a week (the ${who}' mean)`, `${num(r.full)} to each who gets it whole`, r.total ? `${r.got} of ${r.total} get it whole${r.some ? `, ${r.some} part` : ''}` : null, r.why])}>
                    <span className="nt-st" aria-hidden="true">{st.icon}</span>
                    <span className="nt-label">{r.label}</span>
                    <b className="nt-v">{sg}</b>
                  </button>
                  <GoodLinks goods={r.goods} />
                </div>
              );
            })}</div>
          </section>
        );
      })}</div>
      {ahead && <div className="nt-future" data-testid="need-future">{[...new Set(future.map(r => r.need))].map(need => (
        <section key={need} className="nt-fgroup" data-testid="need-future-group" data-need={need}>
          <h4 className="nt-fgh"><span aria-hidden="true">{NEED_GLYPH[need] ?? '•'}</span> {needName(need)} <span className="nt-sum">🔮 {future.filter(r => r.need === need).length} to come</span></h4>
          <div className="nt-rows">{future.filter(r => r.need === need).map(r => (
            <div key={`${r.need}-${r.label}-${r.tier}`} className="nt-row future" data-testid="need-future-row">
              <button type="button" className="nt-main" onClick={() => onOpen(r.need)}
                {...tip([`${r.label} (${needName(r.need)})`, `tier ${r.tier}: not had yet`, `${num(r.full)} ${stat} a week to each who gets it whole`, r.how])}>
                <span className="nt-st nt-tier" aria-label={`tier ${r.tier}`}>T{r.tier}</span>
                <span className="nt-label">{r.label}</span>
                <b className="nt-v">+{num(r.full)}</b>
              </button>
              <GoodLinks goods={r.goods} />
              <span className="nt-how">{r.how}</span>
            </div>
          ))}</div>
        </section>
      ))}</div>}
    </Panel>
  );
}

// ------------------------------------------------------------ the need's Drawer: who draws which good

/** D-1189 (D-1103 point 773): a good's who-draws-it mode is engine state (accessView): Everyone, Nobody (D-0450's floor keeps a merc's
 *  last good of a basic need on: its faces show in the open with the reason), Custom (the per-unit faces and what new recruits get). */
function GoodRow({ s, need, good, cs, send }: { s: GameState; need: string; good: string } & Pick<ScreenProps, 'cs' | 'send'>) {
  const units = unitsOf(s, need), v = accessView(s, need, good);
  const modeC = (k: string) => findChoice(cs, 'accessMode', x => x.good === good && x.need === need && x.mode === k);
  const pick = (k: string) => { const c = modeC(k); if (c) send(c); };
  const items = [
    { key: 'everyone', icon: '👥', label: 'everyone', tip: ['Everyone', `every ${isDread(need) ? 'thrall' : 'merc'} draws ${good}`, 'new recruits too'] },
    { key: 'nobody', icon: '🚫', label: 'nobody', tip: ['Nobody', `nobody draws ${good}`, ...(isDread(need) ? [] : ["a merc's last good of a basic need stays on"]), 'new recruits none'] },
    { key: 'custom', icon: '✋', label: 'custom', tip: ['Custom', 'pick who draws it', 'and what new recruits get'] },
  ];
  const recruits = findChoice(cs, 'accessRecruits', x => x.good === good && x.need === need);
  const stock = s.stock[good] ?? 0;
  return (
    <div className="nd-good" data-testid={`good-${good}`}>
      <div className="nd-ghead">
        <Chip icon={<GoodIcon good={good} />} n={stock} short={stock <= 1e-9} tip={[good, `stock ${num(stock)}`, `${v.on} of ${v.total} draw it`, SHORTAGE_RULE]} />
        <GoodLink good={good} className="nd-gname">{good} ▸</GoodLink>{/* D-1103 point 1421: where it is made */}
        <Tabs items={items} value={v.mode} onChange={pick} />
        <Chip size="sm" icon="👥" n={`${v.on}/${v.total}`} tip={[`${v.on} of ${v.total} draw ${good}`]} />
        {v.mode === 'custom' && (
          <button type="button" className={`nd-recruits${v.recruits ? ' on' : ''}`} data-testid="recruits-toggle" disabled={!recruits} onClick={recruits ? () => send(recruits) : undefined}
            {...tip(['New recruits', v.recruits ? `units who join later draw ${good}` : `units who join later go without ${good}`, 'press to switch'], { named: true })}>
            🆕 new recruits {v.recruits ? '✓' : '✗'}
          </button>
        )}
      </div>
      {v.kept.length > 0 && (
        <div className="nd-kept" data-testid="access-kept">
          <span className="nd-kept-why">🔒 kept on: last {needName(need)} good</span>
          {v.kept.map(k => { const m = units.find(x => x.id === k.unit); return m ? <PortraitCard key={k.unit} m={m} size="xs" name={false} selected={false} tip={[k.name, gameWords(k.why)]} /> : null; })}
        </div>
      )}
      <LevelBar s={s} need={need} good={good} cs={cs} send={send} />
      {v.mode === 'custom' && (
        <div className="nd-strip">
          {units.map(m => {
            const has = hasAccess(s, m.id, good), lock = has ? accessLock(s, m.id, good) : null;
            const c = findChoice(cs, 'access', x => x.unit === m.id && x.good === good);
            const why = lock ? gameWords(lock) : null;
            return (
              <PortraitCard key={m.id} m={m} size="xs" name={false} dim={!has} selected={false} testid={lock ? 'locked-good' : `acc-${m.id}`}
                badges={lock ? [{ kind: 'lock', tip: [why!] }] : undefined}
                tip={[m.name, has ? `draws ${good}` : `no ${good}`, why]}
                onClick={c ? () => send(c) : undefined} />
            );
          })}
        </div>
      )}
    </div>
  );
}

/** D-0931: a good's spending level, as in Song of Syx: − and + beside a bar of steps from its own tier to 4 (filled: set; open: the
 *  portions node lets it rise; dim: locked). Each step draws that tier's portion and gives that tier's points. */
function LevelBar({ s, need, good, cs, send }: { s: GameState; need: string; good: string } & Pick<ScreenProps, 'cs' | 'send'>) {
  const own = needItems(need).find(i => i.goods.includes(good))?.tier ?? 1, cap = levelCap(s, need);
  if (own >= 4) return null;
  const l = goodLevel(s, need, good, own);
  const up = findChoice(cs, 'level', x => x.need === need && x.good === good && (x.level as number) > l);
  const down = findChoice(cs, 'level', x => x.need === need && x.good === good && (x.level as number) < l);
  const steps = [1, 2, 3, 4].filter(t => t >= own);
  const why = cap <= own ? `buy the ${NEED_BUILDING[need as keyof typeof NEED_BUILDING]}'s ${PORTIONS_NAME(own + 1)} to raise it` : null;
  return (
    <div className="nd-level" data-testid={`level-${good}`} {...tip([`${good}: tier ${l}`, levelText(need, good, l, s), up ? `+ ${levelText(need, good, l + 1, s)}` : why, down ? `− back to tier ${l - 1}` : null])}>
      <button type="button" className="nd-lv-btn" disabled={!down} aria-label={`lower ${good}`} onClick={down ? () => send(down) : undefined}>−</button>
      {steps.map(t => <span key={t} className={`nd-lv-step${t <= l ? ' on' : t <= cap ? ' open' : ' locked'}`}>{t}</span>)}
      <button type="button" className="nd-lv-btn" disabled={!up} aria-label={`raise ${good}`} onClick={up ? () => send(up) : undefined}>+</button>
      <span className="nd-lv-text">tier {l}: {levelText(need, good, l, s)}</span>
    </div>
  );
}

function NeedDrawer({ s, need, onClose, ...p }: { s: GameState; need: string; onClose: () => void } & Pick<ScreenProps, 'cs' | 'act' | 'toast' | 'send'>) {
  const goods = [...new Set(rationItems(s, need).flatMap(i => i.goods))]; // D-0451: before the building, the ration good
  // research-screen.md "Links in": a need opens its building's own upgrade screen (D-1192) (its ▲N: what can be bought there now)
  const home = NEED_BUILDING[need as keyof typeof NEED_BUILDING], up = home ? buildingTree(s, home).ready : 0;
  return (
    <Drawer open onClose={onClose} title={needName(need)} icon={NEED_GLYPH[need]} testid="need-drawer">
      {home && <button type="button" className="btn small nd-up" data-testid="need-research" onClick={() => walkToResearch(p.cs, p.act, home)}
        {...tip(['Upgrades', home, up ? `▲${up} can be bought now` : 'Open its tree on Research'], { named: true })}>🌳 {home}{up ? ` ▲${up}` : ''}</button>}
      {goods.length
        ? goods.map(g => <GoodRow key={`${need}-${g}`} s={s} need={need} good={g} {...p} />)
        : <p className="nd-empty">🔒 Build the {NEED_BUILDING[need as keyof typeof NEED_BUILDING]}</p>}
    </Drawer>
  );
}

// ------------------------------------------------------------ the level-up strip

/** The Morale gauge's display scale: the tick stands inside the bar (the kit PortraitCard's gate scale). Display only. */
const gateMax = (g: LevelGate): number => Math.max(1, g.need ?? 0, g.morale, g.projected) * 1.25;
/** Blocked by Morale first (the widest gap first), then ready, then the rest by level. */
const order = (a: { m: Merc; g: LevelGate }, b: { m: Merc; g: LevelGate }): number => {
  const rank = (x: LevelGate): number => (x.blockedBy === 'morale' ? 0 : x.ready ? 1 : 2);
  const gap = (x: LevelGate): number => (x.need ?? 0) - x.morale;
  return rank(a.g) - rank(b.g) || (rank(a.g) === 0 ? gap(b.g) - gap(a.g) : 0) || b.m.level - a.m.level;
};

/** The merc card is not listed on the Needs screen: walk there through listed choices only (back, the Roster door when back lands on
 * the base, then the merc's open), as the Base screen's drag walks through the Job board. */
function openMerc(id: string, cs: Choice[], act: ScreenProps['act']): void {
  const back = findChoice(cs, 'back');
  let r = back ? act(back.cmd) : null;
  for (let hop = 0; r && hop < 2; hop++) {
    const now = choices(r.state), c = findChoice(now, 'open', x => x.screen === 'merc' && x.id === id);
    if (c) { act(c.cmd); return; }
    const door = byId(now, 'roster');
    r = door ? act(door.cmd) : null;
  }
}

function MercGate({ s, m, g, cs, send, act }: { s: GameState; m: Merc; g: LevelGate } & Pick<ScreenProps, 'cs' | 'send' | 'act'>) {
  // no End week has scored it yet: no scores and no Morale since it joined (a merc kept on the Reward joined last week's number)
  const scored = !(m.joined >= s.week - 1 && m.morale === 0 && !Object.keys(m.needs).length);
  const mp = moraleParts(s, m), own = mp.own, sg = (x: number): string => `${x > 0 ? '+' : '−'}${num(Math.abs(x))}`;
  const stat = g.stat; // D-1103 point 1087: a thrall's row reads Terror
  const ownTip = [`Own ${stat}`, 'after this week',
    ...mp.traits.map(t => `${t.name} ${sg(t.v)}`), Math.abs(mp.relic) >= 0.05 ? `relic ${sg(mp.relic)}` : null,
    ...mp.unmet.map(x => `no ${x.need} ${sg(x.v)}`)]; // D-0546
  const lv = undefined, open = findChoice(cs, 'open', c => c.screen === 'merc' && c.id === m.id);
  const gateTip = [
    stat, `now ${num(g.morale)} → ${num(g.projected)} after this week`,
    ...(g.ahead.length ? g.ahead.map(a => `Lv ${a.level} needs ${a.need != null ? num(a.need) : 'out of reach'}`) : ['top level']),
    g.blockedBy === 'xp' && g.xp.need != null ? `XP ${num(g.xp.xp)} of ${num(g.xp.need)}` : null,
  ];
  return (
    <div className={`lv-row${g.ready ? ' ready' : ''}${g.blockedBy === 'morale' ? ' blocked' : ''}`} data-testid="lv-row">
      <PortraitCard m={m} size="sm" c={open} send={send} />
      <div className="lv-body">
        <span className="lv-gbtn" data-testid="lv-research">{/* D-1192: no global Research screen to open; each need's building is one click away in its drawer */}
          <Gauge size="md" tone={m.thrall ? 'terror' : 'morale'} value={g.morale} max={gateMax(g)} ghost={g.projected}
            target={g.need != null ? { at: g.need, icon: num(g.need) } : undefined} tip={gateTip} />
        </span>
        <div className="lv-nums">
          {scored ? <span className="lv-marr"><MoraleArrow now={g.morale} after={g.projected} /></span> : <><span className="lv-new">new</span>{Math.abs(g.projected) >= 0.05 && <span className="lv-proj">→ {num(g.projected)}</span>}</>}
          {Math.abs(own) >= 0.05 && <Chip size="sm" icon="±" n={sg(own)} tone={own > 0 ? 'ok' : 'bad'} tip={ownTip} />}
          <AheadChips g={g} />
          {g.ready
            ? (lv ? <button type="button" className="lv-go" onClick={() => send(lv)} {...tip(['Level up', `to Lv ${g.level + 1}`], { named: true })}><Badge kind="level" /> can level</button>
              : <button type="button" className="lv-go" data-testid="lv-open" onClick={() => (open ? send(open) : openMerc(m.id, cs, act))} {...tip(['Level up', `open the ${m.thrall ? 'thrall' : 'merc'} card`], { named: true })}><Badge kind="level" /> can level</button>)
            : g.blockedBy === 'morale' && g.need != null
              ? <span className={`lv-held${g.xpFull ? ' full' : ''}`} data-testid="lv-held" {...tip([`${stat} short`, g.xp.why ? gameWords(g.xp.why) : `Lv ${g.level + 1} needs ${num(g.need)}`])}>🔒 {g.xpFull ? `Ready for Lv ${g.level + 1}: ` : ''}{stat} {num(g.morale)} / {num(g.need)}</span>
              : null}
        </div>
      </div>
    </div>
  );
}

/** Thralls: one row of faces and the shared Terror on one gauge, its tick at the highest Terror a thrall's next level needs. */
function Thralls({ s, cs, send }: Pick<ScreenProps, 's' | 'cs' | 'send'>) {
  const ts = s.roster.thralls;
  if (!ts.length) return null;
  const gs = ts.map(m => ({ m, g: levelGate(s, m) }));
  const terror = mean(gs.map(x => x.g.morale)), proj = mean(gs.map(x => x.g.projected));
  const needs = gs.flatMap(x => (x.g.need != null ? [x.g.need] : [])), top = needs.length ? Math.max(...needs) : null;
  const max = Math.max(1, top ?? 0, terror, proj) * 1.25;
  return (
    <Panel className="lv-thralls" testid="thralls">
      <div className="lv-tgauge">
        <span className="lv-ticon" aria-hidden="true">⛓</span>
        <Gauge size="md" tone="terror" value={terror} max={max} ghost={proj} target={top != null ? { at: top, icon: num(top) } : undefined}
          tip={['Terror', `now ${num(terror)} → ${num(proj)} after this week`, top != null ? `the highest next level needs ${num(top)}` : 'top level']} />
        <span className="lv-marr"><MoraleArrow now={terror} after={proj} /></span>
      </div>
      {(() => { const h = controlView(s); return <p className={h.share < 1 ? 'warnline' : 'note'} data-testid="thrall-control" {...tip(['Control', 'the Torture Chamber\'s Thrall masters\' work against the thralls\' Defiance (it grows with their level)', 'short, every thrall\'s Terror falls in proportion'])}>🔗 {controlLine(s)}</p>; })()}
      <div className="lv-faces">
        {gs.map(({ m, g }) => {
          const open = findChoice(cs, 'open', c => c.screen === 'merc' && c.id === m.id);
          return <span key={m.id} className="lv-tface"><PortraitCard m={m} size="xs" c={open} send={send} badges={g.ready ? [{ kind: 'level' }] : undefined}
            tip={[m.name, `Level ${g.level}`, ...(g.ahead.length ? g.ahead.map(a => `Lv ${a.level} needs Terror ${a.need != null ? num(a.need) : '(out of reach)'}`) : ['top level']), g.ready ? 'can level up' : null]} />
            <AheadChips g={g} /></span>;
        })}
      </div>
    </Panel>
  );
}

/** D-1103 point 1491 (the designer: "the needs/terror should clearly indicat emercs/thralls that can level up but cant because not enough
 *  morale/terror"): at the top of the screen, every unit whose XP is full but whose Morale (a thrall's Terror) is short, its face and
 *  what it has against what the next level needs; then the ones that can level now. */
function HeldBanner({ s, gates, cs, send }: { s: GameState; gates: { m: Merc; g: LevelGate }[] } & Pick<ScreenProps, 'cs' | 'send'>) {
  const held = gates.filter(x => x.g.blockedBy === 'morale' && x.g.xpFull && x.g.need != null), ready = gates.filter(x => x.g.ready);
  if (!held.length && !ready.length) return null;
  const face = (m: Merc, extra: string) => <PortraitCard m={m} size="xs" c={findChoice(cs, 'open', c => c.screen === 'merc' && c.id === m.id)} send={send} tip={[m.name, extra]} />;
  return (
    <Panel className="lv-banner" testid="held-banner">
      {held.length > 0 && <div className="lv-bheld">
        <b className="lv-btitle">🔒 {held.length} can level up but {held[0]!.g.stat} is short</b>
        <span className="lv-bfaces">{held.map(({ m, g }) => <span key={m.id} className="lv-bface" data-testid="held-unit">{face(m, `Lv ${g.level + 1} needs ${g.stat} ${num(g.need!)}, has ${num(g.morale)} (→ ${num(g.projected)} after this week)`)}
          <small><b>{m.name.split(' ')[0]}</b> {num(g.morale)}/{num(g.need!)}</small></span>)}</span>
      </div>}
      {ready.length > 0 && <div className="lv-bready">
        <b className="lv-btitle">▲ {ready.length} can level up now</b>
        <span className="lv-bfaces">{ready.map(({ m, g }) => <span key={m.id} className="lv-bface" data-testid="ready-unit">{face(m, `can level to Lv ${g.level + 1}: open its card`)}<small><b>{m.name.split(' ')[0]}</b></small></span>)}</span>
      </div>}
    </Panel>
  );
}

// ------------------------------------------------------------ the screens

/** D-1103 point 1082 (the designer: "morale and terror sould be separate screens"): Morale ('needs': the mercs' breakdown, their need
 *  dials and level gates) and Terror ('terror': the thralls' breakdown, their dread dials, faces and Control) share the parts above. */
function NeedsScreen({ s, cs, send, act, toast, who }: ScreenProps & { who: 'mercs' | 'thralls' }) {
  const tab = s.screen.id, thralls = who === 'thralls', screen = thralls ? 'terror' : 'needs';
  const units = thralls ? s.roster.thralls : s.roster.mercs, list: readonly string[] = thralls ? DREADS : NEEDS;
  const [shut, setShut] = useState<string | null>(null);
  useEffect(() => { setShut(null); }, [tab]);
  const openNeed = (n: string) => {
    if (n === tab) { setShut(null); return; }
    const c = findChoice(cs, 'open', x => x.screen === screen && x.id === n);
    if (c) send(c);
  };
  const gates = units.map(m => ({ m, g: levelGate(s, m) })).sort(order); // D-1103 point 1087: Terror is per thrall, a row each as the mercs'
  return (
    <section className={`screen needs-screen ${thralls ? 'terror-screen' : 'morale-screen'}`}>
      <ScreenHead title={thralls ? 'Terror' : 'Morale'} icon={thralls ? '⛓' : '🙂'} cs={cs} send={send} />
      <HeldBanner s={s} gates={gates} cs={cs} send={send} />
      {units.length > 0 && <Panel className="mb-head" testid="morale-breakdown"><Breakdown b={moraleBreakdown(s, who)} /></Panel>}
      <Panel className="nd-row" testid="need-dials">
        {list.map(n => <NeedDial key={n} s={s} need={n} selected={n === tab} onOpen={() => openNeed(n)} />)}
      </Panel>
      <ToggleList s={s} who={who} onOpen={openNeed} />
      {thralls && units.length > 0 && (() => { const h = controlView(s); return <p className={h.share < 1 ? 'warnline' : 'note'} data-testid="thrall-control" {...tip(['Control', 'the Torture Chamber\'s Thrall masters\' work against the thralls\' Defiance (it grows with their level)', 'short, every thrall\'s Terror falls in proportion'])}>🔗 {controlLine(s)}</p>; })()}
      <div className="lv-grid" data-testid="level-strip">
        {gates.map(({ m, g }) => <MercGate key={m.id} s={s} m={m} g={g} cs={cs} send={send} act={act} />)}
      </div>
      {thralls && !units.length && <p className="note" data-testid="no-thralls">⛓ No thralls yet.</p>}
      {tab && list.includes(tab) && shut !== tab && <NeedDrawer s={s} need={tab} onClose={() => setShut(tab)} cs={cs} act={act} toast={toast} send={send} />}
      <Rest cs={cs} send={send} handled={['open', 'access', 'accessMode', 'accessRecruits']} />
    </section>
  );
}

/** The Morale screen: the mercs' needs. */
export const Needs = (p: ScreenProps) => <NeedsScreen {...p} who="mercs" />;
/** The Terror screen: the thralls' dreads and Control. */
export const Terror = (p: ScreenProps) => <NeedsScreen {...p} who="thralls" />;
