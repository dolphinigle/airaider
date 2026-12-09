// The Embassy's page (the designer: "embassy shoudl also tell about the decays", "embassy ui in general should be completely reworked so
// the benefits, tiers, decay, everything is noted"; Mock C, Embassy Floor): its tiles beside one row per faction (banner, favour now,
// this week's net, the step and the next on a gauge, what happens next), then the picked faction's whole ladder (what each step gives
// and its decay a week, where favour stands), the danger lines and its lanes' fill. D-1103 point 1230 (no jargon, less text, whole
// numbers): the face holds short phrases; the why, the shares and the rules of favour ride in tips. Display only: every number and sentence is the engine's embassyView; a press picks a row (display
// state), paints a tile or sets the make-until target (the same commands as the crop cards).

import { useState } from 'react';
import type { BuildingState, Choice, GameState } from '../../engine/types';
import { EMBASSY, autoLevel, buildingFlows, stepDecayText, stepGiftText, tileView, embassyView, favourKey, favourShown, type EmbassyRow, type FactionDef } from '../../engine/index';
import { raceLabel } from '../../engine/data';
import { Gauge, Panel, Stepper, num, tip } from '../kit';
import { KeyCheck, TileGrid } from './Tiles';
import type { ScreenProps } from './props';
import './embassy.css';

type Send = ScreenProps['send'];

/** A faction's banner, drawn from its two colours (the Factions screen's stand-in, D-1103 point 414). */
export function Banner({ f, size = 22 }: { f: FactionDef; size?: number }) {
  const h = Math.round(size * 1.36), m = Math.round(h * 0.62), tail = Math.round(h * 0.8);
  return (
    <svg className="em-banner" width={size} height={h} viewBox={`0 0 ${size} ${h}`} aria-hidden="true">
      <path d={`M1 1H${size - 1}V${m}H1Z`} fill={f.banner[0]} />
      <path d={`M1 ${m}H${size - 1}V${h - 1}L${size / 2} ${tail}L1 ${h - 1}Z`} fill={f.banner[1]} />
      <path d={`M1 1H${size - 1}V${h - 1}L${size / 2} ${tail}L1 ${h - 1}Z`} fill="none" stroke="#2a221a" strokeWidth="1.5" />
    </svg>
  );
}

