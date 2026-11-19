// Dormitory and Prison (D-0318, D-0300; ui-language.md, the housing-pens stage): a grid of small square bed tiles, one per
// room or cell. Each tile is its occupant's PortraitCard over the room's placeholder art (the emoji stripe until the room sheet
// ships, D-0318), with the level badge, the Morale (Terror) gauge from levelGate with the next level's tick and this week's ghost,
// and ⤒ when the level-up is listed; a press opens the unit (through listed choices: back, the Roster door, its open). A room
// relic socket shows once room relics are open; until then one 🔒 line links to Research. The "+ Room" / "+ Cell" tile buys the
// next one here (the designer, 2026-11-20: PlaceBuys, the listed buy with its price, or why not now) and links to Research (🌳), which keeps it too. The cells add the thralls' three need chips
// (dreadStatus), each opening its building, the Control line (the Torture Chamber) and the door to the pens (D-1063: the Prison's). Every press is a listed choice or a walk through listed choices.

import type { Choice, Merc } from '../../engine/types';
import { NEED_GLYPH, TORTURE, activeNodes, choices, controlView, dreadStatus, housingCap, levelGate, limitLines, nodeState, pastCapText, penCap, treeOf } from '../../engine/index';
import { BUILDINGS } from '../../engine/data';
import { byId, findChoice } from '../look';
import { focusResearch, walkToResearch } from '../researchView';
import { Chip, IconBtn, PortraitCard, ScreenHead, Slot, tip, type BadgeSpec } from '../kit';
import { PlaceBuys, RelicSocket, Rest, unitOf } from './parts';
import type { ScreenProps } from './props';
import './housing.css';

type Act = ScreenProps['act'];
const VARIANT = ['🛏️', '🪟', '🕯️', '🪴'];

/** Walk from this screen through listed choices only: back (to the base), then the choice `find` picks there, else the `via` door
 * and `find` again (the Needs screen's walk to a merc card). */
export function walkTo(cs: Choice[], act: Act, find: (now: Choice[]) => Choice | undefined, via?: string): void {
  const back = byId(cs, 'back');
  let r = back ? act(back.cmd) : null;
  for (let hop = 0; r && hop < 2; hop++) {
    const now = choices(r.state), c = find(now);
    if (c) { act(c.cmd); return; }
    const door = via ? byId(now, via) : undefined;
    r = door ? act(door.cmd) : null;
  }
}
const openBuilding = (cs: Choice[], act: Act, name: string): void => walkTo(cs, act, now => findChoice(now, 'open', x => x.screen === 'building' && x.id === name));
export const toResearch = (cs: Choice[], act: Act, name: string): void => { focusResearch(BUILDINGS[name]?.category ?? '', name); walkToResearch(cs, act); };
const stepWords = (why: string): string => why.replace(/\bT(\d)\b/g, 'step $1');

function Bed({ s, cs, send, act, m, index, dorm, relicOpen }: Pick<ScreenProps, 's' | 'cs' | 'send' | 'act'> & { m: Merc | undefined; index: number; dorm: boolean; relicOpen: boolean }) {
  const art = dorm ? VARIANT[index % 4] : '⛓️';
  const g = m ? levelGate(s, m) : null;
  const badges: BadgeSpec[] = g?.ready ? [{ kind: 'level', tip: ['Can level up', `Lv ${g.level} → ${g.level + 1}`] }] : [];
  return (
    <div className={`hs-bed${dorm ? '' : ' cell'}${m ? '' : ' free'}`} data-testid="bed">
      <span className="hs-art" aria-hidden="true">{art}</span>
      {m && g
        ? <PortraitCard m={m} size="md" badges={badges} bars={{ [g.stat === 'Terror' ? 'terror' : 'morale']: g }} />
        : <Slot state="ghost" size="md" icon={dorm ? '🛏️' : '⛓️'} label={dorm ? 'Free room' : 'Free cell'} tip={[dorm ? 'Free room' : 'Free cell', dorm ? 'a hired merc moves in' : 'an upgraded captive moves in']} />}
      {relicOpen && <span className="hs-relic"><RelicSocket s={s} cs={cs} send={send} slot={{ kind: dorm ? 'room' : 'cell', index }} /></span>}
    </div>
  );
}

