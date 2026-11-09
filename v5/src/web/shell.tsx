// The app frame: the top bar on every screen (D-0320: Week, Gold, Prestige, Morale, Terror, Level cap; the AI mode menu, D-0322),
// the save menu (export, import, back to the title), the start screen (new game with a seed, continue, import) and the toasts.

import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import type { Choice, GameEvent, GameState } from '../engine/types';
import { choices, findView, mainScreen, previewWeek, rationView, stockView, ticketNo, topBar, unitStar, type FindView, type GoodLine } from '../engine/index';
import type { GuiAi, AiMode } from '../ai/browser';
import { loadSave, type Prefs } from './App';
import { SoundControl } from './sound';
import { KIND_ICON, byId, goodIcon, r1 } from './look';
import { MaterialCard, RelicCard, signed } from './screens/parts';
import { focusStock } from './screens/Stock';
import type { ScreenProps } from './screens/props';
import { LeanChips, TicketLine, UnitIcons } from './icons';
import { Stars } from './ui';
import { AiLog } from './ai-log';


// ------------------------------------------------------------ the AI mode menu (v4's, D-0211, D-0275, D-0322)

const PICKS: { m: AiMode; label: string; missing: string }[] = [
  { m: 'off', label: 'Off', missing: '' },
  { m: 'luna', label: 'Luna (API)', missing: 'the AI proxy holds no OPENAI_API_KEY' },
  { m: 'sonnet', label: 'Sonnet', missing: 'the AI proxy found no claude CLI' },
  { m: 'haiku', label: 'Haiku', missing: 'the AI proxy found no claude CLI' },
  { m: 'codex-luna', label: 'Luna (Codex)', missing: 'the AI proxy found no codex CLI; install Codex and sign in with ChatGPT' },
  { m: 'codex-sol', label: 'Sol (Codex)', missing: 'the AI proxy found no codex CLI; install Codex and sign in with ChatGPT' },
];
export function AiMenu({ ai, busy, wide }: { ai: GuiAi; busy?: number; wide?: boolean }) {
  const can = (m: AiMode): boolean => m === 'off' || ai.available[m as Exclude<AiMode, 'off'>];
  const [log, setLog] = useState(false); // the AI log, as v4's (🧾 beside the ✍ choice)
  const closeLog = useCallback(() => setLog(false), []);
  const logBtn = <>
    <button type="button" className={`btn small ai-log-btn ${wide ? '' : 'bar'}`} title="AI log: every AI call's prompt and answer" onClick={() => setLog(true)}>🧾 AI log</button>
    {log && <AiLog ai={ai} onClose={closeLog} />}
  </>;
  if (wide) return (
    <div className="ai-row">
      <span className="uh">✍ AI text</span>
      <span className="seg" role="radiogroup" aria-label="AI text">
        {PICKS.map(p => <button key={p.m} type="button" role="radio" aria-checked={ai.mode === p.m} aria-pressed={ai.mode === p.m} disabled={!can(p.m)}
          title={can(p.m) ? p.label : `Unavailable: ${p.missing}`} onClick={() => ai.setMode(p.m)}>{p.label}</button>)}
      </span>
      {logBtn}
      <small className="note">{ai.any ? (ai.mode === 'off' ? 'Plain engine text only.' : 'The AI writes quests, runs and recruits; the plain text shows until it lands.') : 'No AI proxy (npm run gui starts it): plain engine text only.'}</small>
    </div>
  );
  return (<>
    <label className={`ai-menu ${ai.mode !== 'off' ? 'on' : ''}`} title={`AI text: ${ai.mode}${busy ? ` · writing ${busy}` : ''}`}>
      <span aria-hidden>✍</span>
      <select value={ai.mode} onChange={e => ai.setMode(e.target.value as AiMode)} aria-label="AI text">
        {PICKS.map(p => <option key={p.m} value={p.m} disabled={!can(p.m)}>{p.label}</option>)}
      </select>
      {busy ? <span className="ai-dots" /> : null}
    </label>
    {logBtn}
  </>);
}

// ------------------------------------------------------------ saves (localStorage, export / import)

