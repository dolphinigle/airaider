// Base report (D-0320; ui-ai.md "The weekly path"): speech bubbles at the top (none with the AI off), what each worker made with
// their working pose (a face until the character has art), what the base consumed and what that did to Morale, Prestige and the
// level cap. Everything is read from s.report, which the engine wrote when the week resolved.

import type { GameState, WorkLine } from '../../engine/types';
import { BUILDINGS } from '../../engine/data';
import { NEED_OF, P, isHalt } from '../../engine/index';
import { byId, goodIcon, mercImg, r1, unitById } from '../look';
import { ChoiceBtn, Face } from '../ui';
import { Chip } from '../kit';
import { ScreenHead } from './common';
import type { ScreenProps } from './props';

/** The week's quest, as it ended (the engine's run result). */
const OUTCOME: Record<string, string> = { win: 'won', retreat: 'retreated', wipe: 'wiped out', failed: 'failed' };

/** What a Job that makes no goods did (the text UI's report says the same). */
function effect(s: GameState, w: WorkLine): string {
  if (w.note === 'patient') return 'resting in the Infirmary (healing)';
  if (w.note === 'lesson') return `learns ${w.skill}`; // D-0405
  if (w.note === 'trainee') return 'training';
  if (w.building === 'Training Ground') return 'teaches its students';
  if (NEED_OF[w.building]) return `serves ${NEED_OF[w.building]}`;
  if (isHalt(s) && P.calendar.haltBuildings.includes(w.building)) return 'gathers no food in winter'; // D-0426 (the CLI's report says the same)
  if (BUILDINGS[w.building]?.category === 'Prestige') return `Prestige ${r1(s.base.prestige.sources[w.building] ?? 0)}`;
  return ({ Inn: 'recruits: Strangers at the Inn next week', Market: 'opens the full stall and its premium tickets' } as Record<string, string>)[w.building] ?? 'worked';
}

export function Report({ s, cs, send }: ScreenProps) {
  const r = s.report, next = byId(cs, 'next');
  if (!r) return <section className="screen"><ScreenHead title="Base report" cs={cs} send={send} /><ChoiceBtn c={next} send={send} kind="go" /></section>;
  const goods = (o: Record<string, number>) => Object.entries(o).filter(([, n]) => n > 0.05);
  const name = (id: string): string => unitById(s, id)?.name ?? id;
  return (
    <section className="screen">
      <ScreenHead title={`Base report, week ${r.week}`} cs={cs} send={send}
        right={r.quest && <Chip icon="⚔" text={`${r.quest.title} · ${OUTCOME[r.quest.outcome] ?? r.quest.outcome}`} tone={r.quest.outcome === 'win' ? 'ok' : 'bad'} tip={["This week's quest", r.quest.title, OUTCOME[r.quest.outcome] ?? r.quest.outcome]} />} />
      {r.events?.length ? <p className="note"><b>Events this week:</b> {r.events.join(', ')}</p> : null}
      {r.bubbles.length > 0 && (
        <div className="talk">{r.bubbles.map((b, i) => <div key={i} className="bubble"><Face m={unitById(s, b.unit)} name={name(b.unit)} /><div><p><b>{name(b.unit)}</b> {b.line}</p></div></div>)}</div>
      )}
      <h3>What home made</h3>
      <div className="made">
        {r.work.length ? r.work.map((w, i) => {
          const m = unitById(s, w.unit), img = mercImg(m, 'work'), made = goods(w.made);
          return (
            <div key={i} className={`mrow${!made.length && !w.note && !NEED_OF[w.building] ? ' dim' : ''}`}>
              {img ? <img className="work cell" src={img} alt={`${name(w.unit)} at work`} /> : <Face m={m} name={name(w.unit)} big />}
              <div><b>{name(w.unit)}</b> <span className="note">· {w.job} @ {w.building} · {r1(w.wp)} WP</span>
                <div>{made.length ? made.map(([g, n]) => <span key={g} className="chip">{goodIcon(g)} {r1(n)} {g}</span>) : <span className="note">{effect(s, w)}</span>}</div></div>
            </div>
          );
        }) : <p className="note">Nobody worked this week.</p>}
      </div>
      <div className="two">
        <div className="box">
          <h3>Made · used</h3>
          <div className="kv"><span>Made</span><span>{goods(r.made).map(([g, n]) => <span key={g} className="chip">{goodIcon(g)} {r1(n)} {g}</span>)}{!goods(r.made).length && <span className="note">nothing</span>}</span></div>
          <div className="kv"><span>Used</span><span>{goods(r.used).map(([g, n]) => <span key={g} className="chip warn">{goodIcon(g)} {r1(n)} {g}</span>)}{!goods(r.used).length && <span className="note">nothing</span>}</span></div>
        </div>
        <div className="box">
          <h3>So</h3>
          <div className="kv"><span>Wages</span><span className="mono">🪙 {r.wages}</span></div>
          <div className="kv"><span>Prestige</span><span className="mono">◆ {r.prestige.held} held · {r.prestige.inUse} in use</span></div>
          <div className="morale">{r.morale.map(m => (
            <span key={m.unit} className={`chip${m.after > m.before + 1e-9 ? ' ok' : m.after < m.before - 1e-9 ? ' warn' : ''}`} title={unitById(s, m.unit)?.thrall ? 'Terror' : 'Morale'}>
              {name(m.unit).split(' ')[0]} {r1(m.before)}→{r1(m.after)} · cap Lv {m.level}
            </span>
          ))}</div>
          {r.lines.map((l, i) => <p key={i} className="note">{l}</p>)}
        </div>
      </div>
      <div className="row end"><ChoiceBtn c={next} send={send} kind="go big">{`Plan week ${s.week + 1} ▸`}</ChoiceBtn></div>
    </section>
  );
}
