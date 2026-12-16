// Unknowns (D-0291, D-0304, D-0320, D-0466, D-0467; ui-language.md): a shelf of standing ticket cards (kind icon, star row, lean
// chips, ✨ for a rare one, the '#n' corner; value and origin in the tip) with Open (its `rv`) and a 💰 sell corner (its `sell`) for
// the kinds that sell, and one '✨ Open all (n)' (`rvall`); then the recruit coach: a card per Stranger just met (splash, name,
// star row, skill and who-they-are icons, battle ability icons, the five attributes as icon numbers, the leans with ✓/✗) with Hire
// 🪙wage/wk and Let go, or Keep in pen and Sell for a captive; a blocked Hire shows '🛏 No room' with housingFull in its tip. The
// relics and thralls sell on the Market (the engine lists every `sell` there too), are kept in Stock, and
// on this screen sit behind one '💰 Sell…' Drawer, so every listed choice stays reachable here.

import { useEffect, useState } from 'react';
import type { Choice, GameState, Merc, Ticket } from '../../engine/types';
import { ABILITY_WORDS, ATTRS } from '../../engine/data';
import {
  attrTenths, attrsText, improvisedSkill, freePens, freeRooms, housingFull, joinBlock, manpowerFits, manpowerView, manpowerWarn, nextManpowerText, penCap, pensFull, pullKindName, rareTicket, tenths, ticketFlavor, ticketValue,
  attackOf, fighterView, greetingOf, improvisedText, styleText, ticketFrom, unitStar, wage, metLastWeek, metWeeksLeft, starColor,
} from '../../engine/index';
import { KIND_ICON, SKILL_ICON, classIcon, byId, findChoice } from '../look';
import { ChoiceBtn, SpeechBubble, Splash } from '../ui';
import { Icon, IconKey, LeanChips, StarRow, TicketStar, UnitIcons, ValueChip, starNum } from '../icons';
import { RelicArt } from '../RelicBits';
import { NamedTraits } from './common';
import { AbilityNums } from './Merc';
import { Badge, Chip, Drawer, IconBtn, ScreenHead, tip } from '../kit';
import { ATTR_DOES, ATTR_ICON, HireBtn, Rest } from './parts';
import { AttrIcon } from '../AttrIcon';
import type { ScreenProps } from './props';
import './unknowns.css';
import { SkillIcon } from '../SkillIcon';

const price = (c?: Choice): string => String(c?.preview?.price ?? '');

/** A standing ticket card on the shelf: '#n', ✨ when rare, the kind icon, its star row, the lean chips; Open and the 💰 corner. */
function ShelfTicket({ t, no, rv, sell, rare, send }: { t: Ticket; no: number; rv?: Choice; sell?: Choice; rare: boolean; send: ScreenProps['send'] }) {
  const lines = [`${pullKindName(t.kind)} #${no}`, `Lv ${t.level} · worth 🪙 ${ticketValue(t)}`, `from ${ticketFrom(t)}${t.where ? `: ${t.where}` : ''}, week ${t.week}`, ticketFlavor(t)];
  return (
    <div className={`un-tk rc-${starColor(t.star)}${rare ? ' rare' : ''}`} data-testid="shelf-ticket" data-kind={t.kind} data-rare={rare ? '1' : '0'}>
      <span className="un-no">#{no}</span>
      {rare && <span className="un-rare"><Badge kind="new" tip={['Rare find']} /></span>}
      <span className="un-kind" role="img" aria-label={pullKindName(t.kind)} {...tip(lines)}>{KIND_ICON[t.kind] ?? '❔'}</span>
      <TicketStar kind={t.kind} star={t.star} size="md" />
      {t.kind === 'relic' ? t.value != null && <ValueChip value={t.value} /> : <LeanChips leans={t.leans ?? []} />}{/* D-1238: a relic Unknown carries only its star and its Value */}
      <span className="un-from" data-testid="ticket-from">Lv {t.level} · from {ticketFrom(t)}</span>
      <span className="un-tfoot">
        <span data-testid={rv?.id ?? 'open-none'}><ChoiceBtn c={rv} send={send} kind="small go" why="Not now">Open</ChoiceBtn></span>
        {sell && <span className="un-sell" data-testid={sell.id}><IconBtn icon="💰" size="sm" c={sell} send={send} tip={[`Sell for 💰 ${price(sell)}`, 'its floor value']} /></span>}
      </span>
    </div>
  );
}

