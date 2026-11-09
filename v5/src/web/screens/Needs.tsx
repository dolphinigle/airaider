// Needs (D-0291, D-0299, D-0300, D-0320; the mock's S.needs): Morale and Terror with the level cap and the next cap's
// requirement; each need's (dread's) core building, whether it serves this week, the tiers it serves and their goods in stock;
// last week's score per merc and need; shortages. A need's tab ticks or unticks each unit's access to each served good.

import type { GameState, Merc } from '../../engine/types';
import { DREADS, NEEDS, NEED_BUILDING } from '../../engine/data';
import { P, SHORTAGE_RULE, drainMult, needFree, needServing, servedItems, needItems, rationItems, accessLock, hasAccess, needNotes, awayIds } from '../../engine/index';
import { findChoice, goodIcon, r1 } from '../look';
import { Face } from '../ui';
import { ScreenHead } from './common';
import { Rest } from './parts';
import type { ScreenProps } from './props';

const NEED_ICON: Record<string, string> = { Food: '🍲', Drink: '🍺', Hygiene: '🛁', Clothing: '🧥', Medicine: '💊', Entertainment: '🎻', Keep: '🥣', Discipline: '⛓️' };
const avg = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** The need's state this week, read from the state (the text UI's Needs screen says the same). */
function needState(s: GameState, need: string): { text: string; ok: boolean } {
  const name = NEED_BUILDING[need as keyof typeof NEED_BUILDING], b = s.base.buildings[name], away = new Set(awayIds(s));
  if (!s.base.research.includes(name)) return { text: 'not researched', ok: false };
  if (!b) return { text: 'not built', ok: false };
  if (b.eff <= 0) return { text: 'dark: Prestige short', ok: false };
  if (needFree(s, need)) return { text: 'met free by the week\'s event: every item on, nothing drawn', ok: true }; // D-0406: serves with nobody home too
  if (b.jobs.length && !b.jobs.some(j => j.workers.some(w => !away.has(w)))) return { text: 'no worker home this week', ok: false };
  return { text: `serving${b.eff < 1 ? ` at ${Math.round(b.eff * 100)}%` : ''}${needServing(s, need) ? '' : ' (not last week)'}`, ok: true };
}

function NeedRow({ s, need, cs, send, tab }: { s: GameState; need: string; tab?: string } & Pick<ScreenProps, 'cs' | 'send'>) {
  const name = NEED_BUILDING[need as keyof typeof NEED_BUILDING], st = needState(s, need), free = needFree(s, need), drain = drainMult(s, need), served = s.base.buildings[name] ? servedItems(s, need, free) : [];
  const all = needItems(need), units = (DREADS as readonly string[]).includes(need) ? s.roster.thralls : s.roster.mercs;
  const open = findChoice(cs, 'open', c => c.screen === 'needs' && c.id === need);
  return (
    <tr className={tab === need ? 'sel' : ''}>
      <td><b>{NEED_ICON[need]} {need}</b></td>
      <td>{name}</td>
      <td><span className={`chip ${st.ok ? 'ok' : 'warn'}`}>{st.text}</span>{drain > 1 && !free && <span className="chip warn" title="D-0406 Need Drain">EVENT: draws ×{drain}</span>}
        {needNotes(s, need).map((x, k) => <div key={k} className="note small">{x}</div>)}</td>
      <td>
        {served.length ? served.map((i, k) => <span key={k} className="chip served">T{i.tier} {i.label}{i.goods.length ? `: ${i.goods.map(g => `${goodIcon(g)} ${r1(s.stock[g] ?? 0)}`).join(' / ')}` : ''}</span>) : <span className="note">nothing yet</span>}
        {all.length > served.length && <span className="note small" title={all.filter(i => !served.some(x => x.label === i.label && x.tier === i.tier)).map(i => `T${i.tier} ${i.label}`).join(', ')}> +{all.length - served.length} more on its card</span>}
      </td>
      <td className="num">{units.length ? r1(avg(units.map(m => m.needs[need] ?? 0))) : '–'}</td>
      <td>{open ? <button type="button" className="btn small" onClick={() => send(open)}>Access</button> : tab === need ? <span className="chip gold">open</span> : null}</td>
    </tr>
  );
}

