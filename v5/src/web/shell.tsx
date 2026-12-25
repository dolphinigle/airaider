// The app frame (ui-language.md sections 3, 6 and 8; the designer: "the prestige/morale thing is very unclear"): the top bar as a
// game resource bar (the calendar medallion, gold, Prestige free on its gauge to the next rung, Morale with "▲N can level", Terror (its own block, D-1103 point 1082),
// and one ⚙ that opens the settings drawer: the AI writer (D-0322), the AI log, sound and the saves), the resource rail (the rations
// and the Goods, D-0483 and D-0484), the start screen, a rare find's card and the toasts made from the events' typed fields.

import { Fragment, useEffect, useRef, useState, type CSSProperties, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import type { Choice, GameDifficulty, GameEvent, GameState } from '../engine/types';
import { asSave } from './saves';
import { DIFFICULTIES, companyName, NEED_GLYPH, buildingGlyph, P, PENS, penCap, choices, controlView, controlAhead, figText, difficultyName, difficultyOf, lowerDifficulties, findView, nextThreat, goodsView, levelGate, levelSummary, mainScreen, manpowerView, manpowerWords, mpText, nextManpowerText, prestigeBar, previewMorale, previewWeek, rationView, stockView, ticketNo, topBar, unitStar, type CalendarView, type FindView, type GoodLine, type LevelSummary, type PrestigeBar } from '../engine/index';
import type { GuiAi, AiMode } from '../ai/browser';
import { loadSave, type Prefs } from './App';
import { NowPlaying, SoundControl } from './sound';
import { KIND_ICON, byId, cap, goodIcon, r1, unitById } from './look';
import { GoodIcon, useGoodCard } from './GoodIcon';
import { RelicCard } from './screens/parts';
import { focusStock } from './screens/Stock';
import type { ScreenProps } from './screens/props';
import { LeanChips, TicketLine, UnitIcons } from './icons';
import { Stars } from './ui';
import { AiLog } from './ai-log';
import { ART_WRITER_PICKS, DEFAULT_IMAGE_PICK, IMAGE_GEN_PICKS } from '../ai/imagegen';
import { artWriter, imageGenPref, onImageGenPref, setArtWriter, setImageGenPref } from './imagegen';
import { SaveSlots } from './SaveSlots';
import { CompanyField, CompanyName, randomCompany } from './CompanyName';
import { Badge, Chip, CountUp, Drawer, Gauge, IconBtn, Modal, MoraleArrow, Panel, PortraitCard, num, pushToast, signed, tip, useNarrow, type Tone } from './kit';
import './shell.css';

// ------------------------------------------------------------ the AI writer (v4's menu, D-0211, D-0275, D-0322), inside a drawer

const PICKS: { m: AiMode; label: string; missing: string }[] = [
  { m: 'off', label: 'Off', missing: '' },
  { m: 'luna', label: 'Luna (API)', missing: 'the AI proxy holds no OPENAI_API_KEY' },
  { m: 'sonnet', label: 'Sonnet', missing: 'the AI proxy found no claude CLI' },
  { m: 'haiku', label: 'Haiku', missing: 'the AI proxy found no claude CLI' },
  { m: 'codex-luna', label: 'Luna (Codex)', missing: 'the AI proxy found no codex CLI; install Codex and sign in with ChatGPT' },
  { m: 'codex-sol', label: 'Sol (Codex)', missing: 'the AI proxy found no codex CLI; install Codex and sign in with ChatGPT' },
];
/** D-1103 point 1559 (the designer: "image generator ai should be changeable ... grok (both image gens, the cheaper and the standard ones) and
 *  resolution ... gpt low, gpt medium, gpt hight. default at gpt medium"): the unit art redraw's image AI (point 1569: GPT only). */
export function ImageMenu({ ai }: { ai: GuiAi }) {
  const [p, setP] = useState(imageGenPref), [w, setW] = useState(artWriter);
  useEffect(() => onImageGenPref(() => { setP(imageGenPref()); setW(artWriter()); }), []);
  // point 1560: the look and pose writer (the claude CLI also reads the art, so it is always there when the redraw runs)
  const canW = (id: string): boolean => (id === 'grok' ? ai.available.grok : id === 'grok-sub' ? ai.available['grok-sub'] : id === 'opus' || id === 'sonnet' || id === 'haiku' ? ai.available.sonnet : id === 'codex-luna' || id === 'codex-sol' ? ai.available['codex-luna'] : true);
  const set = (x: typeof p): void => setImageGenPref(x);

  return (
    <Panel icon="🎨" title="Art AI" testid="image-ai">
      <span className="note">Pictures drawn by GPT Image Sunburst</span>
      <span className="seg sh-seg" role="radiogroup" aria-label="Image AI">
        {IMAGE_GEN_PICKS.map(x => <button key={x.id} type="button" role="radio" aria-checked={p.pick === x.id} aria-pressed={p.pick === x.id} data-pick={x.id}
          {...tip([x.label, x.id === DEFAULT_IMAGE_PICK ? 'Sunburst, OpenAI key, default' : 'Sunburst, OpenAI key'], { named: true })} onClick={() => set({ ...p, pick: x.id })}>{x.label}</button>)}
      </span>
      <span className="note">Look and poses written by</span>
      <span className="seg sh-seg" role="radiogroup" aria-label="Look and pose writer" data-testid="art-writer">
        {ART_WRITER_PICKS.map(x => <button key={x.id} type="button" role="radio" aria-checked={w === x.id} aria-pressed={w === x.id} disabled={!canW(x.id)} data-writer={x.id}
          {...tip([x.label, x.note, !canW(x.id) && 'Unavailable on this AI proxy'], { named: true })} onClick={() => setArtWriter(x.id)}>{x.label}</button>)}
      </span>
      <p className="note">Both are for redrawing a unit's art.</p>
    </Panel>
  );
}
/** The AI writer's picks, the 🧾 AI log (as v4's) and, with no proxy, one ⚠ line. Rendered inside the ⚙ drawer and the start
 * screen's Options drawer. */
export function AiMenu({ ai, busy }: { ai: GuiAi; busy?: number }) {
  const can = (m: AiMode): boolean => m === 'off' || ai.available[m as Exclude<AiMode, 'off'>];
  const [log, setLog] = useState(false);
  return (
    <Panel icon="✍" title="AI writer" right={busy ? <span className="sh-busy" {...tip(['Writing', `${busy} waiting`])}>✍<span className="ai-dots" /></span> : undefined}>
      <span className="seg sh-seg" role="radiogroup" aria-label="AI text">
        {PICKS.map(p => <button key={p.m} type="button" role="radio" aria-checked={ai.mode === p.m} aria-pressed={ai.mode === p.m} disabled={!can(p.m)}
          {...tip([p.label, !can(p.m) && `Unavailable: ${p.missing}`], { named: true })} onClick={() => ai.setMode(p.m)}>{p.label}</button>)}
      </span>
      {!ai.any && <p className="sh-warn" data-testid="no-proxy">⚠ No AI proxy: plain text only</p>}
      <span><button type="button" className="btn small ai-log-btn" {...tip(['AI log', "every AI call's prompt and answer"], { named: true })} onClick={() => setLog(true)}>🧾 AI log</button></span>
      {log && <AiLog ai={ai} onClose={() => setLog(false)} />}
    </Panel>
  );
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
      const g = asSave(JSON.parse(t));
      if (!g) throw new Error('not a save');
      ok(g);
    } catch { bad('That file is not a save of this version of airaider.'); }
  });
}
/** A hidden file input and the button that opens it. */
function ImportBtn({ onLoad, bad }: { onLoad: (g: GameState) => void; bad: (m: string) => void }) {
  const file = useRef<HTMLInputElement | null>(null);
  return <>
    <button type="button" className="btn small" onClick={() => file.current?.click()}>📂 Import save</button>
    <input ref={file} type="file" accept="application/json,.json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) readSave(f, onLoad, bad); e.target.value = ''; }} />
  </>;
}

