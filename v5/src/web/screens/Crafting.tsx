// Crafting desk (D-0403, D-0409, D-0419; design/crafting.md; flow from experiments/E-0098 bench-mock.html): tabs per wing (locked ones show the
// upgrade that opens them), the week's client requests, the bench of three slots with its sums and Craftsmanship, the Materials shelf, the
// Market's stall, and the labour queue. A plain working screen: every button sends a listed choice (D-0201); every number is the engine's
// (evalBench, the choices' previews and the exported craft reads), nothing is computed here.

import { JOBS } from '../../engine/data';
import {
  GROUPS, HALL, P, artisans, benchPicks, buyBlock, buyPrice, craftClosedReason, effLevelText, etaText, etaWeeks, evalBench, fillable, groupOf, groupedMats, labourNow, lockedGroups, marketOpen,
  openGroups, orbBlock, queueEtas, queueWork, requestGate, requestOf, sellPrice, shelfCap, shelfOf, traitText,
} from '../../engine/index';
import { jobSkillOf } from '../../engine/base';
import type { Choice, CraftMat, CraftRequest } from '../../engine/types';
import { idNum } from '../../engine/util';
import { r1, unitById } from '../look';
import { ChoiceBtn, Face } from '../ui';
import { ScreenHead } from './common';
import { Rest } from './kit';
import type { ScreenProps } from './props';

const star = (n: number): string => `★${r1(n)}`;
const tierName = (t: number): string => 'I'.repeat(t);
const CRAFT_CMDS = ['open', 'craftTab', 'craftSelect', 'craftPick', 'craftClear', 'craftSuggest', 'craftReroll', 'craftMake', 'craftCancel', 'craftBuy', 'craftOrb', 'craftSell', 'craftIdentify'];

/** One Material's facts: element and amount, base star, qualities (the request's bonus quality marked), the trait (its rule on hover). */
function MatFace({ m, req }: { m: CraftMat; req?: CraftRequest }) {
  return (
    <span className="cmatface">
      <b>{m.element} {m.amount}</b> <span className="cstar" title="Base star: becomes the Craftsmanship">{star(m.star)}</span>
      {!m.known && <span className="chip warn" title="Identify it to roll its qualities and trait">unidentified</span>}
      {m.known && m.quals.map(q => <span key={q.q} className={`chip${req?.bonus?.q === q.q ? ' gold' : ''}`} title={`Quality ${q.q}, star ${q.star}`}>{q.q} ★{q.star}</span>)}
      {m.known && !m.quals.length && <span className="note small">no qualities</span>}
      {m.known && m.trait && <span className={`chip trait${req?.trait === m.trait ? ' gold' : ''}`} title={traitText(m.group, m.trait)}>{m.trait}: {traitText(m.group, m.trait)}</span>}
    </span>
  );
}

function RequestCard({ s, cs, send, r }: Pick<ScreenProps, 's' | 'cs' | 'send'> & { r: CraftRequest }) {
  const sel = s.craft.bench.request === r.id, pick = cs.find(c => c.id === `kq${idNum(r.id)}`), gate = requestGate(s, r), fill = fillable(s, r);
  return (
    <div className={`creq${sel ? ' sel' : ''}${r.status === 'taken' ? ' done' : ''}`}>
      <div className="jhead"><b>{r.type}</b><span className="note">{r.client}</span></div>
      <div className="row">
        {Object.entries(r.need).map(([e, n]) => <span key={e} className="chip gold">{e} {n}</span>)}
        <span className="chip" title="The tier is the BASE skill the Artisans need">Tier {tierName(r.tier)} · {r.skill}</span>
        <span className="chip">{r.points} pts</span>
        {r.bonus && <span className="chip" title="Average star of this quality over the picks">bonus: {r.bonus.q} avg {star(r.bonus.min)}+</span>}
        {r.trait && <span className="chip" title={traitText(r.group, r.trait)}>needs a {r.trait} Material</span>}
      </div>
      {r.status === 'taken' ? <span className="chip ok">queued</span>
        : <div className="row">
          {fill ? <span className="chip ok">your shelf can fill it</span> : <span className="chip">no exact set on the shelf</span>}
          {!gate.ok && <span className="warnline small">needs an Artisan with BASE {r.skill} {gate.need} (best {gate.have})</span>}
          {sel ? <span className="chip gold">on the bench</span> : <ChoiceBtn c={pick} send={send} kind="small" why="Not available">Work on this</ChoiceBtn>}
        </div>}
    </div>
  );
}