export function Housing({ s, cs, send, act }: ScreenProps) {
  const dorm = s.screen.name === 'dorm', name = dorm ? 'Dormitory' : 'Prison', h = s.base.buildings[name];
  const Kind = dorm ? 'Room' : 'Cell', icon = dorm ? '🛏️' : '⛓️';
  if (!h) return <section className="screen hs"><ScreenHead title={name} cs={cs} send={send} /><p className="note">🔒 Not built yet</p></section>;
  const act0 = activeNodes(s, h), node = treeOf(name).find(n => n.kind === 'room'), st = node ? nodeState(s, h, node, act0) : null;
  const cap = housingCap(s, name);
  const used = h.rooms.filter(r => r.occupant).length, full = used >= h.rooms.length;
  const relicOpen = (act0.relic ?? 0) > 0;
  const research = byId(cs, 'back') ? () => toResearch(cs, act, name) : undefined;
  const maxed = st?.blocked === 'maxed';
  return (
    <section className="screen hs">
      <ScreenHead title={name} cs={cs} send={send} right={
        <Chip icon={icon} n={`${used}/${h.rooms.length}`} tone={full ? 'warn' : 'plain'}
          tip={[`${Kind}s`, `${h.rooms.length} built, ${used} taken`, cap > h.rooms.length ? `up to ${cap} at this step` : 'more cost extra past the top step', dorm ? 'Each room holds one merc, so rooms cap the roster.' : 'Each cell holds one thrall.']} />
      } />
      <ul className="hs-limits" data-testid="housing-limits">{limitLines(s).map(l => <li key={l}>{l}</li>)}{pastCapText(s, name) && <li className="warn">{pastCapText(s, name)}</li>}</ul>
      {(!dorm || !relicOpen) && <div className="hs-top">
        {!dorm && dreadStatus(s).map(d => {
          const mark = d.serving ? '✓' : d.built ? '⚠' : '🔒';
          return <Chip key={d.dread} icon={NEED_GLYPH[d.dread] ?? '⛓️'} text={`${d.name} ${mark}`} tone={d.serving ? 'ok' : d.built ? 'warn' : 'bad'}
            tip={[d.name, `from the ${d.building}`, d.serving ? 'served' : d.built ? 'built, not serving (dark)' : 'not built', 'Terror caps each thrall\'s level as Morale does.']}
            onClick={() => (d.built ? openBuilding(cs, act, d.building) : toResearch(cs, act, d.building))} />;
        })}
        {!dorm && (() => { const v = controlView(s); return <span data-testid="cells-control"><Chip icon="🔗" text={v.text} tone={v.share < 1 ? 'warn' : 'ok'}
          tip={['Control', `the ${TORTURE}'s Thrall masters' work against the thralls' Defiance`, 'short, every thrall\'s Terror falls in proportion']}
          onClick={() => (v.built ? openBuilding(cs, act, TORTURE) : toResearch(cs, act, TORTURE))} /></span>; })()}
        {!dorm && byId(cs, 'pens') && <button type="button" className="btn small" data-testid="cells-pens" onClick={() => send(byId(cs, 'pens')!)}
          {...tip(['Pens', `${s.roster.pens.length} of ${penCap(s)} captives`, 'the Prison holds the captives too'], { named: true })}>⛓ Pens {s.roster.pens.length}/{penCap(s)}</button>}
        {!relicOpen && (
          <button type="button" className="hs-lock" disabled={!research} onClick={research} data-testid="room-relics"
            {...tip([`${Kind} relics`, `${Kind} relic slots open with an upgrade on Research`, `a relic adds to its occupant's ${dorm ? 'Morale' : 'Terror'}`], { named: true })}>
            🔒 {Kind} relics <span aria-hidden="true">🌳</span>
          </button>
        )}
      </div>}
      <div className="grid rooms hs-grid">
        {h.rooms.map((r, i) => <Bed key={i} s={s} cs={cs} send={send} act={act} m={r.occupant ? unitOf(s, r.occupant) : undefined} index={i} dorm={dorm} relicOpen={relicOpen} />)}
        <div className="hs-bed hs-add" data-testid="room-next">
          <span className="hs-plus" {...tip([`Next ${Kind.toLowerCase()}`, maxed ? `every ${Kind.toLowerCase()} is built` : st?.blocked ? stepWords(st.blocked) : 'buy it here or on Research'])}>+ {Kind}</span>
          {/* the designer, 2026-11-20: "you should be able to buy a room directly from dormitory, instead of in research" */}
          {maxed ? <span className="note">every {Kind.toLowerCase()} is built</span> : <PlaceBuys s={s} name={name} cs={cs} send={send} />}
          <span data-testid="room-research"><IconBtn icon="🌳" tip={['Upgrades', `the ${name} on Research`]} onClick={research} /></span>
        </div>
      </div>
      <Rest cs={cs} send={send} handled={['buy', 'placeRelic', 'unplaceRelic']} />
    </section>
  );
}
