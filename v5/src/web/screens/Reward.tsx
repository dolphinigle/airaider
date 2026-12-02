// Reward (D-0320, D-0304; ui-ai.md "The weekly path"; ui-language.md): the result banner, then the loot strip (gold paid counting
// up, goods, this quest's Unknowns as face-down cards with Open), the checks row (Run.checks: each check's skill, ✓ or ✗ and who
// tried it). D-1117: the homecoming first (the squad walks into the yard, one card a merc: part, badges, XP, level-up, line) and the
// quest's full stats once (Recap) after the checks; the skill XP block (D-1020) stays. The run log stays one collapsed 📜 line. The player may meet a Stranger now (the engine lists reveal / hire /
// keep / pass here). Every number is the run's or an engine read's; every button sends a listed choice. D-1146: under the banner, a strip of
// the world map where the squad's faces walk home from the quest's pin to the base while the homecoming plays (nothing waits on it).

import { useEffect, useState } from 'react';
import type { Choice, GameState, Merc, Ticket } from '../../engine/types';
import { FACTION } from '../../engine/data/factions';
import { levelNote, freePens, joinBlock, manpowerWarn, penCap, pensFull, rareDrops, wage, unitStar, abilityText, attrsText, starColor, QUEST_XP_RULE, itemLabel, itemName, itemText, rarityColor, rarityWord, dropLabel, baseCell, questRoute, atHome, HOME_BACK, type Lootbox } from '../../engine/index';
import { starNum } from '../icons';

/** A box's contents in words, one line each (its tip; the reveal popup shows them big). */
const boxLines = (b: Lootbox): string[] => [...b.contents.map(dropLabel), ...(b.gold ? [`${b.gold} gold`] : [])];
import { KIND_ICON, SKILL_ICON, byId, findChoice, goodIcon, pct, unitById } from '../look';
import { GoodIcon } from '../GoodIcon';
import { ChoiceBtn, Profile, Poses, Splash, Stars } from '../ui';
import { HireBtn, Rest } from './parts';
import { LeanChips, TicketStar, BaseStar, UnitIcons } from '../icons';
import { NamedTraits } from './common';
import type { ScreenProps } from './props';
import { Badge, Chip, CountUp, NodeChip, Panel, PortraitCard, tip } from '../kit';
import './results.css';
import { SkillIcon } from '../SkillIcon';
import { SkillXpBlock } from './SkillXpBlock';
import { Homecoming, Recap } from '../present/Homecoming';
import { MapBand } from './Map';

const TITLE: Record<string, string> = { win: 'Quest complete', retreat: 'The squad retreats', wipe: 'Wiped out', failed: 'Quest failed' };
const nameOf = (s: GameState, id: string): string => unitById(s, id)?.name ?? s.roster.fallen.find(f => f.id === id)?.name ?? id;

/** A ticket face down (the pull screen's card back): kind icon, its star, the leans it promises; Open is its listed reveal choice. */
function TicketCard({ t, c, send, rare }: { t: Ticket; c?: Choice; send: ScreenProps['send']; rare?: boolean }) {
  const mat = t.kind === 'relic';
  return (
    <div className={`rw-ticket rc-${starColor(t.star)}${c ? '' : ' opened'}${rare ? ' rare' : ''}`} data-testid="ticket-card" {...tip([c?.label ?? 'Opened', `Lv ${t.level}`])}>
      {rare && <span className="rw-tbadge"><Badge kind="new" tip={['Rare find']} /></span>}
      <span className="rw-tkind" aria-hidden="true">{KIND_ICON[t.kind] ?? '❔'}</span>
      {mat ? <BaseStar n={t.star} /> : <TicketStar kind={t.kind} star={t.star} size="xs" />}
      <LeanChips leans={t.leans ?? []} />
      {c ? <ChoiceBtn c={c} send={send} kind="small">Open</ChoiceBtn> : <span className="rw-topen" aria-label="opened">✓</span>}
    </div>
  );
}

