// Quest board (D-0305, D-0310, D-0320; ui-ai.md "The weekly path"): three quest cards and the squad picker. Every click is a listed
// choice: pick a card (selectQuest), tick a merc (squad add/remove/up), Fill, Skip, Confirm. Odds and check goers are the engine's
// estimate (estimateQuest, checkPreview); the GUI only shows them.

import type { ReactNode } from 'react';
import type { Choice, Drop, GameState, Merc, Quest } from '../../engine/types';
import { JOBS } from '../../engine/data';
import { canLevelUp, checkPreview, estimateQuest, oddsText, goldMult, jobOf, maxHp, nextSquadStep, power, questGold, starText, targetingOpen, xpToNext, unitStar } from '../../engine/index';
import { FAMILY_ICON, KIND_ICON, MOD_ICON, SKILL_ICON, TYPE_ICON, byId, cap, findChoice, goodIcon, pct, r1 } from '../look';
import { ChoiceBtn, Face, Stars } from '../ui';
import { EventBannerBox, LibraryGuide, ScreenHead } from './common';
import { TicketLine, WhoIcons, starNum } from '../icons';
import type { ScreenProps } from './props';

const DIFF: Record<string, string> = { easy: 'e', medium: 'm', hard: 'h' };

/** A drop as the card lists it; a ticket with its leans as chips (D-0467, as the text UI's ticketShown). */
export const dropLine = (d: Drop): ReactNode => (d.kind === 'goods' ? `${goodIcon(d.good)} ${d.qty} ${d.good}` : <TicketLine t={d.ticket} kindIcon={KIND_ICON[d.ticket.kind] ?? '❔'} />);

/** The squad an estimate is shown for: the plan's for the picked quest, else the strongest by Power (as the text UI's board odds). */
function squadFor(s: GameState, q: Quest): string[] {
  const plan = s.quest.plan;
  if (plan.quest === q.id && plan.squad.length) return plan.squad;
  return [...s.roster.mercs].sort((a, b) => power(s, b) - power(s, a)).slice(0, q.size).map(m => m.id);
}

export function jobText(s: GameState, id: string): string {
  const j = jobOf(s, id);
  return j ? `${JOBS[j.building]?.[j.job]?.name ?? 'Job'} @ ${j.building}` : 'no Job';
}

