// D-1126: the week's paper, the Conditions panel and the calendar. D-1187: the paper gamified as the week report was (D-1184). Each reads the
// engine's views only (paperView, conditions, yearView); the CLI prints the same reads (paperLines, conditionLines, calendarLines).

import type { CSSProperties } from 'react';
import { aheadView, conditions, effectText, eventBanner, nextThreat, paperView, yearView, type AheadCell, type ConditionView } from '../../engine/index';
import { EventPic, ScreenHead, castOf, eventPath } from './common';
import type { ScreenProps } from './props';
import type { GameState, Merc } from '../../engine/types';
import type { MomentChange } from '../../engine/index';
import { unitById, type Mood } from '../look';
import { MomentScene, PAIR_MARKS, SaysLine, momentBackdrop, soloMark } from './MomentScene';
import { entranceTier, holdImg, holdRoomSpec } from '../hold/art';
import { baseBiome, seasonAt, FACTION } from '../../engine/index';
import { Banner } from './Embassy';

import type { PaperCondition, PaperItem } from '../../engine/events/paper';
import type { EventChip } from '../../engine/events/banner';
import { Chip, PortraitCard, useUnitCard } from '../kit';
import { GoodIcon } from '../GoodIcon';
import { SkillIcon } from '../SkillIcon';
import { Face } from '../ui';
import './results.css';
import './paper.css';

const STAR = (n: number): string => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');
/** D-1187 (D-1103 point 764), D-1103 point 777: one page: the front page (the headlines as cards, the news) and the company (the moment
 *  of the week, the notices) in the main column, the world (the conditions in force, what is coming, abroad) small beside it. */
const ICON_OF = (x: { good?: boolean }): string => (x.good === false ? '⚠️' : '✨');
/** A face opens its unit's card, on a click and a right-click (the report's way). */
const cardPress = (open: () => void) => ({ style: { cursor: 'pointer' }, onClick: open, onContextMenu: (e: { preventDefault: () => void }) => { e.preventDefault(); open(); } });

/**
 * The week's paper, gamified (D-1187, the week report's rules, D-1184): it opens with the coming 12 weeks (D-1147, point 618), then three
 * pages. Each headline is a card: its title and stars, its facts as chips, its line small, Go ▸, and the merc's comment as a face and a
 * bubble under it (the comment the week report's call wrote ahead, D-1187). The news, the conditions and the notices are cards and tiles
 * with faces and chips; every fact the text UI prints is still on its page (the conditions' answers as faces and goods).
 */