// ------------------------------------------------------------ the top bar

const SEASON_ICON: Record<string, string> = { Spring: '🌱', Summer: '☀️', Autumn: '🍂', Winter: '❄️' };

/** The calendar medallion: the week number and the season's glyph, the year's weeks as pips (the coming winter's in blue while the
 * forecast names it); the label and the forecast sentence in the tip. */
function Calendar({ week, c, threat }: { week: number; c: CalendarView; threat: string | null }) {
  const n = c.next;
  // a year pip is a winter week when its game week (or the same week next year) falls in the halt now or the next one
  const winter = (i: number): boolean => !!n && [week + i - c.weekInYear, week + i - c.weekInYear + c.yearWeeks].some(w => w >= n.from && w <= n.to);
  let first = true;
  return (
    <div className={`tb-cal${c.forecast || threat ? ' near' : ''}${c.halt ? ' now' : ''}`} data-testid="calendar" tabIndex={0} {...tip([`Week ${week} · ${c.short}`, c.label, threat ? `Next threat: ${threat}` : null, c.forecast])}>
      <span className="tb-med"><b>{week}</b><span className="tb-sea" aria-hidden="true" data-glyph={SEASON_ICON[c.season] ?? (c.halt ? '❄️' : '🌱')} /></span>
      <span className="tb-date">{c.short}{threat ? <span className="tb-threat">⚠ {threat}</span> : null}</span>{/* D-1103 point 1592: the threat on its own wrapped lines */}
      <span className="tb-pips" aria-hidden="true">
        {Array.from({ length: c.yearWeeks }, (_, k) => {
          const i = k + 1, w = winter(i), flag = w && first;
          if (w) first = false;
          return <span key={i} className={`tb-pip${i < c.weekInYear ? ' past' : ''}${i === c.weekInYear ? ' on' : ''}${w ? ' w' : ''}${flag ? ' flag' : ''}`} />;
        })}
      </span>
    </div>
  );
}

/** The Prestige headline: ◆ free big, a gauge (in use hatched, free bright) with the projected held as a ghost and a 🎁 tick at the
 * next rung; before the Library, ◆ and the first rung's prize. It opens the Prestige screen (its listed choice). */
function PrestigeBlock({ pb, live, onPrestige }: { pb: PrestigeBar; live: boolean; onPrestige?: () => void }) {
  // the projection only while the week is still ahead (planning, or the run's departure snapshot); on the Reward and the Report
  // the week has resolved, so a projection would add a phantom second week (the rail shows the stock alone there too)
  const g = pb.next, projected = live ? pb.projected : pb.held, d = projected - pb.held;
  const short = pb.open && pb.free < 0; // held below in use: the newest entries run dimmed (D-0292, D-0308)
  const max = Math.max(g.at, projected, pb.held, pb.open ? pb.inUse : 0, 1) * 1.15; // display scale: the rung's tick stands inside the bar
  const lines = [
    `Prestige tier ${pb.tier.n}, ${pb.tier.name}: quests and their foes are Lv ${pb.tier.n}`,
    pb.tier.next,
    pb.open ? `held ${num(pb.held)} · in use ${num(pb.inUse)} · free ${num(pb.free)}` : `held ${num(pb.held)} · the Library puts it to use`,
    live && `after this week ${num(pb.held)} → ${num(projected)}`,
    ...(live ? pb.dims : []).map(x => `${x.label} at ${Math.round(x.eff * 100)}%`),
    `At ◆${g.at}: ${g.reward}${g.prize ? ' 🎁' : ''}, ${manpowerWords(g.manpower)} (to ${mpText(g.limit)})`,
    g.next && `🎁 prize ◆${g.next.at}: ${g.next.reward}`,
    `Grace ${pb.grace.left} of ${pb.grace.weeks} weeks: a Prestige-short week spends one, and nothing dims and no manpower falls that week; one week back every ${P.prestige.grace.refillWeeks} weeks`,
    live && pb.grace.coming,
  ];
  const coming = live ? pb.grace.coming : null; // D-1103 point 612: this week as planned is Prestige-short
  const body = <>
    <span className="tb-pnum">
      {/* D-1103 point 1622 (the designer: "the prestige tier should be displayed at the top", "numbers is better ... since it also refelcts enemy level") */}
      <b className="tb-tier" data-testid="prestige-tier" aria-label={`Prestige tier ${pb.tier.n}`}><span>{pb.tier.n}</span></b>
      <span className="tb-ic" aria-hidden="true">◆</span>
      {pb.open
        ? <><b className={`tb-big${short ? ' neg' : ''}`}><CountUp n={pb.free} /></b><span className="tb-word">{short ? 'short' : 'free'}</span></>
        : <span className="tb-first">🎁 {g.reward}</span>}
      {Math.abs(d) >= 0.05 && <span className={`k-d ${d > 0 ? 'up' : 'down'}`}>{signed(d)}</span>}
      {/* D-1103 point 1413 (the designer: "optimize the top bar. it should fit"): the grace pool as a short chip, "🛡 2/3", red with
          "short!" when this week as planned is Prestige-short; the sentence in the block's tip */}
      <span className={`tb-grace${coming ? ' neg' : ''}`} data-testid="grace" aria-label={`grace ${pb.grace.left} of ${pb.grace.weeks}${coming ? `, ${pb.grace.coming}` : ''}`}>🛡{pb.grace.left}/{pb.grace.weeks}{coming ? <b> short!</b> : null}</span>
    </span>
    <Gauge size="sm" tone="prestige" onDark value={pb.held} max={max} ghost={live ? projected : undefined} target={{ at: g.at, icon: '🎁' }}
      segments={pb.open ? [{ n: Math.min(pb.inUse, pb.held), hatch: true }, { n: Math.max(0, pb.free) }, { n: Math.max(0, -pb.free), hatch: true, tone: 'bad' }] : undefined} />
  </>;
  return onPrestige
    ? <button type="button" className="tb-block tb-pres" data-testid="prestige" onClick={onPrestige} {...tip(lines)}>{body}</button>
    : <div className="tb-block tb-pres" data-testid="prestige" tabIndex={0} {...tip(lines)}>{body}</div>;
}

