// D-1179 (D-1103 points 700-704): the Relic menu, opened by building the Reliquary. Left, every unit that can hold a relic (the mercs,
// the thralls from the Reliquary's tier 2): its face, the Type it wants (its picture and name), its relic (or an empty slot) with its
// one key number (⚡ power) and "works from week N" while it waits. Picking a unit (its listed rpu choice: the screen reopens on it)
// shows every relic it does not hold, best first (the engine's relicsFor), each a card with its Type picture, stars, qualities, power,
// effect line on that unit and "Wrong Type: half effect" in the open (the halved numbers are the ones shown, the full power beside
// them), with Give (rgv), and the unit's own relic with Take off (rtk). With no unit picked: every relic in the stock with Sell (rsl),
// and the relic Unknowns with Reveal (rid). D-1181: a crafted relic's card shows "Made by" with the crafter's face, its material chip and
// its lore (the AI's); the stock carries the Reliquary's material slot (rmt Sacrifice, rmtx Keep it). Every button sends a listed choice
// (D-0201); every number is the engine's.

import type { ReactNode } from 'react';
import type { Choice, GameState, Merc, Relic, Ticket } from '../../engine/types';
import { P, TYPE_GLYPH, choices, materialOpen, relicFor, relicHolders, relicMenuState, relicOf, relicsFor, reliquaryMaterial, thrallRelicsOpen, valueStar } from '../../engine/index';
import { TypeIcon } from '../TypeIcon';
import { StarRow, ValueChip, starNum } from '../icons';
import { ChoiceBtn, Face } from '../ui';
import { byId } from '../look';
import { Chip, Panel, PortraitCard, ScreenHead, tip } from '../kit';
import { QChip, unitOf } from './parts';
import type { ScreenProps } from './props';
import './relics.css';

type Send = ScreenProps['send'];
type RelicFor = ReturnType<typeof relicFor>; // the engine's RelicFor (roster/relics.ts; not re-exported by the index)
const num = (cs: Choice[], prefix: string, id: string): Choice | undefined => cs.find(c => c.id === `${prefix}${id.replace(/^\D+/, '')}`);

/** One unit in the list: face, wanted Type, its relic or an empty slot, power and the next-week line; a press picks it. */
function UnitRow({ s, u, cs, send, act, picked }: { s: GameState; u: Merc; cs: Choice[]; send: Send; act: ScreenProps['act']; picked: boolean }) {
  const r = relicOf(s, u.id), f = r ? relicFor(s, u, r) : null, pick = num(cs, 'rpu', u.id), back = cs.find(c => c.id === 'rpux');
  // another unit picked: back to every unit (rpux), then this one's rpu, both listed choices
  const go = pick ? () => send(pick) : back && !picked ? () => { const t = act(back.cmd), c = t && choices(t.state).find(x => x.id === `rpu${u.id.replace(/^\D+/, '')}`); if (c) act(c.cmd); } : undefined;
  return (
    <button type="button" className={`rl-unit${picked ? ' on' : ''}`} data-testid="relic-unit" disabled={!go && !picked} onClick={() => go?.()}
      {...tip([u.name, `wants ${u.relicType}`, r ? `${r.name}: ${f!.effect}` : 'holds no relic'])}>
      <PortraitCard m={u} size="sm" level={false} name={false} tip={[]} />
      <span className="rl-uinfo">
        <b className="rl-uname">{u.name}</b>
        <span className="rl-want"><TypeIcon type={u.relicType} className="rl-wic" />wants <b>{u.relicType}</b></span>
        {r ? <span className={`rl-held${f!.wrong ? ' wrong' : ' match'}`}>
            <TypeIcon type={r.type} className="rl-hic" /><span className="rl-hname">{r.name}</span><StarRow n={r.star} size="xs" tip={false} /><b className="rl-pow">⚡{f!.power}</b>
          </span>
          : <span className="rl-none">No relic</span>}
        {r && (f!.wrong ? <span className="rl-wrong">Wrong Type: half effect</span> : <span className="rl-ok">✓ Right Type</span>)}
        {f?.works && <span className="rl-works">works from week {f.works}</span>}
      </span>
    </button>
  );
}

/**
 * D-1181 (D-1103 point 718): a crafted relic's facts as data, "Made by" with the crafter's face and the material chip, then its lore (the
 * AI's art text; none with the AI off). Nothing for a relic not crafted at the Reliquary.
 */
