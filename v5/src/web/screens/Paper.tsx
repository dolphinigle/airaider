// D-1126: the week's paper, the Conditions panel and the calendar, plain and readable (the layout goes to playtest). Each reads the
// engine's views only (paperView, conditions, yearView); the CLI prints the same reads (paperLines, conditionLines, calendarLines).

import { aheadView, conditions, effectText, eventBanner, nextThreat, paperView, yearView, type AheadCell, type ConditionView } from '../../engine/index';
import { ScreenHead, eventPath } from './common';
import type { ScreenProps } from './props';
import type { Merc } from '../../engine/types';
import type { MomentChange } from '../../engine/index';
import { unitById } from '../look';
import { MomentScene, PAIR_MARKS, SaysLine, soloMark } from './MomentScene';
import type { PaperItem } from '../../engine/events/paper';
import './paper.css';

const STAR = (n: number): string => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');

/** The week's paper: front page, this week, coming up, abroad, in the company. */
export function Paper({ s, cs, send, act, prefs }: ScreenProps) {
  const v = paperView(s), speed = prefs.speed, banner = eventBanner(s);
  // D-1147: a moment's units for its scene (a merc who has since left has no sprite: the line alone stands)
  const units = (ids: string[] | undefined): Merc[] => (ids ?? []).map(id => unitById(s, id)).filter((m): m is Merc => !!m);
  const pair = v.moment && v.moment.ids.length === 2 ? units(v.moment.ids) : [];
  return (
    <section className="screen paper" data-testid="paper">
      <ScreenHead title="The week's paper" icon="📰" cs={cs} send={send} right={<span className="note">{v.date} · week {v.week}</span>} />
      <div className="pp-sec" data-testid="paper-ahead">{/* D-1147 (D-1103 point 618): the coming 12 weeks, drawn; the written lines below, shorter */}
        <h3 className="pp-h">The next {AHEAD_WEEKS} weeks</h3>
        <AheadStrip cells={aheadView(s)} />
        {v.coming.length > 0 && <ul className="pp-list pp-coming" data-testid="paper-coming">{v.coming.map((c, i) => <li key={i} className={c.bad ? 'bad' : ''}><b>W{c.week} {c.title}:</b> {c.text}</li>)}</ul>}
      </div>
      {v.review && (
        <div className="pp-sec pp-review" data-testid="paper-review">
          <h3 className="pp-h">Year {v.review.year} in review</h3>
          {v.review.lines.length ? <ul className="pp-list">{v.review.lines.map((l, i) => <li key={i}>{l}</li>)}</ul> : <p className="note">A quiet year.</p>}
        </div>
      )}
      <div className="pp-sec" data-testid="paper-front">
        <h3 className="pp-h">Front page</h3>
        {!v.front.length && !v.news.length && <p className="note">A quiet week: no headlines.</p>}
        {v.front.map((f, i) => (
          <article key={i} className={`pp-head ${f.good === false ? 'bad' : 'good'}`}>
            <h4>{f.title} <span className="pp-star">{STAR(f.star)}</span></h4>
            <p>{f.line}{f.gave ? ` ${f.gave}` : ''}</p>
            {f.comment && <Says s={s} c={f.comment} good={f.good !== false} />}
            {/* D-1150 (point 634): the Go ▸ the event banner offered, to the screen its answer points at */}
            {(() => { const b = banner.find(x => x.id === f.id), path = b && eventPath(s, b); return path ? <button type="button" className="btn small go pp-go" data-testid="paper-go" onClick={() => { for (const c of path) act(c.cmd); }}>Go ▸</button> : null; })()}
          </article>
        ))}
        {v.news.length > 0 && <ul className="pp-list">{v.news.map((n, i) => {
          const text = <><b>{n.title}:</b> {n.line}{n.gave ? ` ${n.gave}` : ''}</>, one = n.id.startsWith('solo.') ? units(n.people).slice(0, 1) : [];
          // D-1147: a solo moment shows its merc with a thought bubble beside the line
          return one.length ? <li key={i} className="pp-solo"><MomentScene units={one} good={n.good !== false} marks={[soloMark(n.id)]} speed={speed} small testid="paper-solo-scene" /><span>{text}</span></li> : <li key={i}>{text}</li>;
        })}</ul>}
      </div>
      <div className="pp-sec" data-testid="paper-week">
        <h3 className="pp-h">This week</h3>
        {v.thisWeek.length ? <ul className="pp-list">{v.thisWeek.map((c, i) => (
          <li key={i} className={c.good ? 'good' : 'bad'}><b>{c.good ? '▲' : '▼'} {c.name}:</b> {c.text} <span className="note">({c.left}; from {c.source})</span><br /><span className="pp-answer">{c.answer}</span></li>
        ))}</ul> : <p className="note">No conditions in force.</p>}
      </div>
      <div className="pp-sec" data-testid="paper-abroad">
        <h3 className="pp-h">Abroad</h3>
        {v.abroad.length ? <ul className="pp-list">{v.abroad.map((a, i) => <li key={i}>{a}</li>)}</ul> : <p className="note">All quiet between the factions.</p>}
      </div>
      {v.moment && <div className="pp-sec" data-testid="paper-moment">{/* D-1127 (point 492): the moment of the week */}
        <h3 className="pp-h">Moment of the week · {v.moment.names.join(' and ')}</h3>
        {pair.length === 2 && <MomentScene units={pair} good={v.moment.good} marks={PAIR_MARKS[v.moment.good ? 'good' : 'bad']} speed={speed} testid="paper-moment-scene" />}
        <p>{v.moment.line}</p>
        {v.moment.change && <MomentChangeLine c={v.moment.change} />}
      </div>}
      <div className="pp-sec" data-testid="paper-company">
        <h3 className="pp-h">In the company</h3>
        {v.company.length ? <ul className="pp-list">{v.company.map((a, i) => <li key={i}>{a}</li>)}</ul> : <p className="note">Nothing new.</p>}
      </div>
    </section>
  );
}