export function Paper({ s, cs, send, act, prefs }: ScreenProps) {
  const v = paperView(s), speed = prefs.speed, banner = eventBanner(s), heroes = v.front.filter(f => f.pic).sort((a, b) => b.star - a.star), rest = v.front.filter(f => !f.pic);
  // D-1147: a moment's units for its scene (a merc who has since left has no sprite: the line alone stands)
  const units = (ids: string[] | undefined): Merc[] => (ids ?? []).map(id => unitById(s, id)).filter((m): m is Merc => !!m);
  const pair = v.moment && v.moment.ids.length === 2 ? units(v.moment.ids) : [];
  let i = 0; // the cards' order of entry (--i)
  const at = (): CSSProperties => ({ '--i': i++ } as CSSProperties);
  return (
    <section className="screen paper pp2" data-testid="paper">
      <ScreenHead title="The week's paper" icon="📰" cs={cs} send={send} right={<span className="note">{v.date} · week {v.week}</span>} />
      <div className="pp-ahead" data-testid="paper-ahead">{/* D-1147 (D-1103 point 618): the paper starts with the coming 12 weeks, drawn */}
        <AheadStrip cells={aheadView(s)} />
      </div>
      {/* D-1103 point 777 ("TABS in front paper is bad. can you make them not tabs if possible? just make world small or something"): one page,
          the front page and the company in the main column, the world small beside it */}
      <div className="pp-cols">
      <div className="pp-body pp-main" data-page="front">
      {/* D-1103 point 1558 (the designer: "fold it into the newspaper so the image can be entire page or something" / "so no more separate
          event notif popup"): the week's list event leads the paper under the calendar (the designer: "the newspaper top bar should still be calendar"), at the top of the wide left column, the week's conditions and what is coming beside it ("make the newspaper two columns, with the left column wide"), its picture across the whole page, its effects as chips with pictures */}
      {heroes.map((f, k) => {
        const b = banner.find(x => x.id === f.id), path = b && eventPath(s, b);
        return (
          <article key={`hero-${k}`} className={`pp-hero st${Math.min(5, Math.max(1, Math.floor(f.star)))} ${f.good === false ? 'bad' : 'good'}`} /* point 1638: its size by its stars */ data-testid="pp-headline" data-hero="1" data-card={`hero-${k}`} style={at()}>
            <h2 className="pp-hero-t"><span className="pp-cic" aria-hidden="true">{ICON_OF(f)}</span><span className="pp-ct">{f.title}</span><span className="pp-star">{STAR(f.star)}</span></h2>
            <EventPic pic={f.pic!} good={f.good !== false} icon={ICON_OF(f)} cast={castOf(s, f.people)} />
            <div className="pp-hero-foot">
              <p className="pp-hero-line">{f.line}</p>
              {f.why && <p className="pp-why" data-testid="paper-why"><b>Why:</b> {f.why}</p>}
              <Chips s={s} chips={f.chips} size="md" />
              {path && <button type="button" className="btn go pp-go" data-testid="paper-go" onClick={() => { for (const c of path) act(c.cmd); }}>Go ▸</button>}
            </div>
            {f.comment && <Says s={s} c={f.comment} good={f.good !== false} />}
          </article>
        );
      })}
        {<>
          {v.review && <div className="pp-card pp-review" data-testid="paper-review" data-card="review" style={at()}>
            <h3 className="pp-ch"><span className="pp-cic" aria-hidden="true">🎉</span>Year {v.review.year} in review</h3>
            {v.review.lines.length ? <ul className="pp-rows">{v.review.lines.map((l, k) => <li key={k} className="pp-row"><span className="pp-line">{l}</span></li>)}</ul> : <p className="note">A quiet year.</p>}
          </div>}
          {!v.front.length && !v.news.length && <p className="pp-quiet" data-testid="paper-front">📰 A quiet week: no headlines.</p>}
          {rest.length > 0 && <div className="pp-heads" data-testid="paper-front">{rest.map((f, k) => {
            const b = banner.find(x => x.id === f.id), path = b && eventPath(s, b);
            return (
              <article key={k} className={`pp-card pp-head ${f.good === false ? 'bad' : 'good'}${k === 0 ? ' lead' : ''}`} data-testid="pp-headline" data-card={`head-${k}`} style={at()}>
                <h3 className="pp-ch"><span className="pp-cic" aria-hidden="true">{ICON_OF(f)}</span><span className="pp-ct">{f.title}</span><span className="pp-star">{STAR(f.star)}</span></h3>
                <Chips s={s} chips={f.chips} />
                <p className="pp-line">{f.line}{f.gave && !f.chips.length ? ` ${f.gave}` : ''}</p>
                {f.why && <p className="pp-why" data-testid="paper-why"><b>Why:</b> {f.why}</p>}
                {/* D-1150 (point 634): the Go ▸ the event banner offered, to the screen its answer points at */}
                {path && <button type="button" className="btn small go pp-go" data-testid="paper-go" onClick={() => { for (const c of path) act(c.cmd); }}>Go ▸</button>}
                {f.comment && <Says s={s} c={f.comment} good={f.good !== false} />}
              </article>
            );
          })}</div>}
          {v.news.length > 0 && <div className="pp-card pp-news" data-card="news" style={at()}>
            <h3 className="pp-ch"><span className="pp-cic" aria-hidden="true">🗞️</span>News<b className="pp-n">{v.news.length}</b></h3>
            <ul className="pp-tiles">{v.news.map((n, k) => {
              const one = n.id.startsWith('solo.') ? units(n.people).slice(0, 1) : [];
              return (
                <li key={k} className={`pp-tile ${n.good === false ? 'bad' : 'good'}`} data-testid="paper-news">
                  {/* D-1147: a solo moment shows its merc with a thought bubble */}
                  {one.length ? <MomentScene units={one} good={n.good !== false} marks={[soloMark(n.id)]} speed={speed} small testid="paper-solo-scene" /> : n.pic ? <EventPic pic={n.pic} good={n.good !== false} icon={ICON_OF(n)} small /> : <span className="pp-tic" aria-hidden="true">{ICON_OF(n)}</span>}
                  <span className="pp-tbody"><b className="pp-tt">{n.title}</b><Chips s={s} chips={n.chips} /><span className="pp-line">{n.line}{n.gave && !n.chips.length ? ` ${n.gave}` : ''}</span>{n.why && <span className="pp-why" data-testid="paper-why"><b>Why:</b> {n.why}</span>}</span>
                </li>
              );
            })}</ul>
          </div>}
        </>}
        {<>
          {v.moment && <div className="pp-card pp-moment" data-testid="paper-moment" data-card="moment" style={at()}>{/* D-1127 (point 492): the moment of the week */}
            <h3 className="pp-ch"><span className="pp-cic" aria-hidden="true">💬</span>Moment of the week<span className="pp-sub">{v.moment.names.join(' and ')}</span></h3>
            {pair.length === 2 && <MomentScene units={pair} good={v.moment.good} marks={PAIR_MARKS[v.moment.good ? 'good' : 'bad']} speed={speed} testid="paper-moment-scene" backdrop={momentBackdrop(s, v.moment.room)} />}
            <p className="pp-mline">{v.moment.line}</p>
            {v.moment.change && <MomentChangeLine c={v.moment.change} />}
          </div>}
          <div className="pp-card" data-testid="paper-company" data-card="company" style={at()}>
            <h3 className="pp-ch"><span className="pp-cic" aria-hidden="true">🏰</span>In the company<b className="pp-n">{v.notices.length}</b></h3>
            {v.notices.length ? <ul className="pp-tiles">{v.notices.map((n, k) => <Notice key={k} s={s} n={n} />)}</ul> : <p className="note">Nothing new.</p>}
          </div>
        </>}
      </div>
      <aside className="pp-body pp-side" data-page="world" data-testid="paper-world">
        {<>
          {v.thisWeek.length > 0 && <div className="pp-card pp-conds" data-testid="paper-week" data-card="week" style={at()}>
            <h3 className="pp-ch"><span className="pp-cic" aria-hidden="true">⚖️</span>This week<b className="pp-n">{v.thisWeek.length}</b></h3>
            <ul className="pp-rows">{v.thisWeek.map((c, k) => <CondRow2 key={k} s={s} c={c} />)}</ul>
          </div>}
          <div className="pp-card" data-testid="paper-coming-card" data-card="coming" style={at()}>
            <h3 className="pp-ch"><span className="pp-cic" aria-hidden="true">🔮</span>Coming up<b className="pp-n">{v.coming.length}</b></h3>
            {v.coming.length ? <ul className="pp-rows pp-coming" data-testid="paper-coming">{v.coming.map((c, k) => (
              <li key={k} className={`pp-row${c.bad ? ' bad' : ''}`}>
                <span className="pp-when"><b>W{c.week}</b><span>{c.in === 1 ? 'next week' : `in ${c.in} wk`}</span></span>
                <span className="pp-tic" aria-hidden="true">{AHEAD_ICON[c.kind] ?? (c.bad ? '⚠️' : '✨')}</span>
                <span className="pp-tbody"><b className="pp-tt">{c.title}{c.star ? <span className="pp-star"> {STAR(c.star)}</span> : null}</b>{c.chips?.length ? <Chips s={s} chips={c.chips} /> : <span className="pp-line">{c.text}</span>}</span>
              </li>
            ))}</ul> : <p className="note">Nothing announced for the next weeks.</p>}
          </div>
          {v.abroad.length > 0 && <div className="pp-card" data-testid="paper-abroad" data-card="abroad" style={at()}>
            <h3 className="pp-ch"><span className="pp-cic" aria-hidden="true">🏳️</span>Abroad<b className="pp-n">{v.abroad.length}</b></h3>
            <ul className="pp-rows">{v.abroad.map((a, k) => <li key={k} className="pp-row"><span className="pp-tic" aria-hidden="true">🏳️</span><span className="pp-line">{a}</span></li>)}</ul>
          </div>}
          {v.gifts && <div className="pp-card" data-testid="paper-gifts" data-card="gifts" style={at()}>{/* D-1103 point 1324: the factions' gifts under way, once the Embassy is built */}
            <h3 className="pp-ch"><span className="pp-cic" aria-hidden="true">🎁</span>Faction gifts<b className="pp-n">{v.gifts.length}</b></h3>
            {v.gifts.length ? <ul className="pp-rows">{v.gifts.map((g, k) => (
              <li key={k} className="pp-row" data-testid="paper-gift">
                <span className="pp-when"><b>{g.weeks === 1 ? 'next' : `~${g.weeks}`}</b><span>{g.weeks === 1 ? 'week' : 'wk'}</span></span>
                <span className="pp-tic" aria-hidden="true">{FACTION[g.faction] ? <Banner f={FACTION[g.faction]!} size={18} /> : '🏳️'}</span>
                <span className="pp-tbody"><b className="pp-tt">{g.lane === 'gift' ? '🎁' : '🧑'} {g.name}</b><span className="pp-line">{g.text} (step {g.step})</span></span>
              </li>
            ))}</ul> : <p className="note">None under way: raise favour at the Embassy.</p>}
          </div>}
        </>}
      </aside>
      </div>
    </section>
  );
}

