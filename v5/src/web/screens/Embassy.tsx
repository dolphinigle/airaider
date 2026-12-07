// The Embassy's page (the designer: "embassy shoudl also tell about the decays", "embassy ui in general should be completely reworked so
// the benefits, tiers, decay, everything is noted"; Mock C, Embassy Floor): its tiles beside one row per faction (banner, favour now,
// this week's net with the envoys' gain and the decay in words, the step and the next on a gauge, what happens next), then the picked
// faction's whole ladder (what each step gives and its decay a week, where favour stands), the danger lines, its lanes' fill and the
// rules of favour in plain words. Display only: every number and sentence is the engine's embassyView; a press picks a row (display
// state), paints a tile or sets the make-until target (the same commands as the crop cards).

import { useState } from 'react';
import type { BuildingState, Choice, GameState } from '../../engine/types';
import { EMBASSY, P, autoLevel, buildingFlows, tileView, embassyView, favourKey, type EmbassyRow, type FactionDef } from '../../engine/index';
import { raceLabel } from '../../engine/data';
import { Gauge, Panel, Stepper, num } from '../kit';
import { KeyCheck, TileGrid } from './Tiles';
import type { ScreenProps } from './props';
import './embassy.css';

type Send = ScreenProps['send'];

/** A faction's banner, drawn from its two colours (the Factions screen's stand-in, D-1103 point 414). */
function Banner({ f, size = 22 }: { f: FactionDef; size?: number }) {
  const h = Math.round(size * 1.36), m = Math.round(h * 0.62), tail = Math.round(h * 0.8);
  return (
    <svg className="em-banner" width={size} height={h} viewBox={`0 0 ${size} ${h}`} aria-hidden="true">
      <path d={`M1 1H${size - 1}V${m}H1Z`} fill={f.banner[0]} />
      <path d={`M1 ${m}H${size - 1}V${h - 1}L${size / 2} ${tail}L1 ${h - 1}Z`} fill={f.banner[1]} />
      <path d={`M1 1H${size - 1}V${h - 1}L${size / 2} ${tail}L1 ${h - 1}Z`} fill="none" stroke="#2a221a" strokeWidth="1.5" />
    </svg>
  );
}

const sign = (x: number): string => (x > 0.005 ? `+${num(x)}` : x < -0.005 ? `−${num(-x)}` : '0');
const netClass = (x: number): string => (x > 0.005 ? 'up' : x < -0.005 ? 'down' : 'flat');

/** One faction's row beside the tiles: banner and name (its share of faction jobs), favour, step → next on a gauge, the week's net and why, the status. */
function Row({ r, on, pick }: { r: EmbassyRow; on: boolean; pick: () => void }) {
  const span = Math.max(1e-9, r.to - r.from), at = r.to === r.from ? span : Math.max(0, Math.min(span, r.favour - r.from));
  return (
    <button type="button" className={`em-row${on ? ' sel' : ''}${r.favour < 0 ? ' debt' : r.favour < 10 ? ' out' : ''}`} data-testid="embassy-row" data-faction={r.def.id} aria-pressed={on} onClick={pick}>
      <Banner f={r.def} />
      <span className="em-name"><b>{r.def.name}</b><small>{r.jobs}</small></span>
      <b className={`em-fav${r.favour < 0 ? ' neg' : ''}`}>{num(r.favour)}</b>
      <span className="em-step">
        <span className="em-ends"><span>{r.from}</span><span>{r.to === r.from ? 'top' : r.to}</span></span>
        <Gauge tone={r.favour < 0 ? 'bad' : 'ok'} value={at} max={span} />
      </span>
      <span className="em-week">
        <span className={`em-net ${netClass(r.net)}`}>{r.net > 0.005 ? '▲ ' : r.net < -0.005 ? '▼ ' : ''}{sign(r.net)} a week</span>
        <span className="em-why">{r.why}</span>
        <span className={`em-status t-${r.tone}`}>{r.status}</span>
      </span>
    </button>
  );
}

/** The rows' column beside the tiles. */
function Rows({ rows, gain, envoys, pick, sel }: { rows: EmbassyRow[]; gain: number; envoys: number; pick: (id: string) => void; sel: string }) {
  return (
    <div className="em-rows" data-testid="embassy-rows">
      <div className="em-rhead"><b>Favour</b><span>+{num(gain)} a week from the envoys · at most {envoys} envoys · press a faction for its ladder</span></div>
      {rows.map(r => <Row key={r.def.id} r={r} on={r.def.id === sel} pick={() => pick(r.def.id)} />)}
    </div>
  );
}

/** A lane's meter with its words. */
function Lane({ icon, name, l }: { icon: string; name: string; l: EmbassyRow['gift'] }) {
  return (
    <div className="em-lane">
      <b>{icon} {name}</b>
      {l.need > 0 && <Gauge size="sm" tone={name === 'Gift lane' ? 'gold' : 'prestige'} value={l.fill} max={l.need} />}
      <span>{l.text}</span>
    </div>
  );
}

