// D-1179 (D-1103 points 700-704), D-1182 (point 722: "do amke the relic ui gameified and good to use"), D-1236 to D-1238 (the relic
// rework; point 994: "minimize texts, like the [EPIC] text is probably unnecessary, instead of 4* just have four <> symbols"): the Relic
// menu as a game screen. Top, the company: every unit that can hold a relic (the mercs, the thralls from the Reliquary's tier 2) as a
// portrait with its relic socket under the face: the relic it holds in small (its picture in its rarity ring, star symbols, its mod
// chips, lit where they land on it), an hourglass "wk N" while it waits for next week. Below, the shelf: every relic as a tile (its
// picture in its rarity ring, star symbols, the Value as coins, three slots: a mod chip each or an empty socket; the tile's border and
// glow its rarity colour, never the word). Picking a unit (its listed rpu choice) sorts the shelf by relicsFor and lights the chips that
// land (relicFor's lands), dims the rest; Give / Swap in on the tile (rgv). Dragging a tile onto a socket gives it (the listed rpu then
// rgv choices, and back); while a tile is dragged every socket writes how many of its mods would land. With no unit picked a tile
// carries Sell (rsl). Beside the shelf, two floating panels: the orbs tray (every reroll and exalt orb stack; drag one onto a relic or
// press it then a relic: { t: 'useItem', key, relic } where itemTargets allows, every other relic dimmed with orbBlock's reason written
// on it; the slots spin to the new mods) and the hunt on the pressed relic (a skill, a lowest star, the reroll orbs it can spend,
// Hunt: { t: 'hunt' }; the result revealed). Every number is the engine's; none is hover-only.

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { Command, GameEvent, GameState, Merc, Relic, RelicMod, Ticket } from '../../engine/types';
import { ALL_SKILLS, HALF_STARS, type SkillName } from '../../engine/data';
import { choices, relicHolders, relicOf, thrallRelicsOpen, trainedLevel } from '../../engine/index';
import { RELIC_MOD } from '../../engine/data/relicMods';
import { bestFit, huntHit, huntPossible, modFits, relicPower, relicTier, relicFor, relicMenuState, relicsFor, reliquaryE, swapNet, type RelicFor } from '../../engine/roster/relics';
import { huntOrbs, inventoryView, isOrb, itemTargets, type InvRow, type UseTarget } from '../../engine/inventory';
import { TypeIcon } from '../TypeIcon';
import { SkillIcon } from '../SkillIcon';
import { StarRow, starNum, starSyms } from '../icons';
import { ChoiceBtn, Face } from '../ui';
import { byId } from '../look';
import { Chip, Modal, PortraitCard, ScreenHead, tip } from '../kit';
import { Coins, ModSlots, RelicArt, glowClass, relicRc } from '../RelicBits';
import { unitOf } from './parts';
import { sfx } from '../sound';
import type { ScreenProps } from './props';
import type { Choice } from '../../engine/types';
import './relics.css';

type Send = ScreenProps['send'];
type Sort = 'best' | 'star' | 'value';
type Hunted = Extract<GameEvent, { t: 'hunted' }>;
const idn = (id: string): string => id.replace(/^\D+/, '');
const num = (cs: Choice[], prefix: string, id: string): Choice | undefined => cs.find(c => c.id === `${prefix}${idn(id)}`);
const landCount = (f: RelicFor | null): number => (f ? f.lands.filter(Boolean).length : 0);

/** What a drag or a press is over: a unit's socket (a relic drop) or a relic (an orb drop). */
function dropAt(x: number, y: number, attr: 'rdrop' | 'odrop'): string | null {
  for (const e of document.elementsFromPoint(x, y) as HTMLElement[]) {
    const el = e.closest<HTMLElement>(`[data-${attr}]`);
    if (el) return el.dataset[attr === 'rdrop' ? 'u' : 'relic'] ?? null;
    if (e.closest('.k-layer')) break;
  }
  return null;
}
/** A drag in flight: a relic tile (onto a socket) or an orb (onto a relic). */
type Drag = { kind: 'relic'; id: string; over: string | null } | { kind: 'orb'; key: string; over: string | null };
/** An orb's state on one relic while it is armed or dragged: works there, or why not. */
type OrbOn = { ok: boolean; why: string | null } | null;
/** A relic's slots just changed (an orb, the hunt): the old chips fly out, the new spin in. */
interface Spin { relic: string; old: RelicMod[]; n: number }

/** The orb's look: a glowing sphere, a reroll's swirl or an exalt's spark; its star under it. */
function OrbBall({ row, big }: { row: InvRow; big?: boolean }) {
  const reroll = row.item.kind === 'reroll';
  return <span className={`rl-ball ${reroll ? 'reroll' : 'exalt'} rc-${row.color}${big ? ' big' : ''}`} aria-hidden="true"><span className="rl-ballgl">{reroll ? '🔄' : '✨'}</span></span>;
}

/** The slots, with the old chips flying out over them while a spin plays. */
function Slots({ r, e, lands, spin, small }: { r: Relic; e: number; lands?: readonly boolean[] | null; spin: Spin | null; small?: boolean }) {
  const on = spin?.relic === r.id ? spin : null;
  return (
    <div className={`rl-slotwrap${on ? ' spinning' : ''}`}>
      {on && <span className="rl-old" aria-hidden="true"><ModSlots mods={on.old} e={e} small={small} /></span>}
      <ModSlots mods={r.mods} e={e} lands={lands} small={small} spin={on?.n} />
      {on && <span className="rl-burst" key={on.n} aria-hidden="true" />}
    </div>
  );
}

