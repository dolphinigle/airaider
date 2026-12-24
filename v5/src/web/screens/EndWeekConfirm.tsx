// D-0628: End week asks first. The popup shows the Week plan's lanes (faces under each activity, a count; Idle stands out), its
// warnings as alert cards with their facts written on them (D-0637: nothing needed sits in a hover tip; lanes grouped by quest and workplace, names under faces), and the week's expected gold and goods (made, used, net, after; a short good red). A pure
// read of the engine's endWeekSummary (weekPlan, previewWeek, stockView); Confirm (Enter) ends the week, Back (Esc, outside) closes.

import { useEffect } from 'react';
import { RESOURCE_GLYPH, buildingKey, endWeekSummary, missingTiles, type EndWeekGood, type PlanWarning } from '../../engine/index';
import type { Choice, Merc } from '../../engine/types';
import { cap, unitById } from '../look';
import { GoodIcon } from '../GoodIcon';
import { Chip, Modal, num, tip } from '../kit';
import { Alert, Face } from './WeekPlan';
import { AHEAD_ICON, Chips } from './Paper';
import type { ScreenProps } from './props';
import './weekplan.css';
import './endweek.css';

const signed = (n: number): string => `${n > 0.05 ? '+' : ''}${num(n)}`;
const pctOf = (x: number): string => `${Math.round(x * 100)}%`;
const STAR = (n: number): string => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');

// D-1143: SHORT only when the week's needs run out of the good (after the week's work); LOW when it is out or lasts few weeks
// D-1103 point 970: a LOW good says when it runs out ("out next week", "out in 3 wk"); P.food.lowWeeks is 3
const goodTag = (g: EndWeekGood): string | null => (g.short ? 'short' : g.low ? (g.stock <= 1e-9 ? 'out' : (g.weeks ?? 0) <= 1 ? 'out next week' : `out in ${g.weeks} wk`) : null);
function GoodRow({ g }: { g: EndWeekGood }) {
  const tag = goodTag(g);
  return (
    <div className={`ew-good${g.short ? ' short' : g.low ? ' low' : ''}`} data-testid="ew-good" data-good={g.good}
      {...tip([cap(g.good), `made ${num(g.made)} · used ${num(g.used)}`, `stock ${num(g.stock)} → ${num(g.after)}`, g.short ? 'runs out this week: each gets part of its share' : tag ? `low: ${tag}` : null])}>
      <span className="ew-gic" aria-hidden="true"><GoodIcon good={g.good} /></span>
      <span className="ew-gname">{cap(g.good)}</span>
      <b className={`ew-net ${g.net > 0.05 ? 'up' : g.net < -0.05 ? 'down' : ''}`}>{signed(g.net)}</b>
      <span className="ew-after">→ {num(g.after)}</span>
      {tag && <span className="ew-short">{tag}</span>}
    </div>
  );
}

/** D-1103 point 999 (the designer: "tile missing warning at end week should be scarier / more obvious", "same with idle mercs"): idle units
 *  and work no tile takes are loud red banners at the top, as the missing quest (point 945), with the way to fix it. */