function MadeBy({ s, r }: { s: GameState; r: Relic }) {
  if (!r.made) return null;
  const who = unitOf(s, r.made.by);
  return (
    <>
      <p className="rl-made" data-testid="relic-made">
        <span className="rl-maker">{who ? <Face m={who} /> : <span className="rl-gone" aria-hidden="true">🕯️</span>}Made by <b>{r.made.name}</b></span>
        {r.made.material && <span className="rl-mat" data-testid="relic-material"><TypeIcon type={r.made.material.type} className="rl-hic" />Material: <b>{r.made.material.name}</b></span>}
      </p>
      {r.text && <p className="rl-lore" data-testid="relic-lore">{r.text}</p>}
    </>
  );
}

/** A relic as a card on the picked unit: Type picture, name, stars, Value and qualities, the key number, its effect on the unit, and buttons. */
function RelicTile({ s, f, children }: { s: GameState; f: RelicFor; children?: ReactNode }) {
  const r = f.relic, full = f.wrong ? Math.round((f.power / f.fit) * 10) / 10 : null;
  return (
    <article className={`rl-card${f.wrong ? ' wrong' : ' match'}`} data-testid="relic-offer" data-relic={r.id}>
      <div className="rl-top">
        <span className="rl-pic" {...tip([r.name, `${TYPE_GLYPH[r.type] ?? ''} ${r.type}${r.subtype ? ` (${r.subtype})` : ''}`, r.text])}><TypeIcon type={r.type} className="rl-picic" /></span>
        <span className="rl-id"><b className="rl-name">{r.name}</b><span className="note small">{r.type}{r.subtype ? ` · ${r.subtype}` : ''}</span><StarRow n={r.star} size="sm" tip={[`Star ${starNum(r.star)}`, 'its rarity']} /></span>
        <span className="rl-key" {...tip(['Power', 'the stars that land on this unit, x its Value bonus and its Type fit'])}><b>⚡{f.power}</b>{full != null && <span className="rl-full">{full} if the right Type</span>}</span>
      </div>
      {f.wrong ? <p className="rl-wrongline" data-testid="relic-wrong">⚠ Wrong Type: half effect</p> : <p className="rl-okline" data-testid="relic-right">✓ Right Type: full effect</p>}
      <div className="rl-chips"><ValueChip value={r.value} />{r.qualities.map((q, i) => <span key={i} className={f.lands[i] ? 'rl-q hit' : 'rl-q miss'}><QChip q={q} hit={f.lands[i]} /></span>)}</div>
      <p className="rl-effect" data-testid="relic-effect">{f.effect}</p>
      <MadeBy s={s} r={r} />
      {f.holder && <p className="note small">now held by {f.holder.name}{f.works ? ` · works from week ${f.works}` : ''}</p>}
      {children && <div className="rl-btns">{children}</div>}
    </article>
  );
}

/** The picked unit: its relic with Take off, then every other relic, best first, each with Give. */
function Picked({ s, u, cs, send }: { s: GameState; u: Merc; cs: Choice[]; send: Send }) {
  const own = relicOf(s, u.id), offers = relicsFor(s, u), back = cs.find(c => c.id === 'rpux');
  return (
    <Panel title={<span><TypeIcon type={u.relicType} className="rl-wic" /> {u.name} wants {u.relicType}</span>} icon="🏺" testid="relic-picked" right={back && <ChoiceBtn c={back} send={send} kind="small">Every unit</ChoiceBtn>}>
      {own
        ? <RelicTile s={s} f={relicFor(s, u, own)}><ChoiceBtn c={num(cs, 'rtk', own.id)} send={send} kind="small" why="Not listed now">Take off</ChoiceBtn></RelicTile>
        : <p className="note">{u.name} holds no relic. A relic given now works from week {s.week + 1}.</p>}
      <h4 className="rl-h">Give {u.name} a relic <span className="note small">(best first; it works from week {s.week + 1}, so a swap costs this week)</span></h4>
      {offers.length ? <div className="rl-cards">{offers.map(f => (
        <RelicTile key={f.relic.id} s={s} f={f}>
          <ChoiceBtn c={num(cs, 'rgv', f.relic.id)} send={send} kind="small go" why="Not listed now">{own ? 'Swap in' : 'Give'}</ChoiceBtn>
        </RelicTile>))}</div> : <p className="note">No other relic: quests, the ladder and the Reliquary bring relic Unknowns.</p>}
    </Panel>
  );
}

