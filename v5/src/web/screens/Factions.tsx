// D-1122: the Factions panel (factions, part 1, the favour economy), plain and readable: one card per faction with its code-drawn
// banner stand-in (its two colours and mark, D-1103 point 414), favour (DEBT below 0), its worth, the step reached and the next, the
// week's decay, both lanes' meters (the value lane in WP, the free lane in weeks; saved rewards listed), who it is (leader, envoy,
// home, story), and its blueprints. Every number is the engine's factionView; every press a listed choice (the free race searches,
// the Embassy's card). The CLI's Factions screen prints the same reads (factionLines).

import { EMBASSY, FACTIONS, NO_FACTION, P, dealWeight, factionPeopleLine, relationLines, factionView, factionsOpen, hasBlueprint, raceBlueprint, liftBlueprint, raceSearched, t5Blueprint, type LaneView } from '../../engine/index';
import { raceLabel } from '../../engine/data';
import { ChoiceList } from '../ui';
import { Gauge, ScreenHead } from '../kit';
import type { ScreenProps } from './props';

const r1 = (x: number): number => Math.round(x * 10) / 10;

function Lane({ name, l }: { name: string; l: LaneView | null }) {
  if (!l) return <div className="fx-lane">{name}: not reached</div>;
  return (
    <div className="fx-lane">
      <b>{name} ({l.step})</b>{' '}
      {l.need ? <><Gauge value={l.fill} max={l.need} tip={[name, `${r1(l.fill)} / ${r1(l.need)} ${l.unit}`, l.rate ? `+${r1(l.rate)} a week` : 'paused: favour below its step']} /> {r1(l.fill)} / {r1(l.need)} {l.unit}{l.rate ? '' : ' (paused)'}</> : 'paused'}
      {l.saved.length > 0 && <span> · saved: {l.saved.map(x => `${x.step}'s ${r1(x.fill)}/${r1(x.need)}`).join(', ')}</span>}
    </div>
  );
}

export function Factions({ s, cs, send }: ScreenProps) {
  const F = P.factions;
  return (
    <section className="screen" data-testid="factions">
      <ScreenHead title="Factions" crumb="Base ›" cs={cs} send={send} />
      {/* D-1124: the relation events running and forecast (news even before the Embassy) */}
      <div className="panel" data-testid="faction-relations" style={{ padding: 10, marginBottom: 12 }}>
        {relationLines(s).map((l, i) => <div key={i}>{i ? <small>{l.trim()}</small> : <b>{l}</b>}</div>)}
      </div>
      {!factionsOpen(s) ? <p>Factions open when the {EMBASSY} is built. Until then everything is "{NO_FACTION}".</p> : <>
        <p>Favour is made at the {EMBASSY} ({1 / F.favourWp} a WP, each tile set to the faction it lobbies) and drops each week by its step's fixed decay, never below {F.floor}. Below 0 it is a debt. Ladder: {F.ladder.join(' · ')}.</p>
        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
          {FACTIONS.map(f => {
            const v = factionView(s, f);
            return (
              <div key={f.id} className="panel" data-testid={`faction-${f.id}`} style={{ padding: 10 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span aria-hidden="true" title={f.mark} style={{ flex: 'none', width: 30, height: 40, border: '1px solid #888', background: `linear-gradient(${f.banner[0]} 62%, ${f.banner[1]} 62%)`, clipPath: 'polygon(0 0,100% 0,100% 100%,50% 82%,0 100%)' }} />
                  <div><b>{f.name}</b><br /><small>{raceLabel(f.race)} · banner: {f.mark}</small></div>
                </div>
                <div><b>Favour {r1(v.favour)}</b>{v.debt ? ' (DEBT)' : ''}{dealWeight(s, f.id) ? ` · deal weight ${dealWeight(s, f.id)}` : ''} · worth {r1(v.worthWp)} WP · step {v.step || 'none'}{v.next ? ` (next ${v.next})` : ''} · decay −{r1(v.decay)} a week{v.questsOpen ? ' · quests open' : ''}</div>
                <div>{EMBASSY}: {v.tiles} tile{v.tiles === 1 ? '' : 's'}{v.target != null ? `, until ${v.target}` : ''}</div>
                <Lane name="Value lane" l={v.value} />
                <Lane name="Free lane" l={v.free} />
                <small>{factionPeopleLine(s, f)}. {f.home}. {f.story}</small>
                <div><small>Leans {f.lean ?? 'none'} · skills {f.skills.join(', ')} · T5 blueprint: {f.t5}{hasBlueprint(s, t5Blueprint(f.t5)) ? ' (owned)' : ''} · Lavish servings: {f.lift.map(b => `${b}${hasBlueprint(s, liftBlueprint(b)) ? ' (owned)' : ''}`).join(', ')} · {raceLabel(f.race)} search: {hasBlueprint(s, raceBlueprint(f.race)) ? raceSearched(s, f.race) ? 'bought' : 'blueprint owned' : 'not yet'}</small></div>
              </div>
            );
          })}
        </div>
      </>}
      <ChoiceList cs={cs} send={send} skip={['back']} />
    </section>
  );
}
