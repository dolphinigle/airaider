// Screen chrome shared by every screen: the title row (the kit's ScreenHead: ← Back, the title, the right slot; a `crumb` shows
// nothing, ui-language.md section 3), the Library guide and the week's event banner.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { ScreenProps } from './props';
import { FORGE, KEY_EVENTS, RESOURCE_GLYPH, choices, eventBanner, forgeStep, step, workDoes, type EventBanner, type ForgeStep, type RecipeView } from '../../engine/index';
import { GoodIcon, GoodOr } from '../GoodIcon';
import { setView } from '../researchView';
import { RewardPopup } from '../RewardPopup';
import type { Choice, GameEvent, GameState, Merc, ScreenName } from '../../engine/types';
import { traitGlyph } from '../../engine/data';
import { TraitArt } from '../TraitArt';
import { ChoiceBtn } from '../ui';
import { Chip, Modal, tip } from '../kit';
import './weekplan.css';
import './building.css';
export { ScreenHead } from '../kit/frames';

/**
 * D-1103 point 318 (the designer: "for recipe unlocks in research needs to say its material"): the goods a buy opens making of and
 * their materials, on the card in words with the goods' icons: "from [flour] flour + [water] water", alternatives "or"; `named` (or
 * several goods) puts each good first ("[woodenware] woodenware from [wood] wood"). The engine's recipeText words, the text UI's.
 * Nothing for a good gathered from nothing.
 */
export function RecipeNote({ rs, named = false }: { rs?: readonly RecipeView[]; named?: boolean }) {
  if (!rs?.length) return null;
  const nm = named || rs.length > 1;
  const good = (g: string): ReactNode => <span className="rn-good"><GoodIcon good={g} /> {g}</span>;
  return (
    <span className="recipe-note" data-testid="recipe-note">
      {rs.map((r, i) => (
        <span key={r.good}>{i > 0 && '; '}{nm && <>{good(r.good)} </>}from {r.from.map((alt, k) => (
          <span key={k}>{k > 0 && ' or '}{alt.map((g, j) => <span key={g}>{j > 0 && ' + '}{good(g)}</span>)}</span>
        ))}</span>
      ))}
    </span>
  );
}

/**
 * What a service building's work buys, in the open on the building's OWN screen (the designer, 2026-11-15: "buildings like market,
 * training grounds, contract office should explain what WP does"; D-0664, D-0637: not in a hover tip). The engine's workDoes lines,
 * the same ones the building card's "How it adds up" box and the text UI print. Nothing for a building with no such line.
 */
export function WorkDoes({ s, name }: { s: GameState; name: string }) {
  const does = workDoes(s, name);
  if (!does) return null;
  return (
    <div className="bs-adds" data-testid="work-does">
      <b className="bs-addsh">What work does here</b>
      <ul className="bs-addsl does">{does.map((l, i) => <li key={i}><span className="fig" aria-hidden="true">{i === 0 ? RESOURCE_GLYPH.work : ''}</span><span>{l}</span></li>)}</ul>
    </div>
  );
}

/**
 * A unit's personality, background and fighting style as named chips (the designer: "why does the "just met" doesnt show their traits
 * like personality etc?"): the who-icons (race, gender, body, marks) leave these kinds out, and an icon alone would hide the name in a
 * hover tip (D-0637). Nothing when the unit has none.
 */
const NAMED_TRAITS = ['personality', 'background', 'style'];
export function NamedTraits({ m }: { m: Merc }) {
  const ts = m.traits.filter(t => NAMED_TRAITS.includes(t.kind));
  const cap = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);
  return ts.length ? <div className="chips" data-testid="named-traits">{ts.map(t => <Chip key={`${t.kind}-${t.name}`} size="sm" icon={<TraitArt kind={t.kind} name={t.name} />} text={cap(t.name)} tip={[cap(t.kind)]} />)}</div> : null;
}

/** D-0349: show the next step until the Library is built: the Library's icon, three words, and its Build (or the way to the base). */
export function LibraryGuide({ s, cs, send }: Pick<ScreenProps, 's' | 'cs' | 'send'>) {
  if (s.base.buildings.Library) return null;
  const build = cs.find(c => c.cmd.t === 'build' && c.cmd.building === 'Library');
  const base = cs.find(c => c.cmd.t === 'open' && c.cmd.screen === 'base');
  return <div className="box libguide" data-testid="library-guide"><div className="row spread">
    <span {...tip(['Build the Library next', 'It opens Prestige and research for more rooms'])}><span className="lg-ic" aria-hidden="true">📚</span><b>Library next</b></span>
    {build ? <ChoiceBtn c={build} send={send} kind="go">Build ▸</ChoiceBtn> : base ? <ChoiceBtn c={base} send={send}>Base ▸</ChoiceBtn> : null}
  </div></div>;
}

