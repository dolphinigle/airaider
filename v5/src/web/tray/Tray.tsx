// The unit tray (D-0700, design/ui-tray.md). The designer, 2026-11-15, verbatim: "keep all mercs/thralls as cards at the bottom of the
// screen, filterable by idle etc.", then "as thin as possible. ideally its just exactly the height of a portrait. the controls should
// be on the left. name, idle sticker just delete", "remove the gap betwen photos or make them minimal", "or better yet put the merc
// list on the RIGHT not botom" and "like how goods is on the left". So: a panel on the right that mirrors the stock panel on the
// left. Its header: the filters (icon + count) and one cycling sort; then the faces in a grid, side by side; at its foot the week's
// warning chips and End week. A face carries its marks as overlays (level, HP, one status mark, ⤒, on the board the fit arrow); who
// it is and where it works are in its tip and its unit card (right-click). A click picks a card up (then a click on a place drops
// it); a drag does both. On the quest board with a quest picked a click adds the merc to the squad's next free slot, or takes it out.
// What is held, or a refusal in the engine's words, floats in a strip beside the panel. The whole panel takes a drop (unassign, out
// of the squad). Display only: every press is a listed choice (tray/drag.tsx, tray/drops.ts), every number the engine's.

import { useEffect, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent } from 'react';
import type { Choice, GameState, Merc, Quest } from '../../engine/types';
import type { HungerLine, PlanRow } from '../../engine/index';
import { NEED_GLYPH, RESOURCE_GLYPH, supported, buildingKey, effLevel, fightMerc, goodGlyph, injuryLabel, levelSummary, matchups, maxHp, power, weekPlan } from '../../engine/index';
import { SKILL_ICON, findChoice } from '../look';
import { ALL_SKILLS, type SkillName } from '../../engine/data';
import { ChoiceBtn } from '../ui';
import { Chip, PortraitCard, num, tip, useUnitCard } from '../kit';
import { useTrayDrag, useTrayOver } from './drag';
import { pickedQuest } from './drops';
import { JobsSide, useJobsSide } from '../jobs/JobsSide';
import './tray.css';

type Send = (c: Choice) => void;
type Filter = 'all' | 'idle' | 'hurt' | 'level' | 'thralls';
// D-1103 point 1591 (the designer: "for the merc list on the right add a way to sort, e.g., by skill etc. make sure the ui isnt enlarged,
// so probably a filter / sort button that when click expands or somethg"): a skill sort, `skill:<name>`, picked from the sort button's menu
type Sort = 'place' | 'power' | 'level' | `skill:${SkillName}`;
const skillOf = (k: Sort): SkillName | null => (k.startsWith('skill:') ? (k.slice(6) as SkillName) : null);
const skillLv = (m: Merc, k: SkillName): number => (m.skills[k] ? effLevel(m, k) : 0); // the level it works or fights at (D-0346), 0 without it

/** The fit sort (display only, the quest board's old picker): has the quest's Weak type, then the summed levels of its check skills. */
export function fitScore(s: GameState, m: Merc, q: Quest): number {
  const skills = [...new Set(q.nodes.flatMap(n => (n.kind === 'check' ? [n.skill] : [])))];
  return matchups(fightMerc(s, m, m.hp), q).reduce((a, c) => a + (c.good ? 1000 : -1000), 0) + skills.reduce((a, k) => a + effLevel(m, k), 0);
}

const first = (m: Merc): string => m.name.split(' ')[0] ?? m.name;
const hurt = (m: Merc): boolean => m.injuries.length > 0 || m.hp < maxHp(m);

type EndPreview = {
  short?: { good: string; have: number; need: number }[]; unserved?: { need: string; building: string }[];
  prestige?: { held: number; dims: { label: string; eff: number }[] } | null; hunger?: HungerLine[]; medicine?: string | null; forecast?: string | null; over?: string;
};