/** The five attributes as icon numbers; the line in words in the tip. */
function Attrs({ m }: { m: Merc }) {
  return (
    <span className="un-attrs" role="img" aria-label="Attributes" {...tip(['Attributes', attrsText(m), ...ATTRS.map(a => `${ATTR_ICON[a] ?? ''} ${a}: ${ATTR_DOES[a] ?? ''}`)])}>
      {ATTRS.map(a => <span key={a} className="un-attr"><span aria-hidden="true"><AttrIcon attr={a} /></span><b>{tenths(attrTenths(m, a))}</b></span>)}
    </span>
  );
}

/** The merc's one attack as an icon: class and move, its rule, style and mods in the tip (D-0631: an improvised one on the skill it uses, IMPROVISED −50%). */
function Abilities({ s, m }: { s: GameState; m: Merc }) {
  const b = attackOf(m), imp = !m.battle.length, f = fighterView(s, m);
  return (
    <span className="un-abils">
      <span className="un-abl" aria-hidden="true">⚔</span>
      {b && <Icon shape="battle" glyph={<SkillIcon skill={imp ? improvisedSkill(m) : b.skill} />} tip={[`${b.skill}: ${b.name}`, ABILITY_WORDS[b.ability] ?? '', imp ? `Improvised with ${improvisedSkill(m)}: ${improvisedText()}` : styleText(m)]} />}
      {b && <span className="un-anums"><b className="un-aname">{b.name}</b><AbilityNums a={f.ab} /></span>}{/* D-1149: its hit, damage a second, type and mods */}
    </span>
  );
}

/** The recruit coach: one Stranger just met, what it is at a glance and the big choices. */
/** D-0605: how long a met Stranger still waits: '⏳ 2 wk', red on its last week. */
function MetTimer({ s, m }: { s: GameState; m: Merc }) {
  const n = metWeeksLeft(s, m), why = `leaves if not ${m.captive ? 'kept' : 'hired'} by the end of week ${metLastWeek(s, m)}`;
  return <span className="un-timer" data-testid="met-timer"><Chip size="sm" icon="⏳" text={n <= 0 ? 'leaves this week' : `${n} wk`} tone={n <= 0 ? 'bad' : 'plain'} tip={[n <= 0 ? 'Last week' : `${n} more week${n === 1 ? '' : 's'}`, why]} /></span>;
}