/** Morale: the mercs' mean with this week's projection as the gauge's ghost, and "▲N can level" (the tip: who, and for the blocked
 * the Morale each needs). The lowest level cap is one tip line. D-0591: it opens the Needs screen (its breakdown), as Prestige's opens
 * the Prestige screen. */
function MoraleBlock({ s, live, mean, levelCap, capOf, lv, onMorale }: { s: GameState; live: boolean; mean: number; levelCap: number; capOf: string[]; lv: LevelSummary; onMorale?: () => void }) {
  const ms = s.roster.mercs, pm: Record<string, number> = live ? previewMorale(s) : {}; // live: as PrestigeBlock
  // display only: the mean of the engine's per-merc projection (previewMorale), as topBar takes the mean of the Morale now
  const proj = ms.length ? Math.round(ms.reduce((a, m) => a + (pm[m.id] ?? m.morale), 0) / ms.length * 10) / 10 : 0;
  const needs = ms.map(m => levelGate(s, m).need ?? 0);
  const max = Math.max(1, mean, proj, ...needs) * 1.1;
  const name = (id: string): string => unitById(s, id)?.name ?? id;
  const ready = lv.ready.length; // D-1103 point 1082: the mercs' only (the TerrorBlock counts the thralls)
  const lvTip = [
    `${ready} can level up`,
    ...lv.ready.map(id => `⤒ ${name(id)}`),
    ...lv.blocked.map(b => `${name(b.id)}: 🙂 ${num(b.morale)} → needs ${num(b.need)}`),
  ];
  const lines = ['Morale', "the mercs' mean", live && `after this week ${num(mean)} → ${num(proj)}`, capOf.length ? `lowest level cap Lv ${levelCap} (${capOf.join(', ')})` : `every merc's level cap Lv ${levelCap}`,
    ...lv.blocked.map(b => `${name(b.id)}: 🙂 ${num(b.morale)} → needs ${num(b.need)}`), onMorale && 'Press: where it comes from'];
  // the "can level" chip keeps its own tip; inside the button it is not a second focus stop
  const body = <>
    <span className="tb-pnum">
      <span className="tb-mval"><span className="tb-ic" aria-hidden="true">🙂</span><b className="tb-mid">{live ? <MoraleArrow now={mean} after={proj} /> : num(mean)}</b></span>
      {ready > 0 && <span className="tb-lvl" data-testid="can-level" tabIndex={onMorale ? undefined : 0} {...tip(lvTip)}><span className="tb-lg-wide">▲</span><span className="tb-lg-phone" aria-hidden="true">⤒</span>{ready}<span className="tb-word tb-lw"> can level</span></span>}
    </span>
    <Gauge size="sm" tone="morale" onDark value={mean} max={max} ghost={live ? proj : undefined} />
  </>;
  return onMorale
    ? <button type="button" className="tb-block tb-mor" data-testid="morale" onClick={onMorale} {...tip(lines)}>{body}</button>
    : <div className="tb-block tb-mor" data-testid="morale" tabIndex={0} {...tip(lines)}>{body}</div>;
}

/** D-1103 point 1082 (the designer: "morale and terror sould be ... displayed at the top separtely"): the thralls' mean Terror with this
 *  week's projection, as MoraleBlock: its gauge's tick the highest Terror a thrall's next level needs, "▲N can level" for the thralls;
 *  shown once the company holds a thrall; a press opens the Terror screen. */
function TerrorBlock({ s, live, lv, onTerror }: { s: GameState; live: boolean; lv: LevelSummary; onTerror?: () => void }) {
  const ts = s.roster.thralls, pm: Record<string, number> = live ? previewMorale(s) : {};
  const avg = (xs: number[]): number => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length * 10) / 10;
  const mean = avg(ts.map(m => m.morale)), proj = avg(ts.map(m => pm[m.id] ?? m.morale));
  const needs = ts.map(m => levelGate(s, m).need ?? 0), top = Math.max(0, ...needs);
  const max = Math.max(1, mean, proj, top) * 1.1;
  const name = (id: string): string => unitById(s, id)?.name ?? id;
  const ready = lv.ready.length;
  const lvTip = [`${ready} can level up`, ...lv.ready.map(id => `⤒ ${name(id)}`), ...lv.blocked.map(b => `${name(b.id)}: ⛓ ${num(b.morale)} → needs ${num(b.need)}`)];
  const lines = ['Terror', "the thralls' mean", live && `after this week ${num(mean)} → ${num(proj)}`, top > 0 ? `the highest next level needs ${num(top)}` : null,
    ...lv.blocked.map(b => `${name(b.id)}: ⛓ ${num(b.morale)} → needs ${num(b.need)}`), onTerror && 'Press: where it comes from'];
  const body = <>
    <span className="tb-pnum">
      <span className="tb-mval"><span className="tb-ic" aria-hidden="true">⛓</span><b className="tb-mid">{live ? <MoraleArrow now={mean} after={proj} /> : num(mean)}</b></span>
      {ready > 0 && <span className="tb-lvl" data-testid="terror-can-level" tabIndex={onTerror ? undefined : 0} {...tip(lvTip)}><span className="tb-lg-wide">▲</span><span className="tb-lg-phone" aria-hidden="true">⤒</span>{ready}<span className="tb-word tb-lw"> can level</span></span>}
    </span>
    <Gauge size="sm" tone="terror" onDark value={mean} max={max} ghost={live ? proj : undefined} />
  </>;
  return onTerror
    ? <button type="button" className="tb-block tb-mor tb-ter" data-testid="terror" onClick={onTerror} {...tip(lines)}>{body}</button>
    : <div className="tb-block tb-mor tb-ter" data-testid="terror" tabIndex={0} {...tip(lines)}>{body}</div>;
}

/** D-0813, D-0815: manpower used against the overall limit (mercs + 0.5 a thrall, D-0843), the two numbers on the bar with the breakdown
 *  under them. D-1103 point 1031: over the limit the block turns red and the breakdown's line says who idles ("2 must idle"). The tip adds
 *  what raises the limit (the next Prestige rung). */