/** An event's big icon (display only): the fixed events by id, the building and need events by their first effect chip's icon. */
const EVENT_ICON: Record<string, string> = {
  'danger.moon': '🌕', 'danger.foul': '⛈️', 'danger.fog': '🌫️', 'boon.omens': '🌟', 'boon.hero': '🎉', 'market.washed': '🌧️', 'market.merchant': '🛒',
  'inn.caravan': '🐫', 'inn.quiet': '🛤️', 'free.recruit': '🗡️', 'free.goods': '📦', 'free.unknown': '🎁',
  'key.inn': '🍺', 'key.market': '🎪',
};
const eventIcon = (b: EventBanner): ReactNode => EVENT_ICON[b.id] ?? (b.chips[0] ? <GoodOr good={b.chips[0].good} icon={b.chips[0].icon} /> : (b.tag === 'GOOD' ? '✨' : '⚠'));
/** A tip line without the engine's reassurances (the odds already count it, it ends with the week, what is not changed): the CLI
 * keeps them; the card shows the effect and the answer only. */
const calm = (line: string): string => line
  .replace(/\s*\([^()]*(?:already count|shows it)[^()]*\)/g, '')
  .replace(/\s*(?:The work itself, and any craft, is not changed|All of it ends with the week|Your own toggles return next week|Selling works as always)\./g, '')
  .trim();
const effectTip = (b: EventBanner): string[] => [b.title, ...b.effects.map(calm)];
/** The event's tip: its title, the effect lines, the answer lines and the flavour (the engine's words; the card shows chips). */
const eventTip = (b: EventBanner): string[] => [...effectTip(b), b.flavor];
/** The banner's Go: the listed open choice of its target screen, else of its building's card (none when this screen lists neither). */
function goChoice(b: EventBanner, cs: Choice[]): Choice | undefined {
  const open = (f: (cmd: { screen: string; id?: string }) => boolean) => cs.find(c => c.cmd.t === 'open' && f(c.cmd as { screen: string; id?: string }));
  return (b.target.screen ? open(x => x.screen === b.target.screen) : undefined) ?? (b.target.building ? open(x => x.screen === 'building' && x.id === b.target.building) : undefined);
}

/**
 * D-0547: the week's events announced as one centred card when the week starts (Darkest Dungeon's event card): per event its big
 * icon, the title, the flavour, the effect chips and the answer lines, stacked; one 'Begin the week ▸' (Esc or outside also close).
 * The shell decides when it shows (once per week, on the first plan screen); the banner box stays as the reminder.
 */
export function EventIntro({ s, open, onClose }: { s: GameState; open: boolean; onClose: () => void }) {
  const banner = eventBanner(s); // D-1126 (point 468): all the week's headlines share this one popup, the milestones' too
  return (
    <Modal open={open && banner.length > 0} onClose={onClose} title={`Week ${s.week}`} icon="📅" narrow testid="event-intro">
      {banner.map(b => (
        <div key={b.id} className={`evintro ${b.tag === 'GOOD' ? 'good' : 'bad'}`} data-testid="event-intro-card">
          <span className="evi-art" aria-hidden="true">{eventIcon(b)}</span>
          <h3 className="evi-title">{b.title}</h3>
          <p className="evi-flavor">{b.flavor}</p>
          <span className="ev-chips">{b.chips.map((c, i) => <Chip key={i} size="sm" icon={<GoodOr good={c.good} icon={c.icon} />} text={c.text} tone={c.tone === 'good' ? 'ok' : 'bad'} tip={effectTip(b)} />)}</span>
        </div>
      ))}
      <button type="button" className="btn go evi-go" data-testid="event-intro-go" onClick={onClose}>Begin the week ▸</button>
    </Modal>
  );
}

// ------------------------------------------------------------ D-0603: the key event's popup

const isKey = (id: string): boolean => KEY_EVENTS.some(k => k.id === id);
/** Which key events' popups were shown (per save and week): a module copy and a per-browser one (view state only). */
const KEY_SEEN = 'airaider.v5.keySeen';
let keySeen: string[] | null = null;
const keyId = (s: GameState, id: string): string => `${s.seed}:${s.week}:${id}`;
function readKeySeen(): string[] {
  if (keySeen) return keySeen;
  try { const v = JSON.parse(localStorage.getItem(KEY_SEEN) ?? '[]') as unknown; keySeen = Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []; } catch { keySeen = []; }
  return keySeen;
}
function saveKeySeen(k: string): void {
  keySeen = [...readKeySeen().filter(x => x !== k), k].slice(-20);
  try { localStorage.setItem(KEY_SEEN, JSON.stringify(keySeen)); } catch { /* storage off: the module copy holds it for the session */ }
}
/** The first key event in force this week whose popup has not been shown (the shell opens it before the week's event card). */
export function keyPending(s: GameState): EventBanner | undefined {
  const seen = readKeySeen();
  return eventBanner(s).find(b => isKey(b.id) && !seen.includes(keyId(s, b.id)));
}