/** The End-week preview's warnings as icon chips (the old End-week dock's), then End week (its spinner while the AI writes). */
export function EndGroup({ s, end, send, wait, onLast }: { s: GameState; end: Choice; send: Send; wait?: boolean; onLast?: () => void }) {
  const pv = end.preview as EndPreview | undefined;
  const hungry = (need: 'Food' | 'Drink') => (pv?.hunger ?? []).filter(h => h.need === need && !h.leaving);
  const leaving = (pv?.hunger ?? []).filter(h => h.leaving);
  return (
    <span className="tb-week" data-testid="end-group">
      <span className="tb-warn">
      {leaving.length > 0 && <span data-testid="leaving"><Chip size="sm" icon="🚪" n={leaving.length} short
        tip={leaving.map(h => `${h.name} WILL LEAVE if ${h.need} is short this week (${h.streak} short weeks in a row)`)} /></span>}
      {(['Food', 'Drink'] as const).map(n => hungry(n).length ? <Chip key={n} size="sm" icon={n === 'Food' ? '🍽' : '🥤'} n={hungry(n).length} tone="warn"
        tip={[`${n === 'Food' ? 'Hungry' : 'Thirsty'}: ${hungry(n).map(h => h.name).join(', ')}`]} /> : null)}
      {pv?.forecast && <Chip size="sm" icon="❄️" tip={[pv.forecast]} />}
      {pv?.unserved?.map(u => <Chip key={u.need} size="sm" icon={NEED_GLYPH[u.need] ?? '❗'} n="✖" short tip={[`Not served: ${u.need}`, `${u.building}: nobody home`]} />)}
      {pv?.short?.length ? <Chip size="sm" icon="🧺" n={pv.short.length} short tip={['Short for the needs', ...pv.short.map(x => `${goodGlyph(x.good)} ${x.good} ${num(x.have)} of ${num(x.need)}`), 'unless this week\'s work makes it']} /> : null}
      {pv?.prestige && <Chip size="sm" icon={RESOURCE_GLYPH.prestige} n={`${num(s.base.prestige.held)} → ${num(pv.prestige.held)}`} tone="prestige"
        tip={['Prestige next week', `now ${num(s.base.prestige.held)}, about ${num(pv.prestige.held)} after this week`, pv.prestige.dims.length ? `dims ${pv.prestige.dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ')}` : null]} />}
      </span>
      {onLast && <button type="button" className="btn small" data-testid="last-report" onClick={onLast} {...tip([`Week ${s.report?.week ?? ''} report`, 'reread last week\'s end-of-week report'], { named: true })}>📜</button>}{/* D-1103 point 1296 */}
      {wait // the squad's lines are still being written: End week goes on once they are back (at most 20 s)
        ? <button type="button" className="btn go tray-endbtn" disabled data-testid="end-wait" {...tip(['Writing the squad\'s lines', 'End week goes on by itself'], { named: true })}><span className="tray-spin" aria-hidden="true" /> End week</button>
        : pv?.over // D-1103 point 1121: End week waits while more units work than the manpower limit
          ? <button type="button" className="btn go tray-endbtn" disabled data-testid="end-over" {...tip(['End week waits', pv.over], { named: true })}>⛔ End week</button>
          : <span data-testid="end"><ChoiceBtn c={end} send={send} kind="go tray-endbtn" title={end.label}>End week ▸</ChoiceBtn></span>}
    </span>
  );
}

/** A card's place this week in words, for its tip (the face carries no text). */
function placeText(m: Merc, row?: PlanRow): string {
  switch (row?.kind) {
    case 'idle': return 'Idle: no Job';
    case 'work': return `Works at ${row.building}`;
    case 'rest': return `Resting in the ${row.building ?? 'Infirmary'}`;
    case 'teach': return 'Teaching';
    case 'study': return 'Studying';
    case 'quest': return 'On the quest';
    case 'loan': return 'On loan';
    default: return m.thrall ? 'Thrall' : '';
  }
}

interface CardFacts { row?: PlanRow; ready: boolean; blocked?: { need: number; morale: number }; leaving?: { need: string; streak: number }; lv?: Choice }

/** One card: the photo in its rarity (star tier) border with the first name inside along its bottom edge (the designer: "just be the
 *  photo card with the rarity border color", "put the name INSIDE the card", "white with black border"). Away units dim; the held
 *  card and, on the board, a squad member get a ring outside the border. Level, place and state are in the tip and the filters. */
