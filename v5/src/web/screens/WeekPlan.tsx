// Week plan (D-0405 slice B): what needs a fix this week as alert cards (an icon, a few words, the faces or goods involved and one
// fix button: the listed wf<n> choice), then every unit in a lane per activity (faces; a working face wears its building's key icon,
// the one on its base tile). A pure read of the engine's weekPlan(): each card's facts are the warning's fields, its sentence is
// the card's tip (D-0467).

import { NEED_GLYPH, PLAN_LANES as LANES, buildingKey, hungerPreview, mpText, weekPlan, type PlanRow, type PlanWarning } from '../../engine/index';
import type { Choice, Merc } from '../../engine/types';
import { JOBS } from '../../engine/data';
import { cap, goodIcon, unitById } from '../look';
import { GoodIcon } from '../GoodIcon';
import { Chip, PortraitCard, num, tip, type BadgeSpec } from '../kit';
import { ChoiceBtn } from '../ui';
import { ScreenHead } from './common';
import type { ScreenProps } from './props';
import './weekplan.css';

/** The fix button's one word, by where the fix is (the destination is in its tip). */
function fixWord(w: PlanWarning): string {
  switch (w.fix?.screen) {
    case 'jobs': return 'Jobs';
    case 'stock': return 'Stock';
    case 'contracts': return 'Contracts';
    case 'training': return 'Train';
    case 'board': return 'Squad';
    case 'prestige': return 'Prestige';
    case 'building': return w.kind === 'unstaffed' ? 'Staff' : 'Open';
    default: return 'Open';
  }
}

/** A card's icon and short title, from the warning's fields (never its text). */
function head(w: PlanWarning): { icon: string; title: string; tone: 'bad' | 'warn' } {
  const need = w.need ? NEED_GLYPH[w.need] ?? '📦' : '📦';
  switch (w.kind) {
    case 'leaving': return { icon: w.need === 'Drink' ? '🥤' : '🍽️', title: `${w.n ?? 0}/${w.of ?? 0}`, tone: 'bad' };
    case 'hungry': return { icon: '🍽️', title: 'Hungry', tone: 'warn' };
    case 'thirsty': return { icon: '🥤', title: 'Thirsty', tone: 'warn' };
    case 'control': return { icon: '🔗', title: `Control ${w.n ?? 0}/${w.of ?? 0}`, tone: 'warn' };
    case 'forecast': return { icon: '❄️', title: w.n ? `${w.n} wk` : 'Winter', tone: 'warn' };
    case 'idle': return { icon: '💤', title: `${w.units?.length ?? 0} idle`, tone: 'bad' }; // D-1103 point 999: red
    case 'unstaffed': return { icon: need, title: `${w.building} empty`, tone: 'bad' };
    case 'short': return { icon: '📦', title: w.goods?.length ? `${w.goods.length} short` : 'unmet', tone: 'warn' };
    case 'lesson': return { icon: '🎓', title: 'Paused', tone: 'warn' };
    case 'trainer': return { icon: '🎓', title: 'Free place', tone: 'warn' };
    case 'squad': return { icon: '⚔️', title: w.n === w.of ? 'Needs a merc' : `${w.n ?? 0}/${w.of ?? 0}`, tone: 'bad' }; // full but all thralls (point 2200)
    case 'offers': return { icon: '📜', title: `${w.n ?? 0} expire`, tone: 'warn' };
    case 'prestige': return { icon: '◆', title: `${w.dims?.length ?? 0} dim`, tone: 'warn' };
    case 'manpower': return { icon: '👥', title: `${mpText(w.n ?? 0)} must idle`, tone: 'bad' };
    case 'ward': return { icon: '⛓', title: 'No room', tone: 'warn' }; // D-0857: a converted captive waits for a cell or room
    case 'tiles': return { icon: '⚒️', title: '+ Tile', tone: 'bad' }; // D-1103 point 999: red // D-1154: work past the tiles
  }
}

/** A unit's face: a click opens its card popup (D-0545). */
export function Face({ m, row, mark, size = 'sm', badges = [] }: { m: Merc; row?: PlanRow; mark?: string; size?: 'xs' | 'sm'; badges?: BadgeSpec[] }) {
  const away = row?.kind === 'quest' || row?.kind === 'loan';
  const at = row?.building && (row.kind === 'work' || row.kind === 'rest') ? row.building : null;
  const where = at ? ((JOBS[at]?.length ?? 0) > 1 ? `${at}: ${row!.job}` : at) : row && row.kind !== 'quest' && (row.kind !== 'idle' || row.building) ? row.what : null;
  const lines = [m.name, where, row?.note];
  const bs: BadgeSpec[] = [...(m.thrall ? [{ kind: 'thrall' as const, tip: ['Thrall'] }] : []), ...badges];
  return (
    <span className="wp-face">
      <PortraitCard m={m} size={size} name={false} dim={away} badges={bs.length ? bs : undefined} tip={lines} />
      {at && mark && <span className="wp-bic" aria-hidden="true">{mark}</span>}
    </span>
  );
}