export function exportSave(g: GameState): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(g)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = `airaider-v5-seed${g.seed}-week${g.week}.json`; a.click();
  URL.revokeObjectURL(url);
}
function readSave(file: File, ok: (g: GameState) => void, bad: (m: string) => void): void {
  void file.text().then(t => {
    try {
      const g = JSON.parse(t) as GameState;
      if (g?.v !== 5 || !g.roster || !g.quest) throw new Error('not a save');
      ok(g); // D-0449: no save migration (the designer: "ignore OLD SAVES")
    } catch { bad('That file is not an airaider v5 save.'); }
  });
}

// ------------------------------------------------------------ the top bar

export function TopBar({ s, ai, aiBusy, onTitle, onLoad, onPrestige }: { s: GameState; ai: GuiAi; aiBusy: number; onTitle: () => void; onLoad: (g: GameState) => void; onPrestige?: () => void }) {
  const b = topBar(s), p = b.prestige;
  const [menu, setMenu] = useState(false);
  const file = useRef<HTMLInputElement | null>(null);
  // the sticky resource panel sits just under the bar, whose height changes as it wraps (E-0123)
  const bar = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const set = (): void => document.documentElement.style.setProperty('--res-top', `${Math.ceil(el.getBoundingClientRect().height) + 10}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const stat = (k: string, v: string, title?: string, icon?: string) => <div className="stat" title={title}><span>{icon} {k}</span><b>{v}</b></div>;
  return (
    <header className="gamebar" ref={bar}>
      {stat('Week', String(b.week), `Week ${b.week} · ${s.phase}`, '📅')}
      {stat('Gold', String(b.gold), b.gold < 0 ? 'In debt: wages were paid into debt' : undefined, '🪙')}
      <button type="button" className="prestige-stat" onClick={onPrestige} disabled={!onPrestige} aria-label="Prestige sources" title={`See where Prestige comes from. Next goal: Prestige ${b.goal.at} (${b.goal.left} to go) pays ${b.goal.reward}.`}>
        {p ? stat('Prestige', `${p.held} · ${p.inUse} used`, undefined, '◆') : stat('Prestige', 'closed', 'Build the Library to open research and Prestige', '◆')}
      </button>
      {/* D-0426 item 4: the next rung and what it pays; when it is a small rung, the next big prize too */}
      <div className={`stat goal${b.goal.prize ? ' prize' : ''}`} data-testid="next-goal" title={`${b.goal.left} Prestige to go. Reaching a goal pays once; Prestige is held, not spent.${b.goal.next ? ` The next prize is at Prestige ${b.goal.next.at} (${b.goal.next.left} to go).` : ''}`}>
        <span>🎯 Next goal</span>
        <b>◆{b.goal.at}: {b.goal.reward}{b.goal.prize ? ' 🎁' : ''}</b>
        {b.goal.next && <small data-testid="next-prize">🎁 prize ◆{b.goal.next.at}: {b.goal.next.reward}</small>}
      </div>
      {stat('Morale', r1(b.morale), 'Average Morale of the mercs', '🙂')}
      {stat('Terror', b.terror == null ? '–' : r1(b.terror), b.terror == null ? 'No thralls' : 'Average Terror of the thralls', '⛓️')}
      {stat('Level cap', `Lv ${b.levelCap}`, 'The lowest level Morale supports', '⤒')}
      {stat('Season', `${b.calendar.season} · wk ${b.calendar.weekInYear}/${b.calendar.yearWeeks}`, `${b.calendar.label}. In winter no food is gathered (Farm, Pasture, Hunter's Lodge); food keeps, so stock it before (D-0426).`, b.calendar.halt ? '❄️' : '🌱')}
      {b.calendar.forecast && <div className={`stat forecast${b.calendar.halt ? ' now' : ''}`} title={b.calendar.forecast} data-testid="forecast"><span>{b.calendar.halt ? '❄️ Winter now' : '❄️ Forecast'}</span><b>{b.calendar.forecast}</b></div>}
      <div className="bar-end">
        <AiMenu ai={ai} busy={aiBusy} />
        <SoundControl />
        <div className="menuwrap">
          <button type="button" className="btn small" aria-expanded={menu} onClick={() => setMenu(m => !m)}>☰ Game</button>
          {menu && (
            <div className="menu" onClick={() => setMenu(false)}>
              <span className="note">Seed {s.seed} · saved after every step</span>
              <button type="button" className="btn small" onClick={() => exportSave(s)}>Export save</button>
              <button type="button" className="btn small" onClick={() => file.current?.click()}>Import save</button>
              <button type="button" className="btn small" onClick={onTitle}>New game / title</button>
            </div>
          )}
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) readSave(f, onLoad, m => alert(m)); e.target.value = ''; }} />
        </div>
      </div>
    </header>
  );
}

