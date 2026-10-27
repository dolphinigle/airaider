// Campaign screens (ARCHITECTURE.md "GUI"): the shell, the embark, the quest run with its check moments, the reckoning, campaign
// fights' after screen. The base lives in Base.tsx. Renders state, choices() and events only; every rule and number comes from the engine.
import { useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { checkCoins, checkHeads, coinBreakdown, skillWithAttr, checkNeed, choices, deedMet, deedText, levelsReady, passChance, roman, skillLevel, squadSize, TITLES } from '../engine/index';
import type { Campaign as Camp, Choice, Command, GameEvent, GameState, Unit } from '../engine/types';
import { SKILL_EMOJI } from '../engine/text';
import type { Batch, Speed } from './Fight';
import type { Manifest } from './look';
import { checkFromEvents, nodeViews, stars, type BKey, type CheckMoment } from './camp-look';
import { ChoiceBtn, Figure, HpBar, Pips, Portrait, QuestCard, RankFit, RosterBar, TicketChip, XpBar, byId, rankFit, useManifest, weekBadge } from './camp-ui';
import { TERM } from './glossary';
import { Hub, MercSheet, openChoice } from './Base';
import { RevealView, revealOf, type Reveal } from './Shop';
import { TownBackdrop } from './Town';
import { AiText, aiId, useAiWait } from './text-ai';
import { AttrTag } from './ability-info';
import { SoundControl, sfx } from './sound';
import './campaign.css';

export interface CampBatch extends Batch { cmds: Command[] }

let revealed = 0; // the last batch a reveal was made for: a remount never replays one

// ------------------------------------------------------------ the campaign shell

export function Campaign(props: {
  game: GameState; batch: CampBatch | null; speed: Speed; setSpeed: (s: Speed) => void;
  onCommand: (cmd: Command) => void; onCommands: (cmds: Command[]) => void; onMenu: () => void; aiSwitch?: ReactNode;
}) {
  const { game, batch } = props;
  const camp = game.campaign!;
  const m = useManifest();
  const cs = useMemo(() => choices(game), [game]);
  const [sheet, setSheet] = useState<string | null>(null);
  const [moment, setMoment] = useState<CheckMoment | null>(null);
  const [herald, setHerald] = useState<{ id: number; lines: string[] } | null>(null);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const lastSquad = useRef<string[]>([]);
  const pick = (c: Choice): void => props.onCommand(c.cmd);

  useEffect(() => { // what the last command did: a check moment on the road, a herald line at home
    if (!batch?.before?.campaign) return;
    const bc = batch.before.campaign;
    if (bc.run) lastSquad.current = [...bc.run.squad];
    if (bc.run && batch.cmds.some(c => c.t === 'node')) {
      const n = bc.run.quest.nodes[bc.run.at];
      if (n?.kind === 'check') { const mo = checkFromEvents(batch.events, n.check!.skill, batch.id); if (mo) setMoment(mo); }
      return;
    }
    if (batch.before.fight) return; // the fight screen already played these
    const rv = batch.id > revealed ? revealOf(batch.before, game, batch.cmds, batch.events, batch.id) : null;
    if (rv) { revealed = batch.id; setReveal(rv); setHerald(null); return; }
    const lines = batch.events.filter((e): e is Extract<GameEvent, { t: 'info' }> => e.t === 'info').map(e => e.text);
    if (lines.length && camp.phase !== 'prep') setHerald({ id: batch.id, lines: lines.slice(-4) });
  }, [batch?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!herald) return; const t = setTimeout(() => setHerald(null), 6500); return () => clearTimeout(t); }, [herald?.id]);

  // the merc screen: the engine's when it holds one open (camp.open 'merc:<id>'), else a read-only look
  const eopen = camp.open ?? null;
  const engineMerc = eopen?.startsWith('merc:') ? eopen.slice(5) : null;
  const back = openChoice(cs, null);
  const onSheet = (id: string): void => { const c = openChoice(cs, `merc:${id}`); if (c) pick(c); else setSheet(id); };
  const sheetId = engineMerc ?? sheet;
  const sheetUnit = sheetId ? byId(camp, sheetId) : undefined;
  const closeSheet = (): void => { if (engineMerc && back) pick(back); else setSheet(null); };
  const [local, setLocal] = useState<BKey | null>(null); // a building looked at without an engine screen (read-only)
  useEffect(() => setLocal(null), [camp.phase]);
  const toPrestige = (): void => { const c = openChoice(cs, 'Prestige'); if (c) pick(c); else if (camp.phase === 'week' || camp.phase === 'shop') setLocal('prestige'); };

  const atBase = camp.phase === 'week' || camp.phase === 'shop';
  let screen: ReactNode;
  switch (camp.phase) {
    case 'week': case 'shop':
      screen = <Hub camp={camp} cs={cs} m={m} onPick={pick} onCmds={props.onCommands} onSheet={onSheet} local={local} setLocal={setLocal} />;
      break;
    case 'prep':
      screen = <Embark camp={camp} cs={cs} m={m} onPick={pick} onCommands={props.onCommands} onSheet={onSheet} />;
      break;
    case 'quest':
      screen = <Road camp={camp} cs={cs} m={m} onPick={pick} onSheet={onSheet} busy={!!moment} />;
      break;
    case 'result':
      screen = <Reckoning camp={camp} cs={cs} m={m} onPick={pick} squad={lastSquad.current} hold={!!moment} />;
      break;
    default:
      screen = <Generic camp={camp} cs={cs} onPick={pick} />;
  }
  return (
    <div className={`camp phase-${camp.phase}`}>
      <TopBar camp={camp} speed={props.speed} setSpeed={props.setSpeed} onMenu={props.onMenu} onPrestige={toPrestige} aiSwitch={props.aiSwitch} />
      {screen}
      {herald && camp.phase !== 'quest' && (
        <div key={herald.id} className="herald" onClick={() => setHerald(null)}>
          {herald.lines.map((l, i) => <div key={i}>{l}</div>)}
        </div>
      )}
      {moment && <CheckView mo={moment} camp={camp} m={m} speed={props.speed} onDone={() => setMoment(null)} />}
      {sheetUnit && !(engineMerc && atBase) && <MercSheet u={sheetUnit} camp={camp} m={m} cs={engineMerc ? cs.filter(c => c !== back) : []} onPick={pick} onCmds={props.onCommands} onClose={closeSheet} />}
      {reveal && <RevealView r={reveal} camp={camp} cs={cs} m={m} onPick={pick} onDone={() => setReveal(null)} />}
    </div>
  );
}

