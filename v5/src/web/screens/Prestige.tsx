// Prestige (D-0292, D-0353, D-0426; prestige.md "the ladder"; ui-language.md section 6: "◆ free, on a bar to the next rung 🎁"):
// one big gauge from prestigeBar (in use hatched, free bright, this week's projected held as the ghost, the ladder's rungs above it
// with their prizes, the next one lit), the key number ◆ free, and a tile per Prestige source from prestigeBreakdown (its building's
// picture, the amount, a ▲ chip when this week's projection differs) with its detail rows in the tip.

import { useEffect, useState, type ReactNode } from 'react';
import type { GameState } from '../../engine/types';
import { RESOURCE_GLYPH, ladderView, manpowerWords, mpText, nextManpowerText, prestigeBar, prestigeBreakdown, standingOf, type LadderRow, type PrestigeBar } from '../../engine/index';
import { buildingImg, findChoice } from '../look';
import { Badge, Chip, Delta, Gauge, Panel, num, tip } from '../kit';
import { ScreenHead } from './common';
import { CompanyName } from '../CompanyName';
import { Rest } from './parts';
import type { ScreenProps } from './props';
import './needs.css';
import './ladder.css';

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
        <span key={r.index} className={`pr-rung${r.paid ? ' paid' : ''}${r.at === pb.next.at ? ' next' : ''}${r.prize ? ' prize' : ''}${r.standing ? ' rise' : ''}`} data-testid={r.standing ? 'rung-rise' : undefined}
          style={{ left: `${Math.min(100, (100 * r.at) / max)}%` }} {...tip([`${P_ICON} ${r.at}`, r.standing ? `🏅 tier ${r.tier}, ${r.standing}: quests Lv ${r.tier}` : null, r.reward, `${manpowerWords(r.manpower)} (to ${mpText(r.limit)})`, r.paid ? 'paid' : r.prize ? '🎁 a big prize' : null])}>
          <span className="pr-ricon">{r.standing && !r.paid ? '🏅' : r.icon}</span>
          <span className="pr-rat">{r.at}</span>
        </span>
      ))}
    </span>
  );
}

// ------------------------------------------------------------ the Ladder (the designer, 2026-11-20: "need a dedicated ui for prestige
// tiers, so you can see what are the future tiers, past tiers youve unlocked", "and make it clear when you can get new manpower"):
// every rung paid (✓, what it paid, the week), Prestige held, the rungs ahead with what each pays and the manpower it adds; the
// standings as section headers. ladderView is the text UI's `show ladder` too.