function Card({ s, m, f, q, inSquad, sortKey }: { s: GameState; m: Merc; f: CardFacts; q?: Quest; inSquad: boolean; sortKey: Sort }) {
  const d = useTrayDrag(), card = useUnitCard();
  const held = d.hold?.unit === m.id;
  const away = f.row?.kind === 'quest' || f.row?.kind === 'loan';
  const press = (e: ReactMouseEvent | ReactKeyboardEvent): void => {
    e.stopPropagation();
    if (d.mode?.kind === 'squad') { if (d.hold && d.hold.from === 'squad') d.drop('bench'); else d.squadClick(m.id); return; }
    if (d.mode?.kind === 'job') { if (d.hold && d.hold.from !== 'tray' && d.hold.unit !== m.id) d.drop('bench'); else d.pick(m.id, 'tray'); return; }
    card.openUnit(m.id); // nothing on this screen takes a drop: the card
  };
  let fitLine: string | null = null;
  if (q && !m.thrall) {
    const ch = matchups(fightMerc(s, m, m.hp), q);
    if (ch.length) fitLine = ch.map(c => `${c.good ? '▲' : '▼'} ${c.trait}`).join(', ');
  }
  const what = d.mode?.kind === 'squad' ? (inSquad ? 'click: take out of the squad' : 'click: add to the squad') : d.mode ? 'click, then a place; or drag' : 'click: the card';
  const state = [
    f.leaving ? `WILL LEAVE if ${f.leaving.need} is short this week` : null,
    m.injuries.length ? `🩹 ${m.injuries.map(injuryLabel).join(', ')}` : null,
    f.lv || f.ready ? '⤒ can level up' : f.blocked ? `🔒 level held by Morale (needs ${num(f.blocked.need)})` : null,
  ];
  // The designer: "when you sort by power, it should show the power. when you sort by level, it should show the level. etc": the
  // card carries the value it is sorted by, inside the photo's top edge (place: where the unit is this week)
  const idle = sortKey === 'place' && f.row?.kind === 'idle';
  // on a 64 px photo only a few characters fit beside the level: the icon alone for a workplace and the number alone for power; the
  // words ("⚔ 42", "🥕 Farm") show from the 112 px photo up (tray.css)
  const rk = f.row?.kind, bld = (rk === 'work' || rk === 'rest') ? f.row?.building ?? (rk === 'rest' ? 'Infirmary' : '') : '';
  const sk = skillOf(sortKey); // a skill sort shows that skill's level (point 1591)
  const keyIc = sk ? SKILL_ICON[sk] ?? '' : sortKey === 'power' ? (m.thrall ? '⛓' : '⚔') : sortKey === 'level' ? '' : bld ? buildingKey(s, bld).icon : '';
  const keyTx = sk ? (m.skills[sk] ? num(Math.round(skillLv(m, sk) * 10) / 10) : '–') : sortKey === 'power' ? (m.thrall ? '' : num(power(s, m))) : sortKey === 'level' ? '' // the level is always at the top right
    : rk === 'idle' ? 'Idle' : bld ? bld : rk === 'teach' ? 'Teach' : rk === 'study' ? 'Study' : rk === 'quest' ? 'Quest' : rk === 'loan' ? 'Loan' : '';
  const keyWide = sortKey === 'place' && !!bld; // a workplace's name: only where the photo is wide enough
  const lines = [m.thrall ? `⛓ ${m.name}` : m.name, `Level ${m.level} of ${supported(m)} its ${m.thrall ? 'Terror' : 'Morale'} supports · ❤ ${num(m.hp)}/${num(maxHp(m))}${q && !m.thrall ? ` · ⚔ ${num(power(s, m))}` : ''}`,
    q && inSquad ? '⚔ In the squad' : placeText(m, f.row), ...state, fitLine, what, 'right-click: the card'];
  return (
    <div className={`tcard${held ? ' held' : ''}${q && inSquad ? ' squad' : ''}${away ? ' away' : ''}`} role="button" tabIndex={0} data-testid="tray-card" data-u={m.id}
      data-idle={f.row?.kind === "idle" || undefined} data-thrall={m.thrall || undefined} aria-label={`${m.name}: ${what}`} aria-pressed={d.mode?.kind === 'job' ? held : q ? inSquad : undefined}
      onPointerDown={d.mode ? d.grab(m.id, 'tray') : undefined} onClick={press}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(e); } }}
      onContextMenu={e => { e.preventDefault(); card.openUnit(m.id); }}>
      <PortraitCard m={m} size="xs" level={false} name={false} dim={away} tip={lines} />
      {(keyIc || keyTx) && <span className={`tc-key${idle ? ' idle' : ''}`} data-testid="tray-key" aria-hidden="true">
        {keyIc && <span className={sortKey === 'power' ? 'tc-kw' : undefined}>{keyIc} </span>}{keyTx && <span className={keyWide ? 'tc-kw' : undefined}>{keyTx}</span>}
      </span>}
      {/* the designer: "the level at the face card on the right should show 1/5 (eg 5 is the morale cap)": its level / the level its Morale (Terror) supports */}
      <span className={`tc-lv${m.level >= supported(m) ? ' at' : ''}`} data-testid="tray-lv" aria-hidden="true">{m.level}/{supported(m)}</span>
      <span className="tc-name" aria-hidden="true">{first(m)}</span>
    </div>
  );
}