export function Crafting({ s, cs, send }: ScreenProps) {
  const closed = craftClosedReason(s);
  if (closed) return <section className="screen"><ScreenHead title="Crafting desk" crumb="Base › Artisans' Hall" cs={cs} send={send} /><p className="note">{closed}</p></section>;
  const c = s.craft, b = s.base.buildings[HALL]!, groups = openGroups(s), tab = groups.includes(c.tab) ? c.tab : groups[0]!, def = groupOf(tab);
  const crew = artisans(s), lab = labourNow(s), q = queueWork(s), etas = queueEtas(s);
  const reqs = c.requests.filter(r => r.group === tab), req = requestOf(s, c.bench.request), onTab = !!req && req.group === tab;
  const picks = benchPicks(s), ev = onTab ? evalBench(s, req!, picks) : null;
  const byId = (id: string): Choice | undefined => cs.find(x => x.id === id);
  const shelf = shelfOf(s, tab), full = c.shelf.length >= shelfCap(s), unknown = c.shelf.filter(m => !m.known).length;
  const suggest = byId('ks'), clear = byId('kc'), make = byId('kf'), identify = byId('ki'), orb = byId('ko');

  const shelfCard = (m: CraftMat): JSX.Element => {
    const pick = byId(`kp${idNum(m.id)}`), on = c.bench.picks.includes(m.id), sell = byId(`kv${idNum(m.id)}`);
    const why = !onTab ? 'Pick a request first' : !m.known ? 'Identify it first' : picks.length >= P.craft.picks ? `The bench holds ${P.craft.picks}` : 'Not available';
    return (
      <div key={m.id} className={`cmat${on ? ' on' : ''}`}>
        <button type="button" className="cmatbtn" disabled={!pick} title={pick ? pick.label : why} onClick={() => pick && send(pick)}><MatFace m={m} req={onTab ? req : undefined} /></button>
        {sell && <ChoiceBtn c={sell} send={send} kind="small">Sell {sellPrice(m)}g</ChoiceBtn>}
      </div>
    );
  };

  return (
    <section className="screen">
      <ScreenHead title="Crafting desk" crumb={`Base › Artisans' Hall · week ${s.week}`} cs={cs} send={send}
        right={identify && <ChoiceBtn c={identify} send={send} kind="small">Identify {unknown} Material{unknown === 1 ? '' : 's'}</ChoiceBtn>} />
      <p className="note">Pick a request, put up to {P.craft.picks} Materials on the bench so each element sums exactly, then Craft it. The Artisans' work points do the labour at End week (a craft carries over weeks if short); delivery pays gold.</p>
      <div className="box">
        <div className="row spread">
          <span className="row"><b>{HALL}</b> T{b.tier}{b.eff < 1 ? ` · eff ${Math.round(b.eff * 100)}%` : ''}
            {crew.length ? crew.map(m => { const sk = jobSkillOf(m, JOBS[HALL]![0]!); return <span key={m.id} className="row"><Face m={unitById(s, m.id)} /><span className="note small">{m.name} · {sk ?? '?'} {sk ? effLevelText(m, sk) : ''}</span></span>; })
              : <span className="warnline small">no Artisan at home: assign a unit with a craft skill to the Artisan Job</span>}
          </span>
          <span className="note">labour this week about {lab} WP · reroll orbs {c.orbs} · shelf {c.shelf.length}/{shelfCap(s)}</span>
        </div>
      </div>

      <div className="row ctabs">
        {GROUPS.map(g => {
          const open = groups.includes(g.id), go = cs.find(x => x.cmd.t === 'craftTab' && x.cmd.group === g.id), lock = lockedGroups(s).find(l => l.group === g.id);
          return open
            ? <button key={g.id} type="button" className={`btn small${g.id === tab ? ' go' : ''}`} disabled={g.id === tab ? false : !go} onClick={() => go && send(go)} title={g.makes}>{g.label}</button>
            : <button key={g.id} type="button" className="btn small" disabled title={`Locked: buy the Hall upgrade "${lock?.node}"`}>🔒 {g.label} <span className="note small">({lock?.node})</span></button>;
        })}
        <span className="note small">{def.label}: {def.makes}. Skills {def.skills.join(', ')}; elements {def.elements.join(', ')}.</span>
      </div>

      <div className="cdesk">
        <div className="box">
          <h3>Client requests ({reqs.length})</h3>
          {reqs.map(r => <RequestCard key={r.id} s={s} cs={cs} send={send} r={r} />)}
          {!reqs.length && <p className="note">No requests this week.</p>}
        </div>

        <div className="box">
          <h3>Bench</h3>
          {!onTab || !req || !ev ? <p className="note">Pick a request on the left, then click Materials on the shelf to put them here.</p> : <>
            <p><b>{req.type}</b> for {req.client} <span className="note">· Tier {tierName(req.tier)} {req.skill}</span></p>
            {Array.from(new Set([...Object.keys(req.need), ...Object.keys(ev.sum)])).map(e => {
              const need = req.need[e] ?? 0, have = ev.sum[e] ?? 0, cls = have === need ? 'ok' : have > need ? 'over' : 'under';
              return <div key={e} className={`ebar ${cls}`}><span>{e}</span><div className="bk"><i style={{ width: `${need ? Math.min(100, (100 * have) / need) : 100}%` }} /></div><span className="v">{have} / {need}</span></div>;
            })}
            <div className="cslots">
              {Array.from({ length: P.craft.picks }, (_, i) => {
                const m = picks[i], off = m && byId(`kp${idNum(m.id)}`), rr = m && byId(`kr${idNum(m.id)}`);
                return m ? (
                  <div key={i} className="cslot full">
                    <MatFace m={m} req={req} />
                    <span className="note small">effective {star(ev.stars[i]!)}{ev.stars[i] !== m.star ? ` (trait: base ${star(m.star)})` : ''}</span>
                    <span className="row">
                      <ChoiceBtn c={off} send={send} kind="small">Take off</ChoiceBtn>
                      <ChoiceBtn c={rr} send={send} kind="small" why={c.orbs < 1 ? 'No reroll orbs: buy one at the Market' : 'Not available'} title={rr ? 'Redraws the qualities only. The new ones replace the old, even if worse. No undo.' : undefined}>Reroll qualities (1 orb)</ChoiceBtn>
                    </span>
                  </div>
                ) : <div key={i} className="cslot empty"><span className="note">empty slot</span></div>;
              })}
            </div>
            <div className="cread">
              <div>Craftsmanship <b>{picks.length ? star(ev.craftsmanship) : '–'}</b>
                {req.bonus && picks.length > 0 && <> · {req.bonus.q} average {star(ev.qavg)} (needs {star(req.bonus.min)}) <span className={ev.bonusMet ? 'chip ok' : 'chip warn'}>{ev.bonusMet ? 'bonus met' : 'bonus not met'}</span></>}</div>
              <div>{ev.exact ? <>Pays <b>{ev.pay} gold</b> · {ev.labour} WP of labour · {etaText(etaWeeks(s, ev.labour))} <span className="note small">(the Artisans make {lab} WP a week, {q.wp} WP queued ahead)</span></> : <span className="note">Pays after an exact match.</span>}</div>
              <div className={ev.ok ? 'chip ok' : 'warnline small'}>{ev.ok ? 'Ready to craft.' : ev.why}</div>
            </div>
            <div className="row">
              <ChoiceBtn c={suggest} send={send} kind="small" why="No exact set on your shelf for this request">Suggest a set</ChoiceBtn>
              <ChoiceBtn c={clear} send={send} kind="small" why="The bench is empty">Clear bench</ChoiceBtn>
              <ChoiceBtn c={make} send={send} kind="go" why={ev.why || 'Add Materials'}>Craft it{ev.exact ? ` · ${ev.pay} gold` : ''}</ChoiceBtn>
            </div>
          </>}
        </div>

        <div className="cstock">
          <div className="box">
            <h3>Materials shelf ({shelf.length} in {tab} · {c.shelf.length}/{shelfCap(s)})</h3>
            {groupedMats(shelf, tab).map(g => <div key={g.element}><div className="uh">{g.element} · {g.mats.length}</div><div className="cmats">{g.mats.map(shelfCard)}</div></div>)}
            {!shelf.length && <p className="note">Empty: buy at the Market or win quests.</p>}
            {full && <p className="warnline small">The shelf is full: sell a Material to make room.</p>}
          </div>
          <div className="box">
            <h3>Market stall</h3>
            {!marketOpen(s) ? <p className="note">Build the Market to buy Materials and reroll orbs.</p> : <>
              <p className="note small">{c.buys}/{P.craft.buyMax} bought this week</p>
              {groupedMats(c.market.filter(o => o.mat.group === tab).map(o => o.mat), tab).map(g => (
                <div key={g.element}><div className="uh">{g.element}</div>
                  {g.mats.map(m => { const buy = byId(`kb${idNum(m.id)}`), price = buyPrice(m), why = buyBlock(s, { mat: m, price });
                    return <div key={m.id} className="slotrow"><MatFace m={m} req={onTab ? req : undefined} /><ChoiceBtn c={buy} send={send} kind="small" why={why || 'Not available'}>Buy {price}g</ChoiceBtn></div>; })}
                </div>))}
              {!c.market.some(o => o.mat.group === tab) && <p className="note">Sold out this week.</p>}
              <div className="slotrow"><span>Reroll orb · {c.orbsForSale} on sale · {c.orbs} owned</span><ChoiceBtn c={orb} send={send} kind="small" why={orbBlock(s) || 'Not available'}>Buy an orb {P.craft.orbPrice}g</ChoiceBtn></div>
            </>}
          </div>
        </div>
      </div>

      <div className="box">
        <h3>Craft queue ({c.queue.length}/{P.craft.queueMax})</h3>
        <p className="note small">{q.wp} WP to go{q.weeks == null ? ' (no Artisan labour)' : q.weeks ? `, about ${q.weeks} week${q.weeks === 1 ? '' : 's'} at ${lab} WP a week` : ''}. Labour goes to the oldest craft first.</p>
        {c.queue.map((j, i) => (
          <div key={j.id} className="slotrow">
            <span><b>{j.type}</b> for {j.client} · Craftsmanship {star(j.craftsmanship)}{j.bonusMet ? ' + bonus' : ''} · pays {j.pay} gold · <span className="note">{r1(j.done)}/{j.labour} WP · {etaText(etas[i]!)}</span></span>
            <ChoiceBtn c={byId(`kx${idNum(j.id)}`)} send={send} kind="small" title="The Materials return to the shelf, the labour done is lost">Cancel</ChoiceBtn>
          </div>
        ))}
        {!c.queue.length && <p className="note">Nothing queued.</p>}
        {c.taken.crafts > 0 && <p className="note small">Delivered this week: {c.taken.crafts} · {c.taken.gold} gold.</p>}
      </div>
      <Rest cs={cs} send={send} handled={CRAFT_CMDS} />
    </section>
  );
}
