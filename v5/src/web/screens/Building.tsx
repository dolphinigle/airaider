// Building card (D-0303, D-0307, D-0308, D-0317, D-0320; the mock's S.building): the four tier images with the current one
// marked; what it does, efficiency and last week's output; its Jobs (assign / remove); the production checklist; toggles; the
// relic slot; the War Room's targeting; a theme (AI on); the upgrade tree in tier columns (Buy); its Prestige entries (Disable).

import { useState } from 'react';
import type { GameState } from '../../engine/types';
import { BUILDINGS, JOBS } from '../../engine/data';
import { NEED_OF, P, PIT, YARD, activeNodes, activeTier, captiveLesson, costText, nodeState, penCap, pitOutput, pitStudents, treeOf, unlockedGoods } from '../../engine/index';
import { nodeCost } from '../../engine/base/tree';
import { SKILL_ICON, byId, findChoice, goodIcon, r1 } from '../look';
import { ChoiceBtn, Face } from '../ui';
import { ScreenHead } from './common';
import { JobCard } from './Jobs';
import { BuildingPic, ChoiceSelect, RelicSlot, Rest } from './parts';
import type { ScreenProps } from './props';

/** D-0428: the Captives' Yard's pens (the door to the Pens screen) and the Training Pit's captive lessons (set, switch, stop). */
function CaptiveBox({ s, name, cs, send }: { s: GameState; name: string } & Pick<ScreenProps, 'cs' | 'send'>) {
  const pens = byId(cs, 'pens');
  if (name === YARD) return (
    <div className="box">
      <h3>Pens</h3>
      <p>{s.roster.pens.length}/{penCap(s)} captives (+{P.captives.pensPerTier} pens a tier). Captives cost nothing and never work: train, sell, fill a Captive buyer or upgrade them to thralls.</p>
      <ChoiceBtn c={pens} send={send} kind="small go">🔒 Open the Pens</ChoiceBtn>
    </div>
  );
  if (name !== PIT) return null;
  const seated = pitStudents(s), train = cs.filter(c => c.cmd.t === 'pitLesson' && c.cmd.skill), xp = Math.round(pitOutput(s) * P.captives.xpPerWp);
  return (
    <div className="box">
      <h3>Captive lessons</h3>
      <p className="note">{seated.length}/{P.captives.pitSeats} seats · the Trainer's {r1(pitOutput(s))} WP = {xp} skill XP a week for each captive in a lesson ({P.captives.xpPerWp} XP a WP). Skill XP only: a captive has no level.</p>
      {seated.map(c => {
        const l = captiveLesson(s, c), stop = findChoice(cs, 'pitLesson', x => x.unit === c.id && x.skill === null);
        return <div key={c.id} className="jslot"><Face m={c} /><div><b>{c.name}</b><span className="lvl">{SKILL_ICON[c.pitSkill!] ?? ''} {c.pitSkill} {c.skills[c.pitSkill!]?.level} · {l.why ? `paused: ${l.why}` : `+${l.xp} XP a week`}</span></div><ChoiceBtn c={stop} send={send} kind="small">Stop</ChoiceBtn></div>;
      })}
      <ChoiceSelect list={train} send={send} label="Train a captive" placeholder="+ Train a captive's skill…" render={c => c.label.replace(/ at the Training Pit/, '')} />
      {!s.roster.pens.length && <p className="note small">No captives in the pens{s.base.buildings[YARD] ? '' : ` (build the ${YARD})`}.</p>}
    </div>
  );
}

const KIND_SUB: Record<string, string> = { eff: 'effectiveness', tier: 'building tier', slot: 'worker slot', room: 'one more', yield: 'yield', toggle: 'toggle', special: 'special', relic: 'relic slot' };

