// The unit tray (D-0700, design/ui-tray.md sections 1 and 2; the designer's "keep all mercs/thralls as cards at the bottom of the
// screen, filterable by idle etc."): one dark bar at the bottom of every planning screen. Its head: the filters with counts, the
// sort, a note (what is held, or a refusal in the engine's words), and on the Base the week's warning chips and End week. Under it
// one row of cards that scrolls sideways: face, level, HP, first name and one fact line (where the unit works, or an amber Idle).
// A click picks a card up (then a click on a place drops it); a drag does both; a right-click opens the unit card. On the quest
// board with a quest picked a click adds the merc to the squad's next free slot, or takes it out (the coordinator's amendment).
// Display only: every press is a listed choice (tray/drag.tsx, tray/drops.ts), every number the engine's.

import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import type { Choice, GameState, Merc, Quest } from '../../engine/types';
import type { HungerLine, PlanRow } from '../../engine/index';
import { NEED_GLYPH, RESOURCE_GLYPH, buildingKey, effLevel, fightMerc, goodGlyph, levelSummary, matchups, maxHp, power, weekPlan } from '../../engine/index';
import { byId, findChoice } from '../look';
import { ChoiceBtn } from '../ui';
import { Badge, Chip, Dock, PortraitCard, num, tip, useUnitCard } from '../kit';
import { useTrayDrag } from './drag';
import { pickedQuest } from './drops';
import './tray.css';

type Send = (c: Choice) => void;
type Filter = 'all' | 'idle' | 'hurt' | 'level' | 'thralls';
type Sort = 'place' | 'power' | 'level';

/** The fit sort (display only, the quest board's old picker): has the quest's Weak type, then the summed levels of its check skills. */
export function fitScore(s: GameState, m: Merc, q: Quest): number {
  const skills = [...new Set(q.nodes.flatMap(n => (n.kind === 'check' ? [n.skill] : [])))];
  return matchups(fightMerc(s, m, m.hp), q).reduce((a, c) => a + (c.good ? 1000 : -1000), 0) + skills.reduce((a, k) => a + effLevel(m, k), 0);
}

const first = (m: Merc): string => m.name.split(' ')[0] ?? m.name;
const hurt = (m: Merc): boolean => m.injuries.length > 0 || !!m.wound || m.hp < maxHp(m);

type EndPreview = {
  short?: { good: string; have: number; need: number }[]; unserved?: { need: string; building: string }[];
  prestige?: { held: number; dims: { label: string; eff: number }[] } | null; hunger?: HungerLine[]; medicine?: string | null; forecast?: string | null;
};

/** The End-week preview's warnings as icon chips (the old End-week dock's), then End week (its spinner while the AI writes). */
function EndGroup({ s, end, send, wait }: { s: GameState; end: Choice; send: Send; wait?: boolean }) {
  const pv = end.preview as EndPreview | undefined;
  const hungry = (need: 'Food' | 'Drink') => (pv?.hunger ?? []).filter(h => h.need === need && !h.leaving);
  const leaving = (pv?.hunger ?? []).filter(h => h.leaving);
  return (
    <span className="tray-end" onClick={e => e.stopPropagation()}>
      {leaving.length > 0 && <span data-testid="leaving"><Chip size="sm" icon="🚪" n={leaving.length} short
        tip={leaving.map(h => `${h.name} WILL LEAVE if ${h.need} is short this week (${h.streak} short weeks in a row)`)} /></span>}
      {(['Food', 'Drink'] as const).map(n => hungry(n).length ? <Chip key={n} size="sm" icon={n === 'Food' ? '🍽' : '🥤'} n={hungry(n).length} tone="warn"
        tip={[`${n === 'Food' ? 'Hungry' : 'Thirsty'}: ${hungry(n).map(h => h.name).join(', ')}`]} /> : null)}
      {pv?.medicine && <span data-testid="medicine"><Chip size="sm" icon={NEED_GLYPH.Medicine} n="✖" short tip={[pv.medicine]} /></span>}
      {pv?.forecast && <Chip size="sm" icon="❄️" tip={[pv.forecast]} />}
      {pv?.unserved?.map(u => <Chip key={u.need} size="sm" icon={NEED_GLYPH[u.need] ?? '❗'} n="✖" short tip={[`Not served: ${u.need}`, `${u.building}: nobody home`]} />)}
      {pv?.short?.length ? <Chip size="sm" icon="🧺" n={pv.short.length} short tip={['Short for the needs', ...pv.short.map(x => `${goodGlyph(x.good)} ${x.good} ${num(x.have)} of ${num(x.need)}`), 'unless this week\'s work makes it']} /> : null}
      {pv?.prestige && <Chip size="sm" icon={RESOURCE_GLYPH.prestige} n={`${num(s.base.prestige.held)} → ${num(pv.prestige.held)}`} tone="prestige"
        tip={['Prestige next week', `now ${num(s.base.prestige.held)}, about ${num(pv.prestige.held)} after this week`, pv.prestige.dims.length ? `dims ${pv.prestige.dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ')}` : null]} />}
      {wait // the squad's lines are still being written: End week goes on once they are back (at most 20 s)
        ? <button type="button" className="btn go" disabled data-testid="end-wait" {...tip(['Writing the squad\'s lines', 'End week goes on by itself'], { named: true })}><span className="tray-spin" aria-hidden="true" /> End week</button>
        : <ChoiceBtn c={end} send={send} kind="go" title={end.label}>End week ▸</ChoiceBtn>}
    </span>
  );
}