/** A week's number as the page shows it: whole, signed (D-1103 point 1230, "also round the numbers pls"). */
const sign = (x: number): string => { const n = Math.round(x); return n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0'; };
const netClass = (x: number): string => (Math.round(x) > 0 ? 'up' : Math.round(x) < 0 ? 'down' : 'flat');

/** One faction's row beside the tiles: banner and name, favour, step → next on a gauge, the week's net, the status; the why in its tip. */
function Row({ r, on, pick }: { r: EmbassyRow; on: boolean; pick: () => void }) {
  const span = Math.max(1e-9, r.to - r.from), at = r.to === r.from ? span : Math.max(0, Math.min(span, r.favour - r.from));
  return (
    <button type="button" className={`em-row${on ? ' sel' : ''}${r.favour < 0 ? ' debt' : r.favour < 10 ? ' out' : ''}`} data-testid="embassy-row" data-faction={r.def.id} aria-pressed={on} onClick={pick}
      {...tip([r.def.name, `Favour ${favourShown(r.favour)}`, `This week: ${r.why}`, r.jobs, 'Press for its steps'], { named: true })}>
      <Banner f={r.def} />
      <b className="em-name">{r.def.name}</b>
      <b className={`em-fav${r.favour < 0 ? ' neg' : ''}`}>{num(favourShown(r.favour))}</b>
      <span className="em-step">
        <span className="em-ends"><span>{num(r.from)}</span><span>{r.to === r.from ? 'top' : num(r.to)}</span></span>
        <Gauge tone={r.favour < 0 ? 'bad' : 'ok'} value={at} max={span} />
      </span>
      <span className="em-week">
        <span className={`em-net ${netClass(r.net)}`}>{netClass(r.net) === 'up' ? '▲ ' : netClass(r.net) === 'down' ? '▼ ' : ''}{sign(r.net)} / wk</span>
        <span className={`em-status t-${r.tone}`}>{r.status}</span>
      </span>
    </button>
  );
}

/** The rows' column beside the tiles: the envoys' gain this week, the rules of favour in the ⓘ tip. */
function Rows({ rows, gain, envoys, rules, pick, sel }: { rows: EmbassyRow[]; gain: number; envoys: number; rules: string[]; pick: (id: string) => void; sel: string }) {
  return (
    <div className="em-rows" data-testid="embassy-rows">
      <div className="em-rhead"><b>Favour</b><span className={`em-net ${netClass(gain)}`} {...tip(['Envoys', `${sign(gain)} favour a week in all`, `At most ${envoys} envoys`])}>{sign(gain)} / wk from envoys</span>
        <span className="em-info" data-testid="embassy-rules" tabIndex={0} {...tip(['How favour moves', ...rules])}>ⓘ</span></div>
      {rows.map(r => <Row key={r.def.id} r={r} on={r.def.id === sel} pick={() => pick(r.def.id)} />)}
    </div>
  );
}

/** A lane's meter: its icon and name, the gauge, when it comes; the numbers in its tip. */
function Lane({ icon, name, l, tone }: { icon: string; name: string; l: EmbassyRow['gift']; tone: 'gold' | 'prestige' }) {
  return (
    <div className="em-lane" {...tip([name, l.tip])}>
      <b>{icon} {name}</b>
      {l.need > 0 && <Gauge tone={tone} value={l.fill} max={l.need} />}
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
        <span className="em-lname" {...tip([r.def.name, raceLabel(r.def.race), r.lean])}><b>{r.def.name}</b><small>{raceLabel(r.def.race)}</small></span>
        <div className="em-dangers" data-testid="embassy-dangers">
          {dangers.map((d, i) => <span key={d} className={`em-danger${i ? ' bad' : ''}`}>{i ? '⚠ ' : '✋ '}{d}</span>)}
        </div>
      </div>
      <div className="em-steps">
        {r.steps.map(x => (
          <div key={x.at} className={`em-stp ${x.state}`} data-testid="embassy-step" data-state={x.state}>
            <span className="em-stp-top"><b className="em-at">{x.at}</b>
              <span className="em-tag">{x.state === 'here' ? '◆ Here' : x.state === 'next' ? `Next: +${Math.ceil(x.at - r.favour - 1e-6)}` : x.state === 'reached' ? '✔' : '🔒'}</span></span>
            <ul>{x.gives.map(g => <li key={g.text} {...tip([g.text, g.tip])}><span aria-hidden="true">{g.icon}</span> {g.text}</li>)}</ul>
            {/* D-1103 point 1231: no decay at 10; point 1239: the decay at this favour and its worth to the gift, in the gift's unit */}
            <span className={`em-decay${x.decay > 0.005 ? '' : ' none'}`}>{stepDecayText(x.decay)}</span>
            {x.gift > 0.005 && <span className="em-giftw" {...tip(['Gift work', 'What the decay buys: the gift meter fills by this each week'])}>🎁 {stepGiftText(x.gift)}</span>}
          </div>
        ))}
      </div>
      <div className="em-foot">
        <Lane icon="🎁" name="Next gift" l={r.gift} tone="gold" />
        <Lane icon="🧑" name="Next unit" l={r.unit} tone="prestige" />
        <div className="em-bps">
          {r.blueprints.map(x => <span key={x.text} className={`em-bp${x.owned ? ' own' : ''}`} {...tip([x.text, x.tip])}>📐 {x.text}{x.owned ? ' ✔' : ': not yet'}</span>)}
          {r.saved.map(x => <span key={x} className="em-saved">💾 {x}</span>)}
        </div>
        <span className="em-target" {...tip(['Lobby until', target != null ? `Auto paints their tiles until favour reaches ${target}` : 'No target: Auto paints their tiles with no stop'])}>
          <b>📦 {r.tiles} tile{r.tiles === 1 ? '' : 's'}</b> · Auto until
          <Stepper value={target ?? '–'} minusC={down} plusC={up} send={send} onEdit={set} tip={['Lobby until', target != null ? `${target}` : 'no target', 'Auto paints its tiles until favour reaches it']} />
          {(() => { const k = autoLevel(b) >= 1 ? tileView(s, b.name)?.picks.find(x => x.good === good) : undefined; return k ? <KeyCheck b={b} k={k} many={false} cs={cs} send={send} /> : null; })()}{/* D-1103 point 1224: this faction's tile checked for Auto */}
        </span>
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
        side={<Rows rows={e.rows} gain={e.gain} envoys={e.envoys} rules={e.rules} pick={setSel} sel={r.def.id} />} />
      <Ladder s={s} b={b} r={r} dangers={e.dangers} cs={cs} send={send} />
    </div>
  );
}
