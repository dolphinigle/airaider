// D-1103 point 952, the designer: "there should be anew LAYER where i can see what toggles are available on the rooms, their effectiveness,
// and whether the toggles are activated/not", "and i can toggle/untoggle them". The Toggles layer's card on a room: its Effectiveness (the
// building key's multiplier, its words in the tip), then each toggle it owns as the card's switch (its good's icon, ✓ when on) with the
// Effectiveness its step adds; a switched-on toggle the stock can't cover this week is marked short, and a room with nobody at work says
// its toggles take nothing (point 952: they are charged on its workers' work). The steps stay on the room's card.
import type { Choice, GameState } from '../../engine/types';
import { BuildingIcon } from '../BuildingIcon';
import { activeNodes, buildingKey, costText, nodeCost, toggleLevel, toggleShown, toggleUnits, toggleWork, treeOf } from '../../engine/index';
import { GoodIcon } from '../GoodIcon';
import { findChoice } from '../look';
import { Toggle, tip } from '../kit';
import type { Send } from '../ui';

const pct = (x: number): string => `${Math.round(x * 100)}%`;

export function ToggleCard({ s, cs, send, name }: { s: GameState; cs: Choice[]; send: Send; name: string }) {
  const b = s.base.buildings[name]!, act = activeNodes(s, b), k = buildingKey(s, name), work = toggleWork(s, name);
  // D-1103 point 1014: a need's items are not toggles (the Needs screen's). D-1103 point 1028 (the designer: "the toggles int he efficiency
  // layer should be greyed out if the upgrade isnt buy yet so players can preview/plan it"): every toggle the room can have, the unbought greyed
  const ts = treeOf(name).filter(n => n.kind === 'toggle' && !n.item);
  const idle = k.idle && work <= 0;
  return (
    <div className={`htg-card${ts.length ? '' : ' none'}`} data-testid="toggle-card" data-building={name}>
      <div className="htg-head">
        <b><BuildingIcon name={name} tier={s.base.buildings[name]?.tier} />{name}</b>
        <span className="htg-eff" data-testid="toggle-eff" {...tip(['Effectiveness', k.workText || `×${k.effMult.toFixed(2)}`])}>⚡ {pct(k.effMult)}</span>
      </div>
      {ts.length > 0 && <div className="htg-row">{ts.map(n => {
        const icon = n.consumes?.length ? <GoodIcon good={n.consumes[0]!} /> : '⚙️';
        if (!act[n.id]) return <span key={n.id} className="htg-t locked" data-testid="toggle-locked" data-toggle={n.label}>
          <Toggle on={false} icon={icon} send={send} tip={[n.label, n.consumes?.length ? `uses ${n.consumes.join(' or ')}` : null, `not bought: ${costText(nodeCost(name, n, 0), s)} in the room's upgrades`]} />
          <small>+{pct(toggleShown(n.tier))}</small>
        </span>;
        const on = b.toggles[n.id] !== false, l = toggleLevel(b, n, act), c = findChoice(cs, 'toggle', x => x.building === name && x.toggle === n.id);
        const short = on && !n.item && work > 0 && !(n.consumes ?? []).some(g => (s.stock[g] ?? 0) >= toggleUnits(g, work, l));
        return <span key={n.id} className={`htg-t${on ? ' on' : ''}${short ? ' short' : ''}`} data-testid="toggle-switch" data-toggle={n.label} data-on={on ? 'yes' : 'no'}>
          <Toggle on={on} icon={icon} c={c} send={send} tip={[n.label, n.consumes?.length ? `uses ${n.consumes.join(' or ')}` : null, on ? 'on: click to switch off' : 'off: click to switch on', short ? `short: not enough ${(n.consumes ?? []).join(' or ')} this week` : null]} />
          {!n.item && <small>+{pct(toggleShown(l))}</small>}
        </span>;
      })}</div>}
      {ts.length === 0 && <small className="htg-note">no toggles</small>}
      {ts.some(n => act[n.id]) && idle && <small className="htg-note" data-testid="toggle-idle">nobody works here: its toggles take nothing</small>}
    </div>
  );
}