/** A card's fact line: where the unit is this week, or on the board with a quest picked its Power and fit. */
function Fact({ s, m, row, q, inSquad, keyIcon }: { s: GameState; m: Merc; row?: PlanRow; q?: Quest; inSquad: boolean; keyIcon: (b: string) => string }): JSX.Element {
  if (q) {
    if (m.thrall) return <span className="tc-fact">⛓ no quests</span>;
    if (inSquad) return <span className="tc-fact sq">⚔ Squad</span>;
    if (row?.kind === 'loan') return <span className="tc-fact">🤝 On loan</span>;
    const ch = matchups(fightMerc(s, m, m.hp), q), good = ch.filter(c => c.good).length, bad = ch.length - good;
    return <span className="tc-fact pw">⚔ {num(power(s, m))}{good > bad ? <b className="up">▲</b> : bad > good ? <b className="down">▼</b> : null}</span>;
  }
  switch (row?.kind) {
    case 'idle': return <span className="tc-fact idle">💤 Idle</span>;
    case 'work': return <span className="tc-fact">{keyIcon(row.building ?? '')} {row.building}</span>;
    case 'rest': return <span className="tc-fact">🛏 {row.building ?? 'Infirmary'}</span>;
    case 'teach': return <span className="tc-fact">🎓 Teaching</span>;
    case 'study': return <span className="tc-fact">📖 Studying</span>;
    case 'quest': return <span className="tc-fact">⚔ Quest</span>;
    case 'loan': return <span className="tc-fact">🤝 On loan</span>;
    default: return <span className="tc-fact">{' '}</span>;
  }
}

interface CardFacts { row?: PlanRow; ready: boolean; blocked?: { need: number; morale: number }; leaving?: { need: string; streak: number }; lv?: Choice }