function Tree({ s, name, cs, send }: { s: GameState; name: string } & Pick<ScreenProps, 'cs' | 'send'>) {
  const b = s.base.buildings[name]!, act = activeNodes(s, b), tree = treeOf(name);
  const label = (id: string): string => (id === 'b' ? name : tree.find(n => n.id === id)?.label ?? id);
  return (
    <div className="box">
      <div className="row spread"><h3>Upgrade tree</h3><span className="note small">the same tree Research opens (D-0307) · ◆ Prestige + materials + gold</span></div>
      <div className="utree"><div className="ucols">
        {[1, 2, 3, 4].map(t => (
          <div key={t} className="ucol">
            <span className="uh">Tier {t}{t === b.tier ? ' · now' : ''}</span>
            {t === 1 && <div className="unode owned"><b>{name}</b><small>built</small></div>}
            {tree.filter(n => n.tier === t).map(n => {
              const st = nodeState(s, b, n, act), buy = findChoice(cs, 'buy', c => c.building === name && c.node === n.id);
              const shownCost = st.blocked === 'maxed' ? nodeCost(name, n, Math.max(0, st.copies - 1)) : st.cost;
              const on = act[n.id] ?? 0, dark = on < st.copies;
              const owned = st.copies > 0 && (n.max === 1 || st.blocked === 'maxed');
              const cls = dark ? 'owned off' : owned ? 'owned' : buy ? 'avail' : st.copies ? 'owned part' : 'locked';
              const what = n.good && n.good !== n.label ? `${goodIcon(n.good)} ${n.good}` : n.consumes ? `uses ${n.consumes.join(' or ')}` : KIND_SUB[n.kind] ?? n.kind;
              const count = n.max === 1 ? (st.copies ? (dark ? 'dark' : '✓ owned') : '') : `${st.copies}${n.max != null ? ` / ${n.max}` : ''}${dark ? ` (${on} on)` : ''}`;
              return (
                <button key={n.id} type="button" className={`unode ${cls}${n.kind === 'tier' ? ' tiernode' : ''}${n.max !== 1 ? ' repeat' : ''}`} disabled={!buy}
                  title={buy ? buy.label : st.blocked ?? ''} onClick={() => buy && send(buy)}>
                  <b>{n.label}</b>
                  <small>{what}{count ? ` · ${count}` : ''}</small>
                  <span className="cost">{st.blocked === 'maxed' ? 'Cost: ' : buy ? 'Buy: ' : 'Next: '}{costText(shownCost, s)}</span>
                  {st.blocked && st.blocked !== 'maxed' && <i>{st.blocked}</i>}
                  {n.parent !== 'b' && <i>↳ {label(n.parent)}</i>}
                </button>
              );
            })}
          </div>
        ))}
      </div></div>
      <div className="legend"><span>green: owned</span><span>gold: buy now (click)</span><span>dashed: not yet (reason shown)</span><span>▲ tier step</span><span>stacked: repeatable</span></div>
    </div>
  );
}

// The theme command carries free text, so it is outside choices() by design (index.ts OUTSIDE_CHOICES); the base module checks it.
function Theme({ s, name, send }: { s: GameState; name: string; send: ScreenProps['send'] }) {
  const b = s.base.buildings[name]!, [text, setText] = useState('');
  return (
    <div className="box">
      <h3>Theme</h3>
      {b.theme && <p><b>{b.theme.title}</b> · "{b.theme.text}"{b.theme.flavor ? <span className="flav"> {b.theme.flavor}</span> : null}{b.theme.traits.length ? <span className="note"> · wants {b.theme.traits.join(', ')}</span> : null}</p>}
      <p className="note small">The AI names the Job and picks what its relic slot and workers want; the skill, slots and output never change (D-0303).</p>
      <form className="row" onSubmit={e => { e.preventDefault(); if (text.trim()) { send({ id: 'theme', label: 'Set theme', cmd: { t: 'theme', building: name, text: text.trim() } }); setText(''); } }}>
        <input className="txt" value={text} maxLength={200} placeholder="a smoky dwarven forge…" aria-label="Theme" onChange={e => setText(e.target.value)} />
        <button type="submit" className="btn small" disabled={!text.trim()}>Set theme</button>
      </form>
    </div>
  );
}