/** D-1103 point 1009: the fit dots, one a mod: filled where it works for the unit. */
const Dots = ({ f, n }: { f: RelicFor; n: number }) => {
  const k = landCount(f);
  return <span className="rl-dots" aria-label={`${k} of ${n} mods work`}>{'●'.repeat(k)}<i>{'●'.repeat(Math.max(0, n - k))}</i></span>;
};
/** The gain badge: the relic's power on the unit over what it holds now (relicPower: the stars of the mods that work). */
const Gain = ({ g, holds }: { g: number; holds?: boolean }) =>
  <b className={`rl-gain${holds ? ' holds' : g > 0 ? ' up' : g < 0 ? ' dn' : ''}`} data-testid="relic-gain-n">{holds ? '✓' : `${g > 0 ? '+' : ''}${Math.round(g * 10) / 10}`}</b>;

/**
 * D-1103 point 1009, Who gains: one unit the picked relic helps (any of its mods works for it): its face, name, fit dots, the gain over
 * what it holds now, Give or Swap, and the relic's mods lit where they work for it (dimmed where they do nothing), with what it holds now.
 * A drop for a dragged relic too.
 */
function GainRow({ s, u, r, e, pop, by, onGive, onTake }: { s: GameState; u: Merc; r: Relic; e: number; pop: boolean; by: SkillName | null; onGive: () => void; onTake: () => void }) {
  const f = relicFor(s, u, r), cur = relicOf(s, u.id), holds = r.holder === u.id;
  const g = relicPower(u, r) - (cur ? relicPower(u, cur) : 0);
  const net = swapNet(u, r, cur, e); // D-1103 point 1102: the net change, a skill as its level now + the change
  return (
    <div className={`rl-g${holds ? ' holds' : ''}${pop ? ' pop' : ''}`} data-testid="relic-gain" data-rdrop="unit" data-u={u.id}>
      <PortraitCard m={u} size="xs" level={false} name={false} tip={[u.name]} />
      <span className="rl-gwho"><b>{u.name}</b><span className="rl-gfit"><Dots f={f} n={r.mods.length} />
        {by && <span className={`rl-gby${trainedLevel(u, by) ? '' : ' none'}`} data-testid="relic-gain-by" {...tip([by, trainedLevel(u, by) ? `Lv ${trainedLevel(u, by)}, without a relic` : `${u.name} lacks it`])}><SkillIcon skill={by} />{trainedLevel(u, by) ? `Lv ${trainedLevel(u, by)}` : '–'}</span>}</span></span>
      <Gain g={g} holds={holds} />
      {holds ? <button type="button" className="btn small" data-testid="relic-take" onClick={onTake} {...tip(['Take off', `${r.name} goes back to the stock; it stops at once`])}>Take off</button> : <button type="button" className="btn small go" data-testid="relic-give" onClick={onGive}>{cur ? 'Swap' : 'Give'}</button>}
      <span className="rl-gline"><ModSlots mods={r.mods} e={e} lands={f.lands} small row />
        {cur && !holds && <span className="rl-gnow" {...tip(['Holds now', cur.name])}>now <RelicArt r={cur} className="sm" /><StarRow n={cur.star} size="xs" tip={false} /></span>}</span>
      {!holds && <span className="rl-gnet" data-testid="relic-net" {...tip([cur ? `Net change, ${cur.name} off` : 'What it gives', 'a skill: its level now + the change'])}>{cur ? 'change: ' : 'gives: '}{net.parts.length ? net.parts.map((x, i) => <span key={x.label} className={x.d < 0 ? 'dn' : 'up'}>{i ? ', ' : ''}{x.text}</span>) : 'no change'}</span>}
    </div>
  );
}

/** D-1103 point 1009: a unit in the company list (no relic picked): its face, name and the relic it holds (its mods lit where they work), or an
 *  empty socket; a press picks it (the shelf sorts for it). A drop for a dragged relic. */
function CompanyRow({ s, u, e, picked, pop, works, onPick, children }: { s: GameState; u: Merc; e: number; picked: boolean; pop: boolean; works: number | null; onPick: () => void; children?: ReactNode }) {
  const r = relicOf(s, u.id), f = r ? relicFor(s, u, r) : null;
  return (
    <div className={`rl-c${picked ? ' on' : ''}${pop ? ' pop' : ''}${r ? '' : ' empty'}`} data-testid="relic-unit-slot" data-rdrop="unit" data-u={u.id}>
      <button type="button" className="rl-cbtn" data-testid="relic-unit" aria-pressed={picked} onClick={onPick} {...tip([u.name, picked ? 'press again for every unit' : 'sort the relics for this unit'])}>
        <PortraitCard m={u} size="xs" level={false} name={false} tip={[]} /><b className="rl-cname">{u.name}</b>
      </button>
      {r && f ? <span className={`rl-csock ${relicRc(r)}`} data-testid="relic-socket" data-relic={r.id} {...tip([r.name, f.effect || 'nothing on it works for this unit'])}>
        <RelicArt r={r} className="sm" /><StarRow n={r.star} size="xs" tip={false} /><ModSlots mods={r.mods} e={e} lands={f.lands} small row />
        {works && <span className="rl-wait" data-testid="relic-works">⏳ wk {works}</span>}
      </span> : <span className="rl-csock none" data-testid="relic-socket"><span className="rl-sockhole" aria-hidden="true" />empty</span>}
      {children}
    </div>
  );
}

/** D-1103 point 1009: the picked relic's card: its face in full, who holds it, Sell and Take off, every orb that works on it (a press uses it,
 *  or drag one on), and the hunt. A drop for a dragged orb. */
