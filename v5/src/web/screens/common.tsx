// Screen chrome shared by every screen: the title row (the kit's ScreenHead: ← Back, the title, the right slot; a `crumb` shows
// nothing, ui-language.md section 3), the Library guide and the week's event banner.
import { useEffect, useRef, useState } from 'react';
import type { ScreenProps } from './props';
import { eventBanner, type EventBanner } from '../../engine/index';
import type { Choice, GameState } from '../../engine/types';
import { ChoiceBtn } from '../ui';
import { Chip, Modal, tip } from '../kit';
import './weekplan.css';
export { ScreenHead } from '../kit/frames';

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
  'inn.caravan': '🐫', 'inn.quiet': '🛤️', 'infirmary.surgeon': '🩺', 'free.recruit': '🗡️', 'free.goods': '📦', 'free.unknown': '🎁',
};
const eventIcon = (b: EventBanner): string => EVENT_ICON[b.id] ?? b.chips[0]?.icon ?? (b.tag === 'GOOD' ? '✨' : '⚠');
/** A tip line without the engine's reassurances (the odds already count it, it ends with the week, what is not changed): the CLI
 * keeps them; the card shows the effect and the answer only. */
const calm = (line: string): string => line
  .replace(/\s*\([^()]*(?:already count|shows it)[^()]*\)/g, '')
  .replace(/\s*(?:The work itself, and any craft, is not changed|All of it ends with the week|Your own toggles return next week|Selling works as always)\./g, '')
  .trim();
const effectTip = (b: EventBanner): string[] => [b.title, ...b.effects.map(calm)];
/** The event's tip: its title, the effect lines, the answer lines and the flavour (the engine's words; the card shows chips). */
const eventTip = (b: EventBanner): string[] => [...effectTip(b), ...b.answer.map(calm), b.flavor];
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
  const banner = eventBanner(s);
  return (
    <Modal open={open && banner.length > 0} onClose={onClose} title={`Week ${s.week}`} icon="📅" narrow testid="event-intro">
      {banner.map(b => (
        <div key={b.id} className={`evintro ${b.tag === 'GOOD' ? 'good' : 'bad'}`} data-testid="event-intro-card">
          <span className="evi-art" aria-hidden="true">{eventIcon(b)}</span>
          <h3 className="evi-title">{b.title}</h3>
          <p className="evi-flavor">{b.flavor}</p>
          <span className="ev-chips">{b.chips.map((c, i) => <Chip key={i} size="sm" icon={c.icon} text={c.text} tone={c.tone === 'good' ? 'ok' : 'bad'} tip={effectTip(b)} />)}</span>
          {b.answer.map((a, i) => { const m = /^(Answer|Use it):\s*(.*)$/.exec(calm(a)); return <p key={i} className="evi-answer">{m ? <><b>{m[1]}:</b> {m[2]}</> : calm(a)}</p>; })}
        </div>
      ))}
      <button type="button" className="btn go evi-go" data-testid="event-intro-go" onClick={onClose}>Begin the week ▸</button>
    </Modal>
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
              <span className="ev-chips">{b.chips.map((c, i) => <Chip key={i} size="sm" icon={c.icon} text={c.text} tone={c.tone === 'good' ? 'ok' : 'bad'} tip={effectTip(b)} />)}</span>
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