/** D-0637: `open` (the End week popup) also writes the warning's sentence on the card when its facts are not already shown as goods or needs. */
export function Alert({ w, fix, s, cs, act, send, calendar, open }: { w: PlanWarning; fix: Choice | undefined; calendar: string; open?: boolean } & Pick<ScreenProps, 's' | 'cs' | 'act' | 'send'>) {
  const h = head(w);
  const units = (w.units ?? []).map(id => unitById(s, id)).filter((m): m is Merc => !!m);
  return (
    <div className={`wp-alert ${h.tone}`} data-testid={`alert-${w.kind}`} {...tip([w.text, w.kind === 'forecast' && calendar])}>
      <span className="wp-aic" aria-hidden="true">{h.icon}</span>
      <b className="wp-atitle">{h.title}</b>
      {units.length > 0 && <span className="wp-afaces">{units.slice(0, 4).map(m => <Face key={m.id} m={m} size="xs" />)}{units.length > 4 && <span className="wp-more">+{units.length - 4}</span>}</span>}
      {w.goods && w.goods.length > 0 && <span className="wp-agoods">{w.goods.map(g => <span key={g.good} className="wp-goodrow" data-testid="alert-good" {...tip([cap(g.good), `have ${num(g.have)} of the ${num(g.need)} needed`])}>
        <span className="wp-good" aria-hidden="true"><GoodIcon good={g.good} /></span><span className="wp-gname">{cap(g.good)}</span><b className="wp-gnum">{num(g.have)}/{num(g.need)}</b></span>)}</span>}
      {w.unmet && <span className="wp-agoods">{w.unmet.map(u => <span key={u.need} className="wp-goodrow" data-testid="alert-unmet" {...tip([`${u.need} unmet`, `−${u.penalty} Morale each`, u.names.join(', ')])}>
        <span className="wp-good" aria-hidden="true">{NEED_GLYPH[u.need] ?? '📦'}</span><span className="wp-gname">{u.need} unmet</span><b className="wp-gnum bad">🙂−{u.penalty}</b><span className="wp-gwho">{u.names.length > 3 ? `${u.names.length} mercs` : u.names.join(', ')}</span></span>)}</span>}
      {w.wastes && w.wastes.length > 0 && <span className="wp-agoods">{w.wastes.map(x => <span key={x.building} className="wp-goodrow" data-testid="alert-tile-row" {...tip([x.building, `${num(x.unused)} WP of its work unused: no tile takes it`, 'Buy a tile on its card'])}>
        <span className="wp-good" aria-hidden="true">⚒️</span><span className="wp-gname">{x.building}</span><b className="wp-gnum">{num(x.unused)} WP unused</b></span>)}</span>}
      {open && w.kind !== 'short' && <span className="wp-atext">{w.text}</span>}
      {w.kind === 'unstaffed' && <span className="wp-down" role="img" {...tip(['Morale falls', `${w.need} not served`])}>🙂▼</span>}
      {fix && <ChoiceBtn c={fix} send={send} kind="small">{fixWord(w)} ▸</ChoiceBtn>}
    </div>
  );
}

export function WeekPlan({ s, cs, send, act }: ScreenProps) {
  const p = weekPlan(s);
  // the hunger and thirst badges on the faces (hungerPreview, the same lines the warnings come from)
  const marks = new Map<string, BadgeSpec[]>();
  for (const h of hungerPreview(s)) {
    const kind = h.need === 'Food' ? (h.leaving ? 'hungryLeaving' : 'hungry') : (h.leaving ? 'thirstyLeaving' : 'thirsty');
    marks.set(h.unit, [...(marks.get(h.unit) ?? []), { kind, n: h.streak, tip: [h.text] }]);
  }
  // each building's key icon once (buildingKey: the icon its base tile's output chip shows)
  const icons = new Map<string, string>();
  const keyIcon = (b: string): string => icons.get(b) ?? (icons.set(b, buildingKey(s, b).icon), icons.get(b)!);
  return (
    <section className="screen wp-screen" data-testid="weekplan-screen">
      <ScreenHead title="Week plan" icon="🗓️" cs={cs} send={send} />
      <div className="wp-alerts" data-testid="weekplan-alerts">
        {p.warnings.length
          ? p.warnings.map((w, i) => <Alert key={i} w={w} fix={cs.find(c => c.id === `wf${i + 1}`)} s={s} cs={cs} act={act} send={send} calendar={p.calendar} />) /* the engine numbers the links by the warning's place */
          : <Chip icon="✓" text="All set" tone="ok" tip={['All set', 'Everyone has something to do and every need is covered']} />}
      </div>
      <div className="wp-lanes" data-testid="weekplan-lanes">
        {LANES.map(l => {
          const rows = p.rows.filter(r => r.kind === l.kind);
          if (!rows.length) return null;
          return (
            <section key={l.kind} className={`wp-lane${l.kind === 'idle' ? ' idle' : ''}`} data-testid={`lane-${l.kind}`}>
              <header className="wp-lhead" {...tip([l.name, `${rows.length}`])}><span aria-hidden="true">{l.icon}</span><span className="wp-lname">{l.name}</span><span className="wp-ln">{rows.length}</span></header>
              <div className="wp-lfaces">
                {rows.map(r => { const m = unitById(s, r.unit); return m ? <Face key={r.unit} m={m} row={r} mark={r.building ? keyIcon(r.building) : undefined} badges={marks.get(r.unit)} /> : null; })}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