/** D-1187: an item's chips (the engine's EventChip: a good's picture, else its icon; the tone its colour). */
export function Chips({ s, chips, size = 'sm' }: { s: GameState; chips: EventChip[]; size?: 'sm' | 'md' }) {
  // D-1103 point 1639: who it lands on first (faces, or a group's count), then the thing's own picture, then the amount
  const icon = (c: EventChip) => <>
    {(c.units ?? []).map(id => <Face key={id} m={unitById(s, id)} />)}{c.crowd && <span className="pp-crowd">👥{c.crowd === 'all' ? '' : <b>{c.crowd}</b>}</span>}
    {c.good ? <GoodIcon good={c.good} /> : c.faction && FACTION[c.faction] ? <Banner f={FACTION[c.faction]!} size={14} /> : <>{c.icon}{c.skill && <SkillIcon skill={c.skill} />}</>}
  </>;
  return chips.length ? <span className="pp-chips">{chips.map((c, k) => <Chip key={k} size={size} icon={icon(c)} text={c.text} tone={c.tone === 'bad' ? 'bad' : 'ok'} />)}</span> : null;
}

/** D-1187: a condition in force: ▲/▼ and its name, the effect and weeks left as chips, its answer as faces (who works it) and goods (the
 *  stock), else its answer's sentence; where it came from small. */
