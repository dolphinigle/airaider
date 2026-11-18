// Prestige (D-0292, D-0353, D-0426; prestige.md "the ladder"; ui-language.md section 6: "◆ free, on a bar to the next rung 🎁"):
// one big gauge from prestigeBar (in use hatched, free bright, this week's projected held as the ghost, the ladder's rungs above it
// with their prizes, the next one lit), the key number ◆ free, and a tile per Prestige source from prestigeBreakdown (its building's
// picture, the amount, a ▲ chip when this week's projection differs) with its detail rows in the tip.

import { useState } from 'react';
import type { GameState } from '../../engine/types';
import { RESOURCE_GLYPH, manpowerWords, mpText, prestigeBar, prestigeBreakdown, standingOf, type PrestigeBar } from '../../engine/index';
import { buildingImg, findChoice } from '../look';
import { Badge, Chip, Delta, Gauge, Panel, num, tip } from '../kit';
import { ScreenHead } from './common';
import { Rest } from './parts';
import type { ScreenProps } from './props';
import './needs.css';

const P_ICON = RESOURCE_GLYPH.prestige;
/** The breakdown's group sources and their icons (every other source is a building, shown by its picture). */
const GROUP: Record<string, string> = { 'Placed relics': '🏺', 'Buildings standing': '🏛️' }; // D-0606: no Prestige for an upgrade owned
const SHORT: Record<string, string> = { 'Placed relics': 'Relics', 'Buildings standing': 'Buildings' };
const DETAIL_ROWS = 8;
const signedN = (x: number): string => `${x < 0 ? '−' : '+'}${num(Math.abs(x))}`;

function TileArt({ name, tier, locked }: { name: string; tier: number; locked?: boolean }) {
  const src = buildingImg(name, tier), [bad, setBad] = useState('');
  return (
    <span className={`pr-art${locked ? ' locked' : ''}`}>
      {GROUP[name] ? <span className="pr-gicon" aria-hidden="true">{GROUP[name]}</span>
        : bad !== src && <img src={src} alt="" draggable={false} onError={() => setBad(src)} />}
    </span>
  );
}

type Source = ReturnType<typeof prestigeBreakdown>['sources'][number];

function SourceTile({ s, x, cs, send }: { s: GameState; x: Source } & Pick<ScreenProps, 'cs' | 'send'>) {
  const d = x.expected - x.now, moved = Math.abs(d) >= 0.05;
  const rows = [...x.details].sort((a, b) => b.expected - a.expected);
  const lines = [
    x.name,
    moved ? `now ${signedN(x.now)} → this week ${signedN(x.expected)}` : `${signedN(x.now)} a week`,
    ...rows.slice(0, DETAIL_ROWS).map(r => `${r.name} ${num(r.now ?? r.expected)}${r.now != null && Math.abs(r.expected - r.now) >= 0.05 ? ` → ${num(r.expected)}` : ''}`),
    rows.length > DETAIL_ROWS ? `+${rows.length - DETAIL_ROWS} more` : null,
  ];
  const open = findChoice(cs, 'open', c => c.screen === 'building' && c.id === x.name);
  const body = <>
    <TileArt name={x.name} tier={s.base.buildings[x.name]?.tier ?? 1} />
    <span className="pr-plaque">{SHORT[x.name] ?? x.name}</span>
    <span className="pr-n"><span className="pr-dia" aria-hidden="true">{P_ICON}</span>{signedN(x.now)}</span>
    {moved && <span className="pr-chip"><Chip size="sm" delta={d} tip={['This week', `${signedN(x.now)} → ${signedN(x.expected)}`]} /></span>}
  </>;
  return open
    ? <button type="button" className="pr-tile press" data-testid="prestige-source" {...tip(lines)} onClick={() => send(open)}>{body}</button>
    : <span className="pr-tile" data-testid="prestige-source" tabIndex={0} {...tip(lines)}>{body}</span>;
}

/** The ladder above the bar: each rung's prize icon and level, the next rung lit, a prize rung with 🎁. */
function Rungs({ pb, max }: { pb: PrestigeBar; max: number }) {
  return (
    <span className="pr-rungs" aria-hidden="true">
      {pb.rungs.map(r => (
        <span key={r.index} className={`pr-rung${r.paid ? ' paid' : ''}${r.at === pb.next.at ? ' next' : ''}${r.prize ? ' prize' : ''}`}
          style={{ left: `${Math.min(100, (100 * r.at) / max)}%` }} {...tip([`${P_ICON} ${r.at}`, r.reward, `${manpowerWords(r.manpower)} (to ${mpText(r.limit)})`, r.paid ? 'paid' : r.prize ? '🎁 a big prize' : null])}>
          <span className="pr-ricon">{r.icon}</span>
          <span className="pr-rat">{r.at}</span>
        </span>
      ))}
    </span>
  );
}