function QuestCard({ s, q, picked, onPick }: { s: GameState; q: Quest; picked: boolean; onPick?: () => void }) {
  const checks = q.nodes.flatMap(n => (n.kind === 'check' ? [n] : []));
  const drops = q.nodes.flatMap(n => (n.drop ? [n.drop] : []));
  const sq = squadFor(s, q), est = estimateQuest(s, q, sq);
  const who = sq.map(id => s.roster.mercs.find(m => m.id === id)?.name.split(' ')[0]).join(', ');
  return (
    <button type="button" className={`qcard${picked ? ' sel' : ''}`} onClick={onPick} disabled={!picked && !onPick} aria-pressed={picked}>
      <span className={`diff ${DIFF[q.difficulty]}`}>{cap(q.difficulty)} · Lv {q.level} <Stars n={q.star} size="xs" tip={[`Quest star ${starNum(q.star)}`]} /> · {q.nodes.length} events · squad {q.size}</span>
      <h3>{q.title}</h3>
      <p className="hook">{q.hook}</p>
      <div className="track mini">{q.nodes.map((n, i) => <span key={i} className={`nd ${n.kind === 'fight' ? (n.boss ? 'boss' : 'fight') : 'check'}`} title={n.kind === 'fight' ? `${n.boss ? 'Boss fight' : 'Fight'}: ${n.foes} foes, ${n.gold}g` : `${n.skill} check: pass +${n.pass.amount}g / fail ${n.fail.kind === 'fail' ? 'ends the quest' : `−${n.fail.amount}g`}`}>{n.kind === 'fight' ? (n.boss ? '☠' : '⚔') : SKILL_ICON[n.skill] ?? '?'}{n.drop ? <i>🎁</i> : null}</span>)}</div>
      <div className="kv"><span>Foes</span><span>{FAMILY_ICON[q.family]} {q.family} · {q.foeNames.join(', ')}; boss {q.bossName}</span></div>
      <div className="kv"><span>Weak / Resist</span><span>{q.weak ? <><span className="chip ok">{TYPE_ICON[q.weak]} {q.weak}</span> <span className="chip warn">{TYPE_ICON[q.resist ?? ''] ?? ''} {q.resist}{q.immune ? ' immune' : ''}</span></> : <span className="note">none</span>}</span></div>
      <div className="kv"><span>Battle mods</span><span>{q.mods.length ? q.mods.map(m => <span key={m} className="chip">{MOD_ICON[m] ?? ''} {m}</span>) : <span className="note">none</span>}</span></div>
      <div className="kv"><span>Checks</span><span>{checks.length ? checks.map((c, i) => <span key={i} className={`chip${c.fail.kind === 'fail' ? ' warn' : ''}`} title={c.fail.kind === 'fail' ? 'Failing it ends the quest' : `pass +${c.pass.amount}g / fail −${c.fail.amount}g`}>{SKILL_ICON[c.skill]} {c.skill}{c.fail.kind === 'fail' ? ' ☠' : ''}</span>) : <span className="note">none</span>}</span></div>
      <div className="kv"><span>Drops</span><span className="drops">{drops.length ? drops.map((d, i) => <span key={i}>{dropLine(d)}</span>) : <span className="note">none</span>}</span></div>
      <div className="kv"><span>Gold</span><span className="mono">🪙 {questGold(q)} <span className="note">· budget {q.budget}</span></span></div>
      <div className="kv odds" title={`per fight ${est.fights.map(f => `${oddsText(f)} ${f.note}`).join(' · ')}`}><span>Odds{who ? ` (${who})` : ''}</span><span className={`mono ${est.win >= 0.8 ? 'good' : est.win >= 0.5 ? 'mid' : 'bad'}`}>{oddsText(est)}</span></div>
      {est.hurt >= 0.05 && <div className="kv" title={est.note}><span>Injuries</span><span className="mono bad">🩹 someone goes down in {pct(est.hurt)} of runs · about {est.downs} a run{est.dies >= 0.01 ? ` · ☠ ${pct(est.dies)}` : ''}</span></div>}
      {q.targeted && <span className="chip gold">War Room target</span>}
    </button>
  );
}