function RelicCard({ s, r, e, orbs, orbTargets, spin, hunting, sell, onTake, send, onOrb, onHunt, onClose }: {
  s: GameState; r: Relic; e: number; orbs: InvRow[]; orbTargets: (key: string) => UseTarget | undefined; spin: Spin | null; hunting: boolean;
  sell?: Choice; onTake?: () => void; send: Send; onOrb: (key: string) => void; onHunt: () => void; onClose: () => void;
}) {
  const holder = r.holder ? unitOf(s, r.holder) : undefined, price = (sell?.preview as { gold?: number } | undefined)?.gold;
  const usable = orbs.filter(o => orbTargets(o.key)?.ok);
  return (
    <section className={`rl-card ${relicRc(r)}${glowClass(relicTier(r))}${spin?.relic === r.id ? ' spun' : ''}`} data-testid="relic-card" data-odrop="relic" data-relic={r.id}>
      <div className="rl-cardtop">
        <RelicArt r={r} className="rl-tart" />
        <div className="rl-tinfo"><b className="rl-name">{r.name}</b><StarRow n={r.star} size="md" tip={[starNum(r.star)]} /><Coins value={r.value} /></div>
        <button type="button" className="rl-x dark" aria-label="Close" onClick={onClose}>✕</button>
      </div>
      <Slots r={r} e={e} spin={spin} />
      {holder && <p className="rl-heldby" data-testid="relic-heldby"><Face m={holder} />{holder.name}</p>}
      <div className="rl-cardbtns">
        {usable.map(o => <button key={o.key} type="button" className="rl-orb sm" data-testid="relic-card-orb" onClick={() => onOrb(o.key)} {...tip([starSyms(o.name), starSyms(o.text)])}>
          <OrbBall row={o} /><StarRow n={o.star ?? 1} size="xs" tip={false} /><b className="rl-orbn">×{o.n}</b></button>)}
        <button type="button" className={`btn small${hunting ? ' on' : ''}`} data-testid="relic-hunt-open" onClick={onHunt}>🎯 Hunt</button>
        <span className="rl-sp" />
        {onTake && <button type="button" className="btn small" data-testid="relic-card-take" onClick={onTake}>Take off</button>}
        {sell && <ChoiceBtn c={sell} send={send} kind="small">Sell 🪙{price ?? ''}</ChoiceBtn>}
      </div>
    </section>
  );
}

/**
 * A relic on the shelf: its picture in its rarity ring, its name small, star symbols and coins, its three slots (lit and dimmed for the
 * picked unit), who holds it; armed with an orb: lit where it works, else dimmed with the reason. Draggable onto a socket; a press picks it
 * for the hunt (or, an orb armed, uses the orb on it). `children` are its buttons.
 */
function RelicTile({ s, r, e, f, sel, orbOn, spin, dragging, grab, onPress, children }: {
  s: GameState; r: Relic; e: number; f: RelicFor | null; sel: boolean; orbOn: OrbOn; spin: Spin | null; dragging: boolean;
  grab: (ev: ReactPointerEvent) => void; onPress: () => void; children?: ReactNode;
}) {
  const holder = r.holder ? unitOf(s, r.holder) : undefined;
  const cls = ['rl-tile', relicRc(r), glowClass(relicTier(r)).trim(), sel && 'sel', dragging && 'lifted', orbOn && (orbOn.ok ? 'orb-ok' : 'orb-no'), spin?.relic === r.id && 'spun'].filter(Boolean).join(' ');
  return (
    <article className={cls} data-testid="relic-offer" data-relic={r.id} data-odrop="relic" onPointerDown={grab} onClick={onPress}>
      <div className="rl-thead">
        <RelicArt r={r} className="rl-tart" />
        <div className="rl-tinfo">
          <b className="rl-name">{r.name}</b>
          <StarRow n={r.star} size="md" tip={[starNum(r.star)]} />
          <Coins value={r.value} />
        </div>
        {f && <b className={`rl-land${landCount(f) ? ' up' : ''}`} data-testid="relic-lands" {...tip(['Mods that land', `${landCount(f)} of ${r.mods.length}`])}>✓{landCount(f)}</b>}
      </div>
      <Slots r={r} e={e} lands={f ? f.lands : null} spin={spin} />
      {holder && <p className="rl-heldby" data-testid="relic-heldby"><Face m={holder} />{holder.name}{f?.works ? ` · ⏳ wk ${f.works}` : ''}</p>}
      {orbOn && !orbOn.ok && <p className="rl-orbwhy" data-testid="relic-orb-why">✖ {orbOn.why}</p>}
      {children && <div className="rl-btns" onPointerDown={ev => ev.stopPropagation()} onClick={ev => ev.stopPropagation()}>{children}</div>}
    </article>
  );
}

/** A relic Unknown: only its star and its Value, and Reveal. */
function UnknownTile({ t, c, send }: { t: Ticket; c?: Choice; send: Send }) {
  return (
    <article className="rl-tile unknown" data-testid="relic-ticket">
      <div className="rl-thead">
        <span className="rr rl-tart rl-qball"><TypeIcon className="rr-pic ghost" /><span className="rl-qmark">?</span></span>
        <div className="rl-tinfo"><StarRow n={t.star} size="md" tip={[starNum(t.star)]} />{t.value != null && <Coins value={t.value} />}</div>
      </div>
      <div className="rl-btns"><ChoiceBtn c={c} send={send} kind="small go" why="Not listed now">Reveal</ChoiceBtn></div>
    </article>
  );
}

/** The orbs tray: every orb stack as a glowing ball (its star, ×count); press to arm, drag onto a relic. */
function OrbTray({ rows, armed, onArm, grab }: { rows: InvRow[]; armed: string | null; onArm: (key: string) => void; grab: (key: string) => (ev: ReactPointerEvent) => void }) {
  return (
    <section className="rl-panel rl-orbs" data-testid="relic-orbs">
      <h4 className="rl-ph"><span aria-hidden="true">🔮</span> Orbs</h4>
      {rows.length ? <div className="rl-orbrow">
        {rows.map(r => (
          <button key={r.key} type="button" className={`rl-orb${armed === r.key ? ' armed' : ''}`} data-testid="relic-orb" data-key={r.key} data-kind={r.item.kind}
            aria-pressed={armed === r.key} onPointerDown={grab(r.key)} onClick={() => onArm(r.key)} {...tip([starSyms(r.name), starSyms(r.text)])}>
            <OrbBall row={r} />
            <StarRow n={r.star ?? 1} size="xs" tip={false} />
            <b className="rl-orbn">×{r.n}</b>
          </button>
        ))}
      </div> : <p className="note">No orbs yet: quests and the Prestige ladder drop them.</p>}
      <p className="rl-legend"><span>🔄 new mods</span><span>✨ +1 mod</span><span>drag onto a relic</span></p>
    </section>
  );
}

