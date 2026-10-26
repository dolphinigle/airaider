// Ability details (D-0212): one panel, opened from every place an ability shows (fight buttons, merc sheet, equip swap, level-up reveals,
// skill-pick cards, recruit sheets) by an ⓘ, a right-click or a long-press. Every number comes from the engine's abilityDetails.
import { createContext, useContext, useEffect, useState, type ReactNode, type MouseEvent, type TouchEvent } from 'react';
import { abilityAttrText, abilityDetails, modDetails, skillAttrText, skillLabel, type Ability, type Estimate, type GameState, type Unit } from '../engine/index';
import { STATUS_HELP } from './glossary';
import { abilityIcon, pct, statusEmoji } from './look';

export interface InfoReq { u: Unit; ab: Ability; state?: GameState | null; target?: string }
const InfoCtx = createContext<(r: InfoReq) => void>(() => {});
export const useAbilityInfo = (): ((r: InfoReq) => void) => useContext(InfoCtx);

export function AbilityInfoProvider({ children }: { children: ReactNode }) {
  const [req, setReq] = useState<InfoReq | null>(null);
  return (
    <InfoCtx.Provider value={setReq}>
      {children}
      {req && <AbilityPanel req={req} onClose={() => setReq(null)} />}
    </InfoCtx.Provider>
  );
}

/** "0–10" (one number when it can't vary): buttons, tooltips, sheets; no average there (D-0214) */
export const estStr = (e: Estimate): string => `${e.min === e.max ? e.min : `${e.min}–${e.max}`}`;
/** "0–10 · avg 5": the details panel only (D-0212 → D-0214) */
const estFull = (e: Estimate): string => `${estStr(e)} · avg ${Math.round(e.avg * 10) / 10}`;

let press: ReturnType<typeof setTimeout> | null = null; // one long-press at a time
const unpress = (): void => { if (press) clearTimeout(press); press = null; };
/** right-click and long-press open the details (spread onto the element that shows the ability; no hook, so usable in lists) */
export function pressHandlers(open: (r: InfoReq) => void, req: InfoReq): { onContextMenu: (e: MouseEvent) => void; onTouchStart: (e: TouchEvent) => void; onTouchEnd: () => void; onTouchMove: () => void } {
  return {
    onContextMenu: e => { e.preventDefault(); e.stopPropagation(); unpress(); open(req); },
    onTouchStart: () => { unpress(); press = setTimeout(() => { press = null; open(req); }, 500); },
    onTouchEnd: unpress, onTouchMove: unpress,
  };
}
export const useInfoGestures = (req: InfoReq): ReturnType<typeof pressHandlers> => pressHandlers(useAbilityInfo(), req);

/** D-0218: the attribute(s) a skill or an ability flips, as a small tag: "CHA", "DEX+STR" (from the engine's skill tables) */
export function AttrTag({ skill, ab, u, className = '' }: { skill?: string; ab?: Pick<Ability, 'skill'>; u?: Unit | null; className?: string }) {
  const a = ab ? abilityAttrText(ab, u) : skill ? skillAttrText(skill, u) : '';
  if (!a) return null;
  const two = a.split('+');
  const tip = two.length > 1 ? `Flips ${two.join(' and ')}: coins = 80% of the stronger + 20% of the weaker + the skill level` : `Flips ${a}: coins = ${a} + the skill level`;
  return <span className={`attr-tag ${className}`} title={tip}>{a}</span>;
}

/** D-0219: each mod with what it does, one a line ("✦ Frosty: deals Frost instead of Physical; 10% more damage"), for title tooltips */
export const modLines = (ab: Ability): string => modDetails(ab).map(m => `✦ ${m.name}: ${m.text}`).join('\n');
/** an ability's hover title: its description, then its mods with their words (D-0219) */
export const abTitle = (ab: Ability, desc: string): string => [desc, modLines(ab)].filter(Boolean).join('\n');