const LOUD = new Set<PlanWarning['kind']>(['idle', 'tiles']);
function LoudWarn({ x, s, cs, send, act, onClose }: { x: PlanWarning; onClose: () => void } & Pick<ScreenProps, 's' | 'cs' | 'send' | 'act'>) {
  const fix: Choice | undefined = x.fix && cs.find(c => c.cmd.t === 'open' && c.cmd.screen === x.fix!.screen && (x.fix!.id == null || ('id' in c.cmd && c.cmd.id === x.fix!.id)));
  const units = (x.units ?? []).map(id => unitById(s, id)).filter((m): m is Merc => !!m);
  const idle = x.kind === 'idle';
  // D-1103 point 2165: every missing tile in one press, the popup staying open; null: a tile would not help, the building wants repainting
  const miss = idle ? null : missingTiles(s), part = !!miss && miss.canN > 0 && miss.canN < miss.n;
  return (
    <div className="ew-noquest ew-loud" data-testid={`ew-loud-${x.kind}`} role="alert">
      <span className="ew-loud-ic" aria-hidden="true">⚠️</span>
      <b>{idle ? `${units.length} idle` : 'Work wasted'}</b>
      <span className="note">{idle ? 'no Job: they make nothing this week' : 'no tile takes it'}</span>
      {idle && <span className="ew-faces">{units.map(m => <span key={m.id} className="ew-face"><Face m={m} size="xs" /><span className="ew-fname">{m.name.split(' ')[0]}</span></span>)}</span>}
      {!idle && (x.wastes ?? []).map(w => <span key={w.building} className="wp-goodrow" data-testid="ew-loud-tile-row"><span className="wp-good" aria-hidden="true">⚒️</span><span className="wp-gname">{w.building}</span><b className="wp-gnum bad">{num(w.unused)} WP lost</b></span>)}
      {miss && <button type="button" className="btn go" data-testid="ew-buy-tiles" disabled={!miss.canN} {...tip([Object.entries(miss.tiles).map(([b, n]) => `${b} +${n}`).join(' · '), miss.canN < miss.n ? `all ${miss.n} cost ${miss.gold} gold` : null])}
        onClick={() => act({ t: 'buyTiles', tiles: miss.tiles })}>⚒️ {part ? `Buy ${miss.canN} of ${miss.n} tiles` : `Buy all tiles (${miss.n})`} 🪙 {num(miss.canN ? miss.canGold : miss.gold)}{miss.canN ? '' : ': not enough gold'}</button>}
      {fix && !miss && <button type="button" className="btn go" data-testid={`ew-fix-${x.kind}`} onClick={() => { onClose(); send(fix); }}>{idle ? '💼 Give Jobs ▸' : '⚒️ Repaint tiles ▸'}</button>}
    </div>
  );
}