/** The picked faction's ladder, its danger lines, its lanes and blueprints, and its make-until target. */
function Ladder({ s, b, r, dangers, cs, send }: { s: GameState; b: BuildingState; r: EmbassyRow; dangers: string[]; cs: Choice[]; send: Send }) {
  const good = favourKey(r.def), target = b.targets?.[good] ?? null;
  const up = cs.find(c => c.cmd.t === 'makeUntil' && c.cmd.good === good && c.cmd.n != null);
  const set = (n: number): void => { if (n >= 0) send({ id: 'makeUntil', label: `Make ${good} until ${n}`, cmd: { t: 'makeUntil', building: b.name, good, n } }); };
  const down: Choice | undefined = target != null && target > 0 ? { id: 'makeUntil', label: `Make ${good} until ${Math.max(0, target - 5)}`, cmd: { t: 'makeUntil', building: b.name, good, n: Math.max(0, target - 5) } } : undefined;
  return (
    <Panel className="em-ladder" testid="embassy-ladder">
      <div className="em-lhead">
        <Banner f={r.def} size={30} />
        <span className="em-lname"><b>{r.def.name}: what each step gives</b><small>{raceLabel(r.def.race)} · gifts lean {r.def.lean ?? 'nothing'} · favour {num(r.favour)}, {sign(r.net)} this week</small></span>
        <span className={`em-lrule t-${r.tone}`}><b>{r.rule}.</b> {r.status}.</span>
      </div>
      <div className="em-steps">
        {r.steps.map(x => (
          <div key={x.at} className={`em-stp ${x.state}`} data-testid="embassy-step" data-state={x.state}>
            <span className="em-stp-top"><b className="em-at">{x.at}</b>
              <span className="em-tag">{x.state === 'here' ? `◆ Here: ${num(r.favour)}` : x.state === 'next' ? `Next: needs +${num(x.at - r.favour)}` : x.state === 'reached' ? '✔ Reached' : 'Locked'}</span></span>
            <ul>{x.gives.map(g => <li key={g}>{g}</li>)}</ul>
            {/* D-1103 point 1229: at the floor step the decay only takes favour above it (point 375: "cannot go lower than 10") */}
            <span className="em-decay">{x.at <= P.factions.floor ? `Decay −${num(x.decay)} a week above ${P.factions.floor}; none at ${P.factions.floor}` : `Decay −${num(x.decay)} a week`}</span>
          </div>
        ))}
      </div>
      <div className="em-dangers" data-testid="embassy-dangers">
        {dangers.map((d, i) => <span key={d} className={`em-danger${i ? ' bad' : ''}`}>{i ? '⚠ ' : '✋ '}{d}</span>)}
      </div>
      <div className="em-foot">
        <div className="em-lanes">
          <Lane icon="🎁" name="Gift lane" l={r.gift} />
          <Lane icon="🧑" name="Unit lane" l={r.unit} />
          {r.saved.map(x => <p key={x} className="em-saved">💾 {x}</p>)}
        </div>
        <div className="em-bps">
          <b>📜 Blueprints</b>
          {r.blueprints.map(x => <span key={x}>{x}</span>)}
          <span className="em-target"><b>{r.tiles} tile{r.tiles === 1 ? '' : 's'} lobby them</b> · on Auto, until
            <Stepper value={target ?? '–'} minusC={down} plusC={up} send={send} onEdit={set} tip={['Lobby until', target != null ? `${target}` : 'no target', 'Auto paints its tiles until favour reaches it']} />
            {(() => { const k = autoLevel(b) >= 1 ? tileView(s, b.name)?.picks.find(x => x.good === good) : undefined; return k ? <KeyCheck b={b} k={k} many={false} cs={cs} send={send} /> : null; })()}{/* D-1103 point 1224: this faction's tile checked for Auto */}
          </span>
        </div>
      </div>
    </Panel>
  );
}

/** The Embassy's floor: the tiles (how favour moves under them) with the faction rows beside them, then the picked faction's ladder. */
export function EmbassyFloor({ s, b, cs, send }: { s: GameState; b: BuildingState; cs: Choice[]; send: Send }) {
  const e = embassyView(s, buildingFlows(s, EMBASSY));
  const best = e.rows.find(r => r.tiles > 0) ?? e.rows[0]!, [sel, setSel] = useState(best.def.id), r = e.rows.find(x => x.def.id === sel) ?? best;
  return (
    <div className="em-floor" data-testid="embassy-floor">
      <TileGrid s={s} b={b} cs={cs} send={send} cols={3}
        side={<Rows rows={e.rows} gain={e.gain} envoys={e.envoys} pick={setSel} sel={r.def.id} />}
        under={<div className="em-rules" data-testid="embassy-rules"><b>How favour moves</b><ul>{e.rules.map(x => <li key={x}>{x}</li>)}</ul></div>} />
      <Ladder s={s} b={b} r={r} dangers={e.dangers} cs={cs} send={send} />
    </div>
  );
}