/**
 * The hunt on the pressed relic: a skill (the picked unit's first), a lowest star, the reroll orbs it can spend, Hunt; the result
 * revealed. `listed`: the hunt choices the engine lists on the relic (its rh choices); a skill or star it does not list is dimmed.
 */
function HuntPanel({ s, r, e, unit, listed, res, onHunt, onClose }: {
  s: GameState; r: Relic; e: number; unit: Merc | null; listed: Choice[]; res: Hunted | null; onHunt: (c: Choice) => void; onClose: () => void;
}) {
  const hunts = listed.flatMap(c => (c.cmd.t === 'hunt' ? [{ c, skill: c.cmd.mod.replace(/^skill:/, ''), star: c.cmd.star }] : []));
  const open = new Set(hunts.map(h => h.skill)), own = unit ? ALL_SKILLS.filter(k => unit.skills[k]) : [];
  const skills = [...own, ...ALL_SKILLS.filter(k => !own.includes(k))];
  const [skill, setSkill] = useState<SkillName>(skills.find(k => open.has(k)) ?? own[0] ?? skills[0]!);
  // D-1237 ("pick a skill mod and a lowest star"): every star up to the relic's own where the mod can land; the engine's listed star first
  const stars = HALF_STARS.filter(x => x <= r.star + 1e-9 && huntPossible(r, `skill:${skill}`, x));
  const listedAt = hunts.find(h => h.skill === skill)?.star;
  const [star, setStar] = useState<number | null>(null), at = star != null && stars.includes(star as never) ? star : listedAt ?? stars.at(-1) ?? r.star;
  const orbs = huntOrbs(s, r), n = orbs.reduce((a, k) => a + k.n, 0), holder = r.holder ? unitOf(s, r.holder) : undefined;
  const pick: Choice | undefined = hunts.find(h => h.skill === skill && h.star === at)?.c
    ?? (open.has(skill) && n && stars.includes(at as never) && !huntHit(r, `skill:${skill}`, at) ? { id: 'rh', label: `Hunt ${skill}`, group: 'relics', cmd: { t: 'hunt', relic: r.id, mod: `skill:${skill}`, star: at } } as Choice : undefined);
  const why = pick ? null : !n ? 'no reroll orb reaches it' : huntHit(r, `skill:${skill}`, at) ? 'it has it already'
    : holder && !holder.skills[skill] ? `${holder.name} lacks it` : !huntPossible(r, `skill:${skill}`, at) ? 'it can\'t roll that' : 'not now';
  const mine = res && res.relic === r.id ? res : null;
  return (
    <section className={`rl-panel rl-hunt ${relicRc(r)}`} data-testid="relic-hunt">
      <h4 className="rl-ph"><span aria-hidden="true">🎯</span> Hunt<button type="button" className="rl-x" aria-label="Close" onClick={onClose}>✕</button></h4>
      <div className="rl-hrelic"><RelicArt r={r} className="sm" /><b>{r.name}</b><StarRow n={r.star} size="xs" tip={false} /></div>
      <div className="rl-hskills" role="group" aria-label="Skill">
        {skills.map(k => (
          <button key={k} type="button" className={`rl-hsk${k === skill ? ' on' : ''}${own.includes(k) ? ' own' : ''}${open.has(k) ? '' : ' shut'}`} data-testid="hunt-skill" data-skill={k}
            aria-pressed={k === skill} onClick={() => setSkill(k)} {...tip([k, own.includes(k) ? `${unit!.name} holds it` : null, open.has(k) ? null : 'no hunt for it now'])}><SkillIcon skill={k} /></button>
        ))}
      </div>
      <div className="rl-hpick"><SkillIcon skill={skill} /><b>{skill}</b>
        <span className="rl-hstars" role="group" aria-label="Lowest star">
          {(stars.length ? stars : [at]).map(x => <button key={x} type="button" className={`rl-hst${x === at ? ' on' : ''}`} data-testid="hunt-star" aria-pressed={x === at} disabled={!stars.includes(x as never)} onClick={() => setStar(x)} {...tip([`${starNum(x)} or more`])}><StarRow n={x} size="xs" tip={false} />+</button>)}
        </span>
      </div>
      <div className="rl-horbs" data-testid="hunt-orbs">
        {orbs.length ? orbs.map(k => <span key={`${k.kind}${k.star}`} className="rl-horb"><span className="rl-ball reroll rc-grey sm" aria-hidden="true"><span className="rl-ballgl">🔄</span></span><StarRow n={k.star ?? 1} size="xs" tip={false} /><b>×{k.n}</b></span>)
          : <span className="note">🔄 ×0</span>}
      </div>
      <button type="button" className="btn go rl-hgo" data-testid="hunt-go" disabled={!pick} onClick={() => pick && onHunt(pick)}>🎯 Hunt{n ? ` · up to ${n} 🔄` : ''}</button>
      {why && <p className="rl-orbwhy" data-testid="hunt-why">{why}</p>}
      {mine && <div className={`rl-hres ${mine.hit ? 'hit' : 'miss'}`} key={`${mine.spent}${mine.hit}${mine.mod}`} data-testid="hunt-result">
        <span className="rl-hresgl" aria-hidden="true">{mine.hit ? '🎯' : '💨'}</span>
        <b>{mine.hit ? 'Got it!' : 'Missed'}</b>
        <span className="rl-hresn">🔄 −{mine.spent}</span>
      </div>}
      {e > 1.001 && <p className="rl-legend"><span>✨ Reliquary ×{e.toFixed(2)}</span></p>}
    </section>
  );
}

