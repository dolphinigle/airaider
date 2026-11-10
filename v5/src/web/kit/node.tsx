// NodeCard and NodeChip (ui-language.md section 3): a card for a thing to buy or take (the Build palette, Research nodes,
// contract notices, Market wares) and a small round node for paths (the quest track). Display only: the effect chips and the
// Cost come from the engine (costView, previews); the state is the caller's read of the listed choices.

import type { ReactNode } from 'react';
import type { Choice } from '../../engine/types';
import { tip, type TipLines } from './tip';
import { Cost, type CostItem, type Size } from './chips';
import { Badge } from './badges';
import { ringTone } from './meters';
import type { BadgeSpec } from './portrait';
import './kit.css';

type Send = (c: Choice) => void;
export type NodeState = 'locked' | 'ready' | 'short' | 'owned' | 'current';

/**
 * A card with its picture (`art`, an image path, else a big `icon`), a name, one effect line of Chips and a Cost. `ready`: it can
 * be taken now (gold edge); `short`: greyed, the short chip red (the Cost's own); `locked`: 🔒 with the reason in the tip;
 * `owned`: a ✓ corner; `current`: the one in progress or chosen (focus ring). With `send` it is choice-aware: it sends `c`, and
 * without one it is disabled with `why` in the tip; `onClick` opens a detail instead.
 */
export function NodeCard({ art, icon, title, effect, cost, state, badge, c, send, onClick, why, size = 'md', tip: t, testid }: {
  art?: string; icon?: ReactNode; title: ReactNode; effect?: ReactNode; cost?: readonly CostItem[]; state: NodeState; badge?: BadgeSpec;
  c?: Choice; send?: Send; onClick?: () => void; why?: string; size?: Size; tip?: TipLines; testid?: string;
}) {
  const press = send ? (c ? () => send(c) : undefined) : onClick;
  const off = send ? !c : !onClick;
  const lines = [...(t ?? (typeof title === 'string' ? [title] : [])), state === 'locked' || (off && send) ? why : null];
  const cls = `k-node ${size} n-${state}${press ? ' press' : ''}`;
  const corner = state === 'owned' ? <span className="k-node-mark ok" aria-hidden="true">✓</span>
    : state === 'locked' ? <Badge kind="lock" tip={['Locked', why]} /> : badge ? <Badge kind={badge.kind} n={badge.n} tip={badge.tip} /> : null;
  const body = <>
    <span className="k-node-pic">{art ? <img src={art} alt="" draggable={false} /> : <span className="k-node-ic" aria-hidden="true">{icon}</span>}</span>
    {corner && <span className="k-corner">{corner}</span>}
    <span className="k-node-title">{title}</span>
    {effect != null && <span className="k-node-eff">{effect}</span>}
    {cost && cost.length > 0 && state !== 'owned' && <span className="k-node-cost"><Cost items={cost} size="sm" /></span>}
  </>;
  return press || (send && !c)
    ? <button type="button" className={cls} disabled={!press} {...tip(lines, { named: true })} onClick={press} data-testid={testid} data-state={state}>{body}</button>
    : <div className={cls} {...tip(lines)} data-testid={testid} data-state={state}>{body}</div>;
}

export type ChipState = 'done' | 'failed' | 'current' | 'ahead' | 'locked';
/** A 28 to 36px round node for paths (the quest track on the board and in the run: ⚔ 🌿 ☠): `done` passed, `failed` lost or failed (a --bad edge), `current` here,
 * `ahead` to come, `locked` out of reach. `corner` puts a glyph in its corner (🎁 on a drop node), `mark` a warning glyph in a red badge at its top left (☠ on a check
 * whose failure ends the quest); `pct` rings it with its odds. */
export function NodeChip({ icon, state = 'ahead', corner, mark, pct, size = 'md', tip: t }: { icon: ReactNode; state?: ChipState; corner?: ReactNode; mark?: ReactNode; pct?: number; size?: 'sm' | 'md'; tip: TipLines }) {
  const p = pct == null ? null : Math.max(0, Math.min(100, pct)), r = 18, cf = 2 * Math.PI * r;
  return (
    <span className={`k-nchip ${size} c-${state}${p != null ? ` ringed t-${ringTone(p)}` : ''}`} role="img" {...tip(t)}>
      {p != null && <svg className="k-nring" viewBox="0 0 40 40" aria-hidden="true"><circle className="k-rtrack" cx="20" cy="20" r={r} /><circle className="k-rfill" cx="20" cy="20" r={r} strokeDasharray={`${(cf * p) / 100} ${cf}`} transform="rotate(-90 20 20)" /></svg>}
      <span className="k-nchip-ic" aria-hidden="true">{icon}</span>
      {corner != null && <span className="k-nchip-corner" aria-hidden="true">{corner}</span>}
      {mark != null && <span className="k-nchip-mark" aria-hidden="true">{mark}</span>}
    </span>
  );
}