/** One card: the face (tier frame, a thrall's purple), ⤒ or 🔒 top-left, one mark top-right, the level, HP, first name, the fact. */
function Card({ s, m, f, q, inSquad, keyIcon, send }: { s: GameState; m: Merc; f: CardFacts; q?: Quest; inSquad: boolean; keyIcon: (b: string) => string; send: Send }) {
  const d = useTrayDrag(), card = useUnitCard();
  const held = d.hold?.unit === m.id;
  const away = q ? m.thrall || f.row?.kind === 'loan' : f.row?.kind === 'quest' || f.row?.kind === 'loan';
  const press = (e: ReactMouseEvent | ReactKeyboardEvent): void => {
    e.stopPropagation();
    if (d.mode?.kind === 'squad') { if (d.hold && d.hold.from === 'squad') d.drop('bench'); else d.squadClick(m.id); return; }
    if (d.mode?.kind === 'job') { if (d.hold && d.hold.from !== 'tray' && d.hold.unit !== m.id) d.drop('bench'); else d.pick(m.id, 'tray'); return; }
    card.openUnit(m.id); // nothing on this screen takes a drop: the card
  };
  const mark: ReactNode = f.leaving ? <Badge kind={f.leaving.need === 'Food' ? 'hungryLeaving' : 'thirstyLeaving'} n={f.leaving.streak} tip={[`${m.name} WILL LEAVE if ${f.leaving.need} is short this week`]} />
    : m.injuries.length ? <Badge kind="hurt" n={m.injuries.length} tip={['Injuries', ...m.injuries.map(x => x.name)]} />
      : m.wound ? <span className="tc-unhealed" data-testid="unhealed" {...tip(['✚ Unhealed', `${m.wound} HP short of max`, 'no Medicine when the squad came home'])}>✚</span> : null;
  const what = d.mode?.kind === 'squad' ? (inSquad ? 'click: take out of the squad' : 'click: add to the squad') : d.mode ? 'click, then a place; or drag' : 'click: the card';
  return (
    <div className={`tcard${m.thrall ? ' thrall' : ''}${held ? ' held' : ''}${q && inSquad ? ' squad' : ''}`} role="button" tabIndex={0} data-testid="tray-card" data-u={m.id}
      aria-label={`${m.name}: ${what}`} aria-pressed={d.mode?.kind === 'job' ? held : q ? inSquad : undefined}
      onPointerDown={d.mode ? d.grab(m.id, 'tray') : undefined} onClick={press}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(e); } }}
      onContextMenu={e => { e.preventDefault(); card.openUnit(m.id); }}>
      <span className="tc-face">
        <PortraitCard m={m} size="xs" level={false} name={false} dim={away} bars={{ hp: { hp: m.hp, max: maxHp(m) } }} tip={[m.name, `Level ${m.level}`, what, 'right-click: the card']} />
        <span className="tc-lv" aria-hidden="true">{m.level}</span>
        {mark && <span className="tc-mark">{mark}</span>}
        {f.lv ? <button type="button" className="tc-up" data-testid="tray-lv" aria-label={`Level up ${m.name}`} {...tip(['Level up', f.lv.label], { named: true })}
          onPointerDown={e => e.stopPropagation()} onClick={e => { e.stopPropagation(); send(f.lv!); }}><Badge kind="level" /></button>
          : f.ready ? <span className="tc-up"><Badge kind="level" tip={['Can level up', 'on the quest board']} /></span>
            : f.blocked ? <span className="tc-up"><Badge kind="lock" tip={['Level held by Morale', `needs ${num(f.blocked.need)}, has ${num(f.blocked.morale)}`]} /></span> : null}
      </span>
      <span className="tc-name">{m.thrall ? `⛓ ${first(m)}` : first(m)}</span>
      <Fact s={s} m={m} row={f.row} q={q} inSquad={inSquad} keyIcon={keyIcon} />
    </div>
  );
}

const FILTERS: { key: Filter; icon: string; label: string; none: string }[] = [
  { key: 'all', icon: '', label: 'All', none: 'Nobody here' },
  { key: 'idle', icon: '💤', label: 'Idle', none: 'Nobody idle' },
  { key: 'hurt', icon: '🩹', label: 'Hurt', none: 'Nobody hurt' },
  { key: 'level', icon: '⤒', label: 'Can level', none: 'Nobody can level' },
  { key: 'thralls', icon: '⛓', label: 'Thralls', none: 'No thralls' },
];