export function Prestige({ s, cs, send }: ScreenProps) {
  const pb = prestigeBar(s), p = prestigeBreakdown(s), g = pb.next;
  const top = Math.max(...pb.rungs.map(r => r.at), pb.held, pb.projected, 1);
  const max = top * 1.03; // display scale: the last rung shown stands inside the bar
  const short = pb.open && pb.free < 0;
  const after = Math.max(0, g.at - pb.projected); // display: the next rung's distance from this week's projected held
  const sources = p.sources.filter(x => Math.abs(x.now) >= 0.05 || Math.abs(x.expected) >= 0.05).sort((a, b) => Math.max(b.now, b.expected) - Math.max(a.now, a.expected));
  const keyTip = [
    'Prestige',
    pb.open ? `held ${num(pb.held)} · in use ${num(pb.inUse)} · free ${num(pb.free)}` : `held ${num(pb.held)} · the Library puts it to use`,
    `after this week ${num(pb.held)} → ${num(pb.projected)}`,
    ...pb.dims.map(x => `${x.label} at ${Math.round(x.eff * 100)}%`),
  ];
  return (
    <section className="screen prestige-screen">
      <ScreenHead title="Prestige" icon={P_ICON} cs={cs} send={send} />
      <Panel className="pr-head" testid="prestige-track">
        <div className="pr-top">
          <span className="pr-standing" data-testid="prestige-standing" {...tip(['Standing', standingOf(s).height])} tabIndex={0}>🏅 {standingOf(s).name}</span>{/* D-0629 */}
          {(pb.open || pb.held > 0 || pb.projected > 0) ? <span className="pr-proj" data-testid="prestige-projected" {...tip(keyTip)} tabIndex={0}><span className="pr-dia" aria-hidden="true">{P_ICON}</span><Delta from={pb.held} to={pb.projected} /></span> : <span />}
          <span className={`pr-key${short ? ' neg' : ''}`} data-testid="prestige-free" tabIndex={0} {...tip(keyTip)}>
            <span className="pr-dia" aria-hidden="true">{P_ICON}</span><b>{num(pb.open ? pb.free : pb.held)}</b>{pb.open && <span className="pr-word">{short ? 'short' : 'free'}</span>}
          </span>
        </div>
        <div className="pr-track">
          <Rungs pb={pb} max={max} />
          <Gauge size="lg" tone="prestige" value={pb.held} max={max} ghost={pb.projected} target={g.at}
            segments={pb.open ? [{ n: Math.min(pb.inUse, pb.held), hatch: true }, { n: Math.max(0, pb.free) }, { n: Math.max(0, -pb.free), hatch: true, tone: 'bad' }] : undefined}
            tip={keyTip} />
        </div>
        <div className={`pr-next${g.prize ? ' prize' : ''}`} data-testid="next-rung">
          <span className="pr-gift" aria-hidden="true">{g.prize ? '🎁' : '◇'}</span>
          <b className="pr-dia">{P_ICON}{g.at}</b><span>{g.reward}</span>
          <span className="pr-man" data-testid="next-rung-manpower">👥 {manpowerWords(g.manpower)} (to {mpText(g.limit)})</span>
          <span className="pr-left" {...tip(['To go', `now ${num(g.left)}`, `after this week ${num(after)}`])}>{after > 0 ? `${num(after)} to go after this week` : 'reached this week'}</span>
          {g.next && <span className="pr-later" {...tip(['Next big prize', `${P_ICON}${g.next.at}: ${g.next.reward}`])}>🎁 {P_ICON}{g.next.at}</span>}
        </div>
      </Panel>
      <div className="pr-tiles" data-testid="prestige-sources">
        {!pb.open && !s.base.buildings.Library && (
          <span className="pr-tile locked" data-testid="prestige-source" tabIndex={0} {...tip(['Library', 'Build to earn ◆', 'it puts Prestige to use'])}>
            <TileArt name="Library" tier={1} locked />
            <span className="pr-plaque">Library</span>
            <span className="pr-lockline"><Badge kind="lock" tip={['Build the Library']} /> Build to earn {P_ICON}</span>
          </span>
        )}
        {sources.map(x => <SourceTile key={x.name} s={s} x={x} cs={cs} send={send} />)}
      </div>
      <Rest cs={cs} send={send} handled={['open']} />
    </section>
  );
}
