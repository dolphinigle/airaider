// D-0857, D-0859: the Captives' Yard's Warden and Captive place as a panel (the Yard's card and the Pens screen). The Warden's face
// (or an empty Slot, "mercs only"), the captive's face (or an empty Slot, "captives only"), the order, the progress as a Gauge with
// its weeks written beside it, the lock, and the unlock button (a confirm with its loss first). Every word is the engine's
// (wardLines, wardProgress, lockText); the CLI prints the same lines (text parity). The per-captive break / win over buttons sit on
// the Pens screen's captive cards (WardButtons).

import type { Choice, GameState, Merc } from '../../engine/types';
import { ORDER_ING, ORDER_INTO, YARD, findCaptive, forecastText, wardForecast, wardLines, wardOf, wardOpen, wardProgress, wardWhy, wardenOf } from '../../engine/index';
import { byId, findChoice } from '../look';
import { ChoiceBtn } from '../ui';
import { Chip, Gauge, Panel, PortraitCard, Slot } from '../kit';

type Send = (c: Choice) => void;
const ORDER_ICON = { break: '⛓', win: '🤝' } as const;

export function WardPanel({ s, cs, send }: { s: GameState; cs: Choice[]; send: Send }) {
  if (!s.base.buildings[YARD]) return null;
  const lines = wardLines(s);
  if (!wardOpen(s)) return <Panel title="Interrogation Room" icon="🔒" testid="ward"><p className="note">{lines[0]}</p></Panel>;
  const m = wardenOf(s), w = wardOf(s), c = w ? findCaptive(s, w.captive) : undefined, p = w ? wardProgress(s, w) : null, ulk = byId(cs, 'ulk');
  const shown = lines.slice(1).filter(l => !l.startsWith('  ')).map(l => l.replace(/ Unlock \[ulk\]: .*$/, ''));
  return (
    <Panel title="Warden and captive" icon="⛓️" testid="ward" right={w ? <Chip size="sm" icon="🔒" text="locked" tone="warn" /> : undefined}>
      <div className="bs-crow">
        <span className="bs-seat" data-testid="ward-warden">
          {m ? <PortraitCard m={m} size="sm" tip={[m.name, 'Warden']} /> : <Slot state="empty" size="sm" label="Warden" tip={['Warden', 'mercs only']} />}
          <span className="note">Warden · mercs only</span>
        </span>
        <span className="bs-seat" data-testid="ward-captive">
          {c ? <PortraitCard m={c} size="sm" level={false} tip={[c.name, 'captive']} /> : <Slot state="empty" size="sm" label="Captive" tip={['Captive', 'captives only']} />}
          <span className="note">Captive · captives only</span>
        </span>
        {w && p && <span className="bs-seat" data-testid="ward-progress">
          <Chip size="sm" icon={ORDER_ICON[w.order]} text={`${ORDER_ING[w.order]} into ${ORDER_INTO[w.order]}`} />
          <Gauge size="sm" tone="xp" value={p.full ? 1 : w.progress} max={1} label={p.text} tip={['Progress', p.text]} />
          <span className="note">{p.text}</span>
        </span>}
      </div>
      {shown.map(l => <p key={l} className={l.startsWith('LOCKED') || l.startsWith('When it converts') || l.startsWith('Not now') || l.startsWith('Manpower') ? 'warnline' : 'note'}>{l}</p>)}
      {ulk && <ChoiceBtn c={ulk} send={x => { if (typeof window === 'undefined' || window.confirm(ulk.label)) send(x); }} kind="small danger" title={ulk.label}>🔓 Unlock: loses {(ulk.preview as { done?: number })?.done ?? 0} of {(ulk.preview as { total?: number })?.total ?? 0} weeks</ChoiceBtn>}
    </Panel>
  );
}

/** A captive card's two orders: the button with its forecast written on it, or the reason it is not offered (visible, not a hover). */
export function WardButtons({ s, cs, send, c }: { s: GameState; cs: Choice[]; send: Send; c: Merc }) {
  if (!wardOpen(s)) return null;
  return <>{(['break', 'win'] as const).map(order => {
    const ch = findChoice(cs, 'ward', x => x.unit === c.id && x.order === order), why = wardWhy(s, c, order);
    const f = wardForecast(s, c, order), word = order === 'break' ? 'Break' : 'Win over';
    return <span key={order} data-testid={`ward-${order}`}>
      <ChoiceBtn c={ch} send={send} kind="small" title={ch?.label} why={why}>{ORDER_ICON[order]} {word}{ch ? ` · ${forecastText(f)}` : ''}</ChoiceBtn>
      {!ch && why && <span className="note small"> {word}: {why}</span>}
    </span>;
  })}</>;
}
