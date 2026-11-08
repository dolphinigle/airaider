// The Smithy's forge (D-0427; docs/design/forge.md; layout from the E-0103 mock): three columns, one on a phone. Left: the
// Materials shelf (pick one: fm) and the roster's skills for the chosen Type. Middle: the bench: the Type first (fty), the Skill
// used (the roster's best, named), the Skill quality and its stars (fsk, fst), the threshold, the expected Craftsmanship with its
// spread, each pick's cost, the gold, what is rolled on commit, Forge (fgo, or disabled with its reason), then the reveal of the
// relic just made. Right: where the draft's relic would fit (expected), or, once forged, where the new relic goes, with a Place or
// Swap button per fitting slot (D-0426 item 5). Every number is the engine's (forgePreview, slotFits); every button a listed choice.

import type { Choice } from '../../engine/types';
import { RELIC_SKILLS, RELIC_TYPES, TYPE_SKILLS } from '../../engine/data';
import { P, askedBy, baseLevel, bestForger, draftRelic, forgeOpen, forgePreview, forgeStarCap, lastForged, normDraft, skillLean, starText, typeCostText } from '../../engine/index';
import { byId, r1 } from '../look';
import { ChoiceBtn } from '../ui';
import { ScreenHead } from './common';
import { FitList, MaterialCard, RelicCard, Rest } from './parts';
import type { ScreenProps } from './props';
import { StarRow, starNum } from '../icons';