function CondRow2({ s, c }: { s: ScreenProps['s']; c: PaperCondition }) {
  const card = useUnitCard(), staff = (c.staff ?? []).map(id => unitById(s, id)).filter((m): m is Merc => !!m), data = c.staff || c.stock;
  return (
    <li className={`pp-row pp-cond ${c.good ? 'good' : 'bad'}`} data-testid="paper-cond">
      <span className="pp-tic" aria-hidden="true">{c.good ? '▲' : '▼'}</span>
      <span className="pp-tbody">
        <b className="pp-tt">{c.name}</b>
        <Chips s={s} chips={c.chips} />
        {data ? <span className="pp-answer">
          {c.staff && (staff.length ? <span className="wr-hand">{staff.map(m => <span key={m.id} className="wr-fwho" {...cardPress(() => card.openUnit(m.id))}><PortraitCard m={m} size="xs" level={false} tip={[m.name]} /></span>)}</span> : <Chip size="sm" icon="👷" text="nobody works it" tone="bad" />)}
          {staff.length > 0 && <span className="pp-names">{staff.map(m => m.name).join(', ')}</span>}
          {c.by != null && <Chip size="sm" icon="🏠" text={c.by ? `served by the ${c.by}` : 'its building is not built'} tone={c.by ? 'plain' : 'bad'} />}
          {(c.stock ?? []).map(g => <Chip key={g.good} size="sm" icon={<GoodIcon good={g.good} />} n={g.n} text={g.good} tone={g.n > 0 ? 'plain' : 'bad'} />)}
          {c.stock && !c.stock.length && <Chip size="sm" icon="📦" text="none in stock" tone="bad" />}
        </span> : <span className="pp-line">{c.answer}</span>}
        <span className="pp-src">from {c.source}</span>
      </span>
    </li>
  );
}

