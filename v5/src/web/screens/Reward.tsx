// Reward (D-0320, D-0304; ui-ai.md "The weekly path"): the squad's splash on a victory banner with each merc's result, what came
// home (gold paid, goods, Unknowns), skill XP from use; the player may meet a Stranger now (the engine lists reveal / hire / keep / pass here).

import type { GameState, Merc } from '../../engine/types';
import { canLevelUp, freePens, freeRooms, housingFull, maxHp, penCap, pensFull, rareDrops, ticketNo, wage, unitStar, abilityText, attrsText } from '../../engine/index';
import { KIND_ICON, SKILL_ICON, byId, findChoice, goodIcon } from '../look';
import { ChoiceBtn, Profile, Poses, Splash, Stars } from '../ui';
import { ScreenHead } from './common';
import { Rest } from './parts';
import { IconKey, LeanChips, TicketLine, UnitIcons } from '../icons';
import type { ScreenProps } from './props';
import { Badge, Panel } from '../kit';

const TITLE: Record<string, string> = { win: 'Quest complete', retreat: 'The squad retreats', wipe: 'Wiped out', failed: 'Quest failed' };

function Victor({ s, id }: { s: GameState; id: string }) {
  const run = s.quest.run!, m = s.roster.mercs.find(x => x.id === id);
  const name = m?.name ?? s.roster.fallen.find(f => f.id === id)?.name ?? id, dead = run.deaths.includes(id), inj = run.injuries[id] ?? [];
  const [chip, cls] = dead ? ['Died', 'warn'] : inj.length ? [`Injured: ${inj.join(', ')}`, 'warn'] : m && canLevelUp(m) ? ['Level up ready', 'ok'] : ['Unhurt', ''];
  return (
    <figure className={`vcard${dead ? ' dead' : ''}`}>
      <Splash m={m} name={name} className="vsplash" pose={dead ? 'hurt' : run.result === 'win' ? 'celebrate' : 'idle'} />
      <figcaption>
        <b>{name}</b> {m && <Stars n={unitStar(m)} />}
        <span className={`chip ${cls}`}>{chip}</span>
        {m && <small>Lv {m.level} · HP {m.hp}/{maxHp(m)} · XP {m.xp}</small>}
      </figcaption>
    </figure>
  );
}

function Met({ s, m, cs, send }: { s: GameState; m: Merc } & Pick<ScreenProps, 'cs' | 'send'>) {
  const hire = findChoice(cs, 'hire', c => c.unit === m.id), keep = findChoice(cs, 'keep', c => c.unit === m.id), pass = findChoice(cs, 'pass', c => c.unit === m.id);
  return (
    <div className="metcard">
      <Splash m={m} name={m.name} className="metsplash" />
      <div>
        <b>{m.name}</b> <Stars n={unitStar(m)} /> <span className="note">{m.captive ? 'captive · no wage' : `Lv ${m.level} · wage ${wage(m)}`}</span>
        <div><UnitIcons m={m} /></div>
        <p className="note">{abilityText(m)} · {attrsText(m)}</p>
        <div className="row"><span className="note small">Ticket leans:</span><LeanChips leans={m.leans ?? []} /></div>
        <Profile m={m} />
        <Poses m={m} />
        <div className="row">
          {!m.captive && <ChoiceBtn c={hire} send={send} kind="small go" why={housingFull(s, 'room')}>Hire</ChoiceBtn>}
          {m.captive && <ChoiceBtn c={keep} send={send} kind="small go" why={pensFull(s)}>Keep in a pen · {s.roster.pens.length}/{penCap(s)}</ChoiceBtn>}
          <ChoiceBtn c={pass} send={send} kind="small">Let go</ChoiceBtn>
        </div>
      </div>
    </div>
  );
}