// ------------------------------------------------------------ D-0451, D-0452: the resource panel (E-0123 variant A)

const PANEL = 'airaider.v5.respanel'; // a per-viewer convenience: the details shown or hidden ('open' / 'closed')
const GROUPS = 'airaider.v5.goodsgroups'; // the same: each Goods group the player opened or closed, and whether it was short then
const cap = (g: string): string => g.charAt(0).toUpperCase() + g.slice(1);
const label = (need: string, goods: string[]): string => (need === 'Food' ? 'Food' : goods.length === 1 ? cap(goods[0]!) : need);
/**
 * A group's pick: opened or closed, stamped with whether the group was short when the player pressed it. The pick holds only while
 * that stays true, so a group closed while calm opens by itself (and its header goes red) once a good in it runs short, and a short
 * group the player closed falls back to collapsed once the short ends. Anything else stored (an older shape) reads as no pick.
 */
type GroupPick = { open: boolean; short: boolean };
const readGroups = (): Record<string, GroupPick> => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(GROUPS) ?? '{}');
    if (!v || typeof v !== 'object') return {};
    return Object.fromEntries(Object.entries(v as Record<string, unknown>).filter((e): e is [string, GroupPick] => {
      const x = e[1] as Partial<GroupPick> | null;
      return !!x && typeof x === 'object' && typeof x.open === 'boolean' && typeof x.short === 'boolean';
    }));
  } catch { return {}; }
};
const isStock = (c: Choice): boolean => c.cmd.t === 'open' && c.cmd.screen === 'stock';
/**
 * Where a row of the panel goes: the Stock screen lit on that good, through the choices listed now (the base's `stock`; from a base
 * sub-screen `back`, then the base's `stock`, as the Housing tile reaches Research). Null where the Stock is not a step away (the board,
 * a run, the reward and the report): the rows are plain there.
 */
function stockOpener(s: GameState, cs?: Choice[], act?: ScreenProps['act'], send?: ScreenProps['send']): ((good: string) => void) | null {
  if (!cs || !send || s.phase !== 'plan') return null;
  if (s.screen.name === 'stock') return focusStock;
  const direct = cs.find(isStock);
  if (direct) return good => { focusStock(good); send(direct); };
  const back = byId(cs, 'back');
  if (!back || !act || mainScreen(s) !== 'base') return null;
  return good => {
    const r = act(back.cmd), go = r && choices(r.state).find(isStock);
    if (go) { focusStock(good); send(go); }
  };
}
/**
 * The RimWorld-style resource list at the top left, always visible (E-0123): the five basic rations (rationView), then the Goods:
 * stockView's groups (Food, each maker building, Essences, Other), each a header with its total and an arrow that opens its goods in
 * place (every good held or in this week's forecast that is not a ration row's: count, this week's net and the weeks it lasts, red
 * when the engine says `low`). A group opens by itself while it or one of its goods is short, its header red even when closed; a group
 * the player opened or closed stays so (localStorage) until its short state changes. A row opens the Stock screen on its good. While planning each row shows this week's expected change
 * (previewWeek: made less used) and the weeks it lasts, red when out or within P.food.lowWeeks. The head shows or hides each row's
 * details (made, used, after, where it is made) on a second line. One fixed width whatever is open (the designer: "it shouldnt change
 * width"); a column beside the screen, never over it; under 700 px it sits above the screen.
 * The text UI prints the same reads: the header's Rations and Goods lines, the Stock screen's goods by group.
 */
