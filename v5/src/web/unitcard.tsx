// The unit card popup (D-0545; the designer 2026-11-11: "on any screen should be able to click a unit to see its card. maybe as popup
// like in rimworld"): one host around the game holds which unit is open; a face anywhere (the kit's PortraitCard) calls openUnit(id).
// The popup is the inspector card over the current screen (nothing navigates, nothing changes), drawn from the live state, so it
// follows the state under it. A roster unit shows its full card, the card screen's own MercSheet (D-1103 point 913, the designer: "fix
// the merc card that spawns when you right click a merc to be the same as the "view card"" and "just use the same exact thing /c ode
// includes text etc"), with the choices listed where it opened; a captive in the pens or a met Stranger OtherInspect; a unit that no
// longer exists closes it. 'Open card ▸' walks listed choices only (back, the Roster or Pens door) to the unit's full card.

import { withEpithet } from '../engine/names/epithets';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { choices, findCaptive, step } from '../engine/index';
import type { Choice, Command, GameState, StepResult } from '../engine/types';
import { Modal, UnitCardContext, type UnitCardApi } from './kit';
import { MercSheet, OtherInspect } from './screens/Merc';
import { StarRow } from './icons';
import { unitStar } from '../engine/index';
import { unitOf } from './screens/parts';
import { SplashZoom } from './zoom';
import './screens/merc.css';
import './screens/inspector.css';

/** The doors a walk to a full card may take, in order: back to the main screen, then the Roster (mercs, thralls) or the Pens (captives). */
const DOORS = ['back', 'roster', 'pens'];
const where = (s: GameState): string => `${s.phase}:${s.screen.name}:${s.screen.id ?? ''}`;

/** The listed commands that lead from here to `id`'s full card (at most three doors, then its open choice), or null (none listed:
 * the Reward and the report, the run, a Stranger). Pure: it steps copies of the state. */
export function cardRoute(s: GameState, id: string): Command[] | null {
  if (s.screen.name === 'merc' && s.screen.id === id) return null; // already on it
  let front: { s: GameState; path: Command[] }[] = [{ s, path: [] }];
  const seen = new Set([where(s)]);
  for (let hop = 0; hop <= DOORS.length && front.length; hop++) {
    const next: typeof front = [];
    for (const n of front) {
      const cs = choices(n.s), go = cs.find(c => c.cmd.t === 'open' && c.cmd.screen === 'merc' && c.cmd.id === id);
      if (go) return [...n.path, go.cmd];
      for (const d of DOORS) {
        const c = cs.find(x => x.id === d);
        if (!c) continue;
        const r = step(n.s, c.cmd).state, k = where(r);
        if (!seen.has(k)) { seen.add(k); next.push({ s: r, path: [...n.path, c.cmd] }); }
      }
    }
    front = next;
  }
  return null;
}

/** The unit as the popup shows it: a roster unit, a captive in the pens, a met Stranger, or nothing (it has left). */
const findUnit = (s: GameState, id: string) => {
  const m = unitOf(s, id);
  if (m) return { m, roster: true };
  const o = findCaptive(s, id) ?? s.roster.met.find(x => x.id === id);
  return o ? { m: o, roster: false } : null;
};

export function UnitCardHost({ s, act, send, children }: { s: GameState; act: (cmd: Command) => StepResult | null; send: (c: Choice) => void; children?: ReactNode }) {
  const [id, setId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<string | null>(null); // D-0609: the unit whose splash is zoomed
  const api = useMemo<UnitCardApi>(() => ({ openUnit: (u: string) => setId(u), zoomUnit: (u: string) => setZoom(u), openId: id ?? zoom }), [id, zoom]);
  const close = useCallback(() => setId(null), []);
  const closeZoom = useCallback(() => setZoom(null), []);
  const u = id ? findUnit(s, id) : null, z = zoom ? findUnit(s, zoom) : null;
  useEffect(() => { if (id && !u) setId(null); }, [id, u]); // the unit has left (dismissed, sold, dead): the popup closes itself
  useEffect(() => { if (zoom && !z) setZoom(null); }, [zoom, z]);
  const route = useMemo(() => (id && u ? cardRoute(s, id) : null), [s, id, !!u]);
  const open = route ? () => { setId(null); for (const c of route) act(c); } : undefined;
  return (
    <UnitCardContext.Provider value={api}>
      {children}
      <Modal open={!!u} onClose={close} title={u?.roster ? <>{withEpithet(u.m)} <StarRow n={unitStar(u.m)} size="sm" tip={false} /></> : u?.m.name ?? ''} icon="🪪" wide={!!u?.roster} narrow={!u?.roster} testid="unit-popup">
        {u && (u.roster
          ? <div className="unitpop" data-testid="inspect" data-unit={u.m.id}>
              {open && <div className="mi-acts"><button type="button" className="btn sm mi-open" data-testid="inspect-open" onClick={open}>Open card ▸</button></div>}
              <MercSheet s={s} cs={choices(s)} send={send} act={act} m={u.m} />
            </div>
          : <OtherInspect s={s} m={u.m} open={open} />)}
      </Modal>
      <SplashZoom s={s} m={z?.m ?? null} roster={!!z?.roster} onClose={closeZoom} />
    </UnitCardContext.Provider>
  );
}