// D-0324: a make-until target takes any number, so it is outside choices() like the theme (index.ts OUTSIDE_CHOICES); the base
// module checks it. Text parity: the CLI's `target <building> <good> <n|off>` and the listed mk<n> / mk<n>x choices.
function TargetBox({ name, good, cur, cs, send }: { name: string; good: string; cur: number | undefined } & Pick<ScreenProps, 'cs' | 'send'>) {
  const [n, setN] = useState('');
  const up = findChoice(cs, 'makeUntil', x => x.good === good && x.n != null);
  const set = (v: number | null): void => send({ id: 'makeUntil', label: v == null ? `Clear the ${good} target` : `Make ${good} until ${v}`, cmd: { t: 'makeUntil', building: name, good, n: v } });
  return (
    <form className="row" onSubmit={e => { e.preventDefault(); const v = Number(n); if (n.trim() && Number.isFinite(v) && v >= 0) { set(v); setN(''); } }}>
      <input className="txt num" style={{ width: '5em' }} inputMode="numeric" value={n} placeholder={cur != null ? String(cur) : 'until…'} aria-label={`Make ${good} until`} onChange={e => setN(e.target.value)} />
      <button type="submit" className="btn small" disabled={!n.trim()}>Set</button>
      {up && <ChoiceBtn c={up} send={send} kind="small" title={up.label}>{`→ ${(up.cmd as { n: number }).n}`}</ChoiceBtn>}
      {cur != null && <button type="button" className="btn small" onClick={() => set(null)}>Clear</button>}
    </form>
  );
}