export function ResourcePanel({ s, cs, act, send }: { s: GameState; cs?: Choice[]; act?: ScreenProps['act']; send?: ScreenProps['send'] }) {
  const [open, setOpen] = useState(() => { try { return localStorage.getItem(PANEL) === 'open'; } catch { return false; } });
  const toggle = (): void => setOpen(o => { try { localStorage.setItem(PANEL, o ? 'closed' : 'open'); } catch { /* storage off */ } return !o; });
  const [picked, setPicked] = useState(readGroups);
  const plan = s.phase === 'plan', expected = plan ? previewWeek(s) : null; // outside planning: the stock alone
  const rations = rationView(s, expected), view = stockView(s, expected);
  const toStock = stockOpener(s, cs, act, send);
  const change = (c: number, weeks: number | null, low: boolean, out: boolean) => !plan ? null
    : <span className={`rp-d${low ? ' low' : c > 1e-9 ? ' up' : ''}`}>{out && c <= 1e-9 ? 'OUT' : signed(c)}{weeks != null ? ` · ${weeks} wk` : ''}</span>;
  // the Goods: every group's goods less the ration rows' goods (shown once, above); a good no shown group holds goes under Other
  const inRations = new Set(rations.flatMap(r => r.goods)), grouped = new Set(view.groups.flatMap(g => g.goods.map(x => x.good)));
  const loose = view.goods.filter(x => !grouped.has(x.good) && !inRations.has(x.good));
  const groups = [...view.groups.map(g => ({ g, rows: g.goods.filter(x => !inRations.has(x.good)), rationGoods: g.goods.filter(x => inRations.has(x.good)).map(x => x.good) })),
    ...(loose.length ? [{ g: null, rows: loose, rationGoods: [] as string[] }] : [])];
  const setGroup = (name: string, on: boolean, short: boolean): void => setPicked(p => {
    const n = { ...p, [name]: { open: on, short } };
    try { localStorage.setItem(GROUPS, JSON.stringify(n)); } catch { /* storage off: the panel still works this session */ }
    return n;
  });
  const lines = new Map(view.goods.map(x => [x.good, x]));
  // the details (the head's toggle): a second line under a row, made, used and after this week and where it is made, in the same width
  const detail = (xs: GoodLine[]) => open && xs.length > 0 && <span className="rp-more">
    {plan ? `made ${r1(xs.reduce((a, x) => a + x.made, 0))} · used ${r1(xs.reduce((a, x) => a + x.used, 0))} · after ${r1(xs.reduce((a, x) => a + x.after, 0))} · ` : ''}{[...new Set(xs.map(x => x.madeAt))].join('; ')}
  </span>;
  const goodRow = (x: GoodLine) => {
    const out = x.low && x.stock <= 1e-9, tip = `${cap(x.good)} (tier ${x.tier || '?'}): ${r1(x.stock)} in stock${plan ? ` · made ${r1(x.made)}, used ${r1(x.used)}, after ${r1(x.after)} this week` : ''} · from ${x.madeAt}${out ? ' · OUT' : x.low ? ' · running out' : ''}${toStock ? ' · press for the Stock' : ''}`;
    const body = <><span className="rp-name">{goodIcon(x.good)} {cap(x.good)}</span><b className="rp-n">{r1(x.stock)}</b>{change(x.net, x.weeks, x.low, out)}{detail([x])}</>;
    return toStock
      ? <button key={x.good} type="button" className={`rp-row rp-good${x.low ? ' low' : ''}`} data-testid={`good-${x.good}`} title={tip} onClick={() => toStock(x.good)}>{body}</button>
      : <div key={x.good} className={`rp-row rp-good${x.low ? ' low' : ''}`} data-testid={`good-${x.good}`} title={tip}>{body}</div>;
  };
  // one width always (the designer: "it shouldnt change width"): the details and an open group stay inside the column
  return (
    <aside className={`respanel${open ? ' details' : ''}`} aria-label="Resources" data-testid="respanel">
      <button type="button" className="rp-head" aria-expanded={open} onClick={toggle} title={open ? 'Press to hide each good\'s made, used, after and where it is made' : 'Press to show each good\'s made, used, after and where it is made'}>
        <span>Rations{plan ? ' · this week' : ''}</span><span className="rp-all">{open ? 'details ▾' : 'details ▸'}</span>
      </button>
      <div className="rp-body">
        <div className="rp-rows">
          {rations.map(r => {
            const tip = `${r.need}: ${r.goods.join(', ') || 'none'} · each merc draws a ration a week (D-0451)${r.need === 'Medicine' ? ` · heals the wounded: ${r.out ? 'no, every Medicine good is out' : 'yes'}` : ''}${r.note ? ` · ${r.note}` : ''}${r.low ? ' · running out' : ''}`;
            const body = <><span className="rp-name">{goodIcon(r.goods[0] ?? '')} {label(r.need, r.goods)}</span><b className="rp-n">{r1(r.stock)}</b>{change(r.change, r.weeks, r.low, r.out)}
              {detail(r.goods.flatMap(g => lines.get(g) ?? []))}</>;
            const g = r.goods[0];
            return toStock && g
              ? <button key={r.need} type="button" className={`rp-row${r.low ? ' low' : ''}`} data-testid={`ration-${r.need}`} title={`${tip} · press for the Stock`} onClick={() => toStock(g)}>{body}</button>
              : <div key={r.need} className={`rp-row${r.low ? ' low' : ''}`} data-testid={`ration-${r.need}`} title={tip}>{body}</div>;
          })}
        </div>
        <div className="rp-goods" data-testid="goods">
          <div className="rp-sub">Goods</div>
          {groups.map(({ g, rows, rationGoods }) => {
            const name = g?.name ?? 'Other goods', low = (g?.low ?? false) || rows.some(x => x.low);
            const pick = picked[name], isOpen = pick && pick.short === low ? pick.open : low, can = rows.length + rationGoods.length > 0;
            const head = <><span className="rp-name"><span className="rp-arrow" aria-hidden>{can ? (isOpen ? '▾' : '▸') : ''}</span>{name}</span>
              {g ? <><b className="rp-n">{r1(g.total)}</b>{change(g.change, g.weeks, g.low, g.total <= 1e-9)}</> : null}</>;
            return (
              <div key={name} className={`rp-group${isOpen && can ? ' open' : ''}`} data-testid={`group-${name}`}>
                {can
                  ? <button type="button" className={`rp-row rp-ghead${low ? ' low' : ''}`} aria-expanded={isOpen} onClick={() => setGroup(name, !isOpen, low)}
                    title={`${name}: ${rows.length} good${rows.length === 1 ? '' : 's'}${rationGoods.length ? ` and ${rationGoods.join(', ')} (a ration, above)` : ''} · press to ${isOpen ? 'close' : 'open'}`}>{head}</button>
                  : <div className="rp-row rp-ghead" title={`${name}: nothing in stock`}>{head}</div>}
                {isOpen && can && <div className="rp-list">
                  {rows.map(goodRow)}
                  {rationGoods.length > 0 && <div className="rp-note">+ {rationGoods.map(cap).join(', ')} in Rations above</div>}
                </div>}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

// ------------------------------------------------------------ the start screen

export function StartScreen({ prefs, setPrefs, onBegin, onResume, ai }: { prefs: Prefs; setPrefs: Dispatch<SetStateAction<Prefs>>; onBegin: (seed: number) => void; onResume: (g: GameState) => void; ai: GuiAi }) {
  const saved = loadSave();
  const [msg, setMsg] = useState(''); // an imported file that is not a save
  const file = useRef<HTMLInputElement | null>(null);
  return (
    <div className="start">
      <div className="start-box">
        <h1 className="title">airaider</h1>
        <div className="subtitle">prototype v5 · a mercenary company, week by week</div>
        {saved?.v === 5 && (
          <button type="button" className="btn go huge" onClick={() => onResume(saved)}>
            Continue
            <small>Week {saved.week} · {saved.roster.mercs.length} mercs · {saved.gold} gold · seed {saved.seed}</small>
          </button>
        )}
        <div className="row center">
          <span className="uh">Seed</span>
          <input type="number" className="seed" value={prefs.seed} aria-label="Seed" onChange={e => setPrefs(p => ({ ...p, seed: Math.max(0, Math.floor(Number(e.target.value) || 0)) }))} />
          <button type="button" className="btn small" title="Random seed" onClick={() => setPrefs(p => ({ ...p, seed: Math.floor(Math.random() * 1e6) }))}>🎲</button>
          <button type="button" className={`btn ${saved ? '' : 'go'}`} onClick={() => onBegin(prefs.seed)}>New game</button>
        </div>
        <AiMenu ai={ai} wide />
        <div className="row center">
          {saved?.v === 5 && <button type="button" className="btn small" onClick={() => exportSave(saved)}>Export save</button>}
          <button type="button" className="btn small" onClick={() => file.current?.click()}>Import save</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) readSave(f, onResume, setMsg); }} />
        </div>
        {msg && <p className="note bad">{msg}</p>}
      </div>
    </div>
  );
}

// ------------------------------------------------------------ D-0426 item 4: a rare find's reveal moment

export type Find = Extract<GameEvent, { t: 'find' }>;
/**
 * The rare finds of the last steps (the engine's `find` events), each until the player closes it: the engine's headline, then the
 * thing as it stands now (findView: its name and line, which the AI may still be writing, and where it waits). In the page flow,
 * above the screen, so it never covers a button. The text UI prints the same events.
 */
/** A find drawn from itself (X2 review, D-0473: icons and star rows, not the text UI's lines): a ticket, a met or kept unit, a Material, a relic. */
function FindThing({ s, v }: { s: GameState; v: FindView }) {
  if (v.ticket) return <><TicketLine t={v.ticket} no={ticketNo(s, v.ticket.id)} kindIcon={KIND_ICON[v.ticket.kind] ?? '❔'} /><p className="note small">Lv {v.ticket.level}</p></>;
  if (v.unit) return (
    <>
      <span className="row"><b>{v.unit.name}</b> <Stars n={unitStar(v.unit)} /></span>
      <UnitIcons m={v.unit} />
      <span className="row"><span className="note small">Ticket leans:</span><LeanChips leans={v.unit.leans ?? []} /></span>
      {v.unit.backstory && <p className="note flav">{v.unit.backstory}</p>}
    </>
  );
  if (v.material) return <MaterialCard g={v.material} />;
  if (v.relic) return <RelicCard r={v.relic} s={s} />;
  return <><b>{v.name}</b>{v.lines.map((l, k) => <p key={k} className="note">{l}</p>)}</>;
}

export function FindBanner({ s, finds, onClose }: { s: GameState; finds: Find[]; onClose: (i: number) => void }) {
  if (!finds.length) return null;
  return (
    <div className="finds" aria-live="polite" data-testid="finds">
      {finds.slice(0, 3).map((f, i) => {
        const v = findView(s, f);
        return (
          <div key={`${f.ref}:${f.at}:${i}`} className={`find ${f.kind}`} role="status">
            <div className="find-icon" aria-hidden>{f.at === 'prize' ? '🎁' : KIND_ICON[f.kind] ?? '✨'}</div>
            <div className="find-body">
              <div className="find-head">{f.headline} <Stars n={f.star} /></div>
              {v ? <>
                <FindThing s={s} v={v} />
                <p className="find-where">{v.where}</p>
              </> : <p className="note">{f.detail}</p>}
            </div>
            <button type="button" className="btn small" onClick={() => onClose(i)}>Got it{finds.length > 1 ? ` (${finds.length - 1} more)` : ''}</button>
          </div>
        );
      })}
    </div>
  );
}

// ------------------------------------------------------------ toasts: the last step's events (the text UI prints them)

export interface Toast { id: number; text: string; bad: boolean }
export function Toasts({ list }: { list: Toast[] }) {
  return <div className="toasts" aria-live="polite">{list.map(t => <div key={t.id} className={`toast${t.bad ? ' bad' : ''}`}>{t.text}</div>)}</div>;
}