/**
 * D-0603: a key event as the reward popup (D-0593) when its week opens: the title, the flavour, what arrived and one button, a Go
 * to the screen it is used on when that open choice is listed here (Unknowns for the Inn's recruits, the Market for its stall),
 * else a plain close. Shown once per save, week and event.
 */
export function KeyEventPopup({ s, b, cs, send, onDone }: { s: GameState; b: EventBanner; cs: Choice[]; send: ScreenProps['send']; onDone: () => void }) {
  const go = goChoice(b, cs);
  const close = () => { saveKeySeen(keyId(s, b.id)); onDone(); };
  const where = b.target.screen === 'unknowns' ? 'To Unknowns ▸' : b.target.screen === 'market' ? 'To the Market ▸' : b.target.screen === 'inventory' ? 'To the Inventory ▸' : 'Go ▸';
  return (
    <RewardPopup open onClose={close} onButton={go ? () => { close(); send(go); } : undefined} testid="key-popup" sound="success" loud
      title={b.title} art={<span aria-hidden="true">{eventIcon(b)}</span>} headline={b.chips.map(c => `${c.icon} ${c.text}`).join('  ·  ')}
      lines={[b.flavor, b.target.screen === 'unknowns' ? 'They wait as Unknowns: meet them on the Unknowns screen.' : b.effects.map(calm).join(' ')]} button={go ? where : 'Nice!'} />
  );
}

/** The week the banner was put away in (per save: its seed and week), in localStorage behind try/catch (a blocked store shows it open). */
const SEEN_KEY = 'airaider.v5.banner';
const weekKey = (s: GameState): string => `${s.seed}:${s.week}`;
function seen(s: GameState): boolean { try { return localStorage.getItem(SEEN_KEY) === weekKey(s); } catch { return false; } }
function markSeen(key: string): void { try { localStorage.setItem(SEEN_KEY, key); } catch { /* the store is blocked: it shows open again */ } }

/**
 * D-0406: the week's events. On the first view of the week a card per event: its big icon, the title, the effect chips (the
 * engine's `chips`), a good or bad border and one Go ▸ to the screen its answer points at (a listed open choice); the effect,
 * answer and flavour lines behind ⓘ. Got it, or leaving the screen, folds it to a pill for the rest of the week (press it to
 * open it again).
 */