export function Building({ s, cs, send, aiOn }: ScreenProps) {
  const name = s.screen.id ?? '', b = s.base.buildings[name], def = BUILDINGS[name];
  if (!b || !def) return <section className="screen"><ScreenHead title={name || 'Building'} cs={cs} send={send} /><p className="note">Not built.</p></section>;
  const tierNow = activeTier(activeNodes(s, b));
  const ticks = cs.filter(c => c.cmd.t === 'tick'), toggles = cs.filter(c => c.cmd.t === 'toggle'), target = cs.filter(c => c.group === 'target');
  const goods = unlockedGoods(s, b);
  const entries = s.base.prestige.entries.filter(e => e.building === name);
  const does = def.base.text || (def.category === 'Prestige' ? "Its Job's work adds Prestige held each week." : NEED_OF[name] ? `Serves ${NEED_OF[name]}.` : '');
  return (
    <section className="screen">
      <ScreenHead title={b.theme?.title && b.theme.title !== JOBS[name]?.[0]?.name ? `${name}: ${b.theme.title}` : name} crumb={`Base › ${def.category}`} cs={cs} send={send} />
      <div className="tierstrip">
        {[1, 2, 3, 4].map(t => (
          <div key={t} className={t === b.tier ? 'cur' : t > b.tier ? 'lock' : ''}>
            <BuildingPic name={name} tier={t} />
            <span>Tier {t}{t === b.tier ? ` · now${tierNow < b.tier ? ` (runs at T${tierNow})` : ''}` : ''}</span>
          </div>
        ))}
      </div>
      <div className="bcols">
        <div className="bcol">
          <div className="box">
            <h3>{def.category} · tier {b.tier}</h3>
            {does && <p>{does}</p>}
            <div className="kv"><span>Efficiency</span><span className={`mono${b.eff < 1 ? ' bad' : ''}`}>{Math.round(b.eff * 100)}%{b.eff < 1 ? ' (Prestige short or disabled)' : ''}</span></div>
            <div className="kv"><span>Output last week</span><span className="mono">{r1(s.base.output[name] ?? 0)} WP</span></div>
            {b.rooms.length > 0 && <div className="kv"><span>{name === 'Dormitory' ? 'Rooms' : 'Cells'}</span><span>{b.rooms.filter(r => r.occupant).length} of {b.rooms.length} taken (the grid opens from the base)</span></div>}
          </div>
          {entries.length > 0 && (
            <div className="box">
              <h3>Prestige in use here</h3>
              <ul className="inuse">{entries.map(e => {
                const c = findChoice(cs, e.disabled ? 'enable' : 'disable', x => x.entry === e.id);
                return (
                  <li key={e.id} className="short">
                    <span>{e.label.replace(`${name}: `, '')}</span><span className="c">◆{e.cost}</span>
                    <span className={`e${!e.disabled && e.eff < 1 ? ' low' : ''}`}>{e.disabled ? 'off' : `${Math.round(e.eff * 100)}%`}</span>
                    <ChoiceBtn c={c} send={send} kind="small tg" why={e.disabled ? `Needs ◆${e.cost} free` : ''}>{e.disabled ? 'Enable' : 'Disable'}</ChoiceBtn>
                  </li>
                );
              })}</ul>
              <p className="note small">Disable: it stays built, goes dark and frees its Prestige; nothing refunds (D-0307).</p>
            </div>
          )}
        </div>
        <div className="bcol">
          {b.jobs.length ? b.jobs.map((_, k) => <JobCard key={k} s={s} b={b} k={k} cs={cs} send={send} />) : <p className="note box">No Job: it runs on its effectiveness alone.</p>}
          {ticks.length > 0 && goods.length > 0 && (
            <div className="box">
              <h3>Production checklist</h3>
              <div className="checks">{goods.map(g => {
                const c = findChoice(cs, 'tick', x => x.good === g), on = b.ticks.includes(g);
                return (
                  <div key={g} className="row">
                    <label className="toggle"><input type="checkbox" checked={on} disabled={!c} onChange={() => c && send(c)} /> {goodIcon(g)} {g} <span className="chip">stock {r1(s.stock[g] ?? 0)}{b.targets?.[g] != null ? ` / ${b.targets[g]}` : ''}</span></label>
                    {on && <TargetBox name={name} good={g} cur={b.targets?.[g]} cs={cs} send={send} />}
                  </div>
                );
              })}</div>
              <p className="note small">Makes the lowest-stock ticked good below its target until the week's work is spent; a good with no target is made as stock allows (D-0324).</p>
            </div>
          )}
          {toggles.length > 0 && (
            <div className="box">
              <h3>Toggles</h3>
              <div className="checks">{toggles.map(c => {
                const cmd = c.cmd as { toggle: string; on: boolean }, n = treeOf(name).find(x => x.id === cmd.toggle);
                return <label key={c.id} className="toggle"><input type="checkbox" checked={!cmd.on} onChange={() => send(c)} /> {n?.label ?? cmd.toggle}{n?.consumes && n.consumes.join() !== n.label.toLowerCase() ? <span className="note"> · uses {n.consumes.join(' or ')}</span> : null}</label>;
              })}</div>
            </div>
          )}
          {target.length > 0 && (
            <div className="box">
              <h3>Next week's board: target</h3>
              {target.map(c => {
                const cmd = c.cmd as { t: string; on?: boolean; good?: string | null };
                return cmd.t === 'target'
                  ? <label key={c.id} className="toggle"><input type="checkbox" checked={!cmd.on} onChange={() => send(c)} /> {c.label.replace(/^(Untick|Tick) /, '').replace(/ for next week's board.*$/, '')}</label>
                  : <button key={c.id} type="button" className="btn small" onClick={() => send(c)}>{c.label}</button>;
              })}
            </div>
          )}
          {!b.rooms.length && (
            <div className="box">
              <h3>Relic slot</h3>
              <RelicSlot s={s} cs={cs} send={send} slot={{ kind: 'building', building: name }} />
            </div>
          )}
          <CaptiveBox s={s} name={name} cs={cs} send={send} />
          {aiOn && name !== 'Dormitory' ? <Theme s={s} name={name} send={send} /> : null}
        </div>
      </div>
      <Tree s={s} name={name} cs={cs} send={send} />
      <Rest cs={cs} send={send} handled={['buy', 'toggle', 'tick', 'assign', 'unassign', 'placeRelic', 'unplaceRelic', 'disable', 'enable', 'target', 'targetGood', 'makeUntil', 'pitLesson']} />
    </section>
  );
}