function ManpowerBlock({ s, onManpower }: { s: GameState; onManpower?: () => void }) {
  const v = manpowerView(s), n = v.next;
  const lines = ['Manpower', `${mpText(v.used)} used of ${mpText(v.limit)}: ${v.breakdown}`,
    n ? `${nextManpowerText(n)}: ${n.rungs === 1 ? 'the next Prestige rung' : `${n.rungs} Prestige rungs away`}, ${num(n.left)} Prestige to go` : 'no Prestige rung left adds manpower', 'captives in the pens take none',
    `${mpText(v.working)} at work: only ${mpText(v.limit)} can work`,
    v.cost ? `over by ${mpText(v.over)}: the rest idle` : v.full ? 'at the limit: a hire would idle' : null,
    onManpower && 'Press: the Prestige ladder'];
  const body = <>
    <span className="tb-pnum"><span className="tb-ic" aria-hidden="true">👥</span><b className="tb-mid">{mpText(v.used)}</b><span className="tb-word">/ {mpText(v.limit)} manpower{v.cost ? ':' : ''}</span></span>
    {v.cost
      ? <span className="tb-mpsub tb-mpover" data-testid="manpower-over">{v.cost}</span>
      : <span className="tb-mpsub" data-testid="manpower-breakdown">{v.mercs} mercs · {v.thralls} thralls ×{mpText(v.share)}</span>}
  </>;
  return onManpower
    ? <button type="button" className={`tb-block tb-man${v.cost ? ' over' : ''}`} data-testid="manpower" onClick={onManpower} {...tip(lines)}>{body}</button>
    : <div className={`tb-block tb-man${v.cost ? ' over' : ''}`} data-testid="manpower" tabIndex={0} {...tip(lines)}>{body}</div>;
}

/** D-1244 (D-1103 point 1056: "pls display control at the top bar once you start having thralls"): Control against the thralls' Defiance
 *  (D-1063), shown once the company holds a thrall; red when Control is short (every thrall's Terror falls in proportion). */
function ControlChip({ s }: { s: GameState }) {
  // D-1103 point 1592 (the designer: "the defiance/control projection should be removed"; undoes point 1529's "→ next week" on the chip):
  // today's pair only; next week's stays in the tip
  const c = controlView(s), a = controlAhead(s), short = c.share < 1 - 1e-9;
  const now = `${figText(c.control)} / ${figText(c.defiance)}`;
  return <span data-testid="control"><Chip icon="🔗" n={now} tone="terror" short={short}
    tip={['Control / Defiance', c.text, a && `after this week: Control ${figText(a.control)} / Defiance ${figText(a.defiance)}${a.defiance > 0 ? ` (Terror at ${Math.round(a.share * 100)}%)` : ''}`, `the ${c.masters} Thrall master${c.masters === 1 ? '' : 's'} against the ${c.thralls} thrall${c.thralls === 1 ? '\'s' : 's\''} Defiance (it grows with their level)`, short ? "short: every thrall's Terror falls in proportion" : 'held: the thralls\' Terror counts in full']} /></span>;
}

/** D-1103 point 1063 (the designer: "add a shortcut for captive list in ttop bar"): captives held / pens, shown once the Prison's pens
 *  stand or a captive is held; a click opens the Pens list. */
function CaptivesChip({ s, onPens }: { s: GameState; onPens?: () => void }) {
  const n = s.roster.pens?.length ?? 0, cap = penCap(s), lines = ['Captives', `${n} held in ${cap} pens (${PENS})`, onPens ? 'click: the captive list' : null];
  return <span data-testid="captives-chip"><Chip icon="⛓" n={`${n}/${cap}`} text="captives" short={n > cap} tip={lines} onClick={onPens} /></span>;
}