function MetCard({ s, m, cs, send }: { s: GameState; m: Merc } & Pick<ScreenProps, 'cs' | 'send'>) {
  const hire = findChoice(cs, 'hire', c => c.unit === m.id), keep = findChoice(cs, 'keep', c => c.unit === m.id), pass = findChoice(cs, 'pass', c => c.unit === m.id);
  const sell = findChoice(cs, 'sell', c => c.id === m.id);
  const room = joinBlock(s, 'merc'), pen = pensFull(s), noRoom = freeRooms(s) <= 0; // D-0813: a full Dormitory (D-0839: the manpower limit only warns)
  return (
    <div className={`un-met${m.captive ? ' cap' : ''}`} data-testid="met-card">
      <Splash m={m} name={m.name} className="un-splash" />
      <div className="un-mbody">
        <SpeechBubble m={m} line={greetingOf(s, m)} testid="met-greeting" />
        <div className="un-mhead">
          <span className="un-lv" role="img" aria-label={`Level ${m.level}`} {...tip([`Level ${m.level}`])}>{m.level}</span>
          <b className="un-mname">{m.name}</b>
          <StarRow n={unitStar(m)} size="md" tip={[`Unit star ${starNum(unitStar(m))}`, 'its best skill star']} focus />
          {m.captive && <span {...tip(['Captive', 'no wage; kept in a pen'])} role="img" aria-label="Captive" className="un-capi">⛓</span>}
          <MetTimer s={s} m={m} />
        </div>
        <UnitIcons m={m} />
        <NamedTraits m={m} />
        <Abilities s={s} m={m} />
        <Attrs m={m} />
        {(m.leans ?? []).length > 0 && <LeanChips leans={m.leans ?? []} />}
        <div className="un-acts">
          {!m.captive && <HireBtn s={s} c={hire} send={send} kind="go big" why={room}>{`Hire 🪙${wage(m)}/wk`}</HireBtn>}
          {!m.captive && !hire && <span data-testid="no-room"><Chip icon="🛏" text={noRoom ? 'No room' : 'Not now'} tone="bad" tip={[noRoom ? 'No room' : 'Not now', room || null]} /></span>}
          {!m.captive && !hire && byId(cs, 'toroom') && <span data-testid="to-room"><ChoiceBtn c={byId(cs, 'toroom')} send={send} kind="big">🛏 Get a room ▸</ChoiceBtn></span>}
          {m.captive && <ChoiceBtn c={keep} send={send} kind="go big" why={pen}>Keep in pen</ChoiceBtn>}
          {m.captive && !keep && <span data-testid="no-pen"><Chip icon="⛓" text="No pen" tone="bad" tip={['No pen', pen]} /></span>}
          {m.captive && !keep && byId(cs, 'topen') && <span data-testid="to-pen"><ChoiceBtn c={byId(cs, 'topen')} send={send} kind="big">⛓ More pens ▸</ChoiceBtn></span>}
          {sell && <ChoiceBtn c={sell} send={send} kind="big">{`Sell 💰${price(sell)}`}</ChoiceBtn>}
          {/* D-1103 point 756: a captive is sold, not let go; Let go stays only while no sale is listed (no Captive Market yet) */}
          {!(m.captive && sell) && <ChoiceBtn c={pass} send={send} kind="big">Let go</ChoiceBtn>}
        </div>
      </div>
    </div>
  );
}

/** One leftover sale in the drawer: the thing drawn from itself (a face, a relic's Type picture, its star row) and Sell 💰n. */
function SellRow({ s, c, send }: { s: GameState; c: Choice; send: ScreenProps['send'] }) {
  const cmd = c.cmd as { kind: string; id: string }, ro = s.roster;
  const m = [...ro.thralls, ...ro.pens, ...ro.met].find(x => x.id === cmd.id);
  const r = ro.relics.find(x => x.id === cmd.id), t = ro.tickets.find(x => x.id === cmd.id);
  const name = m?.name ?? r?.name ?? (t ? pullKindName(t.kind) : c.label);
  const star = m ? unitStar(m) : r?.star ?? t?.star;
  const icon = m ? (m.thrall ? '⛓' : '🔒') : r ? <RelicArt r={r} className="sm" /> : t ? KIND_ICON[t.kind] ?? '❔' : '💰';
  return (
    <div className="un-srow" data-testid={c.id}>
      <span className="un-sic" aria-hidden="true">{icon}</span>
      <span className="un-sname" {...tip([c.label])}>{name}</span>
      {star != null && <StarRow n={star} size="xs" tip={false} />}
      <ChoiceBtn c={c} send={send} kind="small">{`Sell 💰${price(c)}`}</ChoiceBtn>
    </div>
  );
}