/** The stock: every relic not held, with Sell; and the relic Unknowns, with Reveal. */
function Stockroom({ s, cs, send }: { s: GameState; cs: Choice[]; send: Send }) {
  const loose = s.roster.relics.filter(r => !r.holder), tickets = s.roster.tickets.filter(t => t.kind === 'relic');
  const sell = (r: Relic) => num(cs, 'rsl', r.id), reveal = (t: Ticket) => num(cs, 'rid', t.id), mat = reliquaryMaterial(s);
  return (
    <Panel title="In the stock" icon="📦" testid="relic-stock">
      {/* D-1181 (D-1103 point 717): the Reliquary's material slot, from its tier 2: a stock relic sacrificed into the next crafted relic */}
      <p className="note" data-testid="relic-material-slot">♻️ {!materialOpen(s) ? `Material slot: opens at the Reliquary's tier ${P.relic.materialTier}.` : mat ? `Material: ${mat.name}. The Reliquary's next relic takes its value (Value ${starNum(valueStar(mat.value))}); it is gone at End week if the Artisan works.` : 'Material slot: empty. Sacrifice a stock relic and the Reliquary\'s next relic takes its value.'}</p>
      {loose.length ? <div className="rl-stock">{loose.map(r => {
        const c = sell(r), price = (c?.preview as { gold?: number } | undefined)?.gold, sac = num(cs, 'rmt', r.id), isMat = mat?.id === r.id;
        return (
          <span key={r.id} className={`rl-sitem${isMat ? ' mat' : ''}`} data-testid="relic-stock-item" {...tip([r.name, `${r.type}, star ${starNum(r.star)}`, r.text])}>
            <TypeIcon type={r.type} className="rl-hic" /><span className="rl-sname">{r.name}</span><StarRow n={r.star} size="xs" tip={false} /><ValueChip value={r.value} />
            {r.made && <span className="note small">Made by {r.made.name}{r.made.material ? ` · Material: ${r.made.material.name}` : ''}</span>}
            {isMat && <b className="rl-matnow" data-testid="relic-is-material">♻️ Material</b>}
            {sac && <ChoiceBtn c={sac} send={send} kind="small">♻️ Sacrifice</ChoiceBtn>}
            {isMat && <ChoiceBtn c={byId(cs, 'rmtx')} send={send} kind="small">Keep it</ChoiceBtn>}
            <ChoiceBtn c={c} send={send} kind="small" why="Not listed now">Sell 🪙{price ?? ''}</ChoiceBtn>
          </span>
        );
      })}</div> : <p className="note">Every relic is held.</p>}
      {tickets.length > 0 && <>
        <h4 className="rl-h">Relic Unknowns</h4>
        <div className="rl-stock">{tickets.map(t => (
          <span key={t.id} className="rl-sitem" data-testid="relic-ticket">
            <TypeIcon className="rl-hic" /><span className="rl-sname">{t.text}</span><StarRow n={t.star} size="xs" tip={false} />
            <ChoiceBtn c={reveal(t)} send={send} kind="small go" why="Not listed now">Reveal</ChoiceBtn>
          </span>))}</div>
      </>}
    </Panel>
  );
}

export function Relics({ s, cs, send, act }: ScreenProps) {
  const st = relicMenuState(s), units = relicHolders(s), picked = units.find(u => u.id === s.screen.id);
  const held = s.roster.relics.filter(r => r.holder).length;
  return (
    <section className="screen rl-screen" data-testid="relics-screen">
      <ScreenHead title="Relics" icon="🏺" cs={cs} send={send} right={<Chip icon="🏺" n={`${held}/${units.length}`} tip={['Relics held', `${held} of ${units.length} units hold one`]} />} />
      <p className="note" data-testid="relic-menu-state">{st.state}</p>
      {st.open && <div className="rl-wrap">
        <div className="rl-units" data-testid="relic-units">
          {units.map(u => <UnitRow key={u.id} s={s} u={u} cs={cs} send={send} act={act} picked={u.id === picked?.id} />)}
          {!thrallRelicsOpen(s) && s.roster.thralls.length > 0 && <p className="note small">⛓ Thralls hold relics from the Reliquary&apos;s tier 2.</p>}
        </div>
        <div className="rl-main">
          {picked ? <Picked s={s} u={picked} cs={cs} send={send} /> : <><p className="note rl-hint">Pick a unit to see every relic sorted by what it would give that unit.</p><Stockroom s={s} cs={cs} send={send} /></>}
        </div>
      </div>}
    </section>
  );
}