export function TopBar({ s, ai, aiBusy, onTitle, onLoad, onPrestige, onMorale, onTerror, onManpower, onPens, onLast, week, lower, send }: { s: GameState; ai: GuiAi; aiBusy: number; onTitle: () => void; onLoad: (g: GameState) => void; lower?: Choice[]; send?: (c: Choice) => void; onPrestige?: () => void; onMorale?: () => void; onTerror?: () => void; onManpower?: () => void; onPens?: () => void; onLast?: () => void; week?: ReactNode }) {
  const b = topBar(s), pb = prestigeBar(s), all = levelSummary(s), live = s.phase === 'plan' || s.phase === 'run';
  // D-1103 point 1082: the level counts split, the mercs' on Morale, the thralls' on Terror
  const thrall = new Set(s.roster.thralls.map(m => m.id)), part = (on: boolean): LevelSummary => ({ ready: all.ready.filter(id => thrall.has(id) === on), blocked: all.blocked.filter(x => thrall.has(x.id) === on) });
  const lv = part(false), tlv = part(true);
  const [menu, setMenu] = useState(false);
  // the sticky resource rail sits just under the bar (E-0123)
  const bar = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const set = (): void => document.documentElement.style.setProperty('--res-top', `${Math.ceil(el.getBoundingClientRect().height) + 8}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const close = (): void => setMenu(false);
  return (
    <header className={`gamebar on-dark${s.roster.thralls.length ? ' crowded' : ''}`} ref={bar} data-testid="topbar">
      <Calendar week={b.week} c={b.calendar} threat={nextThreat(s)} />{/* D-1126 (point 469): the date and the next threat */}
      <Chip icon="🪙" n={b.gold} tone="gold" short={b.gold < 0} tip={['Gold', b.gold < 0 ? 'In debt: wages were paid into debt' : null]} />
      <PrestigeBlock pb={pb} live={live} onPrestige={onPrestige} />
      <MoraleBlock s={s} live={live} mean={b.morale} levelCap={b.levelCap} capOf={b.levelCapOf} lv={lv} onMorale={onMorale} />
      <ManpowerBlock s={s} onManpower={onManpower} />
      {s.roster.thralls.length > 0 && <TerrorBlock s={s} live={live} lv={tlv} onTerror={onTerror} />}
      {s.roster.thralls.length > 0 && <ControlChip s={s} />}
      {(s.base.buildings[PENS] || (s.roster.pens?.length ?? 0) > 0) && <CaptivesChip s={s} onPens={onPens} />}
      <NowPlaying location="bar" />
      <span className="tb-end">
        {aiBusy > 0 && ai.mode !== 'off' && <span className="sh-busy" {...tip(['AI writing', `${aiBusy} waiting`])}>✍<span className="ai-dots" /></span>}
        {week /* D-0700: the week's warning chips and End week (the designer: "the END WEEK should be at the TOP BAR") */}
        <span data-testid="settings-btn"><IconBtn icon="⚙" kind="on-dark" tip={['Settings', 'AI writer, AI log, sound, saves']} onClick={() => setMenu(true)} /></span>
      </span>
      <Drawer open={menu} onClose={close} title="Settings" icon="⚙" testid="settings">
        {onLast && <Panel icon="📜" title="Last week"><button type="button" className="btn small" data-testid="menu-last-report" onClick={() => { close(); onLast(); }}>📜 Reread the week {s.report?.week ?? ''} report</button></Panel>}{/* D-1103 point 1299: the last report, top of the menu */}
        <Panel icon="🏰" title="Company"><CompanyName s={s} send={send} /></Panel>
        <AiMenu ai={ai} busy={ai.mode !== 'off' ? aiBusy : 0} />
        <ImageMenu ai={ai} />
        <Panel icon="🔊" title="Sound"><SoundControl /></Panel>
        <DifficultyPanel s={s} lower={lower ?? []} send={c => { close(); send?.(c); }} />
        <Panel icon="💾" title="Save slots" testid="slots-panel"><SaveSlots game={s} onLoad={g => { close(); onLoad(g); }} /></Panel>
        <Panel icon="💾" title="Game" right={<span className="sh-note" {...tip(['Seed', 'autosaved after every step'])}>🌱 {s.seed}</span>}>
          <span className="row">
            <button type="button" className="btn small" onClick={() => exportSave(s)}>💾 Export save</button>
            <ImportBtn onLoad={g => { close(); onLoad(g); }} bad={m => alert(m)} />
            <button type="button" className="btn small" onClick={() => { close(); onTitle(); }}>🏠 Title screen</button>
          </span>
        </Panel>
      </Drawer>
    </header>
  );
}

// ------------------------------------------------------------ D-0451, D-0452, D-0483, D-0484: the resource rail (E-0123 variant A)

const GROUPS = 'airaider.v5.goodsgroups'; // a per-viewer convenience: each Goods group the player opened or closed, and whether it was short then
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
 * Where a row of the rail goes: the Stock screen lit on that good, through the choices listed now (the base's `stock`; from a base
 * sub-screen `back`, then the base's `stock`, as the Housing tile reaches Research). Null where the Stock is not a step away (the board,
 * the reward and the report): the rows are plain there.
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

/** A press target or a plain row (where the Stock is not a step away). */
function Row({ press, className, testid, lines, children }: { press?: (() => void) | null; className: string; testid: string; lines: (string | false | null | undefined)[]; children: ReactNode }) {
  return press
    ? <button type="button" className={className} data-testid={testid} onClick={press} {...tip(lines)}>{children}</button>
    : <div className={className} data-testid={testid} tabIndex={0} {...tip(lines)}>{children}</div>;
}
/** D-1103 point 1609 (the designer: "the goods bar info is clipped whten the numbers are big"): 100 and more whole, 10,000 and more in
 *  thousands (12k), no comma: every number fits its column; the tips keep the tenth. */
const barNum = (x: number): string => { const a = Math.abs(x); return a >= 9999.5 ? `${Math.round(x / 1000)}k` : a >= 99.95 ? String(Math.round(x)) : r1(x); };
/** This week's change in its own fixed column (▲1.3, ▼0.5); an empty cell when flat, so every row's columns line up (D-1103 point 1072). */
const Change = ({ c }: { c: number }) => (Math.abs(c) < 0.05 ? <span className="rp-d" aria-hidden="true" /> : <span className={`rp-d ${c > 0 ? 'up' : 'down'}`}>{c > 0 ? '▲' : '▼'}{barNum(Math.abs(c))}</span>);
/** D-1103 point 1065 (the designer: "instead of 1w, just mark those that are SHORTAGE" / "OUT and SHORTAGE are different"; then "too
 *  distracting as big texts. just use icons/symbols that you can hvoer"): ⛔ out (none held), ⚠ shortage (some held, not enough for this
 *  week), each named in its own tip; an empty cell otherwise (the weeks left stay in the row's tip). */
const Mark = ({ out, short, what }: { out: boolean; short: boolean; what?: string }) => (out
  ? <span className="rp-mark out" data-testid="rp-out" role="img" aria-label="Out" {...tip(['Out', what ?? 'none in stock'])}>⛔</span>
  : short ? <span className="rp-mark short" data-testid="rp-short" role="img" aria-label="Shortage" {...tip(['Shortage', what ?? 'some in stock, not enough for this week'])}>⚠</span>
  : <span className="rp-mark" aria-hidden="true" />);
/** D-1103 point 1105 (FT-076 (1), the designer: "remove the names, just icons should do"): a goods group's icon, its building's glyph
 *  (the group is named after the building that makes its goods), Food, Essences and Other their own; the name stays in the tip. */
/** D-1103 point 1111 (the designer: "use colors or something to make clear if goods are under production building"): each group's band
 *  colour, in turn down the bar so neighbours differ. */
const GROUP_TINT = ['#d08a2c', '#3f86d0', '#4fa65a', '#7f68d6', '#d0544a', '#2fa3a0', '#c4a23a'];
const groupGlyph = (name: string): string => (name === 'Food' ? NEED_GLYPH.Food ?? '🍞' : name === 'Essences' ? '✨' : name === 'Other' ? '📦' : buildingGlyph(name) || '📦');
const weekLine = (plan: boolean, c: number, w: number | null): (string | false)[] => [plan && `this week ${Math.abs(c) < 0.05 ? '0' : signed(c)}`, w != null && `lasts ${w} wk`];
/** A row's state class: out (none held, red), short (some held, not enough this week, amber); low and ne stay for the reads and tests. */
const stateCls = (out: boolean, short: boolean, low: boolean, ne: boolean): string => `${out ? ' out' : short ? ' short' : ''}${low ? ' low' : ''}${ne ? ' ne' : ''}`;

/**
 * The RimWorld-style resource list (E-0123), always visible while planning: the five basic rations (rationView: icon, stock, this week's
 * change, the weeks left only when low, OUT only for a real shortage), the ▸ that opens every good's made, used, after and where it is
 * made in a drawer, then the Goods: goodsView's groups, each a header with its own goods' total and change and an arrow that opens it
 * in place to its goods. D-1103 point 1072 (the designer: "its VERY MESSY esp when lots of shorategs are going on" / "pls fix it
 * properly"): one column, one line a row, every row the same fixed columns (icon, name, stock, change, ⛔/⚠, the ration's ▸), the state
 * by the number's colour and the mark, no tinted rows and no separate "Short this week" list; a closed group or ration shows only its
 * out or short goods under its header (D-0484's "a short good shows without a press", without spilling the whole list); a group the
 * player opened stays open (localStorage). A row opens the Stock screen on its good. One fixed width whatever is open. Under 700px it is
 * one ration strip above the screen, the Goods behind 📦 in a drawer.
 * The text UI prints the same reads: the header's Rations and Goods lines, the Stock screen's goods by group.
 */
export function ResourcePanel({ s, cs, act, send }: { s: GameState; cs?: Choice[]; act?: ScreenProps['act']; send?: ScreenProps['send'] }) {
  const narrow = useNarrow();
  const [table, setTable] = useState(false);
  const [goodsOpen, setGoodsOpen] = useState(false);
  const [picked, setPicked] = useState(readGroups);
  const plan = s.phase === 'plan', expected = plan ? previewWeek(s) : null; // outside planning: the stock alone
  const rations = rationView(s, expected), view = stockView(s, expected), groups = goodsView(s, expected, !narrow); // point 1105: the wide bar groups every good by its maker; the phone strip keeps the rations
  const opener = stockOpener(s, cs, act, send);
  const toStock = opener && ((good: string) => { setGoodsOpen(false); opener(good); });
  // D-1103 point 1419: a good's row opens its card (what makes it, what uses it, its week); the card's Stock ▸ goes on to the Stock
  const card = useGoodCard(), toCard = card ? (good: string) => card.openGood(good, toStock) : toStock;
  const setGroup = (name: string, on: boolean, short: boolean): void => setPicked(p => {
    const n = { ...p, [name]: { open: on, short } };
    try { localStorage.setItem(GROUPS, JSON.stringify(n)); } catch { /* storage off: the rail still works this session */ }
    return n;
  });

  const line = new Map(view.goods.map(x => [x.good, x]));
  // A good as a line: icon, name, stock, this week's change, ⛔/⚠, under its ration or its group.
  const goodLine = (good: string, kind: 'ration' | 'group') => {
    const x = line.get(good), stock = x?.stock ?? s.stock[good] ?? 0, low = !!x?.low || stock <= 1e-9, ne = !!x?.notEnough, out = low && stock <= 1e-9, short = ne && stock > 1e-9;
    return (
      <div key={good} className="rp-line">
        <Row press={toCard ? () => toCard(good) : null} className={`rp-row rp-item ${kind === 'ration' ? 'rp-sub-row' : 'rp-good'}${stateCls(out, short, low, ne)}`} testid={kind === 'ration' ? `rgood-${good}` : `good-${good}`}
          lines={[cap(good), ne && 'not enough this week', `${r1(stock)} in stock`, ...(x ? weekLine(plan, x.net, x.weeks) : []), x && `from ${x.madeAt}`, toCard && 'Press: where it is made and used']}>
          <span className="rp-ic" aria-hidden="true"><GoodIcon good={good} /></span>
          <b className="rp-n">{barNum(stock)}</b>{plan && x ? <Change c={x.net} /> : <span className="rp-d" />}<Mark out={out} short={short} />
        </Row>
        <span className="rp-end" />
      </div>
    );
  };
  const alarmOf = (good: string): boolean => { const x = line.get(good), st = x?.stock ?? s.stock[good] ?? 0; return !!x?.notEnough || (!!x?.low && st <= 1e-9); };
  const rationRows = rations.map(r => {
    const g = r.goods[0], name = label(r.need, r.goods), one = r.goods.length === 1; // a ration of several goods shows its need's glyph
    const out = r.out, short = !r.out && r.notEnough && r.stock > 1e-9;
    const lines = [name, r.notEnough && 'not enough this week', `${r1(r.stock)} in stock`, ...weekLine(plan, r.change, r.weeks), r.goods.length > 1 && r.goods.map(cap).join(', '),
      'each merc draws a ration a week', r.need === 'Medicine' && (r.out ? 'every Medicine good is out: the wounded stay wounded' : 'heals the wounded'), r.note, toCard && g && 'Press: where it is made and used'];
    const row = (
      <Row press={toCard && g ? () => toCard(g) : null} className={`rp-row rp-ration${stateCls(out, short, r.low, r.notEnough)}`} testid={`ration-${r.need}`} lines={lines}>
        <span className="rp-ic" aria-hidden="true">{one ? <GoodIcon good={g!} /> : NEED_GLYPH[r.need] ?? goodIcon('')}</span><b className="rp-n">{barNum(r.stock)}</b>
        {plan ? <Change c={r.change} /> : <span className="rp-d" />}<Mark out={out} short={short} />
      </Row>
    );
    if (narrow) return <Fragment key={r.need}>{row}</Fragment>; // the narrow strip has no nested rows
    if (r.goods.length <= 1) return <div key={r.need} className="rp-line">{row}<span className="rp-end" /></div>; // a single good is already the stock button
    const key = `ration-${r.need}`, isOpen = !!picked[key]?.open, alarm = r.goods.filter(alarmOf); // closed: only its out or short goods show
    return (
      <div key={r.need} className={`rp-rgroup${isOpen ? ' open' : ''}`} data-testid={`rgroup-${r.need}`}>
        <div className="rp-line">{row}
          <button type="button" className="rp-rtoggle rp-end" aria-expanded={isOpen} data-testid={`rtoggle-${r.need}`} onClick={() => setGroup(key, !isOpen, alarm.length > 0)}
            {...tip([`${name}: ${r.goods.map(cap).join(', ')}`, isOpen ? 'Press to close' : 'Press to see each good'])}>
            <span aria-hidden="true">{isOpen ? '▾' : '▸'}</span>
          </button>
        </div>
        {(isOpen || alarm.length > 0) && <div className="rp-rlist">{(isOpen ? r.goods : alarm).map(gd => goodLine(gd, 'ration'))}</div>}
      </div>
    );
  });
  const head = (
    <button type="button" className="rp-head" aria-expanded={table} onClick={() => setTable(true)} {...tip(['Every good', 'made, used, after this week and where it is made'])}>
      <span aria-hidden="true">📋</span><span className="rp-chev" aria-hidden="true">▸</span>
    </button>
  );
  const goodsList = (
    <div className="rp-goods" data-testid="goods">
      <div className="rp-sub"><span>📦 Goods</span>{!narrow && head}</div>
      {groups.length === 0 && <div className="rp-note">📦 Nothing beyond the rations yet</div>}
      {groups.map((g, gi) => {
        const outs = g.goods.filter(x => x.low && x.stock <= 1e-9), shorts = g.goods.filter(x => x.notEnough && x.stock > 1e-9);
        const alarm = g.goods.filter(x => alarmOf(x.good)), isOpen = !!picked[g.name]?.open, shown = isOpen ? g.goods : alarm;
        const markWhat = [...outs.map(x => `${cap(x.good)}: out`), ...shorts.map(x => `${cap(x.good)}: not enough this week`)].join(' · ');
        return (
          <div key={g.name} className={`rp-group${isOpen ? ' open' : ''}`} data-testid={`group-${g.name}`} style={{ '--gc': GROUP_TINT[gi % GROUP_TINT.length] } as CSSProperties}>
            <div className="rp-line">
              <button type="button" className={`rp-row rp-ghead${stateCls(outs.length > 0, outs.length === 0 && shorts.length > 0, g.low, g.notEnough)}`} aria-expanded={isOpen} onClick={() => setGroup(g.name, !isOpen, alarm.length > 0)}
                {...tip([g.name, g.notEnough && 'not enough this week', `${g.goods.length} good${g.goods.length === 1 ? '' : 's'}`, g.rations.length > 0 && `${g.rations.map(cap).join(', ')} in the rations`, ...weekLine(plan, g.change, g.weeks), markWhat || null], { named: true })}>
                <span className="rp-ic" aria-hidden="true">{groupGlyph(g.name)}</span>
                <b className="rp-n">{barNum(g.total)}</b>{plan ? <Change c={g.change} /> : <span className="rp-d" />}<Mark out={outs.length > 0} short={shorts.length > 0} what={markWhat || undefined} />
                <span className="rp-arrow" aria-hidden="true">{isOpen ? '▾' : '▸'}</span>
              </button>
              <span className="rp-end" />
            </div>
            {shown.length > 0 && <div className="rp-list">{shown.map(x => goodLine(x.good, 'group'))}</div>}
          </div>
        );
      })}
    </div>
  );
  return (
    <aside className={`respanel${narrow ? ' strip' : ''}`} aria-label="Resources" data-testid="respanel">
      {narrow
        ? <div className="rp-strip"><div className="rp-rows">{rationRows}</div>{head}<span data-testid="goods-btn"><IconBtn icon="📦" size="sm" tip={['Goods', 'the stock beyond the rations']} onClick={() => setGoodsOpen(true)} /></span></div>
        : null /* D-1103 point 1105: no rations block; every good sits under the building that makes it */}
      {!narrow && goodsList}
      {narrow && <Drawer open={goodsOpen} onClose={() => setGoodsOpen(false)} title="Goods" icon="📦" testid="goods-drawer">{goodsList}</Drawer>}
      <Drawer open={table} onClose={() => setTable(false)} title="Every good" icon="📋" testid="goods-table">
        <div className="rp-table">
          {view.goods.map(x => (
            <div key={x.good} className={`rp-trow${stateCls(x.low && x.stock <= 1e-9, x.notEnough && x.stock > 1e-9, x.low, x.notEnough)}`}>
              <span className="rp-tname"><span aria-hidden="true"><GoodIcon good={x.good} /></span> {cap(x.good)}</span>
              <b className="rp-n">{barNum(x.stock)}</b>{plan && <Change c={x.net} />}<Mark out={x.low && x.stock <= 1e-9} short={x.notEnough && x.stock > 1e-9} />
              <span className="rp-more">{plan ? `made ${r1(x.made)} · used ${r1(x.used)} · after ${r1(x.after)} · ` : ''}{x.madeAt}</span>
            </div>
          ))}
        </div>
      </Drawer>
    </aside>
  );
}

// ------------------------------------------------------------ FT-036 (D-1103 points 906, 971): the difficulty setting

const DIFF_SKULLS: Record<GameDifficulty, number> = { hard: 3, normal: 2, easy: 1 };
/** A setting as a pickable card: its skulls, its name and what it changes; the picked one ringed. */
function DiffCard({ d, picked, onPick, testid }: { d: GameDifficulty; picked?: boolean; onPick?: () => void; testid?: string }) {
  const body = <>
    <span className="dc-skulls" aria-hidden="true">{'💀'.repeat(DIFF_SKULLS[d])}</span>
    <b className="dc-name">{difficultyName(d)}</b>
    <span className="dc-line">The needs use {Math.round((P.difficulty.needs[d] ?? 1) * 100)}% of their goods</span>
  </>;
  return onPick
    ? <button type="button" className={`diffcard ${d}${picked ? ' picked' : ''}`} data-testid={testid} data-diff={d} aria-pressed={picked} onClick={onPick}>{body}</button>
    : <span className={`diffcard ${d} picked`} data-testid={testid} data-diff={d}>{body}</span>;
}
/** The settings drawer's Difficulty: the game's setting, and the lower ones to move to (never back up). */
function DifficultyPanel({ s, lower, send }: { s: GameState; lower: Choice[]; send: (c: Choice) => void }) {
  const [ask, setAsk] = useState<Choice | null>(null), now = difficultyOf(s), down = lowerDifficulties(s);
  const to = (c: Choice): GameDifficulty => (c.cmd as { to: GameDifficulty }).to;
  return <Panel icon="💀" title="Difficulty">
    <span className="diffrow" data-testid="difficulty-now"><DiffCard d={now} testid="diff-now" /></span>
    {lower.length > 0
      ? <span className="diffrow">{lower.map(c => <button key={c.id} type="button" className="btn small" data-testid={`diff-lower-${to(c)}`} onClick={() => setAsk(c)}>Lower to {difficultyName(to(c))}</button>)}</span>
      : <p className="note">{down.length ? 'Lower it from the hold, while planning the week.' : 'Already the easiest.'}</p>}
    <p className="note">Easier settings only change how many goods the needs use. The difficulty can be lowered, never raised.</p>
    <Modal open={!!ask} onClose={() => setAsk(null)} title="Lower the difficulty?" icon="💀" testid="diff-confirm">
      {ask && <>
        <span className="diffrow swap"><DiffCard d={now} /><span className="dc-arrow" aria-hidden="true">→</span><DiffCard d={to(ask)} /></span>
        <p className="note bad">This can never be raised again in this game.</p>
        <span className="row"><button type="button" className="btn" onClick={() => setAsk(null)}>Back</button>
          <button type="button" className="btn go" data-testid="diff-confirm-go" onClick={() => { const c = ask; setAsk(null); send(c); }}>Lower to {difficultyName(to(ask))}</button></span>
      </>}
    </Modal>
  </Panel>;
}

// ------------------------------------------------------------ the start screen

export function StartScreen({ prefs, setPrefs, onBegin, onResume, ai }: { prefs: Prefs; setPrefs: Dispatch<SetStateAction<Prefs>>; onBegin: (seed: number, difficulty: GameDifficulty, company: string) => void; onResume: (g: GameState) => void; ai: GuiAi }) {
  const ok = loadSave();
  const [msg, setMsg] = useState(''); // an imported file that is not a save
  const [opts, setOpts] = useState(false), [pick, setPick] = useState(false), [slots, setSlots] = useState(false), [diff, setDiff] = useState<GameDifficulty>(prefs.difficulty ?? 'hard'), [company, setCompany] = useState(randomCompany);
  const top = ok ? [...ok.roster.mercs].sort((a, b) => b.level - a.level || unitStar(b) - unitStar(a)).slice(0, 3) : [];
  return (
    <div className="start">
      <div className="start-box">
        <h1 className="title"><span className="title-mark" aria-hidden="true">⚔</span> airaider</h1>
        {ok && (
          <Panel className="start-continue" testid="continue" title={companyName(ok)} icon="⟳">
            <span className="sc-faces">{top.map(m => <PortraitCard key={m.id} m={m} size="xs" />)}</span>
            <span className="sc-chips">
              <Chip icon="📅" n={ok.week} tip={['Week']} />
              <Chip icon="🪙" n={ok.gold} tone="gold" tip={['Gold']} />
              <Chip icon="👥" n={ok.roster.mercs.length} tip={['Mercs']} />
            </span>
            <button type="button" className="btn go huge" onClick={() => onResume(ok)}>Continue</button>
          </Panel>
        )}
        <span className="row center">
          <button type="button" className={`btn big ${ok ? '' : 'go'}`} data-testid="new-game" onClick={() => setPick(true)}>New company</button>
          <button type="button" className="btn big" data-testid="load-game" onClick={() => setSlots(true)}>📂 Load game</button>
          <button type="button" className="btn big" data-testid="options-btn" onClick={() => setOpts(true)}>⚙ Options</button>
        </span>
        {msg && <p className="note bad">{msg}</p>}
      </div>
      {/* a new company picks its name and (FT-036, D-1103 point 971) its difficulty first; an emptied name takes the seed's idea */}
      <Modal open={pick} onClose={() => setPick(false)} title="New company" icon="🏰" wide testid="diff-pick">
        <label className="row center"><b>Company name</b><CompanyField value={company} onChange={setCompany} /></label>
        <span className="diffrow diffpick">{DIFFICULTIES.map(d => <DiffCard key={d} d={d} picked={d === diff} onPick={() => setDiff(d)} testid={`diff-${d}`} />)}</span>
        <p className="note">Easier settings only change how many goods the needs use: Morale and Terror still count the same. You can lower it later, never raise it.</p>
        <span className="row center"><button type="button" className="btn go big" data-testid="diff-begin" onClick={() => { setPick(false); onBegin(prefs.seed, diff, company); }}>Begin on {difficultyName(diff)}</button></span>
      </Modal>
      {/* FT-060: the save slots (saving is in the game's ⚙ Settings) */}
      <Modal open={slots} onClose={() => setSlots(false)} title="Load game" icon="📂" testid="slots"><div className="start-slots"><SaveSlots onLoad={g => { setSlots(false); onResume(g); }} /></div></Modal>
      <Drawer open={opts} onClose={() => setOpts(false)} title="Options" icon="⚙" testid="options">
        <Panel icon="🌱" title="Seed">
          <span className="row">
            <input type="number" className="seed" value={prefs.seed} aria-label="Seed" onChange={e => setPrefs(p => ({ ...p, seed: Math.max(0, Math.floor(Number(e.target.value) || 0)) }))} />
            <IconBtn icon="🎲" size="sm" tip={['Random seed']} onClick={() => setPrefs(p => ({ ...p, seed: Math.floor(Math.random() * 1e6) }))} />
          </span>
        </Panel>
        <AiMenu ai={ai} />
        <ImageMenu ai={ai} />
        <Panel icon="💾" title="Saves">
          <span className="row">
            {ok && <button type="button" className="btn small" onClick={() => exportSave(ok)}>💾 Export save</button>}
            <ImportBtn onLoad={g => { setOpts(false); onResume(g); }} bad={setMsg} />
          </span>
          {msg && <p className="note bad">{msg}</p>}
        </Panel>
      </Drawer>
    </div>
  );
}

// D-1103 point 789: a rare find shows as its gold toast only (the reveal screens show the thing); its 'Got it' banner is gone, as the
// event banners went with point 634

// ------------------------------------------------------------ toasts: a step's events as icon and signed-number toasts

/** Events that make no text toast: the fight's beats, the pull's reveal, the ones drawn as typed toasts below, and the week's
 * bookkeeping the rail and the screens already show. */
const NO_TEXT = new Set<GameEvent['t']>(['used', 'fightStart', 'act', 'heal', 'clock', 'down', 'fightEnd', 'screen', 'reveal', 'speech', 'bark', 'week', 'find', 'produced', 'consumed',
  'shortage', 'injury', 'levelUp', 'xp', 'skillXp', 'morale', 'wage', 'sell', 'contract', 'questEnd']); // D-1020: skillXp is the screens' Skill XP block
const EVENT_ICON: Partial<Record<GameEvent['t'], string>> = {
  built: '🏗️', upgraded: '⬆️', researched: '📚', disabled: '⏸️', enabled: '▶️', prestige: '◆', hire: '🤝', keep: '🤝', pass: '👋', dismiss: '👋',
  death: '☠️', leave: '🚪', enthrall: '⛓️', winOver: '🤝', toPens: '↩️', skillUp: '✦', starUp: '✦', info: 'ℹ️', error: '⚠️', event: '📜', board: '📋', depart: '🥾', node: '🧭',
  check: '🎲', drop: '🎁', market: '🛒',
};
const TONE: Partial<Record<GameEvent['t'], Tone>> = { error: 'bad', death: 'bad', leave: 'bad', hire: 'ok', built: 'ok', upgraded: 'ok', researched: 'ok', starUp: 'ok' };

/**
 * One step's toasts (ui-language.md "Toast"), made from the typed fields: gold (the step's change of the state's gold, which also
 * covers costs no event carries), the goods made (the top three) and short, a unit newly able to level (levelSummary before and
 * after), an injury, a level-up and a rare find; any other event shows its text with an icon. A step that sends the squad out shows
 * none but an error: the run and the Reward show its outcome (the toasts would tell it before the fight on screen has played).
 */
export function stepToasts(events: GameEvent[], before?: GameState | null, after?: GameState | null): void {
  if (events.some(e => e.t === 'depart')) { for (const e of events) if (e.t === 'error') pushToast({ icon: '⚠️', text: e.text, tone: 'bad', sound: 'deny' }); return; }
  const name = (id: string): string => (after && unitById(after, id)?.name) ?? (before && unitById(before, id)?.name) ?? id;
  if (before && after) {
    const d = after.gold - before.gold;
    if (Math.abs(d) >= 0.05) pushToast({ icon: '🪙', n: Math.round(d * 10) / 10, kind: 'gold', sound: d < 0 ? null : d >= 50 ? 'coins-pile' : 'coins-few' }); // a cost: its press already sounded (App.tsx act)
  }
  const made = new Map<string, number>();
  for (const e of events) if (e.t === 'produced') made.set(e.good, (made.get(e.good) ?? 0) + e.amount);
  [...made].sort((a, b) => b[1] - a[1]).slice(0, 3).forEach(([g, n]) => pushToast({ icon: <GoodIcon good={g} />, n: Math.round(n * 10) / 10, text: cap(g), kind: `made:${g}`, sound: null }));
  for (const e of events) {
    if (e.t === 'shortage') pushToast({ icon: <GoodIcon good={e.good} />, text: `${cap(e.good)} short`, tone: 'bad', sound: 'bad-news', kind: `short:${e.good}` });
    else if (e.t === 'injury' && e.injury) pushToast({ icon: e.healed ? '💚' : '🩹', text: `${name(e.unit)}: ${e.injury}${e.healed ? ` healed${e.fee ? ` (treatment ${e.fee} gold)` : ''}` : e.short != null ? ` ready to heal: ${e.short} gold short` : ''}`, tone: e.healed ? 'ok' : 'bad', ...(e.healed ? {} : { sound: 'bad-news' as const }) }); // D-0662
    else if (e.t === 'levelUp') pushToast({ icon: '⤒', text: `${name(e.unit)} Lv ${e.level}`, tone: 'ok', sound: 'level-up' });
    else if (e.t === 'find') pushToast({ icon: '✨', text: e.headline, tone: 'gold', sound: events.some(x => x.t === 'reveal') ? null : 'loot-rare' }); // a ticket's card sounds it as it turns (point 1972)
  }
  if (before && after) {
    const was = new Set(levelSummary(before).ready), now = levelSummary(after).ready.filter(id => !was.has(id));
    if (now.length) pushToast({ icon: '⤒', text: now.length === 1 ? `${name(now[0]!)} can level` : `${now.length} can level`, tone: 'ok', kind: 'ready' });
  }
  events.filter(e => e.text && !NO_TEXT.has(e.t) && !(e.t === 'prestige' && !e.milestone)).slice(-3)
    .forEach(e => pushToast({ icon: e.t === 'prestige' ? '🎁' : EVENT_ICON[e.t] ?? 'ℹ️', text: e.text, tone: TONE[e.t] ?? 'plain', ...(e.t === 'error' ? { sound: 'deny' as const } : e.t === 'leave' || e.t === 'death' ? { sound: 'farewell' as const } : {}) }));
}