/** D-0219: the mod badge on a button or sheet entry: "✦2", or the names with `names`; hovering lists each mod with what it does */
export function ModBadge({ ab, names, tip = true, className = '' }: { ab: Ability; names?: boolean; tip?: boolean; className?: string }) {
  const ms = modDetails(ab);
  if (!ms.length) return null;
  return (
    <span className={`mod-badge ${names ? 'names' : ''} ${className}`} title={tip ? modLines(ab) : undefined} aria-label={`${ms.length} mod${ms.length > 1 ? 's' : ''}: ${ms.map(m => m.name).join(', ')}`}>
      <i className="mb-star">✦</i>{names ? ` ${ms.map(m => m.name).join(' · ')}` : ms.length}
    </span>
  );
}

/** D-0219: the mods spelled out, one a line: name in gold, then what it changes (tooltips, reveals, the details panel) */
export function ModList({ ab, className = '' }: { ab: Ability; className?: string }) {
  const ms = modDetails(ab);
  if (!ms.length) return null;
  return <div className={`mod-list ${className}`}>{ms.map(m => <div key={m.name} className="mod-row"><b>✦ {m.name}:</b> <span>{m.text}</span></div>)}</div>;
}

/** the ⓘ: a click opens the details and does nothing else (it sits on buttons that equip or arm) */
export function InfoDot({ req, className = '' }: { req: InfoReq; className?: string }) {
  const open = useAbilityInfo();
  return (
    <span role="button" tabIndex={0} className={`ab-info ${className}`} title="Ability details (or right-click / long-press)"
      onClick={e => { e.stopPropagation(); e.preventDefault(); open(req); }}
      onMouseDown={e => e.stopPropagation()}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); open(req); } }}>ⓘ</span>
  );
}

/** a small plain estimate line for sheets and buttons: "dmg 0–10" */
export function EstTag({ u, ab, state, className = '' }: { u: Unit; ab: Ability; state?: GameState | null; className?: string }) {
  const e = abilityDetails(u, ab, { state }).estimate;
  const bits = [e.dmg ? `dmg ${estStr(e.dmg)}` : '', e.heal ? `heal ${estStr(e.heal)}` : '', e.shield ? `shield ${estStr(e.shield)}` : ''].filter(Boolean); // the fight buttons' words
  if (!bits.length) return null;
  return <span className={`est-tag ${className}`} title={`${e.dmg ? 'Damage' : e.heal ? 'Heal' : 'Shield'}: lowest–highest roll · the average (no target modifiers)`}>{bits.join(' · ')}</span>;
}

const rankList = (rs: readonly number[]): string => { const s = [...rs].sort((a, b) => a - b); return s.length > 1 && s[s.length - 1]! - s[0]! === s.length - 1 ? `${s[0]}–${s[s.length - 1]}` : s.join(', '); };

/** one row of rank circles, Darkest Dungeon style: the user's line (4 3 2 1, gold where it works from), then the targets:
 *  foe ranks 1 2 3 4 in red, ally ranks 4 3 2 1 in green, joined by a line when it hits them all; the circles replace the ranks in words */
function ReachRow({ from, t, label }: { from: readonly number[]; t: Ability['target']; label?: string }) {
  const to: readonly number[] = t.ranks ?? [1, 2, 3, 4];
  const all = t.area === 'all';
  const side = t.side === 'ally' ? 'ally' : 'foe';
  const order = side === 'foe' ? [1, 2, 3, 4] : [4, 3, 2, 1];
  const words = `Used from rank${from.length > 1 ? 's' : ''} ${rankList(from)}${t.side === 'self' ? ', on itself' : ` · ${all ? 'hits every' : 'reaches one'} ${side} in rank${to.length > 1 ? 's' : ''} ${rankList(to)}`}`;
  return (
    <div className="rch-row" title={`${words}\n(rank 1 is the front: the two front ranks meet in the middle)`} aria-label={words}>
      {label && <span className="rch-label">{label}</span>}
      <span className="rch-side own">{[4, 3, 2, 1].map(r => <i key={r} className={from.includes(r) ? 'on' : ''} />)}</span>
      {t.side === 'self'
        ? <span className="rch-self">self</span>
        : <span className={`rch-side ${side}`}>{order.map((r, i) => {
            const on = to.includes(r), next = order[i + 1];
            return <i key={r} className={`${on ? 'on' : ''} ${all && on && next != null && to.includes(next) ? 'link' : ''}`} />;
          })}</span>}
    </div>
  );
}