// ------------------------------------------------------------ top bar: week, gold, tickets, Prestige

function TopBar({ camp, speed, setSpeed, onMenu, onPrestige, aiSwitch }: { camp: Camp; speed: Speed; setSpeed: (s: Speed) => void; onMenu: () => void; onPrestige: () => void; aiSwitch?: ReactNode }) {
  const next = camp.tier + 1, met = next <= 10 && deedMet(camp, next);
  const phase: Record<string, string> = { week: 'Plan the week', prep: 'Embark', quest: 'On the road', result: 'The reckoning', shop: 'Shop phase' };
  return (
    <header className="ctop">
      <div className="ctop-left">
        <div className="ctop-week">Week {camp.week}</div>
        <div className="ctop-phase">{phase[camp.phase] ?? camp.phase}</div>
      </div>
      <button className="ctop-prestige" onClick={onPrestige} title={`Company Prestige ${roman(camp.tier)}\n${TERM.prestige}`}>
        <span className="cp-tier">{roman(camp.tier)}</span>
        <span className="cp-title">The {TITLES[camp.tier] ?? 'Company'}</span>
        <span className={`cp-deed ${met ? 'met' : ''}`}>{next <= 10 ? `${met ? '✔' : '📜'} Next: ${deedText(next)}` : 'Legendary tiers: gold only'}</span>
      </button>
      <div className="ctop-right">
        <span className="ctop-res gold" title={`${camp.gold} gold\n${TERM.gold}`}><i className="coin-ico" />{camp.gold}</span>
        <span className="ctop-res" title={`${camp.tickets.length} ticket${camp.tickets.length === 1 ? '' : 's'} held\n${TERM.tickets}`}><span className="emo">🎟</span>{camp.tickets.length}</span>
        <span className="ctop-res" title={`Squads of ${squadSize(camp.tier)}\n${TERM.squad}`}><span className="emo">👤</span>×{squadSize(camp.tier)}</span>
        <div className="seg" role="group" aria-label="Speed" title="Fight and check animation speed">
          {([1, 2, 0] as Speed[]).map(s => <button key={s} className={speed === s ? 'on' : ''} onClick={() => setSpeed(s)}>{s === 0 ? 'Instant' : `${s}×`}</button>)}
        </div>
        <SoundControl />
        {aiSwitch}
        <button className="btn-small" onClick={onMenu}>Menu</button>
      </div>
    </header>
  );
}

// ------------------------------------------------------------ embark: the squad and its formation