export function EndWeekConfirm({ s, cs, send, act, onConfirm, onClose }: Pick<ScreenProps, 's' | 'cs' | 'send' | 'act'> & { onConfirm: () => void; onClose: () => void }) {
  const w = endWeekSummary(s), gold = w.gold;
  const loud = w.warnings.filter(x => LOUD.has(x.kind)), quiet = w.warnings.filter(x => !LOUD.has(x.kind));
  // Enter confirms (a focused button keeps its own Enter: Back on Back)
  useEffect(() => {
    const key = (e: KeyboardEvent): void => { if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); onConfirm(); } };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [onConfirm]);
  return (
    <Modal open onClose={onClose} title={`End week ${s.week}?`} icon="🗓️" wide testid="endweek-confirm">
      <div className="ew-body">
        {/* the designer, 2026-11-15: the quest gets its own block: what it pays, the finds on its path, the squad's odds and risks, in the open */}
        <section className="ew-sec" data-testid="ew-quest">
          {w.quest ? (
            <div className={`ew-quest${w.quest.full ? '' : ' off'}`}>
              <div className="ew-qhead">
                <span aria-hidden="true">⚔️</span><b className="ew-qtitle">{w.quest.title}</b>
                <span className="ew-qmeta">{cap(w.quest.difficulty)} · level {w.quest.level} · {w.quest.fights} fight{w.quest.fights === 1 ? '' : 's'}{w.quest.checks ? ` · ${w.quest.checks} check${w.quest.checks === 1 ? '' : 's'}` : ''}</span>
                <span className={`ew-qwin${w.quest.win >= 0.75 ? ' up' : w.quest.win < 0.5 ? ' down' : ''}`} data-testid="ew-qwin">win <b>{pctOf(w.quest.win)}</b></span>
              </div>
              <div className="ew-qrow">
                <span className="ew-key" {...tip(['Gold if won', 'banked fight by fight; the squad\'s CHA sets the final sum'])}><span aria-hidden="true">🪙</span> <b>+{num(w.quest.gold)}</b><span className="ew-qif">if won</span></span>
                {w.quest.drops.map((d, i) => (
                  <span key={i} className="wp-goodrow" data-testid="ew-qdrop">
                    <span className="wp-good" aria-hidden="true">{d.kind === 'goods' ? <GoodIcon good={d.good} /> : '🎁'}</span>
                    <span className="wp-gname">{d.kind === 'goods' ? `${num(d.qty)} ${d.good}` : w.quest!.dropWords[i]}</span>
                  </span>
                ))}
                {w.quest.hurt >= 0.05 && <span className="wp-goodrow"><span className="wp-good" aria-hidden="true">🩹</span><span className="wp-gname">someone hurt</span><b className="wp-gnum">{pctOf(w.quest.hurt)}</b></span>}
                <span className="wp-goodrow" data-testid="ew-down"><span className="wp-good" aria-hidden="true">🩹</span><span className="wp-gname">{w.quest.down}</span></span>
                {w.quest.gate < 1 && <span className="wp-goodrow"><span className="wp-good" aria-hidden="true">⛔</span><span className="wp-gname">passes its checks</span><b className="wp-gnum">{pctOf(w.quest.gate)}</b></span>}
              </div>
              {!w.quest.full && <p className="ew-qoff" data-testid="ew-qoff">Squad {w.quest.squad.length}/{w.quest.size}: {w.quest.lack}. The quest will not run this week</p>}
            </div>
          ) : s.quest.board.length > 0
            // D-1103 point 945, the designer: "end week should have a warning if you forgot to do quests": loud, with the way to the board
            ? <div className="ew-noquest" data-testid="ew-noquest" role="alert">
                <span aria-hidden="true">⚠️</span><b>No quest picked this week</b><span className="note">the board has {s.quest.board.length}: nobody goes out, nothing is won</span>
                {(() => { const b = cs.find(c => c.id === 'board'); return b ? <button type="button" className="btn go" data-testid="ew-pick-quest" onClick={() => { onClose(); send(b); }}>⚔️ Pick a quest ▸</button> : null; })()}
              </div>
            : <p className="ew-none">⚔️ No quest this week</p>}
        </section>
        {/* D-1103 point 1209 (the designer: "end week screen should show what event is predicted next week, if any"): next week's announced items, as the paper's Coming up rows */}
        {w.next.length > 0 && <section className="ew-sec" data-testid="ew-next">
          <h3 className="ew-nexth"><span aria-hidden="true">🔮</span> Next week</h3>
          <ul className="pp-rows pp-coming">{w.next.map((c, k) => (
            <li key={k} className={`pp-row${c.bad ? ' bad' : ''}`} data-testid="ew-next-item">
              <span className="pp-tic" aria-hidden="true">{AHEAD_ICON[c.kind] ?? (c.bad ? '⚠️' : '✨')}</span>
              <span className="pp-tbody"><b className="pp-tt">{c.title}{c.star ? <span className="pp-star"> {STAR(c.star)}</span> : null}</b>{c.chips?.length ? <Chips s={s} chips={c.chips} /> : <span className="pp-line">{c.text}</span>}</span>
            </li>
          ))}</ul>
        </section>}
        {loud.length > 0 && <section className="ew-sec ew-louds" data-testid="ew-louds">{loud.map((x, i) => <LoudWarn key={i} x={x} s={s} cs={cs} send={send} act={act} onClose={onClose} />)}</section>}
        <section className="ew-sec" data-testid="ew-lanes">
          <div className="ew-lanes">
            {w.lanes.map(l => (
              <div key={l.kind} className={`ew-lane${l.kind === 'idle' ? ' idle' : ''}`} data-testid={`ew-lane-${l.kind}`} >
                <header className="ew-lhead" {...tip([l.name, `${l.rows.length}`])}><span aria-hidden="true">{l.icon}</span><span>{l.name}</span><b>{l.rows.length}</b></header>
                <div className="ew-groups">
                  {l.groups.map((g, i) => (
                    <div key={g.label ?? i} className="ew-group" data-testid="ew-group">
                      {g.label && <span className="ew-glabel">{g.building && <span aria-hidden="true">{buildingKey(s, g.building).icon}</span>}{g.label}</span>}
                      <div className="ew-faces">{g.rows.map(r => { const m = unitById(s, r.unit) as Merc | undefined; return m ? <span key={r.unit} className="ew-face"><Face m={m} row={r} size="xs" /><span className="ew-fname">{m.name.split(' ')[0]}</span></span> : null; })}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {quiet.length > 0 && <div className="wp-alerts ew-alerts" data-testid="ew-alerts">
            {quiet.map((x, i) => <Alert key={i} w={x} fix={undefined} s={s} cs={cs} act={act} send={send} calendar={w.calendar} open />)}
          </div>}
        </section>
        <section className="ew-sec" data-testid="ew-gold">
          <div className="ew-gold">
            <span className="ew-key" {...tip(['Gold after this week', `${num(gold.before)} → ${num(gold.after)}`, 'quest pay comes on top'])}>
              <span aria-hidden="true">🪙</span> {num(gold.before)} → <b>{num(gold.after)}</b>
              <span className={`ew-net ${gold.change > 0 ? 'up' : gold.change < 0 ? 'down' : ''}`}>{signed(gold.change)}</span>
            </span>
            {gold.income !== 0 && <Chip size="sm" icon="💰" text={`income ${signed(gold.income)}`} tone="gold" tip={['Income at home this week', 'loans and home work; quest pay comes on top']} />}
            <Chip size="sm" icon="👛" text={`wages −${num(gold.wages)}`} tone={gold.after < 0 ? 'bad' : 'plain'} tip={['Wages paid at End week']} />
            {gold.treatment > 0 && <Chip size="sm" icon="🩹" text={`treatment −${num(gold.treatment)}`} tone="plain" tip={['Treatment fees', 'injuries healed in the Infirmary this week']} />}
          </div>
          {gold.treatShort.map(x => <div key={x} className="ew-gold ew-short" data-testid="ew-treat-short"><span aria-hidden="true">🩹</span> {x}</div>)}
          <div className="ew-gold" data-testid="ew-prestige">
            <span className="ew-key" {...tip(['Prestige held after this week', `${num(w.prestige.before)} → ${num(w.prestige.after)}`])}>
              <span aria-hidden="true">{RESOURCE_GLYPH.prestige}</span> {num(w.prestige.before)} → <b>{num(w.prestige.after)}</b>
              <span className={`ew-net ${w.prestige.change > 0.05 ? 'up' : w.prestige.change < -0.05 ? 'down' : ''}`}>{Math.abs(w.prestige.change) > 0.05 ? signed(w.prestige.change) : '±0'}</span>
            </span>
            {w.prestige.dims.map(d => <Chip key={d.label} size="sm" icon="▼" text={`${d.label} dims to ${Math.round(d.eff * 100)}%`} tone="bad" tip={[d.label, 'short of what it needs this week, so it holds less Prestige']} />)}
          </div>
        </section>
        <section className="ew-sec" data-testid="ew-goods">
          {w.goods.length
            ? <div className="ew-goods">{w.goods.map(g => <GoodRow key={g.good} g={g} />)}</div>
            : <p className="ew-none">📦 No goods change this week</p>}
        </section>
      </div>
      <footer className="ew-acts">
        <button type="button" className="btn" data-testid="ew-back" onClick={onClose}>← Back</button>
        <button type="button" className="btn go big" data-testid="ew-confirm" onClick={onConfirm}>End week ▸</button>
      </footer>
    </Modal>
  );
}