/** D-1155, D-1159 (D-1103 points 642, 646): a merc's comment as its face with a speech bubble; a unit since gone keeps the plain quote. The
 *  comment is the engine's template (no AI call writes it), so its face is the item's way: good news happy, bad news serious. */
function Says({ s, c, good }: { s: ScreenProps['s']; c: NonNullable<PaperItem['comment']>; good: boolean }) {
  const u = unitById(s, c.unit);
  return u ? <SaysLine unit={u} name={c.name} line={c.line} mood={good ? 'happy' : 'serious'} testid="paper-says" /> : <p className="pp-comment"><b>{c.name}:</b> “{c.line}”</p>;
}

/** D-1155 (D-1103 point 639): what the moment changed, the engine's own line with its ▲/▼ and the tie it tipped in the ok/bad colours. */
function MomentChangeLine({ c }: { c: MomentChange }) {
  const sg = (n: number): string => (n > 0 ? `+${n}` : `${n}`);
  return (
    <p className="pp-change" data-testid="paper-moment-change" title={c.text}>
      Opinion of each other: {c.points ? <b className={c.points > 0 ? 'up' : 'down'}>{c.points > 0 ? '▲' : '▼'} {sg(c.points)}</b> : 'no change'} (now {sg(c.now)})
      {c.tie && <>; they <b className={c.tie.good ? 'up' : 'down'}>{c.tie.text}</b></>}.
    </p>
  );
}

function CondRow({ c, week }: { c: ConditionView; week: number }) {
  return <li className={c.good ? 'good' : 'bad'}><b>{c.name}</b>{c.target && !c.name.includes(c.target) ? ` (${c.target})` : ''}: {effectText(c.effect)} <span className="note">· from {c.source} · {c.to <= week ? 'this week' : `${c.to - week + 1} weeks left`}</span></li>;
}