/** where an ability works and what it reaches, as rank circles; a support card shows its support row and the attack it brings */
export function Reach({ ab, sm = false, className = '' }: { ab: Ability; sm?: boolean; className?: string }) {
  return (
    <div className={`reach ${sm ? 'sm' : ''} ${className}`}>
      {ab.rider
        ? <><ReachRow from={ab.from} t={ab.rider.target} label="support" /><ReachRow from={ab.rider.atkFrom ?? ab.from} t={ab.target} label="attack" /></>
        : <ReachRow from={ab.from} t={ab.target} />}
    </div>
  );
}

function AbilityPanel({ req, onClose }: { req: InfoReq; onClose: () => void }) {
  const { u, ab, state, target } = req;
  const d = abilityDetails(u, ab, { state, target });
  useEffect(() => {
    const k = (e: KeyboardEvent): void => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const e = d.estimate;
  return (
    <div className="abi-ov" onClick={onClose} onContextMenu={ev => { ev.preventDefault(); onClose(); }}>
      <div className="abi-panel" role="dialog" aria-label={`${d.name} details`} onClick={ev => ev.stopPropagation()}>
        <div className="abi-head">
          <span className="abi-ico emo">{abilityIcon(ab)}</span>
          <div className="abi-t">
            <div className="abi-name">{d.name}{ab.base && <small className="abi-base"> · {ab.base}</small>}</div>
            <div className="abi-sub">{skillLabel(ab)} <AttrTag ab={ab} u={u} />{d.mods.length ? ` · ✦ ${d.mods.map(m => m.name).join(', ')}` : ''} · {u.name}</div>
          </div>
          <button className="x" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <Reach ab={ab} className="abi-reach" />
        <div className="abi-sum">{d.gist}</div>
        {(e.dmg || e.heal || e.shield) && (
          <div className="abi-est">
            {e.dmg && <div className="abi-e dmg"><b>{estFull(e.dmg)}</b><small>damage{d.hits > 1 ? ` (all ${d.hits} hits)` : ''}{e.vsDmg ? ', plain' : ''}</small></div>}
            {e.vsDmg && <div className="abi-e dmg vs"><b>{estFull(e.vsDmg)}</b><small>vs {e.vs}</small></div>}
            {e.heal && <div className="abi-e heal"><b>{estFull(e.heal)}</b><small>heal</small></div>}
            {e.shield && <div className="abi-e shield"><b>{estFull(e.shield)}</b><small>shield</small></div>}
            <div className="abi-e-note">lowest–highest roll · the average roll</div>
          </div>
        )}
        <dl className="abi-rows">
          {d.mods.length > 0 && <><dt>Mods</dt><dd className="mod-list">{d.mods.map(m => <div key={m.name} className="mod-row"><b>✦ {m.name}:</b> <span>{m.text}</span></div>)}</dd></>}
          {d.power && <><dt>Power</dt><dd>{d.power}{d.type ? ` · ${d.type}` : ''}</dd></>}
          {d.coins && <><dt>Coins</dt><dd><div>{d.coins.text}</div><div className="abi-dim">{pct(d.coins.headsPct)} heads each{d.coins.critPct != null ? ` · ${pct(d.coins.critPct)} crit` : ''}</div></dd></>}
          {d.hitMods.length > 0 && <><dt>Hit</dt><dd>{d.hitMods.map((m, i) => <div key={i}>{m}</div>)}</dd></>}
          {d.effects.length > 0 && <><dt>Effects</dt><dd>{d.effects.map((l, i) => (
            <div key={i} className="abi-fx" title={l.status ? STATUS_HELP[l.status] : undefined}>
              {l.status && <span className="emo">{statusEmoji(l.status)} </span>}{l.text}
            </div>
          ))}</dd></>}
          {d.rider && <><dt>Attack</dt><dd>{d.rider.gist}</dd></>}
          <dt>Cost</dt><dd>{[d.cooldown ? `cooldown ${d.cooldown} round${d.cooldown > 1 ? 's' : ''}` : 'no cooldown', d.uses ?? '', ...d.costs].filter(Boolean).join(' · ')}</dd>
          {d.notes.length > 0 && <><dt>Notes</dt><dd>{d.notes.map((n, i) => <div key={i}>{n}</div>)}</dd></>}
        </dl>
        <div className="abi-hint">Esc or click outside to close</div>
      </div>
    </div>
  );
}