export function Unknowns({ s, cs, send, act }: ScreenProps) {
  const ro = s.roster, all = byId(cs, 'rvall');
  const [selling, setSelling] = useState(false);
  const sellOf = (id: string) => findChoice(cs, 'sell', c => c.id === id);
  const rare = (t: Ticket) => rareTicket(t);
  // what the shelf and the met cards sell themselves; the rest (relics, thralls, penned captives) sits in the drawer
  const onCards = new Set([...ro.tickets.map(t => t.id), ...ro.met.map(m => m.id)]);
  const rest = cs.filter(c => c.cmd.t === 'sell' && !onCards.has((c.cmd as { id: string }).id));
  useEffect(() => { if (!rest.length) setSelling(false); }, [rest.length]); // the last sale closes the drawer for good
  const recruits = ro.met.some(m => !m.captive), captives = ro.met.some(m => m.captive);
  return (
    <section className="screen un" data-testid="unknowns">
      <ScreenHead title="Unknowns" cs={cs} send={send} right={<span className="row">
        <IconKey />
        {rest.length > 0 && <button type="button" className="btn small" data-testid="sell-open" onClick={() => setSelling(true)} {...tip(['Sell…', 'relics, thralls and captives; the Market sells them too'])}>💰 Sell… {rest.length}</button>}
        {all && <span className="un-all" data-testid="rvall"><ChoiceBtn c={all} send={send} kind="go">{`✨ Open all (${ro.tickets.length})`}</ChoiceBtn></span>}
      </span>} />
      <div className={`un-shelf${ro.tickets.length ? '' : ' none'}`} data-testid="shelf">
        {ro.tickets.length ? ro.tickets.map((t, i) => (
          <ShelfTicket key={t.id} t={t} no={i + 1} rv={findChoice(cs, 'reveal', c => c.ticket === t.id)} sell={sellOf(t.id)} rare={rare(t)} send={send} />
        )) : <span className="un-src">
          <span role="img" aria-label="Quests" {...tip(['Quests', 'drop Unknowns'])}>⚔</span>
          <span role="img" aria-label="Inn" {...tip(['The Inn', 'staffed, it brings Strangers each week'])}>🍺</span>
          <span role="img" aria-label="Market" {...tip(['The Market', 'sometimes has an Unknown'])}>🛒</span>
        </span>}
      </div>
      {ro.met.length > 0 && (
        <section className="un-metlist" data-testid="met">
          <header className="un-mh">
            <h3 className="k-ptitle">Just met</h3>
            {recruits && <Chip icon="🛏" n={Math.max(0, freeRooms(s))} text="free" tone={freeRooms(s) > 0 ? 'plain' : 'bad'} tip={['Free Dormitory beds', freeRooms(s) > 0 ? 'a hire takes one' : housingFull(s, 'room')]} />}
            {recruits && <Chip icon="👥" text={manpowerView(s).text} tone={manpowerFits(s, 'merc') ? 'plain' : 'bad'} tip={['Manpower', manpowerView(s).breakdown, 'a hire takes 1', nextManpowerText(manpowerView(s).next) || null, manpowerFits(s, 'merc') ? null : 'a hire goes over the limit: see the line below']} />}
            {captives && <Chip icon="⛓" n={Math.max(0, freePens(s))} text="free" tone={freePens(s) > 0 ? 'plain' : 'bad'} tip={['Free pens', `${ro.pens.length}/${penCap(s)} held`, freePens(s) > 0 ? 'a keep takes one' : pensFull(s)]} />}
          </header>
          {recruits && joinBlock(s, 'merc') && <p className="warnline" data-testid="hire-block">{joinBlock(s, 'merc')}</p>}
          {recruits && !joinBlock(s, 'merc') && manpowerWarn(s, 'merc') && <p className="warnline" data-testid="manpower-warn">👥 {manpowerWarn(s, 'merc')}</p>}
          {ro.met.map(m => <MetCard key={m.id} s={s} m={m} cs={cs} send={send} />)}
        </section>
      )}
      <Drawer open={selling && rest.length > 0} onClose={() => setSelling(false)} title="Sell" icon="💰" testid="sell-drawer">
        <div className="un-slist">{rest.map(c => <SellRow key={c.id} s={s} c={c} send={send} />)}</div>
      </Drawer>
      <Rest cs={cs} send={send} handled={['reveal', 'hire', 'keep', 'pass', 'sell']} />
    </section>
  );
}