function Embark({ camp, cs, m, onPick, onCommands, onSheet }: { camp: Camp; cs: Choice[]; m: Manifest | null; onPick: (c: Choice) => void; onCommands: (cmds: Command[]) => void; onSheet: (id: string) => void }) {
  const plan = camp.plan!;
  const q = camp.board.find(x => x.id === plan.quest) ?? camp.reserve!;
  const find = (pred: (c: Choice) => boolean): Choice | undefined => cs.find(pred);
  const add = (id: string) => find(c => c.cmd.t === 'squad' && c.cmd.op === 'add' && c.cmd.merc === id);
  const remove = (id: string) => find(c => c.cmd.t === 'squad' && c.cmd.op === 'remove' && c.cmd.merc === id);
  const up = (id: string) => find(c => c.cmd.t === 'squad' && c.cmd.op === 'up' && c.cmd.merc === id);
  const go = find(c => c.cmd.t === 'depart'), fill = find(c => c.cmd.t === 'squadFill'), back = find(c => c.cmd.t === 'back');
  const actions = cs.filter(c => c.cmd.t === 'setAction');
  const [drag, setDrag] = useState<number | null>(null);

  /** move the goer at i to rank index j with "up" moves only (the engine's own order commands) */
  const moveCmds = (sq: string[], i: number, j: number): Command[] => {
    const out: Command[] = [];
    if (j < i) for (let k = 0; k < i - j; k++) out.push({ t: 'squad', merc: sq[i]!, op: 'up' });
    else for (let k = i + 1; k <= j; k++) out.push({ t: 'squad', merc: sq[k]!, op: 'up' });
    return out;
  };
  const onDrop = (j: number, e: DragEvent): void => {
    e.preventDefault();
    const merc = e.dataTransfer.getData('text/merc');
    const from = e.dataTransfer.getData('text/slot');
    if (from !== '') { const i = Number(from); if (i !== j && j < plan.squad.length) onCommands(moveCmds(plan.squad, i, j)); }
    else if (merc && add(merc)) {
      const sq = [...plan.squad, merc];
      onCommands([add(merc)!.cmd, ...moveCmds(sq, sq.length - 1, Math.min(j, sq.length - 1))]);
    }
    setDrag(null);
  };
  const clickRoster = (u: Unit): void => { const c = plan.squad.includes(u.id) ? remove(u.id) : add(u.id); if (c) onPick(c); else onSheet(u.id); };

  const checks = q.nodes.filter(n => n.check && !n.hidden).map(n => n.check!);
  const pool = (plan.squad.length ? plan.squad.map(id => byId(camp, id)!) : camp.roster).filter(u => !u.dead);
  const need = checkNeed(q.level, q.star);
  const slots = Array.from({ length: q.size }, (_, i) => i);
  return (
    <div className="embark">
      <TownBackdrop dim />
      <div className="em-body">
        <aside className="em-quest">
          <QuestCard q={q} camp={camp} />
          {checks.length > 0 && (
            <div className="em-checks">
              <h4>Checks on the way</h4>
              {checks.map((ck, i) => {
                const best = pool.map(u => ({ u, c: checkCoins(u, ck.skill), pct: passChance(checkCoins(u, ck.skill), checkHeads(u), need) })).sort((a, b) => b.pct - a.pct)[0];
                return (
                  <div key={i} className="em-check">
                    <span className="emo">{SKILL_EMOJI[ck.skill] ?? '🎲'}</span> <b>{ck.skill}</b><AttrTag skill={ck.skill} /> · {need} heads
                    {best && <span className="em-best"> · {best.u.name} {Math.round(best.pct * 100)}%{skillLevel(best.u, ck.skill) ? '' : ' (untrained)'}</span>}
                    {best && <div className="em-ck-coins">{coinBreakdown(best.u, ck.skill)?.text}</div>}
                  </div>
                );
              })}
            </div>
          )}
        </aside>
        <section className="em-stage">
          <h2 className="em-title">Choose your squad</h2>
          <div className="em-sub">Rank 1 stands at the front, facing the foe. Click or drag mercs from the roster; drag to reorder; ⓘ shows a merc's details. Gold dots show how many of a merc's 4 cards work from each rank: the brighter, the more; a ringed dot is all 4 (rank 4 left, rank 1 right).</div>
          <div className="em-ranks">
            {[...slots].reverse().map(i => {
              const id = plan.squad[i], u = id ? byId(camp, id) : undefined;
              return (
                <div key={i} className={`em-slot ${u ? 'filled' : 'empty'} ${drag === i ? 'dragging' : ''}`}
                  onDragOver={e => e.preventDefault()} onDrop={e => onDrop(i, e)}
                  draggable={!!u} onDragStart={e => { e.dataTransfer.setData('text/slot', String(i)); setDrag(i); }} onDragEnd={() => setDrag(null)}>
                  <div className="em-rank">Rank {i + 1}</div>
                  {u ? (
                    <>
                      <div className="em-fig"><Figure u={u} m={m} /></div>
                      <div className="em-plate">
                        <div className="em-name">{u.name} <button className="em-info" title={`${u.name}'s details`} onClick={() => onSheet(u.id)}>ⓘ</button></div>
                        <div className="em-lv">Lv {u.level} {stars(u.star ?? 1)}</div>
                        <HpBar u={u} />
                        <Pips stress={u.stress} />
                        <div className={`em-fit ${rankFit(u).has(i + 1) ? '' : 'bad'}`}><RankFit u={u} at={i + 1} />{rankFit(u).has(i + 1) ? 'attacks from here' : `no attack from rank ${i + 1}`}</div>
                      </div>
                      <div className="em-ctrl">
                        {i < plan.squad.length - 1 && up(plan.squad[i + 1]!) && <button title="Move back a rank" onClick={() => onPick(up(plan.squad[i + 1]!)!)}>◀</button>}
                        {remove(u.id) && <button className="rm" title="Remove" onClick={() => onPick(remove(u.id)!)}>✕</button>}
                        {up(u.id) && <button title="Move forward a rank" onClick={() => onPick(up(u.id)!)}>▶</button>}
                      </div>
                    </>
                  ) : <div className="em-empty-fig">+</div>}
                </div>
              );
            })}
            <div className="em-arrow">foe ▸</div>
          </div>
          <div className="em-btns">
            {back && <ChoiceBtn c={back} onPick={onPick}>◂ Back to the board</ChoiceBtn>}
            {fill && <ChoiceBtn c={fill} onPick={onPick}>Fill the open ranks</ChoiceBtn>}
            <button className="btn-main huge embark-btn" disabled={!go} onClick={() => go && onPick(go)}>{go ? 'Embark' : `${plan.squad.length}/${q.size} mercs`}</button>
          </div>
        </section>
      </div>
      <RosterBar camp={camp} m={m} label="Click to add or remove" onClick={clickRoster} ranks
        selected={u => plan.squad.includes(u.id)} draggable={u => !!add(u.id)}
        badge={u => weekBadge(camp, u)}
        extra={u => {
          const mine = actions.filter(c => c.cmd.t === 'setAction' && c.cmd.merc === u.id);
          return <div className="rc-actions" onClick={e => e.stopPropagation()}><button onClick={() => onSheet(u.id)} title={`${u.name}'s details`}>ⓘ Details</button>{mine.map(c => <button key={c.id} onClick={() => onPick(c)} title={c.label}>{c.cmd.t !== 'setAction' ? c.label : c.cmd.action === 'infirmary' ? `⚕ ${c.cmd.injury ?? 'Infirmary'}` : c.cmd.action === 'tavern' ? '🍺 Tavern' : '💤 Rest'}</button>)}</div>;
        }} />
    </div>
  );
}