/** D-1103 point 1009: the Best fit list: every move (a face, ← the relic, its mods lit, the gain), a 📌 a unit to keep it out; Accept sends them. */
function BestFit({ s, e, pins, onPin, onAccept, onClose }: { s: GameState; e: number; pins: string[]; onPin: (u: string) => void; onAccept: () => void; onClose: () => void }) {
  const moves = bestFit(s, pins), pinned = pins.map(id => unitOf(s, id)).filter((u): u is Merc => !!u);
  return (
    <Modal open onClose={onClose} title="Best fit" icon="✨" testid="relic-bestfit">
      <div className="rl-bf">
        <div className="rl-bfl">{moves.length ? moves.map(m => (
          <div key={m.unit.id} className="rl-bfm" data-testid="relic-bestfit-move">
            <PortraitCard m={m.unit} size="xs" level={false} name={false} tip={[m.unit.name]} />
            <b className="rl-bfn">{m.unit.name}</b>
            <span className="rl-bfr">← <RelicArt r={m.relic} className="sm" /><StarRow n={m.relic.star} size="xs" tip={false} /><ModSlots mods={m.relic.mods} e={e} lands={m.relic.mods.map(x => modFits(m.unit, x))} small row /></span>
            <Gain g={m.gain} />
            <button type="button" className="rl-pin" data-testid="relic-pin" aria-label={`Keep ${m.unit.name} out`} onClick={() => onPin(m.unit.id)} {...tip(['Pin', `keep ${m.unit.name}'s relic as it is`])}>📌</button>
          </div>
        )) : <p className="note">Every unit holds its best fit.</p>}</div>
        {pinned.length > 0 && <p className="rl-bfpins" data-testid="relic-pins">📌 {pinned.map(u => <button key={u.id} type="button" className="rl-fchip" onClick={() => onPin(u.id)}>{u.name} ✕</button>)}</p>}
        <div className="rl-bfbtns"><button type="button" className="btn go" data-testid="relic-bestfit-go" disabled={!moves.length} onClick={onAccept}>✨ Accept {moves.length}</button><button type="button" className="btn" onClick={onClose}>Close</button></div>
      </div>
    </Modal>
  );
}