/** The tray (App.tsx renders it after the stage on every planning screen). */
export function Tray({ s, cs, send, aiWait }: { s: GameState; cs: Choice[]; send: Send; aiWait?: boolean }) {
  const d = useTrayDrag();
  const [filter, setFilter] = useState<Filter>('all');
  const [sortPick, setSort] = useState<Sort | null>(null);
  const q = pickedQuest(s), onBoard = s.screen.name === 'board';
  const sort: Sort = sortPick ?? (onBoard ? 'power' : 'place');
  const facts = useMemo(() => {
    const wp = weekPlan(s), ls = levelSummary(s), ready = new Set(ls.ready);
    const rows = new Map(wp.rows.map(r => [r.unit, r]));
    const blocked = new Map(ls.blocked.map(b => [b.id, b]));
    const leaving = new Map(wp.warnings.filter(w => w.kind === 'leaving').flatMap(w => (w.units ?? []).map(u => [u, { need: w.need ?? 'Food', streak: w.n ?? 0 }] as const)));
    return { rows, ready, blocked, leaving };
  }, [s]);
  const keys = useMemo(() => new Map<string, string>(), [s]); // a building's key icon, once per state
  const keyIcon = (b: string): string => { if (!keys.has(b)) keys.set(b, buildingKey(s, b).icon || '⚒️'); return keys.get(b)!; };
  const units = [...s.roster.mercs, ...s.roster.thralls];
  const is: Record<Filter, (m: Merc) => boolean> = {
    all: () => true, idle: m => facts.rows.get(m.id)?.kind === 'idle', hurt, level: m => facts.ready.has(m.id), thralls: m => m.thrall,
  };
  const shownFilters = FILTERS.filter(f => f.key !== 'thralls' || s.roster.thralls.length > 0);
  const active = shownFilters.some(f => f.key === filter) ? filter : 'all';
  const place = (m: Merc): [number, string] => {
    const r = facts.rows.get(m.id);
    return r?.kind === 'idle' ? [0, ''] : r?.kind === 'quest' || r?.kind === 'loan' ? [2, ''] : [1, r?.building ?? r?.kind ?? ''];
  };
  const fit = new Map(q ? s.roster.mercs.map(m => [m.id, fitScore(s, m, q)]) : []);
  const pw = new Map(units.map(m => [m.id, power(s, m)]));
  const list = units.filter(is[active]).sort((a, b) => {
    if (sort === 'place') { const [ra, ba] = place(a), [rb, bb] = place(b); return ra - rb || ba.localeCompare(bb) || a.name.localeCompare(b.name); }
    if (onBoard && a.thrall !== b.thrall) return a.thrall ? 1 : -1; // no quests for thralls: last on the board
    if (sort === 'level') return b.level - a.level || pw.get(b.id)! - pw.get(a.id)!;
    return (q ? (fit.get(b.id) ?? 0) - (fit.get(a.id) ?? 0) : 0) || pw.get(b.id)! - pw.get(a.id)!;
  });
  const squad = new Set(s.quest.plan.squad);
  const end = byId(cs, 'end');
  const heldM = d.hold ? units.find(m => m.id === d.hold!.unit) : undefined;
  const benchOk = !!d.hold && d.plans?.get('bench')?.ok === true;
  const note = d.overWhy ? d.overWhy
    : heldM ? `Moving ${first(heldM)}: click a place (Esc)`
      : d.mode?.kind === 'squad' ? 'Click a card to add it to the squad' : d.mode ? 'Click a card, then a Job slot; or drag it there' : '';

  // the mouse wheel scrolls the row sideways
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const wheel = (e: WheelEvent): void => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault(); el.scrollLeft += e.deltaY;
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []);

  const sorts: { key: Sort; icon: string; label: string }[] = [
    { key: 'place', icon: '📍', label: 'Place' }, { key: 'power', icon: '⚔', label: q ? 'Fit' : 'Power' }, { key: 'level', icon: '⤒', label: 'Level' },
  ];
  const none = FILTERS.find(f => f.key === active)!.none;
  return (
    <Dock className={`tray${benchOk ? ' can' : ''}${benchOk && d.over === 'bench' ? ' over' : ''}`} testid="tray">
      <div className="tray-in" data-drop="bench" onClick={() => { if (d.hold) d.drop('bench'); }}>
        <div className="tray-head">
          <span className="tray-seg" role="group" aria-label="Filter">
            {shownFilters.map(f => <button key={f.key} type="button" className={`tray-b${active === f.key ? ' on' : ''}`} aria-pressed={active === f.key} data-testid={`tray-f-${f.key}`}
              onClick={e => { e.stopPropagation(); setFilter(f.key); }}>{f.icon && <span className="tray-ic" aria-hidden="true">{f.icon}</span>}{f.label} <b>{units.filter(is[f.key]).length}</b></button>)}
          </span>
          <span className="tray-seg" role="group" aria-label="Sort">
            {sorts.map(x => <button key={x.key} type="button" className={`tray-b${sort === x.key ? ' on' : ''}`} aria-pressed={sort === x.key} data-testid={`tray-s-${x.key}`}
              onClick={e => { e.stopPropagation(); setSort(x.key); }}><span className="tray-ic" aria-hidden="true">{x.icon}</span>{x.label}</button>)}
          </span>
          <span className={`tray-note${d.overWhy ? ' bad' : ''}`} aria-live="polite" data-testid="tray-note">{note}</span>
          {end && <EndGroup s={s} end={end} send={send} wait={aiWait} />}
        </div>
        <div className="tray-row" ref={row} data-testid="tray-cards">
          {list.length ? list.map(m => (
            <Card key={m.id} s={s} m={m} q={q} inSquad={squad.has(m.id)} keyIcon={keyIcon} send={send}
              f={{ row: facts.rows.get(m.id), ready: facts.ready.has(m.id), blocked: facts.blocked.get(m.id), leaving: facts.leaving.get(m.id),
                lv: findChoice(cs, 'levelUp', c => c.unit === m.id) }} />
          )) : <span className="tray-none">✓ {none}</span>}
        </div>
      </div>
    </Dock>
  );
}