/** The top bar's manpower figure asks for the ladder: the Prestige screen scrolls to it once it shows. */
let ladderWanted = false;
export function askLadder(): void {
  ladderWanted = true;
  const el = document.querySelector('[data-testid="ladder"]');
  if (el) { ladderWanted = false; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}
const PAST_SHOWN = 3; // the paid rungs shown before "show earlier"

function LadderLine({ r }: { r: LadderRow }) {
  return (
    <li className={`ld-row ${r.state}${r.prize ? ' prize' : ''}`} data-testid="ladder-rung">
      <span className="ld-main">
        <span className="ld-mark" aria-hidden="true">{r.state === 'paid' ? '✓' : r.state === 'next' ? '▶' : ''}</span>
        <b className="ld-at"><span className="pr-dia" aria-hidden="true">{P_ICON}</span>{r.at}</b>
        <span className="ld-ic" aria-hidden="true">{r.prize ? '🎁' : r.icon}</span>
        <span className="ld-reward">{r.reward}</span>
      </span>
      <span className="ld-tail">
        {r.manpower > 0 && <span className="ld-mp" data-testid="ladder-manpower-badge">👥 +{mpText(r.manpower)} → limit {mpText(r.limit)}</span>}
        <span className="ld-when">{r.state === 'paid' ? (r.week != null ? `paid week ${r.week}` : 'paid') : `${num(r.left)} to go`}</span>
      </span>
    </li>
  );
}

function Ladder({ s }: { s: GameState }) {
  const v = ladderView(s), [all, setAll] = useState(false);
  useEffect(() => { if (ladderWanted) { ladderWanted = false; document.querySelector('[data-testid="ladder"]')?.scrollIntoView({ block: 'start' }); } }, []);
  const hidden = all ? 0 : Math.max(0, v.paid - PAST_SHOWN), mp = v.manpower;
  const items: ReactNode[] = [];
  for (const r of v.rows) {
    if (r.index < hidden) continue;
    if (r.state === 'next') items.push(
      <li key="held" className="ld-held" data-testid="ladder-held"><span className="ld-mark" aria-hidden="true">●</span>
        <b className="ld-at"><span className="pr-dia" aria-hidden="true">{P_ICON}</span>{num(v.held)}</b><span>held now · 🏅 Tier {v.tier} · {v.standing}</span></li>);
    if (r.standing) items.push(<li key={`st${r.index}`} className={`ld-stand ${r.state}`} data-testid="ladder-tier">🏅 Tier {r.tier} · {r.standing}{r.state === 'paid' ? '' : ` at ${P_ICON}${r.at}`} <span className="ld-ql">⚔️ Quests Lv {r.tier}</span></li>);
    items.push(<LadderLine key={r.index} r={r} />);
    // D-1099 point 4: a box rung between this rung and the next
    const nextAt = v.rows[v.rows.indexOf(r) + 1]?.at ?? Infinity;
    for (const b of v.boxes.filter(x => x.at > r.at && x.at < nextAt)) items.push(
      <li key={`box${b.at}`} className={`ld-row ${b.paid ? 'paid' : 'ahead'} prize`} data-testid="ladder-box">
        <span className="ld-main"><span className="ld-mark" aria-hidden="true">{b.paid ? '✓' : ''}</span>
          <b className="ld-at"><span className="pr-dia" aria-hidden="true">{P_ICON}</span>{b.at}</b><span className="ld-ic" aria-hidden="true">🎁</span><span className="ld-reward">{b.text}</span></span>
        <span className="ld-tail"><span className="ld-when">{b.paid ? 'paid' : `${num(Math.max(0, b.at - v.held))} to go`}</span></span>
      </li>);
  }
  return (
    <Panel className="ld" icon="🪜" title="The ladder" testid="ladder" right={<span className="ld-standing">🏅 Tier {v.tier} · {v.standing}</span>}>
      <p className="ld-sum" data-testid="ladder-summary">{v.summary}</p>
      <p className="ld-mpnext ld-tier" data-testid="ladder-tier-now">⚔️ {v.tierText}</p>{/* D-1103 point 1603 (the designer: "DO indicate in the prestige ladder whenever quest level increases") */}
      <p className={`ld-mpnext${mp ? '' : ' none'}`} data-testid="ladder-manpower">
        {mp ? <>👥 New manpower at <b>{P_ICON}{mp.at}</b>: +{mpText(mp.adds)}, limit {mpText(v.limit)} → {mpText(mp.limit)} · {num(mp.left)} Prestige to go{mp.rungs > 1 ? `, ${mp.rungs} rungs up` : ', the next rung'}{v.manpowerLater.length > 0 && <> · then limit {v.manpowerLater.map(x => `${mpText(x.limit)} at ${P_ICON}${x.at}`).join(', ')}</>}</> : <>👥 No rung left on the ladder adds manpower (limit {mpText(v.limit)})</>}
      </p>
      {hidden > 0 && <button type="button" className="btn small ld-more" data-testid="ladder-earlier" onClick={() => setAll(true)}>Show {hidden} earlier rung{hidden === 1 ? '' : 's'} paid</button>}
      <ol className="ld-list">{items}{v.locked && <li className="ld-stand ahead" data-testid="ladder-locked">🔒 Tiers {v.locked.from} to {v.locked.to} · the late game, not open yet</li>}</ol>
    </Panel>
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
      <ScreenHead title="Prestige" icon={P_ICON} cs={cs} send={send} right={<CompanyName s={s} send={send} />} />
      <Panel className="pr-head" testid="prestige-track">
        <div className="pr-top">
          <span className="pr-standing" data-testid="prestige-standing" {...tip(['Prestige tier', standingOf(s).height, `quests are made at Lv ${standingOf(s).index + 1}`])} tabIndex={0}>🏅 Tier {standingOf(s).index + 1} · {standingOf(s).name} · ⚔️ Quests Lv {standingOf(s).index + 1}</span>{/* D-0629, D-1103 point 1603 */}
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
          <span className="pr-man" data-testid="next-rung-manpower">👥 {g.manpower > 0 ? `${manpowerWords(g.manpower)} (to ${mpText(g.limit)})` : nextManpowerText(ladderView(s).manpower) || 'no more manpower on the ladder'}</span>
          <span className="pr-left" {...tip(['To go', `now ${num(g.left)}`, `after this week ${num(after)}`])}>{after > 0 ? `${num(after)} to go after this week` : 'reached this week'}</span>
          {(() => { const up = pb.rungs.find(r => r.standing && !r.paid); return up ? <span className="pr-later" data-testid="next-standing" {...tip([`Tier ${up.tier}: ${up.standing}`, `at ${P_ICON}${up.at}`, `quests rise to Lv ${up.tier}`, up.reward])}>🏅 Tier {up.tier} at {P_ICON}{up.at}: quests Lv {up.tier}</span> : null; })()}{/* D-1103 point 1452 (was the next big prize) */}
        </div>
      </Panel>
      <div className="pr-tiles" data-testid="prestige-sources">
        {!pb.open && ( // D-1103 point 1378 (BT-027): any Prestige building opens it, not the Library alone
          <span className="pr-tile locked" data-testid="prestige-source" tabIndex={0} {...tip(['A Prestige building', 'Build any one to earn ◆', 'it puts Prestige to use'])}>
            <TileArt name="Library" tier={1} locked />
            <span className="pr-plaque">Prestige building</span>
            <span className="pr-lockline"><Badge kind="lock" tip={['Build any Prestige building']} /> Build to earn {P_ICON}</span>
          </span>
        )}
        {sources.map(x => <SourceTile key={x.name} s={s} x={x} cs={cs} send={send} />)}
      </div>
      <Ladder s={s} />
      <Rest cs={cs} send={send} handled={['open']} />
    </section>
  );
}