// ------------------------------------------------------------ the road: the node line, the callouts, the squad between nodes

function Road({ camp, cs, m, onPick, onSheet, busy }: { camp: Camp; cs: Choice[]; m: Manifest | null; onPick: (c: Choice) => void; onSheet: (id: string) => void; busy: boolean }) {
  const run = camp.run!, q = run.quest;
  const go = cs.find(c => c.cmd.t === 'node'), retreat = cs.find(c => c.cmd.t === 'retreat');
  const swaps = cs.filter(c => c.cmd.t === 'reorder');
  const [confirm, setConfirm] = useState(false);
  const nodes = nodeViews(q, run);
  const next = nodes[run.at];
  const nextNode = q.nodes[run.at];
  const squad = run.squad.map(id => byId(camp, id)!).filter(Boolean);
  const logEnd = useRef<HTMLDivElement | null>(null);
  const writing = useAiWait(aiId.run(q.id)); // the road's lines are still the engine's: the start line and the nodes ahead swap when they land
  useEffect(() => { logEnd.current?.scrollIntoView({ block: 'end' }); }, [run.lines.length]);
  useEffect(() => setConfirm(false), [run.at]);
  const swapFor = (a: string, b: string) => swaps.find(c => c.cmd.t === 'reorder' && ((c.cmd.a === a && c.cmd.b === b) || (c.cmd.a === b && c.cmd.b === a)));
  const live = squad.filter(u => !u.dead);
  const need = checkNeed(q.level, q.star);
  const ahead = (() => {
    if (!next || !nextNode) return null;
    if (next.hidden) return { icon: '❓', title: 'The unknown', sub: 'A fight or a check: no one knows until the squad gets there.' };
    if (nextNode.kind === 'check') {
      const ck = nextNode.check!;
      const best = live.map(u => ({ u, pct: passChance(checkCoins(u, ck.skill), checkHeads(u), need) })).sort((a, b) => b.pct - a.pct)[0];
      return { icon: next.icon, title: `${ck.skill} check`, skill: ck.skill, sub: `${need} heads needed${best ? ` · ${best.u.name} steps up, ${Math.round(best.pct * 100)}%` : ''}`, coins: best ? coinBreakdown(best.u, ck.skill)?.text : undefined };
    }
    const k = nextNode.kind;
    if (k === 'rest') return { icon: next.icon, title: 'A healing point', sub: 'The squad stops and heals to full HP.' };
    return { icon: next.icon, title: k === 'boss' ? 'The boss' : k === 'room' ? 'A room' : 'A fight', sub: `${q.family} ahead${k === 'boss' ? ': the quest’s end' : ''}` };
  })();
  return (
    <div className="road">
      <div className="road-bg" aria-hidden>
        <div className="backdrop"><div className="wall" /><div className="arch" /><div className="floor" />
          <div className="torch t1"><div className="sconce" /><div className="flame" /><div className="glow" /></div>
          <div className="torch t3"><div className="sconce" /><div className="flame" /><div className="glow" /></div>
          <div className="fog" /><div className="vignette" /></div>
      </div>
      <div className="map-strip">
        <div className="ms-title"><span className="emo">{q.text.emoji}</span> {q.text.title} <small>Lv {q.level} {stars(q.star)} · {q.family}</small></div>
        <div className="ms-nodes">
          {nodes.map((n, i) => (
            <div key={i} className="ms-cell">
              {i > 0 && <div className={`ms-path ${i <= run.at ? 'walked' : ''}`} />}
              <div className={`ms-node ${n.done ? 'done' : ''} ${n.now ? 'now' : ''} ${n.hidden ? 'hidden' : ''} k-${q.nodes[i]!.kind}`} title={`${n.name} · ${n.gold} gold here${n.ticket && !n.done ? ' · holds a 🎟 ticket' : ''}`}>
                <span className="emo">{n.icon}</span>
                {n.done && <i className="ms-check">✔</i>}
                {n.ticket && !n.done && <i className="ms-tix emo">🎟</i>}
              </div>
              <div className="ms-label">{n.name}</div>
              {n.now && <div className="ms-flag" title="The squad is here">▼</div>}
            </div>
          ))}
        </div>
        <div className="ms-loot">
          <span className="qc-gold"><i className="coin-ico" />{run.gold} found</span>
          {run.tickets.map((t, i) => <TicketChip key={i} t={t} />)}
          {run.boon && <span className={`boon ${run.boon.side}`}>{run.boon.side === 'merc' ? '✨' : '🎯'} next fight: {run.boon.token} on every {run.boon.side === 'merc' ? 'merc' : 'foe'}</span>}
        </div>
      </div>
      <div className="road-stage">
        <div className="road-squad">
          {[...squad].reverse().map(u => (
            <div key={u.id} className={`rs-unit ${u.dead ? 'dead' : ''} ${u.deathsDoor ? 'dd' : ''}`} onClick={() => onSheet(u.id)}>
              <div className="rs-fig"><Figure u={u} m={m} pose={u.dead || u.deathsDoor ? 'hurt' : 'idle'} /></div>
              <div className="rs-plate">
                <div className="rs-name">{u.dead ? `✝ ${u.name}` : u.name}</div>
                {!u.dead && <><HpBar u={u} /><Pips stress={u.stress} />{u.injuries.length > 0 && <div className="rs-inj">🩹 {u.injuries.join(', ')}</div>}</>}
              </div>
            </div>
          ))}
        </div>
        {ahead && (
          <div className={`ahead k-${nextNode?.kind ?? ''} ${next?.hidden ? 'hidden' : ''}`}>
            <div className="ah-label">Ahead · node {run.at + 1} of {q.nodes.length}</div>
            <div className="ah-icon emo">{ahead.icon}</div>
            <div className="ah-title">{ahead.title}{'skill' in ahead && ahead.skill && <AttrTag skill={ahead.skill} className="big" />}</div>
            <div className="ah-sub">{ahead.sub}</div>
            {'coins' in ahead && ahead.coins && <div className="ah-sub ah-coins">{ahead.coins}</div>}
          </div>
        )}
        <aside className="callouts">
          <div className="co-head">The road so far{writing && <span className="ai-note" title="AI text on its way"><span className="emo">✍</span><span className="ai-dots" /></span>}</div>
          <div className="co-body">
            {run.lines.map((l, i) => <div key={i} className={`co-line ${i === run.lines.length - 1 ? 'new' : ''} ${/^\s*✔/.test(l) ? 'pass' : /^\s*✘/.test(l) ? 'fail' : /^\s+/.test(l) ? 'sub' : ''}`}><AiText id={i === 0 ? aiId.run(q.id) : null}>{l.trim()}</AiText></div>)}
            <div ref={logEnd} />
          </div>
        </aside>
      </div>
      <footer className="road-panel">
        <div className="rp-formation">
          <div className="rp-label">Formation <small>(free between nodes)</small></div>
          <div className="rp-slots">
            {[...live].reverse().map((u, ri) => {
              const i = live.length - 1 - ri;
              const front = live[i - 1];
              const sw = front ? swapFor(u.id, front.id) : undefined;
              return (
                <div key={u.id} className="rp-wrap">
                  <div className="rp-slot"><Portrait u={u} m={m} /><span>{i + 1}. {u.name}</span></div>
                  {sw && <button className="rp-swap" title={sw.label} onClick={() => onPick(sw)}>⇄</button>}
                </div>
              );
            })}
          </div>
        </div>
        <div className="rp-btns">
          {retreat && (
            <button className={`btn-alt danger ${confirm ? 'armed' : ''}`} onClick={() => { if (!confirm) { setConfirm(true); return; } onPick(retreat); }} title={retreat.label}>
              {confirm ? 'Really retreat? +20 stress' : '🏳 Retreat'}
            </button>
          )}
          {go && <button className="btn-main huge onward" disabled={busy} onClick={() => onPick(go)}>Onward ▸ <small>{ahead && 'skill' in ahead && ahead.skill ? `${skillWithAttr(ahead.skill)} check` : ahead?.title ?? ''}</small></button>}
        </div>
      </footer>
    </div>
  );
}