export function EventBannerBox({ s, cs, send }: { s: ScreenProps['s']; cs?: Choice[]; send?: ScreenProps['send'] }) {
  const banner = eventBanner(s), key = weekKey(s);
  // the week it is folded for: read once on mount (a stored week folds it), so a new week opens it again by itself
  const [shutFor, setShutFor] = useState<string | null>(() => (seen(s) ? key : null));
  const shut = shutFor === key;
  // leaving the screen puts it away for the week, once each card's Go was here (or this is its screen, or the base, the hub): the
  // Board lists no way to the base's screens, so leaving it keeps the card open for the base's first view, Go ▸ and all
  const served = useRef(false);
  served.current = s.screen.name === 'base' || banner.every(b => b.target.screen === s.screen.name || (cs && goChoice(b, cs)));
  useEffect(() => () => { if (banner.length && served.current) markSeen(key); }, [key, banner.length]);
  if (!banner.length) return null;
  if (shut) return (
    <div className="evpills" data-testid="event-pills">
      {banner.map(b => (
        <button key={b.id} type="button" className={`evpill ${b.tag === 'GOOD' ? 'good' : 'bad'}`} {...tip(eventTip(b))} onClick={() => setShutFor(null)}>
          <span className="ev-pic" aria-hidden="true">{eventIcon(b)}</span>{b.title}
        </button>
      ))}
    </div>
  );
  return (
    <div className="evbanner" data-testid="event-banner">
      {banner.map(b => {
        const go = cs ? goChoice(b, cs) : undefined;
        return (
          <div key={b.id} className={`evcard ${b.tag === 'GOOD' ? 'good' : 'bad'}`} data-testid="event-card">
            <span className="ev-big" aria-hidden="true">{eventIcon(b)}</span>
            <div className="ev-mid">
              <h3 className="ev-title">{b.title}<span className="ev-i" tabIndex={0} role="img" {...tip(eventTip(b))}>ⓘ</span></h3>
              <span className="ev-chips">{b.chips.map((c, i) => <Chip key={i} size="sm" icon={<GoodOr good={c.good} icon={c.icon} />} text={c.text} tone={c.tone === 'good' ? 'ok' : 'bad'} tip={effectTip(b)} />)}</span>
            </div>
            <span className="ev-acts">
              {go && send && <ChoiceBtn c={go} send={send} kind="small go">Go ▸</ChoiceBtn>}
              <button type="button" className="btn small" onClick={() => { markSeen(key); setShutFor(key); }}>Got it</button>
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ------------------------------------------------------------ D-0798: a first-time unlock's notice (the relic forge)

/** The listed choices that walk from this screen to `screen` (back first, at most three hops, tried on the pure step); null if none reaches it. */
export function screenPath(s: GameState, screen: ScreenName): Choice[] | null {
  const path: Choice[] = [];
  for (let g = s, hop = 0; hop < 4; hop++) {
    if (g.phase !== 'plan') return null;
    if (g.screen.name === screen) return path;
    const cs = choices(g), door = cs.find(c => c.cmd.t === 'open' && c.cmd.screen === screen && !c.cmd.id);
    if (door) return [...path, door];
    const back = cs.find(c => c.cmd.t === 'back');
    if (!back) return null;
    path.push(back);
    g = step(g, back.cmd).state;
  }
  return null;
}

export type Notice = Extract<GameEvent, { t: 'notice' }>;

/** D-0798 item 4, D-0802: walk to a Material's next step (forgeStep's go): the Forge, the Unknowns or the Base by the listed choices,
 *  or Research on the Forge's own node. False when no listed walk reaches it. */
export function goStep(s: GameState, go: ForgeStep['go'], act: ScreenProps['act']): boolean {
  if (go === 'research') {
    const path = screenPath(s, 'research');
    if (!path) return false;
    setView({ building: FORGE, map: false, pick: null });
    for (const c of path) act(c.cmd);
    return true;
  }
  const path = screenPath(s, go);
  if (!path || (!path.length && go !== 'base')) return false;
  for (const c of path) act(c.cmd);
  return true;
}

/**
 * D-0798: the engine's notice (the relic forge opened) as the reward popup the key events use (D-0603), compact so every line reads
 * on a 768px-tall screen: the title with a small picture, every line written out (nothing in a hover; the indented lines as a list)
 * and one button to the next step ("Identify it" while the Material waits as an Unknown, "To the forge" once one is held), else a
 * plain close. Shown once, when it fires.
 */
export function NoticePopup({ s, n, act, onClose }: { s: GameState; n: Notice; act: ScreenProps['act']; onClose: () => void }) {
  const go = n.go && screenPath(s, n.go) ? n.go : null;
  const body: ReactNode[] = [];
  for (let i = 0; i < n.lines.length; i++) {
    const l = n.lines[i]!;
    if (/^\s/.test(l)) continue;
    const sub: string[] = [];
    for (let k = i + 1; k < n.lines.length && /^\s/.test(n.lines[k]!); k++) sub.push(n.lines[k]!.trim());
    body.push(sub.length
      ? <div key={i}><p className="rwp-line sub">{l}</p><ul className="rwp-list" data-testid="notice-list">{sub.map(x => <li key={x}>{x}</li>)}</ul></div>
      : <p key={i} className="rwp-line">{l}</p>);
  }
  return (
    <RewardPopup open onClose={onClose} onButton={go ? () => { onClose(); goStep(s, go, act); } : undefined} testid="notice-popup" sound="success" loud compact
      title={n.title} art="🔨" button={go === 'unknowns' ? 'Identify it ▸' : go === 'forge' ? 'To the Forge ▸' : 'Got it'}>{body}</RewardPopup>
  );
}

/**
 * D-0798 item 4, D-0802: a Material's next step in words (forgeStep) and its button: the Forge's research (Prestige tab) or its build
 * (Base) while it does not stand, the Forge once a Material is held, the Unknowns while only a Material Unknown waits (on the Unknowns screen itself:
 * that Unknown's own identify choice).
 */
export function ToForge({ s, cs, send, act, className }: { s: GameState; cs?: Choice[]; send?: ScreenProps['send']; act: ScreenProps['act']; className: string }) {
  const st = forgeStep(s);
  if (!st) return null;
  const here = st.go === 'unknowns' && s.screen.name === 'unknowns';
  const t = here ? s.roster.tickets.find(x => x.kind === 'material') : undefined;
  const rv = t && cs ? cs.find(c => c.cmd.t === 'reveal' && c.cmd.ticket === t.id) : undefined;
  const reach = here ? !!(rv && send) : st.go === 'research' || st.go === 'base' ? !!screenPath(s, st.go) : !!screenPath(s, st.go)?.length;
  return (
    <p className={className} data-testid="to-forge" data-go={st.go}>
      <span aria-hidden="true">🔨</span>
      <span>{here ? 'A Material Unknown waits: identify it, then put it on the Forge.' : st.text}</span>
      {reach && <button type="button" className="btn small go" data-testid="to-forge-go" onClick={() => { if (here) send!(rv!); else goStep(s, st.go, act); }}>{st.button}</button>}
    </p>
  );
}