function Pick({ s, m, at, size, cs, send }: { s: GameState; m: Merc; at: number; size: number; cs: ScreenProps['cs']; send: ScreenProps['send'] }) {
  const on = at >= 0;
  const toggle = findChoice(cs, 'squad', c => c.unit === m.id && c.op === (on ? 'remove' : 'add'));
  const up = findChoice(cs, 'squad', c => c.unit === m.id && c.op === 'up');
  const lv = findChoice(cs, 'levelUp', c => c.unit === m.id);
  const card = findChoice(cs, 'open', c => c.screen === 'merc' && c.id === m.id);
  const battle = new Set<string>(m.battle.map(b => b.skill));
  const skills = Object.entries(m.skills).sort((a, b) => Number(battle.has(b[0])) - Number(battle.has(a[0])) || (b[1]?.star ?? 0) - (a[1]?.star ?? 0) || (b[1]?.level ?? 0) - (a[1]?.level ?? 0));
  const action = toggle ?? (size === 0 ? card : undefined);
  return (
    <div className={`pick${on ? ' on' : ''}`}>
      <button type="button" className="pickmain" disabled={!action} onClick={() => action && send(action)} aria-pressed={on} title={action?.label ?? 'The squad is full'}>
        <span className="pickhead">
          <Face m={m} big />
          <span className="pickidentity"><b>{m.name}</b><span><Stars n={unitStar(m)} /> <span className="note">Lv {m.level}</span></span><WhoIcons m={m} /></span>
          {on && <span className="order">{at === 0 ? 'front' : `#${at + 1}`}{size > 1 && at === 0 ? ' · takes the hits' : ''}</span>}
        </span>
        <span className="pickstats">
          <span><span className="note">Power</span><b>{power(s, m)}</b></span>
          <span><span className="note">HP</span><b className={m.wound ? 'bad' : undefined}>{m.hp}/{maxHp(m)}</b></span>
          {m.wound ? <span className="bad" data-testid="unhealed" title="D-0451: every Medicine good was out when the squad came home: this HP carries until a week with Medicine in stock">✚ unhealed (no medicine)</span> : null}
          <span><span className="note">XP</span><b>{m.xp}/{xpToNext(m)}</b></span>
          <span><span className="note">Morale</span><b>{r1(m.morale)}</b></span>
          <span><span className="note">Level cap</span><b>{m.moraleLevel}</b></span>
          {m.injuries.length > 0 && <span className="bad">🩹 {m.injuries.length}/3 injuries</span>}
          {canLevelUp(m) && <span className="good">Level up ready</span>}
        </span>
        <span className="picksection">Battle abilities</span>
        <span className="pickskills battle-skills">
          {m.battle.map(b => <span className="pickskill" key={b.skill}>
            <span className="pickskillname">{SKILL_ICON[b.skill]} {b.skill}</span>
            <span className="note">{b.name}</span>
          </span>)}
          {m.weak.map(w => <span className="pickskill" key={`weak:${w.base}`} title="Half power">
            <span className="pickskillname">{SKILL_ICON[w.base]} {w.base}</span>
            <span className="note">{w.name} · weak</span>
          </span>)}
        </span>
        <span className="picksection">Skills</span>
        <span className="pickskills work-skills">{skills.map(([k, v]) => <span className={`pickskill${battle.has(k) ? ' battle-skill' : ''}`} key={k}>
          <span className="pickskillname">{SKILL_ICON[k]} {k}</span>
          <span><Stars n={v?.star ?? 0} /> <span className="note">Lv {Math.floor(v?.level ?? 0)}</span></span>
        </span>)}</span>
        <span className="pickjob"><span className="note">Job</span> {jobOf(s, m.id) ? jobText(s, m.id) : 'Unassigned'}</span>
      </button>
      <div className="row">
        {up && <ChoiceBtn c={up} send={send} kind="small">↑ forward</ChoiceBtn>}
        {lv && <ChoiceBtn c={lv} send={send} kind="small">⤒ Level up</ChoiceBtn>}
        {card && <ChoiceBtn c={card} send={send} kind="small">Card</ChoiceBtn>}
      </div>
    </div>
  );
}