/** The loot strip: gold paid (counting up from zero, the CHA factor in its tip), goods, this quest's Unknowns, the waiting ones. */
function Loot({ s, cs, send }: Pick<ScreenProps, 's' | 'cs' | 'send'>) {
  const run = s.quest.run!, paid = run.paid ?? run.banked.gold;
  const [shown, setShown] = useState(0);
  useEffect(() => setShown(paid), [paid]);
  const [more, setMore] = useState(false);
  const rv = (id: string): Choice | undefined => findChoice(cs, 'reveal', c => c.ticket === id);
  const all = byId(cs, 'rvall');
  const mine = new Set(run.banked.tickets.map(t => t.id));
  const rare = new Set(rareDrops(run.banked.tickets).map(x => x.ticket.id));
  const waiting = s.roster.tickets.filter(t => !mine.has(t.id) && rv(t.id));
  const po = run.payout;
  const goldTip = ['Gold paid home', `🪙 ${run.banked.gold} banked on the road`, po && po.omens !== 1 ? `× ${po.omens} Favourable Omens` : null,
    po ? `× ${po.cha.toFixed(2)} the squad's CHA and traits` : null, `🪙 ${paid} in gold`, 'the finds beside it come home whole, as the card dealt them'];
  return (
    <div className="rw-loot" data-testid="loot">
      <span className="k-chip lg t-gold rw-gold" role="img" {...tip(goldTip)}><span className="k-ic" aria-hidden="true">🪙</span><span className="k-n">+<CountUp n={shown} float={false} /></span></span>
      {po && Math.abs(po.cha - 1) > 1e-6 && <span data-testid="reward-cha"><Chip size="sm" icon="💖" text={`CHA × ${po.cha.toFixed(2)}`} tone={po.cha >= 1 ? 'ok' : 'bad'} tip={["The squad's CHA and traits", `× ${po.cha.toFixed(2)} on the gold`]} /></span>}
      {Object.entries(run.banked.goods).map(([g, n]) => <span key={g} data-testid="reward-pay-good" data-good={g}><Chip icon={<GoodIcon good={g} />} n={n} text={g} tip={[`${n} ${g}`, 'part of the reward: a build material']} /></span>)}
      {run.result === 'win' && (run.favour?.length ?? 0) > 0 && run.quest.faction && Object.entries(run.quest.faction.favour).map(([id, n]) => <span key={`fv${id}`} data-testid="reward-favour" data-faction={id}><Chip icon="🤝" n={`${n >= 0 ? '+' : '−'}${Math.abs(n)}`} text={`${FACTION[id]?.name ?? id} favour`} tone={n >= 0 ? 'ok' : 'bad'} tip={['Favour paid on the win', ...(run.favour ?? [])]} /></span>)}{/* D-1174 */}
      {(run.banked.items ?? []).map((it, i) => <span key={`it${i}`} data-testid="reward-item"><Chip icon="🧪" text={itemName(it)} tip={[itemLabel(it), itemText(it), 'part of the reward: a consumable, in the Inventory']} /> <span className={`rar rar-${rarityColor(it)}`}>{rarityWord(it)}</span></span>)}
      {(run.banked.boxes ?? []).map((b, i) => <span key={`bx${i}`} data-testid="reward-box"><Chip icon="🎁" text={`${starNum(b.star)} lootbox opened`} tip={['A lootbox, opened on the way', ...boxLines(b)]} /></span>)}
      {run.banked.tickets.map(t => <TicketCard key={t.id} t={t} c={rv(t.id)} send={send} rare={rare.has(t.id)} />)}
      {more && waiting.map(t => <TicketCard key={t.id} t={t} c={rv(t.id)} send={send} />)}
      {waiting.length > 0 && <span data-testid="waiting"><Chip icon="🎴" n={waiting.length} text={more ? 'waiting ▴' : 'more waiting ▸'} onClick={() => setMore(x => !x)}
        tip={['Unknowns waiting', 'from earlier weeks; open them here or on Unknowns']} /></span>}
      {all && <ChoiceBtn c={all} send={send} kind="small go">Open all</ChoiceBtn>}
    </div>
  );
}