export function Forge({ s, cs, send }: ScreenProps) {
  const d = normDraft(s, s.roster.draft), p = d && forgePreview(s, d), go = byId(cs, 'fgo'), last = lastForged(s);
  const pick = (id: string): Choice | undefined => byId(cs, id);
  if (!forgeOpen(s)) return <section className="screen"><ScreenHead title="Forge" crumb="Base ›" cs={cs} send={send} /><p className="note">Build the Smithy to forge.</p></section>;
  const type = d?.type, forger = p?.forger;
  return (
    <section className="screen" data-screen="forge">
      <ScreenHead title="Forge" crumb="Base › Smithy" cs={cs} send={send} right={<span className="chip gold">🪙 {s.gold}</span>} />
      <p className="note">Pick a Material, then its Type first; optionally name the Skill quality and its stars. Picks always land and cost Craftsmanship, which lands on a bell curve around the expected value. The forge needs no worker: it reads the best relevant skill in the roster.</p>
      <div className="forge">
        <div className="fcol">
          <div className="box">
            <h3>Materials ({s.roster.materials.length})</h3>
            {s.roster.materials.length ? s.roster.materials.map(g => {
              const c = cs.find(x => x.cmd.t === 'forgeDraft' && x.id.startsWith('fm') && x.cmd.material === g.id);
              return <MaterialCard key={g.id} g={g} sel={d?.material === g.id} onPick={c ? () => send(c) : undefined} />;
            }) : <p className="note">None. Materials drop from quests and sell at the Market once the Smithy stands.</p>}
          </div>
          {type && (
            <div className="box">
              <h3>Roster: {TYPE_SKILLS[type].join(', ')}</h3>
              {s.roster.mercs.map(m => {
                const lv = TYPE_SKILLS[type].map(k => ({ k, lv: baseLevel(m, k) })).filter(x => x.lv > 0);
                return <div key={m.id} className={`irow${forger?.unit === m.id ? ' best' : ''}`}><span><b>{m.name}</b></span><span className="mono">{lv.length ? lv.map(x => `${x.k} ${x.lv}`).join(', ') : '–'}</span></div>;
              })}
            </div>
          )}
        </div>

        <div className="fcol">
          <div className="box">
            {d && p ? <>
              <h3 className="row">Forge · {p.material.name} <StarRow n={p.material.star} tip={[`Base star ${starNum(p.material.star)}, real`, 'it becomes Craftsmanship']} focus /></h3>
              <div className="frow">
                <label htmlFor="fty">1. Type</label>
                <select id="fty" className="csel" value={d.type} onChange={e => { const c = pick(`fty${RELIC_TYPES.indexOf(e.target.value as never) + 1}`); if (c) send(c); }}>
                  {RELIC_TYPES.map(t => {
                    const b = bestForger(s, t), n = askedBy(s, t);
                    return <option key={t} value={t}>{t} · {typeCostText(p.material, t)} · {n.open ? `${n.open} empty slot${n.open > 1 ? 's' : ''}` : n.all ? `${n.all} taken slot${n.all > 1 ? 's' : ''}` : 'no slot'} · {b.name} {b.skill} {b.level}</option>;
                  })}
                </select>
              </div>
              <div className="frow">
                <label>Skill used</label>
                <span className="fwho">Best in the roster: <b>{p.forger.unit ? p.forger.name : 'nobody'}</b>, {p.forger.skill} <b className="mono">{p.forger.level}</b></span>
              </div>
              <div className="frow">
                <label htmlFor="fsk">2. Skill quality</label>
                <span className="row">
                  <select id="fsk" className="csel" value={d.skill ?? ''} onChange={e => { const v = e.target.value; const c = pick(v ? `fsk${RELIC_SKILLS.indexOf(v) + 1}` : 'fsk0'); if (c) send(c); }}>
                    <option value="">left to chance (usually a Skill lean, 1★)</option>
                    {RELIC_SKILLS.map(k => <option key={k} value={k}>{k}{skillLean(p.material, k) ? ' (Skill lean: cheaper)' : ''}</option>)}
                  </select>
                  <select aria-label="Skill quality stars" className="csel" value={d.stars} disabled={!d.skill} onChange={e => { const c = pick(`fst${e.target.value}`); if (c) send(c); }}>
                    {Array.from({ length: forgeStarCap(p.material) }, (_, i) => <option key={i} value={i + 1}>{starText(i + 1)}</option>)}
                  </select>
                </span>
              </div>
              <p className="note small">Threshold for a {starNum(p.material.star)} Material: {p.threshold}. {p.forger.unit ? `${p.forger.name}'s` : 'The roster\'s'} {p.forger.skill} is {p.forger.level}{p.short ? `: ${p.short} short, so each cost is ×${r1(p.mult)} and the spread is wider.` : ': met, so more skill adds nothing.'}</p>
              <div className="prev">
                <span className="note small">Expected Craftsmanship</span>
                <div className="row"><StarRow n={Math.max(0.5, Math.round(p.expected * 2) / 2)} size="lg" tip={[`Expected Craftsmanship ${r1(p.expected)}★`, `typically ${r1(p.low)} to ${r1(p.high)} (68% of results)`]} focus /> <span className="note small">typically {r1(p.low)} to {r1(p.high)} (68% of results), from the Material's {starNum(p.material.star)}</span></div>
                <table className="tbl"><tbody>
                  {p.lines.length ? p.lines.map((l, i) => <tr key={i}><td>{l.label}</td><td className="num">−{r1(l.cost * p.mult)}★</td></tr>)
                    : <tr><td className="note">No picks: no Craftsmanship cost.</td><td /></tr>}
                </tbody></table>
                <div className="kv"><span>Gold</span><span className="mono"><b>{p.gold}</b> (you have {s.gold})</span></div>
                <span className="note small">Rolled on commit, not aimable: 0 to 2 traits ({P.forge.traitCount.map((w, i) => `${i}: ${w}%`).join(', ')}) and a {Math.round(P.forge.bonusSkill * 100)}% chance of a bonus second Skill quality at 1★.</span>
              </div>
              <ChoiceBtn c={go} send={send} kind="go big wide" why={p.why ? `Cannot forge: ${p.why}` : 'Not listed now'}>Forge it · {p.gold} gold</ChoiceBtn>
            </> : <><h3>Forge</h3><p className="note">{s.roster.materials.length ? 'Pick a Material from the shelf.' : 'No Material to forge.'}</p></>}
          </div>
          {last && (
            <div className="box reveal">
              <h3>Just forged</h3>
              <RelicCard s={s} r={last.relic} luck={last.luck} expected={last.expected} />
            </div>
          )}
        </div>

        <div className="fcol">
          {last && !last.relic.slot ? (
            <div className="box">
              <h3>Place {last.relic.name}</h3>
              <p className="note small">Its Type is the gate; the score is Craftsmanship plus every wanted quality's stars plus trait points. Or keep it: the Stock screen places it later.</p>
              <FitList s={s} r={last.relic} cs={cs} send={send} />
            </div>
          ) : d && p ? (
            <div className="box">
              <h3>Where it would fit (expected)</h3>
              <p className="note small">With the expected Craftsmanship and the qualities picked so far; the traits and an unaimed Skill quality come on commit. Lit chips are wants it meets.</p>
              <FitList s={s} r={draftRelic(s, d)!} expected />
            </div>
          ) : null}
        </div>
      </div>
      <Rest cs={cs} send={send} handled={['forgeDraft', 'forge', 'placeRelic']} />
    </section>
  );
}