export function Board({ s, cs, send }: ScreenProps) {
  const plan = s.quest.plan, sel = s.quest.board.find(q => q.id === plan.quest);
  const ok = byId(cs, 'ok'), fill = byId(cs, 'fill'), skip = byId(cs, 'skip'), roster = byId(cs, 'roster');
  const checks = sel && plan.squad.length ? checkPreview(s, sel, plan.squad) : [];
  const est = sel && plan.squad.length ? estimateQuest(s, sel, plan.squad) : null;
  return (
    <section className="screen">
      <ScreenHead title="Quest board" crumb={`Week ${s.week} · the War Room`} cs={cs} send={send} right={<>{byId(cs, 'weekplan') && <ChoiceBtn c={byId(cs, 'weekplan')} send={send} kind="small">Week plan</ChoiceBtn>}{roster && <ChoiceBtn c={roster} send={send} kind="small">Roster</ChoiceBtn>}</>} />
      <LibraryGuide s={s} cs={cs} send={send} />
      <EventBannerBox s={s} />
      <p className="note">Three quests, easy to hard. Pick one and its squad, or skip and keep everyone home. Squad mercs are away for the week; their Jobs stay.</p>
      <div className="cards3">
        {s.quest.board.map(q => {
          const c = findChoice(cs, 'selectQuest', x => x.quest === q.id);
          return <QuestCard key={q.id} s={s} q={q} picked={q.id === plan.quest} onPick={c ? () => send(c) : undefined} />;
        })}
      </div>
      {sel ? (
        <div className="box">
          <div className="row spread"><h3>Squad for {sel.title} (pick {sel.size}) · {plan.squad.length}/{sel.size}</h3>{plan.squad.length > 0 && <span className="note" title="The squad's CHA and traits">gold ×{goldMult(plan.squad.map(id => s.roster.mercs.find(m => m.id === id)!).filter(Boolean)).toFixed(2)}</span>}{fill && <ChoiceBtn c={fill} send={send} kind="small">Fill the squad</ChoiceBtn>}</div>
          <div className="squadpick">{s.roster.mercs.map(m => <Pick key={m.id} s={s} m={m} at={plan.squad.indexOf(m.id)} size={sel.size} cs={cs} send={send} />)}</div>
          {checks.length > 0 && (
            <div className="row">{checks.map((c, i) => <span key={i} className={`chip${c.chance < 0.5 ? ' warn' : ' ok'}`}>{SKILL_ICON[c.skill]} {c.skill}: {c.name} at {c.level} · {pct(c.chance)}{c.failsQuest ? ' · fail ends it' : ''}</span>)}</div>
          )}
          {est && <p className="note">Estimate: {est.note}{est.fights.length ? ` · per fight ${est.fights.map(f => oddsText(f)).join(' · ')}` : ''}</p>}
          {ok && <SendCost ok={ok} />}
          <div className="row end">
            <ChoiceBtn c={skip} send={send}>Skip this week</ChoiceBtn>
            <ChoiceBtn c={ok} send={send} kind="go" why={`Pick ${sel.size - plan.squad.length} more`}>{ok ? `Confirm · about 🪙 ${String(ok.preview?.gold ?? '')} → base` : undefined}</ChoiceBtn>
          </div>
        </div>
      ) : (
        <>
          <div className="row end"><span className="note">Pick a quest card above, or</span><ChoiceBtn c={skip} send={send}>Skip this week</ChoiceBtn></div>
          <div className="box"><h3>Your mercs</h3><div className="squadpick">{s.roster.mercs.map(m => <Pick key={m.id} s={s} m={m} at={-1} size={0} cs={cs} send={send} />)}</div></div>
        </>
      )}
      {(() => { const st = nextSquadStep(s); return st && <p className="note">Next squad size: {st.size} once a {st.size === 2 ? '2nd' : '3rd'} fighter reaches Lv {st.level} (now Lv {st.best})</p>; })()}
      {targetingOpen(s) && <p className="note">War Room target (next week): {s.quest.target.kinds.join(', ') || 'none'}{s.quest.target.good ? ` · wanted ${s.quest.target.good}` : ''} (set it on the War Room's card)</p>}
      <LevelUps cs={cs.filter(c => c.cmd.t === 'levelUp' && !s.roster.mercs.some(m => m.id === (c.cmd as { unit?: string }).unit))} send={send} />
    </section>
  );
}

function LevelUps({ cs, send }: Pick<ScreenProps, 'cs' | 'send'>) {
  const lv = cs.filter(c => c.cmd.t === 'levelUp');
  if (!lv.length) return null;
  return <div className="box"><h3>Level-ups ready</h3><div className="row">{lv.map(c => <ChoiceBtn key={c.id} c={c} send={send} kind="small" />)}</div></div>;
}

/** What Send leaves behind (the engine's Send preview, E-0043 r8b): the brink, needs with nobody home, Prestige held lost. */
function SendCost({ ok }: { ok: Choice }) {
  const p = ok.preview as { brink?: string[]; away?: { needs: { need: string; building: string; morale: number; text: string }[]; prestige: number } } | undefined;
  const chips = [
    ...(p?.brink ?? []).map(n => `☠ the next injury kills ${n}`),
    ...(p?.away?.needs ?? []).map(n => n.text),
    ...(p?.away?.prestige ? [`Prestige held −${p.away.prestige} next week`] : []),
  ];
  return chips.length ? <div className="row">{chips.map((c, i) => <span key={i} className="chip warn">{c}</span>)}</div> : null;
}