/** One node per check as it resolved: the skill's icon ringed with its odds, ✓ or ✗, the goer's face; odds and effect in the tip. */
function Checks({ s }: { s: GameState }) {
  const run = s.quest.run!, cs = run.checks ?? [];
  if (!cs.length) return null;
  return (
    <div className="rw-checks" data-testid="checks">
      {cs.map((c, i) => {
        const n = run.quest.nodes[c.node], m = unitById(s, c.unit), who = nameOf(s, c.unit);
        // D-1103 point 154: what rode on it: the prize won or lost, a hazard's HP or the quest's end
        const lines = [`${SKILL_ICON[c.skill] ?? ''} ${n?.kind === 'check' ? `${n.place}: ` : ''}${c.skill} check: ${c.pass ? 'passed' : 'failed'}`, `${who} at ${pct(c.chance)}`,
          c.prize ? `🎁 ${c.prize} ${c.pass ? 'won' : 'lost'}` : c.hurt ? `each merc −${pct(c.hurt)} HP` : null, c.ends ? '☠ it ended the quest' : null];
        return (
          <span key={i} className={`rw-check ${c.pass ? 'pass' : 'fail'}`} data-pass={c.pass ? '1' : '0'}>
            <NodeChip icon={<SkillIcon skill={c.skill} />} state="done" pct={c.chance * 100} corner={c.pass ? '✓' : '✗'} mark={c.ends ? '☠' : undefined} tip={lines} />
            {m ? <PortraitCard m={m} size="xs" level={false} tip={lines} /> : <span className="rw-who">{who.split(' ')[0]}</span>}
          </span>
        );
      })}
    </div>
  );
}

function Met({ s, m, cs, send }: { s: GameState; m: Merc } & Pick<ScreenProps, 'cs' | 'send'>) {
  const hire = findChoice(cs, 'hire', c => c.unit === m.id), keep = findChoice(cs, 'keep', c => c.unit === m.id), pass = findChoice(cs, 'pass', c => c.unit === m.id);
  const sell = m.captive ? findChoice(cs, 'sell', c => c.id === m.id) : undefined; // D-1103 point 756: a captive is sold, not let go
  return (
    <div className="metcard">
      <Splash m={m} name={m.name} className="metsplash" />
      <div>
        <b>{m.name}</b> <Stars n={unitStar(m)} /> {m.captive ? <Chip size="sm" icon="⛓" tip={['Captive', 'no wage']} /> : <Chip size="sm" icon="🪙" n={wage(m)} tip={['Wage', `Lv ${m.level}`]} />}
        <div><UnitIcons m={m} /></div>
        <NamedTraits m={m} />
        <p className="note">{abilityText(m)} · {attrsText(m)}</p>
        <div className="row"><LeanChips leans={m.leans ?? []} /></div>
        <Profile m={m} />
        <Poses m={m} />
        <div className="row">
          {!m.captive && <HireBtn s={s} c={hire} send={send} kind="small go" why={joinBlock(s, 'merc')}>Hire</HireBtn>}
          {m.captive && <ChoiceBtn c={keep} send={send} kind="small go" why={pensFull(s)}>{`Keep ⛓ ${s.roster.pens.length}/${penCap(s)}`}</ChoiceBtn>}
          {sell ? <ChoiceBtn c={sell} send={send} kind="small">{`Sell 💰${String(sell.preview?.price ?? '')}`}</ChoiceBtn> : <ChoiceBtn c={pass} send={send} kind="small">Let go</ChoiceBtn>}
        </div>
        {!m.captive && hire && manpowerWarn(s, 'merc') && <p className="warnline" data-testid="manpower-warn">👥 {manpowerWarn(s, 'merc')}</p>}
      </div>
    </div>
  );
}

/** The walk home's strip height (a low band of the map: the pin and the base framed). */
const homeRange = (W: number): [number, number] => [140, W < 700 ? 170 : 210];
/** D-1146: the return walk on the map, in the background of the reward: the faces from the pin to the base, then they stay home. Its words
 *  under it (text-UI parity: the text reward prints the same "Back from" line). */