/** D-1187: a notice's kind (its post id after `co.` or `rel.`) as an icon and a short bold label; the whole line stays under it. */
const NOTICE: Record<string, [string, string]> = {
  joined: ['➕', 'Joined'], wonOver: ['🤝', 'Won over'], captured: ['⛓️', 'Captive taken'], enthralled: ['⛓️', 'Became a thrall'], skill_star: ['⭐', 'New star'],
  left: ['🚪', 'Left'], sold: ['💰', 'Sold'], escaped: ['🏃', 'Escaped'], year: ['🎂', 'A year with us'],
  friend: ['🤝', 'Friends'], goodFriend: ['🤝', 'Good friends'], bestFriend: ['🤝', 'Best friends'], rival: ['⚔️', 'Rivals'], nemesis: ['⚔️', 'Nemeses'], drifted: ['💨', 'Drifted apart'],
  hatchet: ['🕊️', 'Made peace'], love: ['💞', 'In love'], trouble: ['💢', 'Trouble'], brokeUp: ['💔', 'Broke up'], madeUp: ['💞', 'Made up'], kinFound: ['👪', 'Kin found'],
};
const BAD_NOTICE = new Set(['left', 'sold', 'escaped', 'rival', 'nemesis', 'drifted', 'trouble', 'brokeUp']);
/** D-1187: a company notice as a tile: the faces of the people it names (a unit gone: the kind's icon), the kind's label and stars, its line. */
function Notice({ s, n }: { s: ScreenProps['s']; n: PaperItem }) {
  const card = useUnitCard(), who = (n.people ?? []).map(id => unitById(s, id)).filter((m): m is Merc => !!m);
  const kind = n.id.replace(/^(co|rel)\./, ''), [icon, label] = NOTICE[kind] ?? ['🏰', ''];
  return (
    <li className={`pp-tile ${BAD_NOTICE.has(kind) ? 'bad' : 'good'}`} data-testid="paper-notice" data-kind={kind}>
      {who.length ? <span className="wr-hand">{who.map(m => <span key={m.id} className="wr-fwho" {...cardPress(() => card.openUnit(m.id))}><PortraitCard m={m} size="xs" level={false} tip={[m.name]} /></span>)}</span> : <span className="pp-tic big" aria-hidden="true">{icon}</span>}
      <span className="pp-tbody">
        <b className="pp-tt">{who.length > 0 && label ? <span className="pp-pic" aria-hidden="true">{icon} </span> : null}{label}{label ? ' ' : ''}<span className="pp-star">{STAR(n.star)}</span></b>
        <span className="pp-line">{n.title}</span>
      </span>
    </li>
  );
}

/** D-1155, D-1159 (D-1103 points 642, 646): a merc's comment as its face with a speech bubble; a unit since gone keeps the plain quote.
 *  D-1187: the line is the week report's call's (written ahead) with the face that call picked; the template's face is the item's way. */
function Says({ s, c, good }: { s: ScreenProps['s']; c: NonNullable<PaperItem['comment']>; good: boolean }) {
  const u = unitById(s, c.unit), mood = (c.face as Mood | undefined) ?? (good ? 'happy' : 'serious');
  return u ? <SaysLine unit={u} name={c.name} line={c.line} mood={mood} testid="paper-says" /> : <p className="pp-comment"><b>{c.name}:</b> “{c.line}”</p>;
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
export const AHEAD_ICON: Record<string, string> = { threat: '⚔️', winter: '❄️', spring: '🌱', year: '🎉', wedding: '💍', faction: '🏳️' };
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