function Access({ s, need, cs, send }: { s: GameState; need: string } & Pick<ScreenProps, 'cs' | 'send'>) {
  const goods = [...new Set(rationItems(s, need).flatMap(i => i.goods))]; // D-0451: before the building, the ration good
  const units: Merc[] = (DREADS as readonly string[]).includes(need) ? s.roster.thralls : s.roster.mercs;
  if (!goods.length) return <div className="box"><h3>{NEED_ICON[need]} {need}: access</h3><p className="note">Nothing served by goods yet.</p></div>;
  return (
    <div className="box">
      <h3>{NEED_ICON[need]} {need}: who gets which good</h3>
      <p className="note small">{SHORTAGE_RULE[0]!.toUpperCase() + SHORTAGE_RULE.slice(1)}.</p>
      <div className="scroll"><table className="tbl">
        <thead><tr><th>Who</th><th className="num">score</th>{goods.map(g => <th key={g}>{goodIcon(g)} {g} <span className="note">({r1(s.stock[g] ?? 0)})</span></th>)}</tr></thead>
        <tbody>{units.map(m => (
          <tr key={m.id}>
            <td><span className="row"><Face m={m} /> {m.name}</span></td>
            <td className="num">{r1(m.needs[need] ?? 0)}</td>
            {goods.map(g => {
              const c = findChoice(cs, 'access', x => x.unit === m.id && x.good === g), on = hasAccess(s, m.id, g); // D-0450: a floor-kept ration good reads on
              const locked = on ? accessLock(s, m.id, g) ?? undefined : undefined; // D-0450: the last good of a basic need stays on, greyed with why
              return <td key={g} title={locked}><input type="checkbox" checked={on} disabled={!c} title={locked} aria-label={`${g} for ${m.name}`} onChange={() => c && send(c)} />{locked ? <span className="lock" aria-label={locked}> 🔒</span> : null}</td>;
            })}
          </tr>
        ))}</tbody>
      </table></div>
      {units.some(m => goods.some(g => hasAccess(s, m.id, g) && accessLock(s, m.id, g))) && <p className="note small" data-testid="locknote">🔒 a merc's last good of a basic need cannot be switched off: Food, Drink, Hygiene, Clothing and Medicine always draw a ration (D-0450); Entertainment may be fully off.</p>}
    </div>
  );
}

function Scores({ s, units, list, word }: { s: GameState; units: Merc[]; list: readonly string[]; word: string }) {
  if (!units.length) return null;
  return (
    <div className="scroll"><table className="tbl">
      <thead><tr><th>Who</th><th className="num">{word}</th><th>Cap</th><th>Next level needs</th>{list.map(n => <th key={n} className="num">{NEED_ICON[n]} {n}</th>)}<th className="num">other</th></tr></thead>
      <tbody>{units.map(m => {
        const next = P.morale.forLevel[m.level + 1], needSum = list.reduce((a, n) => a + (m.needs[n] ?? 0), 0), other = m.morale - needSum;
        return (
          <tr key={m.id}>
            <td><span className="row"><Face m={m} /> {m.name} <span className="note">Lv {m.level}</span></span></td>
            <td className="num"><b>{r1(m.morale)}</b></td>
            <td className="num">Lv {m.moraleLevel}</td>
            <td className={`num${next != null && m.morale < next ? ' bad' : ''}`}>{next != null ? `${word} ${next}` : '–'}</td>
            {list.map(n => <td key={n} className="num">{m.needs[n] != null ? r1(m.needs[n]!) : '–'}</td>)}
            <td className="num note" title="traits, room relic, the Food penalty">{Math.abs(other) >= 0.05 ? `${other > 0 ? '+' : ''}${r1(other)}` : ''}</td>
          </tr>
        );
      })}</tbody>
    </table></div>
  );
}

export function Needs({ s, cs, send }: ScreenProps) {
  const tab = s.screen.id, ms = s.roster.mercs, cps = s.roster.thralls;
  const cap = ms.length ? Math.min(...ms.map(m => m.moraleLevel)) : 0;
  const dreads = cps.length > 0 || !!s.base.buildings['Captive Quarters'];
  const out = Object.entries(s.base.flows).filter(([g, f]) => (s.stock[g] ?? 0) < 0.05 && f.used > 0).map(([g]) => g);
  const lacking = [...NEEDS, ...(dreads ? DREADS : [])].filter(n => !needState(s, n).ok && s.base.buildings[NEED_BUILDING[n]]);
  return (
    <section className="screen">
      <ScreenHead title="Needs" crumb={`Base › Needs${tab ? ` › ${tab}` : ''}`} cs={cs} send={send} />
      <div className="two">
        <div className="box">
          <div className="kv"><span>Morale (average)</span><span className="mono">{r1(avg(ms.map(m => m.morale)))}</span></div>
          <div className="kv"><span>Level cap (lowest)</span><span className="mono">Lv {cap}</span></div>
          <div className="kv"><span>Next cap (Lv {cap + 1})</span><span className="mono">Morale {P.morale.forLevel[cap + 1] ?? '–'}</span></div>
        </div>
        <div className="box">
          {cps.length ? <>
            <div className="kv"><span>Terror (average)</span><span className="mono">{r1(avg(cps.map(m => m.morale)))}</span></div>
            <div className="kv"><span>Dreads</span><span>{DREADS.join(' · ')}</span></div>
          </> : <p className="note">No thralls: Terror and the dreads start with the first one kept.</p>}
        </div>
      </div>
      {(out.length > 0 || lacking.length > 0) && (
        <div className="alert">{[...lacking.map(n => `${n}: ${needState(s, n).text}`), ...(out.length ? [`out of ${out.join(', ')} (used last week)`] : [])].join(' · ')}</div>
      )}
      <div className="scroll"><table className="tbl">
        <thead><tr><th>Need</th><th>Core building</th><th>This week</th><th>Tiers served (goods in stock)</th><th className="num">score</th><th /></tr></thead>
        <tbody>
          {NEEDS.map(n => <NeedRow key={n} s={s} need={n} cs={cs} send={send} tab={tab} />)}
          {dreads && DREADS.map(n => <NeedRow key={n} s={s} need={n} cs={cs} send={send} tab={tab} />)}
        </tbody>
      </table></div>
      {tab && <Access s={s} need={tab} cs={cs} send={send} />}
      <h3>Last week, per merc</h3>
      <Scores s={s} units={ms} list={NEEDS} word="Morale" />
      {cps.length > 0 && <><h3>Per thrall</h3><Scores s={s} units={cps} list={DREADS} word="Terror" /></>}
      <Rest cs={cs} send={send} handled={['open', 'access']} />
    </section>
  );
}