function WalkHome({ s }: { s: GameState }) {
  const run = s.quest.run!, r = questRoute(s, run.quest), base = baseCell(s);
  // D-1103 point 887: a raid fought at home has no walk back: a short home line (the text reward prints the same)
  if (atHome(run.quest)) return <div className="rw-walkhome"><p className="note rw-where" data-testid="home-where">🏠 {HOME_BACK}</p></div>;
  if (!r || base == null) return null;
  const mercs = run.squad.map(id => s.roster.mercs.find(m => m.id === id)).filter((m): m is Merc => !!m);
  return (
    <div className="rw-walkhome">
      <MapBand s={s} cells={[base, r.place.cell]} range={homeRange} homeLabels={false} testid="walk-home"
        pins={[{ key: run.quest.id, cell: r.place.cell, label: r.place.name, won: 0, quest: run.quest, tone: 'lit' }]}
        routes={[{ key: 'home', from: r.place.cell, to: base, lit: true }]}
        walk={mercs.length ? { key: `home:${s.week}:${run.quest.id}`, from: r.place.cell, to: base, mercs, ms: 3000, label: `${mercs.map(m => m.name.split(' ')[0]).join(', ')} walking home from ${r.place.name}` } : null} />
      <p className="note rw-where" data-testid="home-where">🏠 Back from <b>{r.place.name}</b>, {r.where}</p>
    </div>
  );
}

export function Reward({ s, cs, send }: ScreenProps) {
  const run = s.quest.run, next = byId(cs, 'next');
  const cta = <div className="row end"><ChoiceBtn c={next} send={send} kind="go big">Continue ▸</ChoiceBtn></div>;
  if (!run) return <section className="screen rw">{cta}</section>;
  const win = run.result === 'win';
  return (
    <section className="screen rw">
      <div className={`victory2 rw-banner ${win ? 'win' : 'loss'}`}>
        <div className="vtitle">{TITLE[run.result ?? ''] ?? run.result}</div>
        <div className="vsub">{run.quest.title}</div>
      </div>
      <WalkHome s={s} />
      <Homecoming s={s} />{/* D-1117: the squad walks back into the yard, one card a merc (point 182) */}
      <Loot s={s} cs={cs} send={send} />
      {rareDrops(run.banked.tickets).map(x => ( // D-0426 item 4: a rare find's moment (the engine's headline)
        <Panel key={x.ticket.id} className={`find rare-drop rw-rare ${x.ticket.kind}`} testid="rare-drop"
          icon={<span className="find-icon">{KIND_ICON[x.ticket.kind]}<Badge kind="new" tip={['Rare find', `Lv ${x.ticket.level}`]} /></span>} title={x.headline} />
      ))}
      <Checks s={s} />
      <Recap s={s} />{/* D-1117: the quest's full stats, once (point 186) */}
      <SkillXpBlock s={s} only={run.squad} rule={QUEST_XP_RULE} /> {/* D-1020 */}
      {/* each living merc's short comment (the designer, 2026-11-09): the run call's line, else the stock line */}
      {(() => {
        const notes = run.squad.map(id => s.roster.mercs.find(x => x.id === id)).filter((m): m is Merc => !!m).map(m => ({ m, n: levelNote(s, m) }));
        const ready = notes.filter(x => x.n.state === 'ready'), held = notes.filter(x => x.n.state === 'held');
        return ready.length + held.length > 0 && (
          <div className="rw-lvsum" data-testid="lvl-summary" role="status">
            {ready.length > 0 && <span className="ready" {...tip(ready.map(x => x.m.name))}>⤒ {ready.length} ready to level up</span>}
            {held.length > 0 && <span className="held" {...tip(held.map(x => x.n.line))}>🔒 {held.length} held by {held[0]!.n.stat}</span>}
          </div>
        );
      })()}
      {s.roster.met.length > 0 && (
        <Panel className="rw-met" testid="met">
          {s.roster.met.some(m => !m.captive) && joinBlock(s, 'merc') && <p className="warnline" data-testid="hire-block">{joinBlock(s, 'merc')}</p>}
          {s.roster.met.some(m => m.captive) && freePens(s) <= 0 && <p className="warnline">{pensFull(s)}</p>}
          {s.roster.met.map(m => <Met key={m.id} s={s} m={m} cs={cs} send={send} />)}
        </Panel>
      )}
      <details className="rw-log"><summary {...tip(['The run, as it went', `${run.log.length} lines`])}>📜 {run.log.length}</summary><div className="log">{run.log.map((l, i) => <div key={i}>{l}</div>)}</div></details>
      <Rest cs={cs} send={send} handled={['reveal', 'hire', 'keep', 'pass', 'continue']} />
      {cta}
    </section>
  );
}