export function Reward({ s, cs, send }: ScreenProps) {
  const run = s.quest.run, next = byId(cs, 'next');
  if (!run) return <section className="screen"><ScreenHead title="Reward" cs={cs} send={send} /><p className="note">No quest this week.</p><ChoiceBtn c={next} send={send} kind="go" /></section>;
  const goods = Object.entries(run.banked.goods);
  const reveals = cs.filter(c => c.cmd.t === 'reveal');
  const xp = run.squad.map(id => ({ id, skills: [...new Set(run.skillUse[id] ?? [])] })).filter(x => x.skills.length);
  const name = (id: string): string => s.roster.mercs.find(m => m.id === id)?.name ?? s.roster.fallen.find(f => f.id === id)?.name ?? id;
  return (
    <section className="screen">
      <ScreenHead title="Reward" cs={cs} send={send} />
      <div className={`victory2 ${run.result === 'win' ? 'win' : 'loss'}`}>
        <div className="vtitle">{TITLE[run.result ?? ''] ?? run.result}</div>
        <div className="vsub">⚔ {run.quest.title}</div>
        <div className="vrow">{run.squad.map(id => <Victor key={id} s={s} id={id} />)}</div>
      </div>
      {rareDrops(run.banked.tickets).map(x => ( // D-0426 item 4: a rare find's moment (the engine's headline)
        <Panel key={x.ticket.id} className={`find rare-drop ${x.ticket.kind}`} testid="rare-drop"
          icon={<span className="find-icon">{KIND_ICON[x.ticket.kind]}<Badge kind="new" tip={['Rare find']} /></span>} title={x.headline}>
          <div className="find-body"><TicketLine t={x.ticket} kindIcon="" /><p className="find-where">Lv {x.ticket.level} · meet or identify it below or on Unknowns</p></div>
        </Panel>
      ))}
      <div className="two">
        <div className="box">
          <h3>Brought home</h3>
          <div className="kv"><span>Gold</span><span className="mono">🪙 {run.paid ?? run.banked.gold}{run.paid != null && run.paid !== run.banked.gold ? ` (${run.banked.gold} banked × the squad's CHA)` : ''}</span></div>
          <div className="kv"><span>Goods</span><span>{goods.length ? goods.map(([g, n]) => <span key={g} className="chip">{goodIcon(g)} {n} {g}</span>) : <span className="note">none</span>}</span></div>
          <div className="kv"><span>Unknowns</span><span className="drops">{run.banked.tickets.length ? run.banked.tickets.map(t => <TicketLine key={t.id} t={t} kindIcon={KIND_ICON[t.kind] ?? '❔'} />) : <span className="note">none</span>}</span></div>
        </div>
        <div className="box">
          <h3>Skill XP</h3>
          {xp.length ? xp.map(x => <p key={x.id}><b>{name(x.id)}</b> · {x.skills.map(k => `${SKILL_ICON[k] ?? ''} ${k}`).join(', ')}</p>) : <p className="note">none</p>}
        </div>
      </div>
      {(reveals.length > 0 || s.roster.met.length > 0) && (
        <div className="box">
          <div className="row spread"><h3>Meet the Strangers now</h3><IconKey /></div>
          {/* X2 review (D-0473): each Unknown as its ticket line beside its Meet / Identify, as on Unknowns (the choice label is the text UI's words) */}
          {reveals.filter(c => c.id === 'rvall').map(c => <div key={c.id} className="row"><ChoiceBtn c={c} send={send} kind="small go">{`Pull all ${reveals.length - 1}`}</ChoiceBtn></div>)}
          {reveals.filter(c => c.id !== 'rvall').map(c => {
            const t = s.roster.tickets.find(x => x.id === (c.cmd as { ticket: string }).ticket);
            const btn = <ChoiceBtn c={c} send={send} kind="small">{t?.kind === 'material' ? 'Identify' : 'Meet'}</ChoiceBtn>;
            return t ? <TicketLine key={c.id} t={t} no={ticketNo(s, t.id)} kindIcon={KIND_ICON[t.kind] ?? '❔'} after={btn} /> : <div key={c.id} className="row">{btn}</div>;
          })}
          {s.roster.met.some(m => !m.captive) && freeRooms(s) <= 0 && <p className="warnline">{housingFull(s, 'room')}</p>}
          {s.roster.met.some(m => m.captive) && freePens(s) <= 0 && <p className="warnline">{pensFull(s)}</p>}
          {s.roster.met.map(m => <Met key={m.id} s={s} m={m} cs={cs} send={send} />)}
        </div>
      )}
      <details className="box"><summary className="uh">The run, as it went ({run.log.length} lines)</summary><div className="log">{run.log.map((l, i) => <div key={i}>{l}</div>)}</div></details>
      <Rest cs={cs} send={send} handled={['reveal', 'hire', 'keep', 'pass', 'continue']} />
      <div className="row end"><ChoiceBtn c={next} send={send} kind="go big">Base report ▸</ChoiceBtn></div>
    </section>
  );
}