const FILTERS: { key: Filter; icon: string; label: string; none: string }[] = [
  { key: 'all', icon: 'All', label: 'All', none: 'Nobody here' },
  { key: 'idle', icon: '💤', label: 'Idle', none: 'Nobody idle' },
  { key: 'hurt', icon: '🩹', label: 'Hurt', none: 'Nobody hurt' },
  { key: 'level', icon: '⤒', label: 'Can level', none: 'Nobody can level' },
  { key: 'thralls', icon: '⛓', label: 'Thralls', none: 'No thralls' },
];

/** The tray (App.tsx renders it after the stage on every planning screen). */
/** The tray's strip: the refusal or the note under the pointer (D-1103 point 1526: its own component, the only one a drag's slot crossing
 *  re-renders), else the last refusal, else the held unit's hint. */
function TrayNote({ refused, moving }: { refused: string | null; moving: string }) {
  const o = useTrayOver(), why = o.overWhy ?? refused, note = why ?? o.overNote ?? moving; // a refusal: under the pointer now, or the drop just refused
  return note ? <div className={`tray-strip${why ? ' bad' : ''}`} role="status" aria-live="polite" data-testid="tray-note">{note}</div> : null;
}

export function Tray({ s, cs }: { s: GameState; cs: Choice[] }) {
  const d = useTrayDrag(), side = useJobsSide(); // D-1103 point 917: on a jobs view, a held unit's or a picked building's panel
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
    if (onBoard && a.thrall !== b.thrall) return a.thrall ? 1 : -1; // D-1103 point 1124: thralls after the mercs on the board (no damage penalty since point 1374)
    const ia = facts.rows.get(a.id)?.kind === 'idle', ib = facts.rows.get(b.id)?.kind === 'idle';
    if (ia !== ib) return ia ? -1 : 1; // D-1103 point 1098, the designer: "idle mercs should be at the top" (every sort)
    if (sort === 'level') return b.level - a.level || pw.get(b.id)! - pw.get(a.id)!;
    const sk = skillOf(sort);
    if (sk) return skillLv(b, sk) - skillLv(a, sk) || (b.skills[sk]?.star ?? 0) - (a.skills[sk]?.star ?? 0) || pw.get(b.id)! - pw.get(a.id)!;
    return (q ? (fit.get(b.id) ?? 0) - (fit.get(a.id) ?? 0) : 0) || pw.get(b.id)! - pw.get(a.id)!;
  });
  const squad = new Set(s.quest.plan.squad);
  const heldM = d.hold ? units.find(m => m.id === d.hold!.unit) : undefined;
  const benchOk = !!d.hold && d.plans?.get('bench')?.ok === true;
  const moving = heldM ? `Moving ${first(heldM)}: click a place (Esc)` : '';

  const sorts: { key: Sort; icon: string; label: string }[] = [
    { key: 'place', icon: '📍', label: 'Place' }, { key: 'power', icon: '⚔', label: q ? 'Fit' : 'Power' }, { key: 'level', icon: '⤒', label: 'Level' },
  ];
  const cs0 = skillOf(sort), cur = cs0 ? { key: sort, icon: SKILL_ICON[cs0] ?? '★', label: cs0 } : sorts.find(x => x.key === sort)!;
  const [menu, setMenu] = useState(false);
  const pickSort = (k: Sort): void => { setSort(k); setMenu(false); };
  useEffect(() => { // a click anywhere else, or Escape, closes the menu
    if (!menu) return;
    const close = (): void => setMenu(false), key = (e: KeyboardEvent): void => { if (e.key === 'Escape') setMenu(false); };
    window.addEventListener('click', close); window.addEventListener('keydown', key);
    return () => { window.removeEventListener('click', close); window.removeEventListener('keydown', key); };
  }, [menu]);
  const none = FILTERS.find(f => f.key === active)!.none;
  return (
    <aside className={`trayp${side ? ' jobs' : ''}${benchOk ? ' can' : ''}`} data-drop="bench" data-testid="tray" aria-label="Mercs"
      onClick={() => { if (d.hold) d.drop('bench'); }}>
      <TrayNote refused={d.refused} moving={moving} />
      {side ? <JobsSide s={s} /> : <>
      <div className="trayp-grid" data-testid="tray-cards">
        {list.length ? list.map(m => (
          <Card key={m.id} s={s} m={m} q={q} inSquad={squad.has(m.id)} sortKey={sort}
            f={{ row: facts.rows.get(m.id), ready: facts.ready.has(m.id), blocked: facts.blocked.get(m.id), leaving: facts.leaving.get(m.id),
              lv: undefined }} />
        )) : <span className="tray-none">✓ {none}</span>}
      </div>
      <div className="trayp-ctl" data-testid="tray-ctl">
        {shownFilters.map(f => <button key={f.key} type="button" className={`tray-b${active === f.key ? ' on' : ''}`} aria-pressed={active === f.key} data-testid={`tray-f-${f.key}`}
          aria-label={`${f.label}: ${units.filter(is[f.key]).length}`} {...tip([f.label, 'show only these'])}
          onClick={e => { e.stopPropagation(); setFilter(f.key); }}><span className={f.key === 'all' ? 'tray-all' : 'tray-ic'} aria-hidden="true">{f.icon}</span><b>{units.filter(is[f.key]).length}</b></button>)}
        <button type="button" className={`tray-b tray-sort${menu ? ' on' : ''}`} data-testid="tray-sort" aria-label={`Sort: ${cur.label}; open the sort menu`} aria-expanded={menu} {...tip(['Sort', `now ${cur.label}; click to pick a sort`])}
          onClick={e => { e.stopPropagation(); setMenu(x => !x); }}><span className="tray-ic" aria-hidden="true">{cur.icon}</span><span className="tray-sl">{cur.label}</span></button>
        {/* point 1591: the sort menu floats beside the panel (the tray keeps its size): Place, Power (Fit), Level, then every skill */}
        {menu && <div className="tray-sortm" data-testid="tray-sortm" role="menu" aria-label="Sort by" onClick={e => e.stopPropagation()} onKeyDown={e => { if (e.key === 'Escape') setMenu(false); }}>
          <div className="tray-sortm-row">{sorts.map(x => <button key={x.key} type="button" role="menuitemradio" aria-checked={sort === x.key} className={`tray-sortm-b wide${sort === x.key ? ' on' : ''}`} data-testid={`tray-sort-${x.key}`}
            onClick={() => pickSort(x.key)}><span aria-hidden="true">{x.icon}</span> {x.label}</button>)}</div>
          <div className="tray-sortm-grid">{ALL_SKILLS.map(k => { const key: Sort = `skill:${k}`; return <button key={k} type="button" role="menuitemradio" aria-checked={sort === key} aria-label={k}
            className={`tray-sortm-b${sort === key ? ' on' : ''}`} data-testid={`tray-sort-skill-${k}`} {...tip([k, 'sort by its level'])} onClick={() => pickSort(key)}><span aria-hidden="true">{SKILL_ICON[k] ?? '★'}</span></button>; })}</div>
        </div>}
      </div></>}
    </aside>
  );
}