// ------------------------------------------------------------ the check moment: coins flip, pass or fail

function CheckView({ mo, camp, m, speed, onDone }: { mo: CheckMoment; camp: Camp; m: Manifest | null; speed: Speed; onDone: () => void }) {
  const u = byId(camp, mo.merc) ?? camp.roster.find(x => x.name === mo.merc);
  const order = useMemo(() => { // which coins came up heads: cosmetic order only (the count is the engine's)
    const a = Array.from({ length: mo.coins }, (_, i) => i < mo.heads);
    let s = mo.id * 9301 + 49297;
    for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
    return a;
  }, [mo.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [shown, setShown] = useState(speed === 0 ? mo.coins : 0);
  const done = shown >= mo.coins;
  const [verdict, setVerdict] = useState(speed === 0);
  useEffect(() => {
    if (done) { const t = setTimeout(() => setVerdict(true), 500 / Math.max(1, speed)); return () => clearTimeout(t); }
    const t = setTimeout(() => setShown(x => x + 1), (shown === 0 ? 700 : 380) / Math.max(1, speed));
    return () => clearTimeout(t);
  }, [shown, done, speed]);
  const heads = order.slice(0, shown).filter(Boolean).length;
  useEffect(() => { if (speed && shown > 0 && !verdict) sfx('coin', { heads: order[shown - 1], rate: speed }); }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (speed && verdict) sfx(mo.pass ? 'success' : 'failure'); }, [verdict]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="overlay check-ov" onClick={() => (verdict ? onDone() : (setShown(mo.coins), setVerdict(true)))}>
      <div className={`checkbox ${verdict ? (mo.pass ? 'pass' : 'fail') : ''}`} onClick={e => e.stopPropagation()}>
        <div className="ck-skill"><span className="emo">{SKILL_EMOJI[mo.skill] ?? '🎲'}</span> {mo.skill.toUpperCase()} CHECK<AttrTag skill={mo.skill} className="big" /></div>
        <div className="ck-line">{mo.line}</div>
        <div className="ck-mid">
          {u && <div className={`ck-merc ${verdict ? (mo.pass ? 'pass' : 'fail') : ''}`}><Figure u={u} m={m} pose={verdict ? (mo.pass ? 'attack' : 'hurt') : 'idle'} /><div className="ck-name">{u.name}</div></div>}
          <div className="ck-coins">
            <div className="ck-need" title="The merc flips one coin per point of skill and stat; the check passes with enough heads">{mo.coins} coins · needs <b>{mo.need}</b> heads · {Math.round(mo.pct * 100)}% to pass</div>
            {(mo.coinsText ?? (u ? coinBreakdown(u, mo.skill)?.text : '')) && <div className="ck-sum" title="Where the coins come from: the attribute (of two: 80% of the stronger, 20% of the weaker) plus the skill level">{mo.coinsText ?? coinBreakdown(u!, mo.skill)?.text}</div>}
            <div className="ck-row">
              {order.map((h, i) => (
                <span key={i} className={`ccoin ${i < shown ? (h ? 'heads' : 'tails') : 'pending'}`} style={{ ['--spd' as string]: String(Math.max(1, speed)) }}>
                  <span className="cface">{i < shown ? (h ? '✦' : '') : ''}</span>
                </span>
              ))}
            </div>
            <div className={`ck-count ${heads >= mo.need ? 'ok' : ''}`}>{heads} <small>heads of {mo.need} needed</small></div>
          </div>
        </div>
        {verdict && (
          <div className="ck-verdict">
            <div className={`ck-banner ${mo.pass ? 'pass' : 'fail'}`}>{mo.pass ? 'Success!' : 'Failure'}</div>
            <div className="ck-result">{mo.result}</div>
            {mo.tag && <div className={`ck-tag ${mo.pass ? 'pass' : 'fail'}`}>{mo.tag}</div>}
            <button className="btn-main" onClick={onDone}>Continue</button>
          </div>
        )}
        {!verdict && <div className="ck-skip">click to skip</div>}
      </div>
    </div>
  );
}

// ------------------------------------------------------------ the reckoning: the quest's result with ceremony

function useCount(to: number, ms: number, start: boolean): number {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf = 0; const t0 = performance.now();
    const f = (t: number): void => { const k = Math.min(1, (t - t0) / ms); setV(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [to, ms, start]);
  return v;
}

function Reckoning({ camp, cs, m, onPick, squad, hold }: { camp: Camp; cs: Choice[]; m: Manifest | null; onPick: (c: Choice) => void; squad: string[]; hold: boolean }) {
  const r = camp.last!;
  const ok = cs.find(c => c.cmd.t === 'continue') ?? cs[0];
  // who went: the squad seen at departure (QuestResult has no squad list), else everyone the result names
  const ids = squad.length ? squad : [...new Set([...Object.keys(r.xp), ...r.dead])];
  const goers = ids.map(id => byId(camp, id)).filter((u): u is Unit => !!u);
  const gold = useCount(r.gold, 1400, !hold);
  const [chron, setChron] = useState(false);
  const tense = goers.some(u => !r.dead.includes(u.id) && u.stress >= 50); // the town's to-do list uses the same line
  const title = r.outcome === 'win' ? 'Quest Complete' : r.outcome === 'retreat' ? 'Retreat' : 'Wiped Out';
  return (
    <div className={`reckon ${r.outcome}`}>
      <div className="rk-bg" aria-hidden><div className="rk-rays" /></div>
      <div className="rk-box">
        <div className="rk-quest"><span className="emo">{r.quest.text.emoji}</span> {r.quest.text.title}</div>
        <h1 className={`rk-title ${r.outcome}`}>{title}</h1>
        <div className="rk-end">{r.lines.find(l => /^(🏁|🏳|☠)/u.test(l)) ?? ''}</div>
        <div className="rk-loot">
          <div className="rk-gold"><i className="coin-ico big" /><span>+{gold}</span><small>gold</small></div>
          {r.tickets.map((t, i) => (
            <div key={i} className="rk-ticket" style={{ animationDelay: `${0.9 + i * 0.25}s` }}>
              <div className="rkt-kind">🎟 {t.kind === 'recruit' ? 'Recruit' : 'Material'}</div>
              <div className="rkt-star">≥{stars(t.star)}{t.level ? ` · Lv ${t.level}` : ''}</div>
              <div className="rkt-line">{t.line}</div>
            </div>
          ))}
        </div>
        <div className="rk-mercs">
          {goers.map((u, i) => {
            const xp = r.xp[u.id] ?? 0, dead = r.dead.includes(u.id);
            return (
              <div key={u.id} className={`rk-merc ${dead ? 'dead' : ''}`} style={{ animationDelay: `${0.4 + i * 0.18}s` }}>
                <Portrait u={u} m={m} pose={dead || u.deathsDoor || u.injuries.length ? 'hurt' : r.outcome === 'win' ? 'attack' : 'idle'} />
                <div className="rkm-name">{u.name}</div>
                {dead ? <div className="rkm-dead">✝ Fallen</div> : (
                  <>
                    <div className={`rkm-xp ${xp ? '' : 'none'}`}>{xp ? `+${xp} XP` : 'no XP'}</div>
                    <XpBar u={u} />
                    {levelsReady(u) > 0 && <div className="rkm-lvl">⬆ Level up ready</div>}
                    <HpBar u={u} />
                    <div className="rkm-stress" title={TERM.stress}><Pips stress={u.stress} /> {u.stress}</div>
                    {u.injuries.length > 0 && <div className="rkm-inj">🩹 {u.injuries.join(', ')}</div>}
                  </>
                )}
              </div>
            );
          })}
        </div>
        {(goers.some(u => !r.dead.includes(u.id) && levelsReady(u) > 0) || camp.tickets.length > 0 || tense) && (
          <div className="rk-next">Next, in town:{' '}
            {goers.some(u => !r.dead.includes(u.id) && levelsReady(u) > 0) && <span>⬆ level ups at the <b>Training Hall</b></span>}
            {camp.tickets.some(t => t.kind === 'recruit') && <span>🎟 recruit tickets at the <b>Recruiting Hall</b></span>}
            {camp.tickets.some(t => t.kind === 'material') && <span>⛏ material tickets at the <b>Mine</b></span>}
            {tense && <span>🍺 stressed mercs can sit out a week at the <b>Tavern</b></span>}
          </div>
        )}
        <button className="btn-link" onClick={() => setChron(c => !c)}>{chron ? 'Hide' : 'Read'} the chronicle</button>
        {chron && <div className="rk-chron">{r.lines.map((l, i) => <div key={i}>{l}</div>)}</div>}
        {ok && <button className="btn-main huge" onClick={() => onPick(ok)}>Return to the base</button>}
      </div>
    </div>
  );
}

// ------------------------------------------------------------ fallback for a phase this GUI doesn't know yet

function Generic({ camp, cs, onPick }: { camp: Camp; cs: Choice[]; onPick: (c: Choice) => void }) {
  return (
    <div className="generic">
      <TownBackdrop dim />
      <div className="gen-box">
        <h2>{camp.phase}</h2>
        <div className="gen-list">{cs.map(c => <ChoiceBtn key={c.id} c={c} onPick={onPick} />)}</div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------ campaign fights: the ended fight for playback, and its after screen

/** the campaign closes a fight inside the step that ends it and keeps its last frame (Campaign.endedFight): the fight screen plays the
 *  ending out on it. A save from before that field: the fight as it stood, with the result from the events. */
export function endedFight(before: GameState, after: GameState, events: GameEvent[]): GameState {
  const kept = after.campaign?.endedFight;
  if (kept) return { ...after, screen: 'fight', fight: kept };
  const end = events.find((e): e is Extract<GameEvent, { t: 'fightEnd' }> => e.t === 'fightEnd');
  return { ...after, screen: 'fight', fight: { ...before.fight!, result: end?.result ?? 'loss', acting: null, queue: [] } };
}

export function FightAfter({ ghost, game, onDone }: { ghost: GameState; game: GameState; onDone: () => void }) {
  const m = useManifest();
  const f = ghost.fight!, camp = game.campaign!;
  const res = f.result ?? 'loss';
  const mercs = Object.values(f.units).filter(u => u.side === 'merc').map(u => byId(camp, u.id) ?? u);
  const over = camp.phase === 'result';
  const run = camp.run;
  return (
    <div className="after">
      <div className="after-box">
        <h1 className={`after-title ${res}`}>{res === 'win' ? 'Victory' : res === 'retreat' ? 'Retreat' : 'Defeat'}</h1>
        <div className="after-sub camp-sub">{over ? 'The quest is over.' : run ? `Node ${run.at} of ${run.quest.nodes.length} cleared · 💰 ${run.gold} found` : ''}</div>
        <div className="after-squad">
          {mercs.map(u => (
            <div key={u.id} className={`as-merc ${u.dead ? 'dead' : ''}`}>
              <div className="as-portrait"><Portrait u={u} m={m} pose={u.dead || u.deathsDoor ? 'hurt' : res === 'win' ? 'attack' : 'idle'} className="as-cp" /></div>
              <div className="as-name">{u.name}</div>
              {u.dead ? <div className="as-dead">✝ Fallen</div> : (
                <>
                  <div className="as-hp">❤ {u.deathsDoor ? "Death's Door" : `${u.hp}/${u.maxHp}`}</div>
                  <Pips stress={u.stress} />
                  {u.injuries.length > 0 && <div className="as-inj">🩹 {u.injuries.join(', ')}</div>}
                </>
              )}
            </div>
          ))}
        </div>
        {!over && <div className="after-note">Wounds, stress and injuries carry to the next node.</div>}
        <div className="after-btns" style={{ marginTop: 14 }}>
          <button className="btn-main huge" onClick={onDone}>{over ? 'The reckoning ▸' : 'Back to the road ▸'}</button>
        </div>
      </div>
    </div>
  );
}