export function Relics({ s, cs, send, act, toast }: ScreenProps) {
  const st = relicMenuState(s), units = relicHolders(s), picked = units.find(u => u.id === s.screen.id) ?? null, e = reliquaryE(s);
  const held = s.roster.relics.filter(r => r.holder).length;
  const [sort, setSort] = useState<Sort>('best'), [show, setShow] = useState<'loose' | 'all'>('loose');
  const [drag, setDrag] = useState<Drag | null>(null), [pop, setPop] = useState<{ unit: string; n: number } | null>(null);
  const [armed, setArmed] = useState<string | null>(null), [sel, setSel] = useState<string | null>(null), [hunting, setHunting] = useState(false);
  const [spin, setSpin] = useState<Spin | null>(null), [hunted, setHunted] = useState<Hunted | null>(null);
  const [fitOpen, setFitOpen] = useState(false), [pins, setPins] = useState<string[]>([]);
  const [gainBy, setGainBy] = useState<SkillName | null>(null); // D-1103 point 1403: Who gains sorted by a skill's level (the designer: "for a athletics merc sort by athletics")
  // the text UI's relic pick (rpr: the screen opened on a relic) picks it here
  const relicScreen = s.screen.id && s.roster.relics.some(r => r.id === s.screen.id) ? s.screen.id : null;
  useEffect(() => { if (relicScreen) setSel(relicScreen); }, [relicScreen]);
  const ghost = useRef<HTMLDivElement | null>(null), pos = useRef({ x: 0, y: 0 }), live = useRef(s); live.current = s;
  useEffect(() => { if (!pop) return; const t = setTimeout(() => setPop(null), 900); return () => clearTimeout(t); }, [pop]);
  useEffect(() => { if (!spin) return; const t = setTimeout(() => setSpin(null), 1100); return () => clearTimeout(t); }, [spin]);

  const orbs = useMemo(() => inventoryView(s).filter(r => isOrb(r.item)), [s]);
  useEffect(() => { if (armed && !orbs.some(o => o.key === armed)) setArmed(null); }, [armed, orbs]);
  const orbKey = drag?.kind === 'orb' ? drag.key : armed;
  const orbTargets = useMemo(() => {
    const m = new Map<string, UseTarget>();
    if (orbKey) for (const t of itemTargets(s, orbKey)) if (t.target.relic) m.set(t.target.relic, t);
    return m;
  }, [s, orbKey]);
  const orbOn = (id: string): OrbOn => { if (!orbKey) return null; const t = orbTargets.get(id); return t ? { ok: t.ok, why: t.why } : { ok: false, why: 'not now' }; };

  /** Walk listed choices from the live state (each found by id after the last step), as the tray's drop walks a door. */
  const walk = (ids: string[]): GameEvent[] | null => {
    let g = live.current, out: GameEvent[] | null = [];
    for (const id of ids) {
      const c = choices(g).find(x => x.id === id);
      if (!c) return null;
      const r = act(c.cmd);
      if (!r) return null;
      g = r.state; live.current = g; out = r.events;
    }
    return out;
  };
  /** A command straight in (giveRelic, bestFit and hunt are taken on any screen; the engine checks them): its errors toasted. */
  const direct = (cmd: Command): GameEvent[] | null => {
    const r = act(cmd), bad = r?.events.filter(x => x.t === 'error') ?? [];
    if (!r || bad.length) { toast(bad.length ? bad : [{ t: 'error', text: 'Not now.' }]); sfx('deny'); return null; }
    live.current = r.state;
    return r.events;
  };
  /** D-1103 point 1009: give a relic to any unit at once (giveRelic, outside the listed choices). */
  const giveTo = (relic: string, unit: string): void => {
    const r = live.current.roster.relics.find(x => x.id === relic);
    if (!r || r.holder === unit) return;
    const ev = direct({ t: 'giveRelic', relic, unit });
    if (ev) { sfx('relic'); toast(ev); setPop({ unit, n: Date.now() }); }
  };
  /** D-1103 point 1327 (the designer: "you cant unqueip relic from mercs?"): take a held relic off at once, wherever it shows. */
  const takeOff = (relic: string): void => {
    const ev = direct({ t: 'takeRelic', relic });
    if (ev) { sfx('unassign'); toast(ev); }
  };
  const pick = (u: Merc): void => {
    setSel(null);
    const c = picked?.id === u.id ? byId(cs, 'rpux') : num(cs, 'rpu', u.id);
    if (c) { send(c); return; }
    walk(['rpux', `rpu${idn(u.id)}`]);
  };
  /** On the relic's own pick screen (rpr: its orb uses are listed there), send the listed choice `find` picks, then walk back. */
  const viaRelic = (relic: string, find: (c: Choice) => boolean): GameEvent[] | null => {
    const there = live.current.screen.id === relic;
    if (!there && !walk([...(live.current.screen.id ? ['rpux'] : []), `rpr${idn(relic)}`])) return null;
    const c = choices(live.current).find(find), r = c ? act(c.cmd) : null;
    if (r) live.current = r.state;
    if (!there) { walk(['rpux']); if (picked) walk([`rpu${idn(picked.id)}`]); }
    if (!r) { toast([{ t: 'error', text: 'Not listed now.' }]); sfx('deny'); return null; }
    const bad = r.events.filter(x => x.t === 'error');
    if (bad.length) { toast(bad); sfx('deny'); return null; }
    return r.events;
  };
  /** An orb on a relic (its listed ro choice): the slots spin to the new mods. */
  const useOrb = (key: string, relic: string): void => {
    const t = orbTargets.get(relic) ?? itemTargets(live.current, key).find(x => x.target.relic === relic);
    if (!t?.ok) { sfx('deny'); toast([{ t: 'error', text: `Not there: ${t?.why ?? 'not now'}.` }]); return; }
    const old = live.current.roster.relics.find(x => x.id === relic)?.mods ?? [];
    const ev = viaRelic(relic, c => c.cmd.t === 'useItem' && c.cmd.key === key && c.cmd.relic === relic);
    if (!ev) return;
    sfx('buff'); setSpin({ relic, old: old.map(m => ({ ...m })), n: Date.now() });
  };
  /** The hunt: the result revealed, the slots spin. */
  const hunt = (relic: string, cmd: Command): void => {
    const old = live.current.roster.relics.find(x => x.id === relic)?.mods ?? [];
    const ev = direct(cmd);
    const h = ev?.find((x): x is Hunted => x.t === 'hunted');
    if (!h) return;
    setHunted(h); sfx(h.hit ? 'loot-rare' : 'failure');
    if (h.spent) setSpin({ relic, old: old.map(m => ({ ...m })), n: Date.now() });
  };
  /** A press on a relic: with an orb armed, use it there; else pick it (its card and who gains; press again to let go). */
  const pressRelic = (id: string): void => {
    if (armed) { useOrb(armed, id); return; }
    setHunting(false);
    setSel(x => (x === id ? null : id));
  };
  const acceptFit = (): void => {
    const ev = direct({ t: 'bestFit', skip: pins });
    if (ev) { sfx('loot-rare'); toast(ev); setFitOpen(false); }
  };

  /** A pointer drag (a press moved past 6 px; a release over a drop target drops); a plain press is left to the click. */
  const startDrag = (d: Drag, attr: 'rdrop' | 'odrop', drop: (at: string) => void) => (ev: ReactPointerEvent): void => {
    if (ev.button !== 0) return;
    if (ev.pointerType === 'mouse') ev.preventDefault();
    const id = ev.pointerId, x0 = ev.clientX, y0 = ev.clientY;
    let moving = false;
    const move = (m: PointerEvent): void => {
      if (m.pointerId !== id) return;
      if (!moving && Math.hypot(m.clientX - x0, m.clientY - y0) < 6) return;
      if (!moving) { moving = true; sfx('pick-up'); }
      pos.current = { x: m.clientX, y: m.clientY };
      if (ghost.current) ghost.current.style.transform = `translate(${m.clientX}px, ${m.clientY}px)`;
      setDrag({ ...d, over: dropAt(m.clientX, m.clientY, attr) } as Drag);
    };
    const end = (u: PointerEvent): void => {
      if (u.pointerId !== id) return;
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      setDrag(null);
      if (!moving) return;
      const swallow = (c: MouseEvent): void => { c.stopPropagation(); c.preventDefault(); };
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 350);
      const at = u.type === 'pointerup' ? dropAt(u.clientX, u.clientY, attr) : null;
      if (at) drop(at);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  };
  const grabRelic = (relic: string) => startDrag({ kind: 'relic', id: relic, over: null }, 'rdrop', unit => giveTo(relic, unit));
  const grabOrb = (key: string) => startDrag({ kind: 'orb', key, over: null }, 'odrop', relic => useOrb(key, relic));

  const dragRelic = drag?.kind === 'relic' ? s.roster.relics.find(r => r.id === drag.id) ?? null : null;
  const dragOrb = drag?.kind === 'orb' ? orbs.find(o => o.key === drag.key) ?? null : null;
  // the shelf: with a unit picked every relic it does not hold, best for it first (relicsFor); else the loose ones (or all)
  const shelf = useMemo(() => {
    const rows = picked ? relicsFor(s, picked).map(f => ({ r: f.relic, f })) : s.roster.relics.filter(r => show === 'all' || !r.holder).map(r => ({ r, f: null as RelicFor | null }));
    if (sort === 'star' || (!picked && sort === 'best')) rows.sort((a, b) => b.r.star - a.r.star || b.r.value - a.r.value);
    else if (sort === 'value') rows.sort((a, b) => b.r.value - a.r.value || b.r.star - a.r.star);
    return rows;
  }, [s, picked, sort, show]);
  const selRelic = sel ? s.roster.relics.find(r => r.id === sel) ?? null : null;
  const huntListed = useMemo(() => (selRelic ? (s.screen.id === selRelic.id ? cs : choices({ ...s, screen: { name: 'relics', id: selRelic.id } })).filter(c => c.cmd.t === 'hunt' && c.cmd.relic === selRelic.id) : []), [s, cs, selRelic]);
  const cardOrbTargets = useMemo(() => {
    const m = new Map<string, UseTarget>();
    if (selRelic) for (const o of orbs) { const t = itemTargets(s, o.key).find(x => x.target.relic === selRelic.id); if (t) m.set(o.key, t); }
    return m;
  }, [s, orbs, selRelic]);
  // D-1103 point 1009, Who gains: every unit the picked relic helps, by the gain over what it holds (its holder first)
  const gains = useMemo(() => {
    if (!selRelic) return { rows: [] as Merc[], none: 0, skills: [] as SkillName[] };
    const g = (u: Merc): number => { const cur = relicOf(s, u.id); return relicPower(u, selRelic) - (cur ? relicPower(u, cur) : 0); };
    const fit = units.filter(u => selRelic.mods.some(m => modFits(u, m)));
    // D-1103 point 1403: the sort skills: every skill a unit in the list holds, the relic's own skill mods first
    const mine = selRelic.mods.flatMap(m => (RELIC_MOD[m.mod]?.skill ? [RELIC_MOD[m.mod]!.skill!] : []));
    const skills = [...mine, ...ALL_SKILLS.filter(k => !mine.includes(k))].filter(k => fit.some(u => u.skills[k]));
    const by = gainBy && skills.includes(gainBy) ? gainBy : null;
    fit.sort((a, b) => (by ? trainedLevel(b, by) - trainedLevel(a, by) : (b.id === selRelic.holder ? 1 : 0) - (a.id === selRelic.holder ? 1 : 0))
      || g(b) - g(a) || relicPower(b, selRelic) - relicPower(a, selRelic));
    return { rows: fit, none: units.length - fit.length, skills, by };
  }, [s, units, selRelic, gainBy]);
  // the company (no relic picked): empty sockets first, then the relics that work least for their holder
  const company = useMemo(() => {
    const k = (u: Merc): number => { const r = relicOf(s, u.id); return r ? (r.mods.length ? landCount(relicFor(s, u, r)) / r.mods.length : 0) : -1; };
    return [...units].sort((a, b) => k(a) - k(b));
  }, [s, units]);
  const fits = useMemo(() => bestFit(s, pins).length, [s, pins]);
  const tickets = s.roster.tickets.filter(t => t.kind === 'relic');
  const loose = s.roster.relics.filter(r => !r.holder).length;

  return (
    <section className={`screen rl-screen rl2${drag ? ' dragging' : ''}${orbKey ? ' orbing' : ''}`} data-testid="relics-screen">
      <ScreenHead title="Relics" icon="🏺" cs={cs} send={send} right={<span className="rl-headchips">
        <Chip icon="🏺" n={`${held}/${units.length}`} text="held" tip={['Relics held', `${held} of ${units.length} units hold one`]} />
        {st.open && <Chip icon="✨" n={`×${e.toFixed(2)}`} text="mods" tip={['The Reliquary\'s Effectiveness', `every held relic's mods ×${e.toFixed(2)}`]} />}
        {st.open && <button type="button" className="btn small go" data-testid="relic-bestfit-open" disabled={!fits} onClick={() => setFitOpen(true)} {...tip(['Best fit', fits ? `${fits} moves that raise what the relics do` : 'every unit holds its best fit'])}>✨ Best fit{fits ? ` · ${fits}` : ''}</button>}
      </span>} />
      {!st.open && <p className="note" data-testid="relic-menu-state">{st.state}</p>}
      {st.open && <div className="rl2-main">
        <section className="rl2-col rl2-shelf" data-testid="relic-shelfcol">
          <div className="rl2-bar">
            {picked ? <span className="rl2-for" data-testid="relic-picked"><Face m={picked} /><b>{picked.name}</b><button type="button" className="rl-x dark" aria-label="Every unit" onClick={() => pick(picked)}>✕</button></span>
              : <span className="rl-sort" role="group" aria-label="Show">
                <button type="button" className={`rl-fchip${show === 'loose' ? ' on' : ''}`} data-testid="relic-show-loose" onClick={() => setShow('loose')}>Loose {loose}</button>
                <button type="button" className={`rl-fchip${show === 'all' ? ' on' : ''}`} data-testid="relic-show-all" onClick={() => setShow('all')}>All {s.roster.relics.length}</button>
              </span>}
            <span className="rl-sort" role="group" aria-label="Sort">
              {picked && <button type="button" className={`rl-fchip${sort === 'best' ? ' on' : ''}`} data-testid="relic-sort-best" onClick={() => setSort('best')}>✓ Best</button>}
              <button type="button" className={`rl-fchip${sort === 'star' || (!picked && sort === 'best') ? ' on' : ''}`} data-testid="relic-sort-star" onClick={() => setSort('star')}>★</button>
              <button type="button" className={`rl-fchip${sort === 'value' ? ' on' : ''}`} data-testid="relic-sort-value" onClick={() => setSort('value')}>🪙</button>
            </span>
          </div>
          <OrbTray rows={orbs} armed={armed} onArm={k => { setArmed(a => (a === k ? null : k)); sfx('arm'); }} grab={grabOrb} />
          {armed && <span className="rl-armed" data-testid="relic-armed">{orbs.find(o => o.key === armed) && <OrbBall row={orbs.find(o => o.key === armed)!} />} press a relic <button type="button" className="btn small" onClick={() => setArmed(null)}>✕</button></span>}
          <div className="rl-shelf rl2-scroll" data-testid={picked ? 'relic-offers' : 'relic-stock'}>
            {shelf.map(({ r, f }) => {
              const give = picked ? num(cs, 'rgv', r.id) : undefined;
              return (
                <RelicTile key={r.id} s={s} r={r} e={e} f={f} sel={sel === r.id} orbOn={orbOn(r.id)} spin={spin} dragging={drag?.kind === 'relic' && drag.id === r.id}
                  grab={grabRelic(r.id)} onPress={() => pressRelic(r.id)}>
                  {give && <ChoiceBtn c={give} send={send} kind="small go" why="Not listed now">{relicOf(s, picked!.id) ? 'Swap in' : 'Give'}</ChoiceBtn>}
                </RelicTile>
              );
            })}
            {!picked && tickets.map(t => <UnknownTile key={t.id} t={t} c={num(cs, 'rid', t.id)} send={send} />)}
            {!shelf.length && !(!picked && tickets.length) && <p className="note">{picked ? 'No other relic yet.' : 'Every relic is held.'}</p>}
          </div>
        </section>
        <section className="rl2-col rl2-side" data-testid="relic-side">
          {selRelic ? <>
            <RelicCard s={s} r={selRelic} e={e} orbs={orbs} orbTargets={k => cardOrbTargets.get(k)} spin={spin} hunting={hunting}
              sell={num(cs, 'rsl', selRelic.id)} onTake={selRelic.holder ? () => takeOff(selRelic.id) : undefined} send={send}
              onOrb={k => useOrb(k, selRelic.id)} onHunt={() => setHunting(h => !h)} onClose={() => { setSel(null); setHunting(false); }} />
            {hunting ? <HuntPanel key={selRelic.id} s={s} r={selRelic} e={e} unit={picked} listed={huntListed} res={hunted} onHunt={c => hunt(selRelic.id, c.cmd)} onClose={() => setHunting(false)} /> : <>
            <h4 className="rl2-h" data-testid="relic-gains-head">Who gains <span className="rl2-n">{gains.rows.length}</span>{gains.none > 0 && <span className="rl2-none" data-testid="relic-gains-none">· {gains.none} nothing</span>}</h4>
            {gains.rows.length > 1 && <div className="rl-gsort" role="group" aria-label="Sort who gains" data-testid="relic-gains-sort">
              <button type="button" className={`rl-fchip${gains.by ? '' : ' on'}`} data-testid="relic-gains-sort-gain" aria-pressed={!gains.by} onClick={() => setGainBy(null)} {...tip(['Sort by gain', 'the most gained first, its holder on top'])}>Gain</button>
              {gains.skills.map(k => <button key={k} type="button" className={`rl-gsk${k === gains.by ? ' on' : ''}`} data-testid="relic-gains-sort-skill" data-skill={k} aria-pressed={k === gains.by}
                onClick={() => setGainBy(k === gains.by ? null : k)} {...tip([`Sort by ${k}`, 'the highest level first'])}><SkillIcon skill={k} /></button>)}
            </div>}
            <div className="rl2-scroll" data-testid="relic-gains">
              {gains.rows.map(u => <GainRow key={u.id} s={s} u={u} r={selRelic} e={e} pop={pop?.unit === u.id} by={gains.by ?? null} onGive={() => giveTo(selRelic.id, u.id)} onTake={() => takeOff(selRelic.id)} />)}
              {!gains.rows.length && <p className="note">Nothing on it works for anyone now.</p>}
            </div></>}
          </> : <>
            <h4 className="rl2-h">Company <span className="rl2-n">{held}/{units.length}</span><span className="rl2-none">· press a relic: who gains</span></h4>
            <div className="rl2-scroll rl2-company" data-testid="relic-units">
              {company.map(u => {
                const r = relicOf(s, u.id), f = r ? relicFor(s, u, r) : null;
                return <CompanyRow key={u.id} s={s} u={u} e={e} picked={u.id === picked?.id} pop={pop?.unit === u.id} works={f?.works ?? null} onPick={() => pick(u)} />;
              })}
              {!thrallRelicsOpen(s) && s.roster.thralls.length > 0 && <p className="note rl-thrallnote">⛓ Thralls hold relics from the Reliquary&apos;s tier 2.</p>}
            </div>
          </>}
        </section>
      </div>}
      {fitOpen && <BestFit s={s} e={e} pins={pins} onPin={u => setPins(p => (p.includes(u) ? p.filter(x => x !== u) : [...p, u]))} onAccept={acceptFit} onClose={() => setFitOpen(false)} />}
      {dragRelic && <div className="dragghost rl-ghost" ref={ghost} style={{ transform: `translate(${pos.current.x}px, ${pos.current.y}px)` }} aria-hidden><RelicArt r={dragRelic} className="lg" /></div>}
      {dragOrb && <div className="dragghost rl-ghost orb" ref={ghost} style={{ transform: `translate(${pos.current.x}px, ${pos.current.y}px)` }} aria-hidden><OrbBall row={dragOrb} big /></div>}
    </section>
  );
}