/** The Conditions panel (point 472): the buffs and debuffs in force, apart. */
export function Conditions({ s, cs, send }: ScreenProps) {
  const all = conditions(s), good = all.filter(c => c.good), bad = all.filter(c => !c.good);
  return (
    <section className="screen paper" data-testid="conditions">
      <ScreenHead title="Conditions" icon="⚖️" cs={cs} send={send} right={<span className="note">the buffs and debuffs in force</span>} />
      <div className="pp-sec"><h3 className="pp-h">Buffs</h3>{good.length ? <ul className="pp-list">{good.map((c, i) => <CondRow key={i} c={c} week={s.week} />)}</ul> : <p className="note">None.</p>}</div>
      <div className="pp-sec"><h3 className="pp-h">Debuffs</h3>{bad.length ? <ul className="pp-list">{bad.map((c, i) => <CondRow key={i} c={c} week={s.week} />)}</ul> : <p className="note">None.</p>}</div>
    </section>
  );
}

const SEASON_ICON = ['🌱', '☀️', '🍂', '❄️'];
const AHEAD_WEEKS = 12;
/** D-1147: each strip item's icon by what it is (a headline or rumoured event by good or bad). */
const AHEAD_ICON: Record<string, string> = { threat: '⚔️', winter: '❄️', spring: '🌱', year: '🎉', wedding: '💍', faction: '🏳️' };
const aheadIcon = (x: AheadCell['items'][number]): string => AHEAD_ICON[x.kind] ?? (x.bad ? '⚠️' : '✨');
/** D-1147 (point 618): the coming weeks as a strip of cells, this week first (D-1143's "this week" look): each with its week, its season (named
 * where it turns, its icon on every cell) and what falls on it, an icon, the name and the star; every word on the cell, none in a tip. */
function AheadStrip({ cells }: { cells: AheadCell[] }) {
  return <ol className="ahead" data-testid="ahead-strip">{cells.map((c, i) => {
    const turn = i === 0 || cells[i - 1]!.season !== c.season;
    return <li key={c.week} className={`ahead-cell cal-cell s${c.seasonIndex}${c.now ? ' now' : ''}`} data-testid="ahead-week" data-week={c.week}>
      <div className="ahead-wk"><span aria-hidden="true">{SEASON_ICON[c.seasonIndex]}</span> W{c.week}{c.now && <span className="cal-when">this week</span>}</div>
      {turn && <div className="ahead-season">{c.season}</div>}
      {c.items.map((x, k) => <div key={k} className={`ahead-item${x.bad ? ' bad' : ''}`} data-testid="ahead-item"><span aria-hidden="true">{aheadIcon(x)}</span> {x.title}{x.star ? <span className="pp-star"> {STAR(x.star)}</span> : null}</div>)}
    </li>;
  })}</ol>;
}
/** D-1143: each cell says where it sits in time in words (past weeks no longer read as coming ones; never colour alone). */
const CAL_WHEN: Record<string, string> = { before: 'before the game', past: 'past', now: 'this week', coming: '' };
/** The calendar (point 469): the year's 12 weeks in four season bands; past weeks with their headline, coming ones with what is announced. */
export function CalendarScreen({ s, cs, send }: ScreenProps) {
  const v = yearView(s), threat = nextThreat(s);
  const bands = [0, 1, 2, 3].map(i => v.cells.filter(c => c.seasonIndex === i)).filter(b => b.length);
  return (
    <section className="screen paper" data-testid="calendar-view">
      <ScreenHead title={`Calendar · Year ${v.year}`} icon="📅" cs={cs} send={send} right={<span className="note">{threat ? `next threat: ${threat}` : 'no threat announced'}</span>} />
      <div className="cal-bands">
        {bands.map((b, i) => (
          <div key={i} className="cal-band">
            <h3 className="pp-h">{SEASON_ICON[b[0]!.seasonIndex]} {b[0]!.season}</h3>
            <div className="cal-cells">
              {b.map(c => (
                <div key={c.week} className={`cal-cell ${c.when}`} data-testid="calendar-cell">
                  <div className="cal-date">{c.date}{c.week >= 1 ? ` · week ${c.week}` : ''}{CAL_WHEN[c.when] && <span className="cal-when">{CAL_WHEN[c.when]}</span>}</div>
                  {c.headline && <div className="cal-head">{c.headline}</div>}
                  {c.coming.map((x, k) => <div key={k} className="cal-coming">{x}</div>)}
                  {c.spans.map((x, k) => <div key={k} className="cal-span">{x}</div>)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
