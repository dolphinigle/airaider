// The base's building screens (DD's hamlet interiors), the merc sheet, and the reveal moments (level up, gacha pull, forge, hone,
// Prestige, a new week). Renders state, choices() and events only; a reveal diffs the state before and after the command.
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { P, renameProblem, bestLevelStat, skillLabel, levelOffer, levelsReady, nextLevelGain, pickOffer, roman, xpToNext, TITLES, deedMet, deedText } from '../engine/index';
import type { Ability, Campaign as Camp, Choice, Command, GameEvent, GameState, Kit, Material, Pending, Stat, Ticket, Unit } from '../engine/types';
import { TRAITS } from '../engine/data/traits';
import { INJURIES } from '../engine/data/injuries';
import { KIT_MODS, TRAIT_EMOJI } from '../engine/data/kitmods';
import { SKILL_EMOJI } from '../engine/text';
import {
  buildingText, calmPrice, forgePreview, forgePrice, gearMax, honeChance, honePrice, lvl, maxLevel, medianLevel, mineRate, mineStar, prestigeInfo,
  slots, tierUnlocks, titleOf, treatPrice, upgradeBlock, upgradePrice, beds, livingCount, dismissBlock,
} from '../engine/base';
import type { BuildingKey } from '../engine/types';
import { plainDescribe as describe, TERM, injuryTip } from './glossary';
import { abilityIcon, injuryIcon, type Manifest } from './look';
import { AttrTag, EstTag, InfoDot, ModBadge, ModList, Reach, abTitle, pressHandlers, useAbilityInfo } from './ability-info';
import { BUILDINGS, stars, type BKey, type Pose } from './camp-look';
import { ChoiceBtn, Figure, HpBar, Pips, Portrait, XpBar, byId, weekBadge } from './camp-ui';
import { AiText, aiId, useAiWait } from './text-ai';
import { sfx } from './sound';
import './shop.css';

export type Pick = (c: Choice) => void;
export type Cmds = (cmds: Command[]) => void;

const STAT_ORDER = ['STR', 'DEX', 'CON', 'INT', 'CHA', 'LUK'] as const;
const STAT_NAME: Record<string, string> = { STR: 'Strength', DEX: 'Dexterity', CON: 'Constitution', INT: 'Intelligence', CHA: 'Charisma', LUK: 'Luck' };
const skillEmo = (k: string): string => SKILL_EMOJI[k] ?? '⚔';
const starTier = (n: number): number => Math.max(1, Math.min(5, Math.floor(n)));
const Coin = ({ n, big }: { n: number | string; big?: boolean }) => <span className={`price ${big ? 'big' : ''}`}><i className="coin-ico" />{n}</span>;
const priceOf = (label: string): number | null => { const m = /(\d+) gold/.exec(label); return m ? Number(m[1]) : null; }; // the engine's price, as it labels the choice
const B_KEY: Record<string, BuildingKey> = { board: 'Notice Board', barracks: 'Barracks', recruit: 'Recruiting Hall', infirmary: 'Infirmary', tavern: 'Tavern', merchant: 'Merchant', forge: 'Forge', mine: 'Mine', training: 'Training Hall' };

// ------------------------------------------------------------ the building frame

export function BScreen({ k, camp, cs, onPick, onClose, children, wide, onUpgrade }: { k: BKey; camp: Camp; cs: Choice[]; onPick: Pick; onClose: () => void; children: ReactNode; wide?: boolean; onUpgrade?: () => void }) {
  const def = BUILDINGS.find(b => b.key === k)!;
  const bk = B_KEY[k];
  const lv = bk ? lvl(camp, bk) : null, max = bk ? maxLevel(bk) : 0;
  const up = cs.find(c => c.cmd.t === 'upgrade');
  const block = (bk ? upgradeBlock(camp, bk) : null) ?? (camp.phase !== 'shop' ? 'build in the shop phase' : null);
  return (
    <div className="bs-ov" onClick={onClose}>
      <div className={`bs bs-${k} ${wide ? 'wide' : ''}`} onClick={e => e.stopPropagation()}>
        <div className="bs-glow" />
        <div className="bs-mark emo" aria-hidden>{def.icon}</div>
        <header className="bs-head">
          <div className="bs-sign">
            <span className="bs-ico emo">{def.icon}</span>
            <div>
              <h2>{def.name}</h2>
              {bk && <div className="bs-lv">{Array.from({ length: max }, (_, i) => <i key={i} className={i < lv! ? 'on' : ''} />)}<span>Lv {lv}{max > 1 ? ` / ${max}` : ''}</span></div>}
            </div>
          </div>
          <div className="bs-blurb">{bk ? buildingText(camp, bk) : def.blurb}</div>
          {bk && max > 1 && (lv! < max ? (
            <div className={`bs-upg ${up || (onUpgrade && !block) ? 'can' : ''}`}>
              <div className="bsu-top">⬆ Lv {lv! + 1}: <b>{buildingText(camp, bk, lv! + 1)}</b></div>
              {up || (onUpgrade && !block) ? <button className="btn-main" onClick={() => (up ? onPick(up) : onUpgrade!())}>Upgrade · <Coin n={upgradePrice(camp, bk)} /></button>
                : <div className="bsu-why"><Coin n={upgradePrice(camp, bk)} /> · {block}</div>}
            </div>
          ) : <div className="bs-upg max">Fully built</div>)}
          <div className="bs-purse"><Coin n={camp.gold} big /></div>
          <button className="x big" onClick={onClose} title="Back to the square">✕</button>
        </header>
        <div className="bs-body">{children}</div>
        <footer className="bs-foot"><button className="btn-alt" onClick={onClose}>◂ Back to the square</button></footer>
      </div>
    </div>
  );
}

// ------------------------------------------------------------ Barracks: the roster and the merc sheet

export function Barracks({ camp, sel, cs, m, onPick, onCmds, onSelect }: { camp: Camp; sel: Unit | null; cs: Choice[]; m: Manifest | null; onPick: Pick; onCmds: Cmds; onSelect: (id: string | null) => void }) {
  const live = camp.roster.filter(u => !u.dead), dead = camp.roster.filter(u => u.dead);
  return (
    <div className={`brk ${sel ? 'has-sel' : ''}`}>
      <div className="brk-list">
        <div className="brk-beds">🛏 {livingCount(camp)} / {beds(camp)} beds</div>
        <div className="brk-grid">
          {[...live, ...dead].map(u => {
            const b = weekBadge(camp, u);
            return (
              <button key={u.id} className={`brk-card ${u.dead ? 'dead' : ''} ${sel?.id === u.id ? 'sel' : ''} ${!u.dead && levelsReady(u) > 0 ? 'ready' : ''}`} onClick={() => onSelect(sel?.id === u.id ? null : u.id)}>
                {sel ? <Portrait u={u} m={m} pose={u.dead || u.deathsDoor ? 'hurt' : 'idle'} /> : <div className="bc-bunk"><Figure u={u} m={m} pose={u.dead || u.deathsDoor || u.injuries.length ? 'hurt' : 'idle'} className={u.dead ? 'is-dead' : ''} /></div>}
                <div className="bc-info">
                  <div className="bc-name">{u.name}</div>
                  <div className="bc-lv"><span className="lvl-badge">{u.level}</span><span className="stars">{stars(u.star ?? 1)}</span><span className="bc-race">{u.career?.info.race}</span></div>
                  {!u.dead ? <><HpBar u={u} /><div className="bc-row"><Pips stress={u.stress} />{u.injuries.map(i => <span key={i} className="emo" title={`${i}: ${INJURIES[i]?.text ?? ''}`}>{injuryIcon(i)}</span>)}</div></> : <div className="bc-dead">✝ Fallen</div>}
                  {b && !u.dead && <span className={`rc-badge ${b.cls}`}>{b.text}</span>}
                  {!sel && !u.dead && <div className="bc-more"><span title="Kit level">⚔ kit Lv {u.kit?.level ?? 0}</span><span>{(u.mods ?? []).map(t => <span key={t} className="emo" title={`${t}: ${TRAITS[t]?.text ?? ''}`}>{TRAITS[t]?.emoji ?? ''}</span>)}</span></div>}
                </div>
              </button>
            );
          })}
        </div>
      </div>
      {sel ? <MercDetail u={sel} camp={camp} m={m} cs={cs} onPick={onPick} onCmds={onCmds} />
        : <div className="brk-hint">Pick a merc to see the sheet: stats, skills, abilities, traits and gear.</div>}
    </div>
  );
}

/** the merc sheet: sprite, stats, skills, the four equipped abilities (swap), traits, injuries, kit and locker, XP and Level up */
export function MercDetail({ u, camp, m, cs, onPick, onCmds }: { u: Unit; camp: Camp; m: Manifest | null; cs: Choice[]; onPick: Pick; onCmds: Cmds }) {
  const info = u.career?.info;
  const openInfo = useAbilityInfo(); // D-0212: ⓘ, right-click or long-press on any ability: its full details
  const [pose, setPose] = useState<Pose>('idle');
  const [swap, setSwap] = useState<string | null>(null);
  useEffect(() => setSwap(null), [u.id, u.equipped.join()]);
  const [naming, setNaming] = useState<string | null>(null); // the rename field, open
  useEffect(() => setNaming(null), [u.id]);
  const nameBad = naming === null ? null : naming.trim() === u.name ? 'Same name' : renameProblem(camp, u.id, naming);
  const [sure, setSure] = useState(false); // the dismiss confirm, built into the sheet
  useEffect(() => setSure(false), [u.id]);
  const fire = cs.find(c => c.cmd.t === 'dismissMerc');
  const live = cs.length > 0 && !u.dead;
  const equipC = (id: string) => cs.find(c => c.cmd.t === 'equip' && c.cmd.ability === id);
  const lvls = cs.filter(c => c.cmd.t === 'levelUp');
  const lvPicks = [...new Set(lvls.flatMap(c => (c.cmd.t === 'levelUp' && c.cmd.pick ? [c.cmd.pick] : [])))];
  const [lvSel, setLvSel] = useState<Stat | null>(null);
  useEffect(() => setLvSel(lvls.length && u.career ? bestLevelStat(u) : null), [u.id, u.level, lvls.length]);
  const wears = cs.filter(c => c.cmd.t === 'wear');
  const stUps = cs.filter(c => c.cmd.t === 'starUp');
  const eq = u.equipped.map(id => u.abilities.find(a => a.id === id)).filter((a): a is Ability => !!a);
  const known = u.abilities.filter(a => !u.equipped.includes(a.id));
  const kitDelta: Record<string, number> = {};
  for (const km of u.kit?.mods ?? []) for (const [s, v] of Object.entries(KIT_MODS[km.id]?.hooks.statDelta ?? {})) kitDelta[s] = (kitDelta[s] ?? 0) + (v ?? 0);
  // abilities still to come: pre-rolled at recruitment, only skill level ups reveal them (D-0104): when, not what
  const locked = (info?.battle ?? []).flatMap(k => (k.abilities ?? []).filter(pa => !u.abilities.some(a => a.id === pa.id)).map(pa => ({ skill: k.name, at: pa.at }))).sort((a, b) => a.at - b.at).slice(0, 6);
  const skillStar = (k: string): number | undefined => [...(info?.battle ?? []), ...(info?.checks ?? [])].find(s => s.name === k)?.star;
  const fig: Pose = u.dead || u.deathsDoor ? 'hurt' : pose;
  const clickKnown = (a: Ability): void => {
    if (!live) return;
    if (swap) onCmds([{ t: 'equip', merc: u.id, ability: swap }, { t: 'equip', merc: u.id, ability: a.id }]);
    else { const c = equipC(a.id); if (c) onPick(c); }
  };
  const b = weekBadge(camp, u);
  return (
    <div className="ms">
      <div className="ms-alcove" onMouseEnter={() => setPose('attack')} onMouseLeave={() => setPose('idle')}>
        <div className="ms-arch" />
        <Figure u={u} m={m} pose={fig} className={u.dead ? 'is-dead' : ''} />
        <div className="ms-plinth">
          {naming !== null ? (
            <form className="ms-rename" onClick={e => e.stopPropagation()} onSubmit={e => { e.preventDefault(); if (!nameBad) { onCmds([{ t: 'rename', merc: u.id, name: naming }]); setNaming(null); } }}>
              <input autoFocus value={naming} maxLength={24} onChange={e => setNaming(e.target.value)} onKeyDown={e => { if (e.key === 'Escape') setNaming(null); }} aria-label="New name" />
              <button type="submit" disabled={!!nameBad} title={nameBad ?? 'Rename'}>✓</button>
              <button type="button" onClick={() => setNaming(null)} title="Cancel">✕</button>
              {nameBad && naming.trim() !== u.name && <div className="ms-rename-bad">{nameBad}</div>}
            </form>
          ) : (
            <div className="ms-name"><AiText id={aiId.recruit(u.id)} quill>{u.name}</AiText>{!u.dead && <button className="ms-pen" title="Rename" onClick={() => setNaming(u.name)}>✎</button>}</div>
          )}
          <div className="ms-star stars" title={TERM.mercStar}>{stars(u.star ?? 1)}</div>
        </div>
      </div>
      <div className="ms-core">
        <div className="ms-id">
          <span className="ms-lvl" title={`Merc level. ${TERM.xp}`}><small>Lv</small>{u.level}</span>
          <div className="ms-idl">
            <div className="ms-sub">{info ? `${info.race} ${info.gender} · ${info.background}` : ''}{u.dead ? ' · fallen' : ''}</div>
            <XpBar u={u} />
          </div>
          {b && <span className={`rc-badge ${b.cls}`}>{b.text}</span>}
        </div>
        {u.career?.line && <div className="ms-desc" title={u.career.image}><AiText id={aiId.recruit(u.id)}>“{u.career.line}”</AiText></div>}
        {lvls.length > 0 && (
          <div className="ms-lvup">
            <span className="msl-h">⬆ Lv {u.level + 1}</span>
            <StatPick u={u} list={lvls} sel={lvSel} onSel={lvPicks.length ? setLvSel : undefined} onPick={onPick} />
            {lvPicks.length > 0 && <span className="msl-h">learn one:</span>}
            {lvPicks.map(k => { const c = lvls.find(x => x.cmd.t === 'levelUp' && x.cmd.pick === k && x.cmd.stat === lvSel); return c && <button key={k} className="btn-main glow" onClick={() => onPick(c)}><span className="emo">{skillEmo(k)}</span> {k}<AttrTag skill={k} /></button>; })}
          </div>
        )}
        {!u.dead && <div className="ms-vitals"><div><label>HP</label><HpBar u={u} /></div><div><label>Stress {u.stress}</label><Pips stress={u.stress} /></div></div>}
        {u.stats && (
          <div className="ms-stats">
            {STAT_ORDER.map(k => {
              const tal = info?.talents.includes(k as never);
              return (
                <div key={k} className={`ms-stat ${tal ? 'talent' : ''}`} title={`${STAT_NAME[k]}${tal ? ' · talent: level-up coins lean here' : ''}`}>
                  <em>{k}</em><b>{u.stats![k as keyof typeof u.stats]}</b>{kitDelta[k] ? <small>+{kitDelta[k]} kit</small> : tal ? <small>talent</small> : null}
                </div>
              );
            })}
          </div>
        )}
        <h4>Skills</h4>
        <div className="ms-skills">
          {Object.entries(u.skills ?? {}).map(([k, v]) => <div key={k} className="ms-skill"><span className="emo">{skillEmo(k)}</span><span className="msk-n"><SkillName u={u} k={k} /><AttrTag skill={k} u={u} /></span><span className="stars">{skillStar(k) != null ? stars(skillStar(k)!) : ''}</span><b>Lv {v.level}</b></div>)}
          {Object.entries(u.career?.checks ?? {}).map(([k, v]) => <div key={k} className="ms-skill check" title="Check skill"><span className="emo">{skillEmo(k)}</span><span className="msk-n"><SkillName u={u} k={k} /><AttrTag skill={k} u={u} /></span><span className="stars">{skillStar(k) != null ? stars(skillStar(k)!) : ''}</span><b>Lv {v}</b></div>)}
        </div>
        <h4>Traits</h4>
        <div className="ms-traits">
          {(u.mods ?? []).map(t => <span key={t} className={`ms-trait k-${TRAITS[t]?.kind ?? 'x'}`} title={TRAITS[t]?.text}><span><span className="emo">{TRAITS[t]?.emoji ?? '•'}</span>{t}</span><small>{TRAITS[t]?.text}</small></span>)}
        </div>
        {u.injuries.length > 0 && <>
          <h4>Injuries <small>{u.injuries.length}/3</small></h4>
          <div className="ms-traits">{u.injuries.map(i => <span key={i} className="ms-trait inj" title={injuryTip(i)}><span><span className="emo">{injuryIcon(i)}</span>{i}</span><small>{INJURIES[i]?.text}</small></span>)}</div>
        </>}
        {stUps.length > 0 && <div className="ms-lvup">{stUps.map(c => <ChoiceBtn key={c.id} c={c} onPick={onPick} cls="btn-alt starup">🌟 {c.label.split(':')[0]}</ChoiceBtn>)}</div>}
        {!u.dead && (
          <div className="ms-dismiss">
            {sure && fire ? <>
              <span>Dismiss {u.name} for good? The kit and locker leave too; no refund.</span>
              <button className="btn-alt danger armed" onClick={() => { setSure(false); onPick(fire); }}>Yes</button>
              <button className="btn-alt" onClick={() => setSure(false)}>Cancel</button>
            </> : <button className="btn-alt danger" aria-disabled={!fire} onClick={() => fire && setSure(true)}
              title={fire ? fire.label : `Can't dismiss: ${dismissBlock(camp, u) ?? 'open the merc at the Barracks'}`}>Dismiss</button>}
          </div>
        )}
      </div>
      <div className="ms-gear">
        <h4>Equipped <small>{eq.length}/4 · {live ? (swap ? 'now pick one to swap in' : 'click a slot to swap') : 'between quests'}</small></h4>
        <div className="ms-slots">
          {Array.from({ length: 4 }, (_, i) => {
            const a = eq[i];
            if (!a) return <div key={i} className="ms-slot empty">empty slot</div>;
            const off = equipC(a.id);
            return (
              <div key={a.id} className={`ms-slot ${swap === a.id ? 'swap' : ''} ${live ? 'live' : ''}`} onClick={() => live && setSwap(swap === a.id ? null : a.id)} title={abTitle(a, describe(a, u))} {...pressHandlers(openInfo, { u, ab: a })}>
                <span className="mss-ico emo">{abilityIcon(a)}</span>
                <div className="mss-main"><b>{a.name}</b><Reach ab={a} sm /><ModBadge ab={a} names className="mss-mods" /><small><span className="emo">{skillEmo(a.rider?.skill ?? a.skill)}</span> {skillLabel(a)}<AttrTag ab={a} u={u} /></small><EstTag u={u} ab={a} /><span className="mss-d">{describe(a, u)}</span></div>
                {off && <button className="mss-x" title="Unequip" onClick={e => { e.stopPropagation(); onPick(off); }}>✕</button>}
                <InfoDot req={{ u, ab: a }} className="mss-i" />
              </div>
            );
          })}
        </div>
        {(known.length > 0 || locked.length > 0) && <h4>Known <small>{known.length} more</small></h4>}
        <div className="ms-known">
          {known.map(a => {
            const can = live && (!!swap || !!equipC(a.id));
            return (
              <button key={a.id} className={`ms-ab ${can ? 'can' : ''} ${swap ? 'swapping' : ''}`} aria-disabled={!can} onClick={() => can && clickKnown(a)} title={abTitle(a, describe(a, u))} {...pressHandlers(openInfo, { u, ab: a })}>
                <span className="emo">{abilityIcon(a)}</span><span className="msa-n">{a.name}<AttrTag ab={a} u={u} /> <ModBadge ab={a} tip={false} /> <EstTag u={u} ab={a} /></span><Reach ab={a} sm /><small>{swap ? 'swap in' : can ? 'equip' : skillLabel(a)}</small><InfoDot req={{ u, ab: a }} />
              </button>
            );
          })}
          {locked.map((l, i) => <div key={i} className="ms-ab locked" title={`Revealed when ${l.skill} reaches Lv ${l.at}`}><span className="emo">🔒</span><span className="msa-n">??? <span className="emo">{skillEmo(l.skill)}</span></span><small>{l.skill}<AttrTag skill={l.skill} u={u} /> Lv {l.at}</small></div>)}
        </div>
        <h4>Kit <small>caps battle coins by its level</small></h4>
        {u.kit ? <KitCard k={u.kit} worn /> : <div className="ms-nokit">No kit: bare hands cap the coins.</div>}
        {(u.career?.locker ?? []).length > 0 && <h4>Locker <small>{(u.career?.locker ?? []).length}/3</small></h4>}
        <div className="ms-locker">
          {(u.career?.locker ?? []).map(k => { const w = wears.find(c => c.cmd.t === 'wear' && c.cmd.kit === k.id); return <KitCard key={k.id} k={k}>{w && <button className="btn-small" onClick={() => onPick(w)}>Wear</button>}</KitCard>; })}
        </div>
      </div>
    </div>
  );
}

export function KitCard({ k, worn, children, fresh }: { k: Kit; worn?: boolean; children?: ReactNode; fresh?: boolean }) {
  return (
    <div className={`kit s${starTier(k.star)} ${worn ? 'worn' : ''} ${fresh ? 'fresh' : ''}`}>
      <div className="kit-top">
        <span className="kit-lv"><small>Lv</small>{k.level}</span>
        <div className="kit-n"><b><AiText id={aiId.kit(k.id)} quill>{k.name}</AiText></b><span className="stars">{stars(k.star)}</span>{k.traits.map(t => <span key={t} className="emo kit-t" title={t}>{TRAIT_EMOJI[t] ?? ''}</span>)}</div>
        {children}
      </div>
      {k.line && <div className="kit-line"><AiText id={aiId.kit(k.id)}>{k.line}</AiText></div>}
      <div className="kit-mods">
        {k.mods.length ? k.mods.map((md, i) => <span key={i} className="kit-mod" style={{ '--i': i } as CSSProperties}><span className="emo">{TRAIT_EMOJI[KIT_MODS[md.id]?.trait ?? ''] ?? '✦'}</span>{md.skill ? `+2 ${md.skill}` : KIT_MODS[md.id]?.text ?? md.id}</span>) : <span className="kit-none">no mods</span>}
      </div>
    </div>
  );
}

/** a skill as the merc names it (D-0021): the AI's exact name, the core skill small beside it */
function SkillName({ u, k }: { u: Unit; k: string }) {
  const x = u.career?.skins?.[k];
  return x && x !== k ? <span className="sk-skin" title={`${x}: counts as ${k}`}>{x} <small>{k}</small></span> : <>{k}</>;
}

// ------------------------------------------------------------ Training Hall: level ups and the Lv 3 / Lv 5 skill pick

/**
 * D-0252: the level up's two rolled coins, then the two offered stats (D-0253). With no skill pick, each stat button levels up at once;
 * with one (onSel), the buttons choose the stat and the skill card levels up.
 */
function StatPick({ u, list, sel, onSel, onPick }: { u: Unit; list: Choice[]; sel: Stat | null; onSel?: (s: Stat) => void; onPick: Pick }) {
  if (!u.career) return null;
  const { coins, offer } = levelOffer(u);
  return (
    <div className="stat-pick">
      {coins.map(st => <span key={st} className="sp-coin" title={`${STAT_NAME[st]}: rolled`}>+1 {st}</span>)}
      <span className="sp-plus">+</span>
      {offer.map(st => {
        const c = list.find(x => x.cmd.t === 'levelUp' && x.cmd.stat === st && !x.cmd.pick);
        if (onSel) return <button key={st} className={`sp-stat ${sel === st ? 'on' : ''}`} aria-pressed={sel === st} title={STAT_NAME[st]} onClick={() => onSel(st)}>+1 {st}</button>;
        return <button key={st} className="sp-stat go" disabled={!c} title={`Level up with +1 ${STAT_NAME[st]}`} onClick={() => c && onPick(c)}>+1 {st}</button>;
      })}
    </div>
  );
}

export function Training({ camp, cs, m, onPick }: { camp: Camp; cs: Choice[]; m: Manifest | null; onPick: Pick }) {
  const openInfo = useAbilityInfo();
  const live = camp.roster.filter(u => !u.dead);
  const ready = live.filter(u => levelsReady(u) > 0), rest = live.filter(u => !levelsReady(u));
  const [sel, setSel] = useState<Record<string, Stat>>({}); // D-0252: the stat picked before the Lv 3 / Lv 5 skill
  useEffect(() => setSel({}), [ready.map(u => `${u.id}:${u.level}`).join()]);
  return (
    <div className="trn">
      {ready.length === 0 && <div className="bs-empty">No merc has the XP for a level up yet. Won quests bring XP.</div>}
      <div className="trn-ready">
        {ready.map(u => {
          const list = cs.filter(c => c.cmd.t === 'levelUp' && c.cmd.merc === u.id);
          const picks = list.filter(c => c.cmd.t === 'levelUp' && c.cmd.pick);
          const plain = list.some(c => c.cmd.t === 'levelUp' && !c.cmd.pick);
          const statSel = sel[u.id] ?? (u.career ? bestLevelStat(u) : null);
          const info = u.career?.info;
          const rolled = u.level + 1 === 3 ? info?.lv3Rolled : info?.lv5Rolled;
          return (
            <div key={u.id} className={`trn-card ${list.length ? '' : 'poor'}`}>
              <div className="trn-fig"><Figure u={u} m={m} pose={list.length ? 'attack' : 'idle'} /></div>
              <div className="trn-main">
                <div className="trn-name">{u.name} <span className="stars">{stars(u.star ?? 1)}</span></div>
                <div className="trn-lv"><span className="lvl-badge">{u.level}</span> ➜ <span className="lvl-badge next">{u.level + 1}</span>{levelsReady(u) > 1 && <small> · {levelsReady(u)} levels banked</small>}</div>
                <div className="trn-coins" title={`Each level up: +1 to three stats. Two are rolled, leaning to the talents (${info?.talents.join(', ')}); you pick the third from two. More HP, and every skill rises with the merc's level.`}><span>talents {info?.talents.join(' / ')} · {plain || !list.length ? 'level up and +1 to one you pick:' : 'pick a stat, then a skill:'}</span></div>
                <StatPick u={u} list={list} sel={statSel} onSel={plain || !list.length ? undefined : st => setSel(x => ({ ...x, [u.id]: st }))} onPick={onPick} />
                {!list.length && <div className="trn-why">Level ups happen in the shop phase, after the quest.</div>}
              </div>
              {!(picks.length > 0 || (rolled && !list.length && (u.level + 1 === 3 || u.level + 1 === 5))) && (
                <div className="trn-skills">
                  {(() => { const g = nextLevelGain(u); return (<>
                    <div className="trn-pick-h">Skills rise with the level up{g.cards ? ` · ${g.cards} new card${g.cards > 1 ? 's' : ''}` : ''}</div>
                    {g.skills.map(k => (
                      <div key={k.name} className="ms-skill"><span className="emo">{skillEmo(k.name)}</span><span className="msk-n">{k.name}<AttrTag skill={k.name} u={u} /></span><small /><b>{k.to > k.from ? `Lv ${k.from} ➜ ${k.to}` : `Lv ${k.from}`}</b></div>
                    ))}
                  </>); })()}
                </div>
              )}
              {(picks.length > 0 || (rolled && !list.length && (u.level + 1 === 3 || u.level + 1 === 5))) && (
                <div className="trn-picks">
                  <div className="trn-pick-h">Lv {u.level + 1}: learn one new {u.level + 1 === 5 ? 'check' : 'battle'} skill</div>
                  <div className="trn-pick-row">
                    {(rolled ?? []).map(k => {
                      const c = picks.find(x => x.cmd.t === 'levelUp' && x.cmd.pick === k.name && x.cmd.stat === statSel);
                      const o = pickOffer(u, k.name), cards = o?.cards ?? [], first = cards[0] ?? null; // D-0104 → D-0244: the pick shows the star and the two cards it comes with
                      return (
                        <button key={k.name} className={`pick-card s${starTier(k.star)}`} aria-disabled={!c} onClick={() => c && onPick(c)} {...(first ? pressHandlers(openInfo, { u, ab: first }) : {})}>
                          <span className="pc-ico emo">{skillEmo(k.name)}</span>
                          <span className="pc-name">{k.name}<AttrTag skill={k.name} /></span>
                          <span className="stars">{stars(k.star)}</span>
                          {first ? cards.map(a => <span key={a.id} className="pc-abs" title={abTitle(a, describe(a, u))}><span><span className="emo">{abilityIcon(a)}</span> <b>{a.name}</b> <InfoDot req={{ u, ab: a }} /></span><Reach ab={a} sm /><EstTag u={u} ab={a} /><small>{describe(a, u)}</small><ModList ab={a} /></span>) : <span className="pc-abs"><span>check skill: coins on its checks, starts at Lv {u.level - 1}</span></span>}
                          <span className="pc-go">{c ? 'Learn' : '—'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {rest.length > 0 && (
        <div className="trn-rest">
          <h4>Still training</h4>
          <div className="trn-rest-row">
            {rest.map(u => <div key={u.id} className="trn-mini"><Portrait u={u} m={m} className="pmini" /><div><b>{u.name}</b> <small>Lv {u.level}</small><XpBar u={u} /><small>{xpToNext(u.level) === Infinity ? 'max level' : `${xpToNext(u.level) - (u.career?.xp ?? 0)} XP to go`}</small></div></div>)}
          </div>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------ Recruiting Hall (and the ticket cards the Mine shares)

export function TicketCard({ t, children, i = 0 }: { t: Ticket; children?: ReactNode; i?: number }) {
  return (
    <div className={`tk k-${t.kind} s${starTier(t.star)}`} style={{ '--i': i } as CSSProperties}>
      <div className="tk-stub"><span className="emo">{t.kind === 'recruit' ? '👤' : '⛓'}</span><span className="tk-floor">≥{stars(t.star)}</span></div>
      <div className="tk-body">
        <div className="tk-kind">{t.kind === 'recruit' ? `${(t.level ?? 1) > 1 ? `Lv ${t.level} r` : 'R'}ecruit ticket` : `Lv ${t.level ?? '?'} material ticket`}</div>
        <div className="tk-line">{t.line.replace(/^🎟\s*/, '')}</div>
        {children}
      </div>
    </div>
  );
}

export function RecruitSheet({ u, m, pose = 'idle' }: { u: Unit; m: Manifest | null; pose?: Pose }) {
  const info = u.career?.info;
  const openInfo = useAbilityInfo();
  return (
    <div className="rs">
      <div className="rs-fig" title={u.career?.image}><Figure u={u} m={m} pose={pose} /></div>
      <div className="rs-main">
        <div className="rs-name"><AiText id={aiId.recruit(u.id)} quill>{u.name}</AiText> <span className="stars">{stars(u.star ?? 1)}</span></div>
        <div className="rs-sub">{info ? `${info.race} ${info.gender} · ${info.background}` : ''}</div>
        {u.career?.line && <div className="rs-line"><AiText id={aiId.recruit(u.id)}>“{u.career.line}”</AiText></div>}
        {u.stats && <div className="ms-stats sm">{STAT_ORDER.map(k => <div key={k} className={`ms-stat ${info?.talents.includes(k as never) ? 'talent' : ''}`}><em>{k}</em><b>{u.stats![k as keyof typeof u.stats]}</b></div>)}</div>}
        <div className="rs-skills">
          {(info?.battle ?? []).map(k => <span key={k.name} className="rs-sk"><span className="emo">{skillEmo(k.name)}</span><SkillName u={u} k={k.name} /><AttrTag skill={k.name} u={u} /> <span className="stars">{stars(k.star)}</span></span>)}
          {(info?.checks ?? []).map(k => <span key={k.name} className="rs-sk check"><span className="emo">{skillEmo(k.name)}</span><SkillName u={u} k={k.name} /><AttrTag skill={k.name} u={u} /> <span className="stars">{stars(k.star)}</span></span>)}
        </div>
        <div className="ms-traits">{(u.mods ?? []).map(t => <span key={t} className={`ms-trait sm k-${TRAITS[t]?.kind ?? 'x'}`} title={TRAITS[t]?.text}><span className="emo">{TRAITS[t]?.emoji ?? '•'}</span>{t}</span>)}</div>
        {u.abilities.length > 0 && ( // the abilities it shows now; the rest stay hidden until skill levels reveal them (D-0104)
          <div className="rs-abs">{u.abilities.map(a => (
            <span key={a.id} className="rs-ab" title={abTitle(a, describe(a, u))} {...pressHandlers(openInfo, { u, ab: a })}>
              <span className="emo">{abilityIcon(a)}</span>{a.name}<AttrTag ab={a} u={u} /> <ModBadge ab={a} tip={false} /> <EstTag u={u} ab={a} /> <InfoDot req={{ u, ab: a }} /><Reach ab={a} sm />
            </span>
          ))}</div>
        )}
      </div>
    </div>
  );
}

export function Recruiting({ camp, cs, m, onPick }: { camp: Camp; cs: Choice[]; m: Manifest | null; onPick: Pick }) {
  const tickets = camp.tickets.map((t, i) => ({ t, i })).filter(x => x.t.kind === 'recruit');
  const waiting = (camp.pending ?? []).filter(p => p.kind === 'recruit');
  const pullOf = (i: number) => cs.find(c => c.cmd.t === 'pull' && c.cmd.ticket === i);
  return (
    <div className="rh">
      <section className="rh-tix">
        <h3>Recruit tickets <small>pulling and hiring are free</small></h3>
        {tickets.length ? <div className="tk-row">{tickets.map(({ t, i }, n) => { const c = pullOf(i); return <TicketCard key={i} t={t} i={n}>{c ? <button className="btn-main pull" onClick={() => onPick(c)}>Pull the ticket</button> : <small className="muted">pull in the shop phase</small>}</TicketCard>; })}</div>
          : <div className="bs-empty">No recruit tickets. Quests drop them, and the Merchant always sells a plain one.</div>}
      </section>
      <section className="rh-wait">
        <h3>Waiting at the door <small>🛏 {livingCount(camp)}/{beds(camp)} beds</small></h3>
        {waiting.length ? waiting.map(p => <WaitingRecruit key={p.id} p={p} camp={camp} cs={cs} m={m} onPick={onPick} />) : <div className="bs-empty">No one waits. Pull a ticket to meet a recruit.</div>}
      </section>
    </div>
  );
}

function hireOf(cs: Choice[], p: Pending) { return { hire: cs.find(c => c.cmd.t === 'accept' && c.cmd.pending === p.id), drop: cs.find(c => c.cmd.t === 'dismiss' && c.cmd.pending === p.id) }; }

function WaitingRecruit({ p, camp, cs, m, onPick }: { p: Pending; camp: Camp; cs: Choice[]; m: Manifest | null; onPick: Pick }) {
  const { hire, drop } = hireOf(cs, p);
  return (
    <div className={`rh-card s${starTier(p.star)}`}>
      <RecruitSheet u={p.unit!} m={m} />
      <div className="rh-act">
        <div className="rh-until">{p.until <= camp.week ? 'Leaves when this week ends' : `Waits until the end of week ${p.until}`}</div>
        {hire ? <button className="btn-main" onClick={() => onPick(hire)}>Hire · free</button> : <div className="rh-why">Hire{livingCount(camp) >= beds(camp) ? ' · no free bed' : ' · shop phase'}</div>}
        {drop && <button className="btn-alt" onClick={() => onPick(drop)}>Pass</button>}
      </div>
    </div>
  );
}

// ------------------------------------------------------------ Infirmary and Tavern: slot cards, assign a merc, price

export function Care({ k, camp, cs, m, onPick }: { k: 'infirmary' | 'tavern'; camp: Camp; cs: Choice[]; m: Manifest | null; onPick: Pick }) {
  const inf = k === 'infirmary';
  const n = slots(camp, inf ? 'Infirmary' : 'Tavern');
  const here = camp.roster.filter(u => !u.dead && camp.actions?.[u.id] === k);
  const of = (u: Unit) => cs.filter(c => c.cmd.t === 'setAction' && c.cmd.merc === u.id);
  const going = new Set(camp.plan?.squad ?? []);
  const others = camp.roster.filter(u => !u.dead && camp.actions?.[u.id] !== k);
  const open = camp.phase === 'week' || camp.phase === 'prep';
  const price = (u: Unit): number => (inf ? treatPrice(u) : calmPrice(u));
  return (
    <div className="care">
      {!open && <div className="bs-note">Bookings are made in the week phase, before the quest: a stay costs the merc's week. {here.length ? 'This week’s guests are below.' : ''}</div>}
      <div className="care-slots">
        {Array.from({ length: n }, (_, i) => {
          const u = here[i];
          const home = u ? of(u).find(c => c.cmd.t === 'setAction' && c.cmd.action === 'rest') : undefined;
          return (
            <div key={i} className={`care-slot ${u ? 'full' : ''}`}>
              <div className="cs-art emo">{inf ? '🛏' : '🍺'}</div>
              {u ? <>
                <Portrait u={u} m={m} pose={u.injuries.length ? 'hurt' : 'idle'} />
                <div className="cs-name">{u.name}</div>
                <div className="cs-what">{inf ? <><span className="emo">{injuryIcon(camp.treat?.[u.id] ?? '')}</span> {camp.treat?.[u.id] ?? 'an injury'}</> : <>−{P.base.calmStress} stress <small>({u.stress} now)</small></>}</div>
                {home && <button className="btn-small" onClick={() => onPick(home)}>Send home · refund <Coin n={price(u)} /></button>}
              </> : <div className="cs-empty">{inf ? 'Empty bed' : 'Empty seat'}</div>}
            </div>
          );
        })}
      </div>
      <h3>{inf ? 'Who needs a doctor' : 'Who needs a drink'} <small>{inf ? 'treats one injury you pick' : `−${P.base.calmStress} stress`} · costs the merc's week</small></h3>
      <div className="care-list">
        {others.map(u => {
          const list = of(u).filter(c => c.cmd.t === 'setAction' && c.cmd.action === k);
          const why = going.has(u.id) ? 'on the quest' : camp.actions?.[u.id] && camp.actions[u.id] !== 'rest' ? `booked: ${camp.actions[u.id]}` : inf && !u.injuries.length ? 'no injuries' : !inf && !u.stress ? 'no stress' : here.length >= n ? `no free ${inf ? 'bed' : 'seat'}` : !open ? 'week phase only' : camp.gold < price(u) ? 'not enough gold' : '';
          return (
            <div key={u.id} className={`care-row ${list.length ? '' : 'off'}`}>
              <Portrait u={u} m={m} className="pmini" pose={u.injuries.length ? 'hurt' : 'idle'} />
              <div className="cr-who"><b>{u.name}</b><small>Lv {u.level}</small><div className="cr-v"><Pips stress={u.stress} /><span>{u.stress}</span></div></div>
              <div className="cr-inj">{u.injuries.map(i => <span key={i} title={INJURIES[i]?.text}><span className="emo">{injuryIcon(i)}</span>{i}</span>)}{!u.injuries.length && inf && <span className="muted">unhurt</span>}</div>
              <div className="cr-btns">
                {list.map(c => <button key={c.id} className="btn-main" onClick={() => onPick(c)}>{inf ? `Treat ${c.cmd.t === 'setAction' ? c.cmd.injury : ''}` : 'Book a seat'} · <Coin n={price(u)} /></button>)}
                {!list.length && <span className="cr-why">{why || '—'} · <Coin n={price(u)} /></span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ------------------------------------------------------------ Merchant

export function Merchant({ camp, cs, onPick }: { camp: Camp; cs: Choice[]; onPick: Pick }) {
  const stock = camp.stock ?? [];
  return (
    <div className="mer">
      <div className="mer-say">“Fresh off the road. Prices are firm; the stock turns over every week.”</div>
      <div className="mer-counter">
        {stock.map((it, i) => {
          const c = cs.find(x => x.cmd.t === 'buy' && x.cmd.item === i);
          const price = c ? priceOf(c.label) ?? it.price : it.price;
          const t = it.ticket;
          return (
            <div key={`${i}-${it.price}`} className={`ware2 ${it.kind} ${t ? `s${starTier(t.star)} k-${t.kind}` : ''} ${c ? '' : 'off'}`} style={{ '--i': i } as CSSProperties}>
              <div className="w2-tag"><Coin n={price} />{price === 0 && <small>free</small>}</div>
              <div className="w2-ico emo">{it.kind === 'hone' ? '🪨' : t!.kind === 'recruit' ? '👤' : '⛓'}</div>
              <div className="w2-name">{it.kind === 'hone' ? 'A hone' : t!.kind === 'recruit' ? 'Recruit ticket' : `Lv ${t!.level} material ticket`}</div>
              <div className="w2-star">{t ? <>at least <span className="stars">{stars(t.star)}</span></> : 'one kit level, or it shatters'}</div>
              {c ? <button className="btn-main" onClick={() => onPick(c)}>Buy</button> : <div className="w2-why">{camp.phase === 'shop' ? 'not enough gold' : 'shop phase'}</div>}
            </div>
          );
        })}
        {!stock.length && <div className="bs-empty">Sold out. New stock next week.</div>}
      </div>
      <div className="mer-foot"><span>👤 Recruit tickets go to the <b>Recruiting Hall</b> (hiring is free)</span><span>⛓ Material tickets go to the <b>Mine</b> (taking is free), 🪨 hones to the <b>Forge</b> (forging costs extra)</span><span>Held: 🎟 {camp.tickets.length} · 🪨 {camp.hones ?? 0}</span></div>
    </div>
  );
}

// ------------------------------------------------------------ Forge: materials, the anvil preview, hones

export function Forge({ camp, cs, m, onPick }: { camp: Camp; cs: Choice[]; m: Manifest | null; onPick: Pick }) {
  const mats = camp.materials ?? [];
  const [matId, setMat] = useState<number | null>(mats[0]?.id ?? null);
  const live = camp.roster.filter(u => !u.dead);
  const [mercId, setMerc] = useState<string | null>(live[0]?.id ?? null);
  const mat = mats.find(x => x.id === matId) ?? mats[0] ?? null;
  const merc = live.find(u => u.id === mercId) ?? live[0] ?? null;
  const tickets = camp.tickets.filter(x => x.kind === 'material').length, waiting = (camp.pending ?? []).filter(p => p.kind === 'material').length;
  const forgeC = mat && merc ? cs.find(c => c.cmd.t === 'forge' && c.cmd.material === mat.id && c.cmd.merc === merc.id) : undefined;
  const hones = cs.filter(c => c.cmd.t === 'hone');
  const cap = gearMax(camp);
  return (
    <div className="frg">
      <section className="frg-mats">
        <h3>Materials</h3>
        {(tickets > 0 || waiting > 0) && <div className="frg-mine">⛏ {[tickets ? `${tickets} material ticket${tickets === 1 ? '' : 's'} to pull` : '', waiting ? `${waiting} pulled material${waiting === 1 ? '' : 's'} to take` : ''].filter(Boolean).join(' · ')} at the <b>Mine</b>.</div>}
        {mats.length > 0 && <div className="frg-sub">Ready to forge</div>}
        {mats.map(mt => <button key={mt.id} className={`frg-pickmat ${mat?.id === mt.id ? 'sel' : ''}`} onClick={() => setMat(mt.id)}><MatCard mt={mt} /></button>)}
        {!mats.length && <div className="bs-empty">No materials. Pull material tickets at the Mine and take what comes out; quests, the Mine and the Merchant bring the tickets.</div>}
      </section>
      <section className="frg-anvil">
        <h3>The anvil <small>kits up to Lv {cap}</small></h3>
        <div className="frg-for">
          {live.map(u => <button key={u.id} className={`frg-merc ${merc?.id === u.id ? 'sel' : ''}`} onClick={() => setMerc(u.id)} title={u.name}><Portrait u={u} m={m} className="pmini" /><span>{u.name}</span><small>kit Lv {u.kit?.level ?? 0}</small></button>)}
        </div>
        {mat && merc ? <ForgePreview camp={camp} mt={mat} u={merc} c={forgeC} onPick={onPick} /> : <div className="frg-cold"><span className="emo">⚒</span><div>{mats.length ? 'Pick a material and a merc.' : tickets || waiting ? 'The anvil is cold. Pull a material ticket at the Mine and take the material to forge a kit.' : 'The anvil is cold. Material tickets come from quests, the Mine and the Merchant; pull them at the Mine.'}</div></div>}
      </section>
      <section className="frg-hone">
        <h3>Hone <small>🪨 {camp.hones ?? 0} held</small></h3>
        <div className="bs-note sm">A hone lifts a kit one level and keeps its mods. A fail shatters the kit.</div>
        {live.flatMap(u => [...(u.kit ? [{ k: u.kit, worn: true }] : []), ...(u.career?.locker ?? []).map(k => ({ k, worn: false }))].map(({ k, worn }) => {
          const c = hones.find(x => x.cmd.t === 'hone' && x.cmd.kit === k.id && x.cmd.merc === u.id);
          const p = honeChance(k.star);
          return (
            <div key={k.id} className={`hone-row ${c ? '' : 'off'}`}>
              <div className="hr-top"><Portrait u={u} m={m} className="pmicro" /><div><b>{k.name}</b><small>{u.name}{worn ? ' · worn' : ' · locker'} · <span className="stars">{stars(k.star)}</span></small></div><span className="hr-lv">Lv {k.level}{k.level < cap ? ` ➜ ${k.level + 1}` : ' (cap)'}</span></div>
              <div className="risk" title={`${Math.round(p * 100)}% holds · ${Math.round((1 - p) * 100)}% shatters`}><i className="ok" style={{ width: `${p * 100}%` }}>{Math.round(p * 100)}%</i><i className="bad">💥 {Math.round((1 - p) * 100)}%</i></div>
              <div className="hr-btm">{c ? <button className="btn-alt danger" onClick={() => onPick(c)}>Hone · <Coin n={honePrice(k.level)} /> + 🪨</button> : <small className="muted">{k.level >= cap ? `at the Forge's cap (Lv ${cap})` : !(camp.hones ?? 0) ? 'no hone' : camp.phase !== 'shop' ? 'shop phase' : `${honePrice(k.level)} gold`}</small>}</div>
            </div>
          );
        }))}
      </section>
    </div>
  );
}

function MatCard({ mt }: { mt: Material }) {
  return (
    <div className={`mat s${starTier(mt.star)}`}>
      <span className="mat-ico emo">⛓</span>
      <div><b><AiText id={aiId.material(mt.id)} quill>{mt.name}</AiText></b><small>Lv {mt.level} · <span className="stars">{stars(mt.star)}</span></small><AiText id={aiId.material(mt.id)} className="mat-tr">{mt.traits.map(t => <span key={t}><span className="emo">{TRAIT_EMOJI[t] ?? ''}</span>{t}</span>)}</AiText></div>
    </div>
  );
}

/** what the anvil would make: level (≤ the Forge's cap), star, price, the mod count odds (D-0141) and the mods the traits lean to (fit the merc) */
function ForgePreview({ camp, mt, u, c, onPick }: { camp: Camp; mt: Material; u: Unit; c?: Choice; onPick: Pick }) {
  const fp = forgePreview({ campaign: camp }, mt.id, u.id);
  if (!fp) return null;
  return (
    <div className="fp">
      <div className="fp-out">
        <div className={`fp-kit s${starTier(fp.star)}`}><span className="kit-lv"><small>Lv</small>{fp.level}</span><div><b>New kit for {u.name}</b><span className="stars">{stars(fp.star)}</span>{fp.capped && <small className="warn">material Lv {mt.level}, the Forge caps at {fp.level}</small>}</div></div>
        <div className="fp-vs">worn now: {u.kit ? <>Lv {u.kit.level} {stars(u.kit.star)} · {u.kit.mods.length} mod{u.kit.mods.length === 1 ? '' : 's'}</> : 'none'}</div>
      </div>
      <div className="fp-odds"><span>Mods</span>{fp.modOdds.map((w, n) => (w > 0 ? <span key={n} className="fp-o"><b>{n}</b><i style={{ height: `${Math.max(6, w * 0.5)}px` }} />{w}%</span> : null))}</div>
      <div className="fp-lean"><span>Traits favour</span>{fp.favoured.length ? fp.favoured.map(md => <span key={md.id} className="kit-mod"><span className="emo">{TRAIT_EMOJI[md.trait]}</span>{md.text}</span>) : <span className="muted">no trait mod fits {u.name}: any of {fp.pool.length} mods</span>}</div>
      {c ? <button className="btn-main huge forge-btn" onClick={() => onPick(c)}>⚒ Forge · <Coin n={fp.price} /></button> : <div className="fp-why"><Coin n={fp.price} /> · {camp.phase !== 'shop' ? 'forge in the shop phase' : 'not enough gold'}</div>}
      <small className="muted">The new kit is worn at once; the old one goes to the locker.</small>
    </div>
  );
}

// ------------------------------------------------------------ Mine

/** the Mine (D-0216 → D-0236): pull material tickets like recruits at the Recruiting Hall (pull -> reveal -> take or let go); it digs nothing */
export function Mine({ camp, cs, onPick }: { camp: Camp; cs: Choice[]; onPick: Pick }) {
  const tickets = camp.tickets.map((t, i) => ({ t, i })).filter(x => x.t.kind === 'material');
  const waiting = (camp.pending ?? []).filter(p => p.kind === 'material');
  const mats = camp.materials ?? [];
  const pullOf = (i: number) => cs.find(c => c.cmd.t === 'pull' && c.cmd.ticket === i);
  return (
    <div className="rh mine2">
      <section className="rh-tix">
        <h3>Material tickets <small>pulling and taking are free</small></h3>
        {tickets.length ? <div className="tk-row">{tickets.map(({ t, i }, n) => { const c = pullOf(i); return <TicketCard key={i} t={t} i={n}>{c ? <button className="btn-main pull" onClick={() => onPick(c)}>Pull the ticket</button> : <small className="muted">pull in the shop phase</small>}</TicketCard>; })}</div>
          : <div className="bs-empty">No material tickets. Quests drop them, and the Merchant sells them.</div>}
      </section>
      <section className="rh-wait">
        <h3>At the pithead <small>a pulled material waits until the end of the next week</small></h3>
        {waiting.length ? waiting.map(p => <WaitingMaterial key={p.id} p={p} camp={camp} cs={cs} onPick={onPick} />) : <div className="bs-empty">Nothing waits. Pull a ticket to dig up a material.</div>}
        {mats.length > 0 && <div className="mine-owned"><div className="frg-sub">Taken, ready at the Forge</div><div className="mo-mats">{mats.map(mt => <MatCard key={mt.id} mt={mt} />)}</div></div>}
      </section>
    </div>
  );
}

function WaitingMaterial({ p, camp, cs, onPick }: { p: Pending; camp: Camp; cs: Choice[]; onPick: Pick }) {
  const { hire, drop } = hireOf(cs, p);
  const mt = p.material!;
  return (
    <div className={`rh-card mat-card s${starTier(p.star)}`}>
      <div className="mw-main">
        <MatCard mt={mt} />
        <small className="muted">Then the Forge makes a Lv {Math.min(mt.level, gearMax(camp))} kit from it for <Coin n={forgePrice(Math.min(mt.level, gearMax(camp)), mt.star)} /> more.</small>
      </div>
      <div className="rh-act">
        <div className="rh-until">{p.until <= camp.week ? 'Sold to someone else when this week ends' : `Waits until the end of week ${p.until}`}</div>
        {hire ? <button className="btn-main" onClick={() => onPick(hire)}>Take · free</button> : <div className="rh-why">Take · shop phase</div>}
        {drop && <button className="btn-alt" onClick={() => onPick(drop)}>Let go</button>}
      </div>
    </div>
  );
}

// ------------------------------------------------------------ Prestige: the tier ladder as banners

export function Prestige({ camp, buy, onPick }: { camp: Camp; buy?: Choice; onPick: Pick }) {
  const pi = prestigeInfo(camp);
  const top = Math.max(10, camp.tier + 1);
  return (
    <div className="prs">
      <div className="prs-row">
        {Array.from({ length: top }, (_, i) => i + 1).map(t => {
          const st = t < camp.tier ? 'past' : t === camp.tier ? 'now' : t === pi.next ? 'next' : 'far';
          return (
            <div key={t} className={`ban ${st} ${t === pi.next && pi.met ? 'met' : ''}`}>
              <div className="ban-rod" />
              <div className="ban-cloth">
                <div className="ban-r">{roman(t)}</div>
                <div className="ban-t">{t <= 10 ? TITLES[t] : titleOf(t)}</div>
                {st === 'past' && <div className="ban-ok">✔</div>}
                {st === 'now' && <div className="ban-now">now</div>}
                {t > camp.tier && t <= 10 && <div className="ban-deed" title={deedText(t)}>{t === pi.next && deedMet(camp, t) ? '✔ ' : ''}{deedText(t)}</div>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="prs-next">
        <div className="pn-h">Next: <b>{roman(pi.next)} · The {pi.title}</b></div>
        <div className="pn-grid">
          <div className={`pn-deed ${pi.met ? 'met' : ''}`}><label>Deed</label>{pi.met ? '✔ ' : '📜 '}{pi.deed}</div>
          <div className="pn-cost"><label>Cost</label>{pi.auto ? <span>free: comes the moment the deed is met</span> : <Coin n={pi.price} big />}</div>
          <div className="pn-unl"><label>Unlocks</label>{pi.unlocks.map(x => <span key={x}>{x}</span>)}</div>
        </div>
        {buy ? <button className="btn-main huge" onClick={() => onPick(buy)}>Raise the banner</button> : <div className="pn-why">{pi.auto ? 'The banner rises by itself when the deed is met (D-0256).' : `${pi.block ?? ''}${camp.phase !== 'shop' ? ' · Prestige is bought in the shop phase' : ''}`}</div>}
      </div>
    </div>
  );
}

// ------------------------------------------------------------ reveal moments: what the last command did, from the state before and after

export type Reveal =
  | { k: 'level'; id: number; before: Unit; after: Unit }
  | { k: 'recruit'; id: number; floor: number; p: Pending }
  | { k: 'material'; id: number; floor: number; p: Pending }
  | { k: 'forge'; id: number; u: Unit; kit: Kit }
  | { k: 'hone'; id: number; u: Unit; before: Kit; after: Kit | null }
  | { k: 'prestige'; id: number; tier: number }
  | { k: 'dawn'; id: number; week: number; lines: string[] };

export function revealOf(before: GameState, after: GameState, cmds: Command[], events: GameEvent[], id: number): Reveal | null {
  const b = before.campaign, a = after.campaign;
  if (!b || !a || cmds.length !== 1) return null;
  const cmd = cmds[0]!;
  const unit = (c: Camp, mid: string) => c.roster.find(u => u.id === mid);
  switch (cmd.t) {
    case 'levelUp': { const u0 = unit(b, cmd.merc), u1 = unit(a, cmd.merc); return u0 && u1 && u1.level > u0.level ? { k: 'level', id, before: u0, after: u1 } : null; }
    case 'pull': {
      const t = b.tickets[cmd.ticket], fresh = (a.pending ?? []).find(p => !(b.pending ?? []).some(q => q.id === p.id));
      if (!t || !fresh) return null;
      return fresh.kind === 'recruit' ? { k: 'recruit', id, floor: t.star, p: fresh } : { k: 'material', id, floor: t.star, p: fresh };
    }
    case 'forge': { const u = unit(a, cmd.merc); return u?.kit ? { k: 'forge', id, u, kit: u.kit } : null; }
    case 'hone': {
      const u0 = unit(b, cmd.merc), u1 = unit(a, cmd.merc);
      const k0 = [u0?.kit, ...(u0?.career?.locker ?? [])].find(k => k?.id === cmd.kit);
      const k1 = [u1?.kit, ...(u1?.career?.locker ?? [])].find(k => k?.id === cmd.kit) ?? null;
      return u1 && k0 ? { k: 'hone', id, u: u1, before: k0, after: k1 } : null;
    }
    case 'prestige': return a.tier > b.tier ? { k: 'prestige', id, tier: a.tier } : null;
    case 'continue': return b.phase === 'shop' && a.week > b.week ? { k: 'dawn', id, week: a.week, lines: events.filter((e): e is Extract<GameEvent, { t: 'info' }> => e.t === 'info').map(e => e.text) } : null;
    default: return null;
  }
}

/** a short timer-driven sequence: returns the current beat; a click jumps to the end */
function useBeats(n: number, ms: number, key: number, cap = n): [number, () => void] {
  const [beat, setBeat] = useState(0);
  useEffect(() => { setBeat(0); }, [key]);
  useEffect(() => { if (beat >= Math.min(n, cap)) return; const t = setTimeout(() => setBeat(x => x + 1), ms); return () => clearTimeout(t); }, [beat, n, ms, cap]);
  return [beat, () => setBeat(n)];
}

export function RevealView({ r, camp, cs, m, onPick, onDone }: { r: Reveal; camp: Camp; cs: Choice[]; m: Manifest | null; onPick: Pick; onDone: () => void }) {
  switch (r.k) {
    case 'level': return <LevelReveal r={r} m={m} onDone={onDone} />;
    case 'recruit': return <PullReveal r={r} camp={camp} cs={cs} m={m} onPick={onPick} onDone={onDone} />;
    case 'material': return <PullReveal r={r} camp={camp} cs={cs} m={m} onPick={onPick} onDone={onDone} />;
    case 'forge': return <ForgeReveal r={liveForge(r, camp)} m={m} onDone={onDone} />;
    case 'hone': return <HoneReveal r={r} m={m} onDone={onDone} />;
    case 'prestige': return <PrestigeReveal r={r} onDone={onDone} />;
    case 'dawn': return <DawnReveal r={r} camp={camp} onDone={onDone} />;
  }
}

function LevelReveal({ r, m, onDone }: { r: Extract<Reveal, { k: 'level' }>; m: Manifest | null; onDone: () => void }) {
  const { before: b, after: a } = r;
  const coins: string[] = [];
  for (const k of STAT_ORDER) for (let i = 0; i < (a.stats![k] - b.stats![k]); i++) coins.push(k);
  const skillUps = [
    ...Object.entries(a.skills ?? {}).map(([k, v]) => ({ k, from: b.skills?.[k]?.level ?? 0, to: v.level })),
    ...Object.entries(a.career?.checks ?? {}).map(([k, v]) => ({ k, from: b.career?.checks[k] ?? 0, to: v })),
  ].filter(x => x.to > x.from);
  const fresh = a.abilities.filter(x => !b.abilities.some(y => y.id === x.id));
  const openInfo = useAbilityInfo();
  const [beat, skip] = useBeats(coins.length + 3, 650, r.id);
  useEffect(() => { sfx('levelUp'); }, [r.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const landed = (k: string): number => coins.slice(0, Math.max(0, beat - 1)).filter(x => x === k).length;
  return (
    <div className="rv-ov" onClick={beat >= coins.length + 3 ? onDone : skip}>
      <div className="rv lvl">
        <div className="rv-rays" />
        <div className="rv-fig"><Figure u={a} m={m} pose="attack" /></div>
        <div className="rv-main">
          <div className="rv-kicker">{a.name}</div>
          <div className="rv-title">Level {a.level}!</div>
          <div className="lv-stats">
            {STAT_ORDER.map(k => {
              const n = landed(k);
              return (
                <div key={k} className={`ms-stat ${n ? 'up' : ''}`}>
                  <div className="lv-drop">{coins.map((c, i) => (c === k && beat - 1 >= i ? <i key={i} className="ccoin heads land" style={{ '--j': coins.slice(0, i).filter(x => x === k).length } as CSSProperties}>+1</i> : null))}</div>
                  <em>{k}</em><b key={n}>{b.stats![k] + n}</b>
                </div>
              );
            })}
          </div>
          {beat > coins.length && (
            <div className="lv-after">
              {a.maxHp !== b.maxHp && <span className="lv-chip">❤ Max HP {b.maxHp} ➜ {a.maxHp}</span>}
              {skillUps.map(s => <span key={s.k} className="lv-chip"><span className="emo">{skillEmo(s.k)}</span>{s.k}<AttrTag skill={s.k} u={a} /> {s.from ? `${s.from} ➜ ${s.to}` : 'learned!'}</span>)}
            </div>
          )}
          {beat > coins.length + 1 && fresh.length > 0 && (
            <div className="lv-new">
              <div className="lv-new-h">New abilities</div>
              <div className="lv-new-row">{fresh.map((x, i) => <div key={x.id} className="lv-ab" style={{ '--i': i } as CSSProperties} title={abTitle(x, describe(x, a))} {...pressHandlers(openInfo, { u: a, ab: x })}><span className="emo">{abilityIcon(x)}</span><b>{x.name}<AttrTag ab={x} u={a} /> <InfoDot req={{ u: a, ab: x }} /></b><Reach ab={x} sm /><EstTag u={a} ab={x} /><small>{describe(x, a)}</small><ModList ab={x} /><em className={a.equipped.includes(x.id) ? 'eq' : 'kn'}>{a.equipped.includes(x.id) ? 'equipped' : 'known: swap it in at the Barracks (merc sheet)'}</em></div>)}</div>
            </div>
          )}
          <div className="rv-hint">{beat >= coins.length + 3 ? 'Click to continue' : 'Click to skip'}</div>
        </div>
      </div>
    </div>
  );
}

const PULL_HOLD_MS = 9000; // working (step 4): the longest a pull reveal waits for the recruit's or material's AI text

function PullReveal({ r, camp, cs, m, onPick, onDone }: { r: Extract<Reveal, { k: 'recruit' | 'material' }>; camp: Camp; cs: Choice[]; m: Manifest | null; onPick: Pick; onDone: () => void }) {
  const star = r.p.star, full = Math.ceil(star);
  const p = (camp.pending ?? []).find(x => x.id === r.p.id) ?? r.p;
  // the recruit steps out once its AI text is in (AI skill picks rebuild it: never show one recruit turn into another), at most P_HOLD ms
  const writing = useAiWait(p.unit ? aiId.recruit(p.unit.id) : p.material ? aiId.material(p.material.id) : null);
  const [late, setLate] = useState(false);
  useEffect(() => { setLate(false); const t = setTimeout(() => setLate(true), PULL_HOLD_MS); return () => clearTimeout(t); }, [r.id]);
  const hold = writing && !late;
  const [beat0, skip] = useBeats(full + 3, 520, r.id, hold ? full + 1 : full + 3);
  const beat = hold ? Math.min(beat0, full) : beat0;
  const { hire, drop } = hireOf(cs, p);
  const done = beat >= full + 3;
  const bonus = star - r.floor;
  const tier = starTier(star);
  const act = (c?: Choice): void => { if (c) onPick(c); onDone(); };
  return (
    <div className="rv-ov gacha" onClick={done ? undefined : skip}>
      <div className={`rv pull s${tier} ${beat >= 1 ? 'open' : ''}`} onClick={e => { if (done) e.stopPropagation(); }}>
        <div className="pull-burst" />
        {beat < 1 && <div className="pull-ticket"><span className="emo">🎟</span><b>≥{stars(r.floor)}</b></div>}
        <div className="pull-stars">
          {Array.from({ length: full }, (_, i) => {
            const half = i === full - 1 && star % 1 !== 0;
            const extra = i + (half ? 0.5 : 1) > r.floor;
            return beat >= i + 1 ? <span key={i} className={`pstar ${extra ? 'extra' : ''} ${half ? 'half' : ''}`}>{half ? '½' : '★'}</span> : <span key={i} className="pstar ghost">★</span>;
          })}
        </div>
        {hold && beat0 > full && <div className="pull-up ai-wait"><span className="emo">✍</span> {r.k === 'recruit' ? 'The recruit steps in' : 'The material is unwrapped'}…<small> (AI text on its way)</small></div>}
        {beat >= full + 1 && bonus > 0 && <div className="pull-up">+{stars(bonus)} over the ticket!</div>}
        {beat >= full + 1 && (r.k === 'recruit' ? <div className="pull-who"><RecruitSheet u={p.unit!} m={m} pose={beat >= full + 2 ? 'attack' : 'idle'} /></div>
          : <div className="pull-who mat-who"><MatCard mt={p.material!} /></div>)}
        {done && (
          <div className="pull-act">
            {hire ? <button className="btn-main huge" onClick={() => act(hire)}>{r.k === 'recruit' ? 'Hire' : 'Take'} · free</button>
              : <div className="rh-why">{r.k === 'recruit' ? 'Hire' : 'Take'}{r.k === 'recruit' && livingCount(camp) >= beds(camp) ? ' · no free bed' : ' · shop phase'}</div>}
            {drop && <button className="btn-alt" onClick={() => act(drop)}>{r.k === 'recruit' ? 'Pass' : 'Let go'}</button>}
            <button className="btn-link" onClick={onDone}>Decide later (waits until the end of week {p.until})</button>
            {r.k === 'material' && p.material && <div className="pull-note">Then the Forge makes a kit from it for <Coin n={forgePrice(Math.min(p.material.level, gearMax(camp)), p.material.star)} /> more (you hold <Coin n={camp.gold} />).</div>}
            {r.k === 'recruit' && <div className="pull-note">A hired recruit joins the roster at once and can go on next week's quest.</div>}
          </div>
        )}
        {!done && <div className="rv-hint">Click to skip</div>}
      </div>
    </div>
  );
}

/** the forged kit as it is now: its AI name and line land after the forge */
function liveForge(r: Extract<Reveal, { k: 'forge' }>, camp: Camp): Extract<Reveal, { k: 'forge' }> {
  const u = camp.roster.find(x => x.id === r.u.id), kit = u && [u.kit, ...(u.career?.locker ?? [])].find(k => k?.id === r.kit.id);
  return u && kit ? { ...r, u, kit } : r;
}

function ForgeReveal({ r, m, onDone }: { r: Extract<Reveal, { k: 'forge' }>; m: Manifest | null; onDone: () => void }) {
  const [beat, skip] = useBeats(3 + r.kit.mods.length, 550, r.id);
  const done = beat >= 3 + r.kit.mods.length;
  return (
    <div className="rv-ov" onClick={done ? onDone : skip}>
      <div className="rv forge">
        <div className="anvil"><span className="emo hammer">🔨</span><div className="anvil-spark" /><span className="emo">⚒</span></div>
        {beat >= 1 && <>
          <div className="rv-kicker">The Forge rings</div>
          <div className="rv-title sm"><AiText id={aiId.kit(r.kit.id)} quill>{r.kit.name}</AiText></div>
          <div className="fr-row">
            <div className="rv-fig sm"><Figure u={r.u} m={m} pose="attack" /></div>
            <KitCard k={{ ...r.kit, mods: r.kit.mods.slice(0, Math.max(0, beat - 2)) }} worn fresh />
          </div>
          <div className="fr-note">{r.u.name} wears it now. {r.kit.mods.length ? `${r.kit.mods.length} mod${r.kit.mods.length === 1 ? '' : 's'} rolled.` : 'No mods this time.'}</div>
        </>}
        <div className="rv-hint">{done ? 'Click to continue' : 'Click to skip'}</div>
      </div>
    </div>
  );
}

function HoneReveal({ r, m, onDone }: { r: Extract<Reveal, { k: 'hone' }>; m: Manifest | null; onDone: () => void }) {
  const [beat, skip] = useBeats(4, 520, r.id);
  const ok = !!r.after;
  const done = beat >= 4;
  return (
    <div className="rv-ov" onClick={done ? onDone : skip}>
      <div className={`rv hone ${done ? (ok ? 'ok' : 'bad') : ''}`}>
        <div className={`anvil ${beat < 3 ? 'striking' : ''}`}><span className="emo hammer">🔨</span><div className="anvil-spark" /><span className="emo">{done && !ok ? '💥' : '🪨'}</span></div>
        <div className="rv-kicker">{r.u.name}'s {r.before.name}</div>
        {done ? <>
          <div className={`rv-title ${ok ? '' : 'bad'}`}>{ok ? 'The hone holds!' : 'It shatters!'}</div>
          <div className="fr-row">
            <div className="rv-fig sm"><Figure u={r.u} m={m} pose={ok ? 'attack' : 'hurt'} /></div>
            {ok ? <KitCard k={r.after!} worn fresh /> : <div className="kit shattered"><b>{r.before.name}</b><small>Lv {r.before.level} · lost</small></div>}
          </div>
          {ok && <div className="fr-note">Lv {r.before.level} ➜ {r.after!.level}, mods kept.</div>}
          {!ok && <div className="fr-note">{r.u.kit ? `${r.u.name} wears ${r.u.kit.name} (Lv ${r.u.kit.level}) now.` : `${r.u.name} has no kit left.`}</div>}
        </> : <div className="rv-title sm">{['Strike…', 'Strike…', 'Strike…', '…'][beat]}</div>}
        <div className="rv-hint">{done ? 'Click to continue' : 'Click to skip'}</div>
      </div>
    </div>
  );
}

function PrestigeReveal({ r, onDone }: { r: Extract<Reveal, { k: 'prestige' }>; onDone: () => void }) {
  const un = tierUnlocks(r.tier);
  return (
    <div className="rv-ov" onClick={onDone}>
      <div className="rv prestige">
        <div className="rv-rays" />
        <div className="ban big now"><div className="ban-rod" /><div className="ban-cloth unfurl"><div className="ban-r">{roman(r.tier)}</div><div className="ban-t">{titleOf(r.tier)}</div></div></div>
        <div className="rv-kicker">The banner rises</div>
        <div className="rv-title">The {titleOf(r.tier)}</div>
        <div className="lv-after">{un.map(x => <span key={x} className="lv-chip">{x}</span>)}</div>
        <div className="rv-hint">Click to continue</div>
      </div>
    </div>
  );
}

function DawnReveal({ r, camp, onDone }: { r: Extract<Reveal, { k: 'dawn' }>; camp: Camp; onDone: () => void }) {
  return (
    <div className="rv-ov dawn" onClick={onDone}>
      <div className="rv dawn">
        <div className="dawn-sun" />
        <div className="rv-kicker">A new week dawns</div>
        <div className="rv-title">Week {r.week}</div>
        <div className="dawn-lines">{r.lines.slice(-6).map((l, i) => <div key={i} style={{ '--i': i } as CSSProperties}>{l}</div>)}</div>
        <div className="dawn-sum">{camp.board.length} quests on the board · <Coin n={camp.gold} /> · {(camp.stock ?? []).length} wares at the Merchant</div>
        <button className="btn-main huge" onClick={onDone}>To the square</button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------ leaving town: the shop phase's end

export function LeaveTown({ camp, cs, endWeek, onPick, onCancel }: { camp: Camp; cs: Choice[]; endWeek: Choice; onPick: Pick; onCancel: () => void }) {
  void cs;
  const live = camp.roster.filter(u => !u.dead);
  const ready = live.filter(u => levelsReady(u) > 0);
  const tix = camp.tickets.length;
  const leaving = (camp.pending ?? []).filter(p => p.until <= camp.week);
  const mats = (camp.materials ?? []).length;
  const notes: ReactNode[] = [];
  if (ready.length) notes.push(<>⬆ {ready.map(u => u.name).join(', ')} could level up at the Training Hall.</>);
  if (tix) notes.push(<>🎟 {tix} ticket{tix === 1 ? '' : 's'} unpulled (they keep).</>);
  if (leaving.length) notes.push(<>🚪 {leaving.map(p => (p.unit ? p.unit.name : p.material!.name)).join(', ')} leave{leaving.length === 1 ? 's' : ''} for good when the week ends.</>);
  if (mats) notes.push(<>⛓ {mats} material{mats === 1 ? '' : 's'} waiting at the Forge (they keep).</>);
  return (
    <div className="overlay" onClick={onCancel}>
      <div className="leave" onClick={e => e.stopPropagation()}>
        <div className="lv-moon" />
        <h2>Night falls on week {camp.week}</h2>
        <div className="leave-sub">The company sleeps. Tomorrow: a new board, new stock at the Merchant, and the Mine’s dig.</div>
        {notes.length > 0 ? <ul className="leave-notes">{notes.map((n, i) => <li key={i}>{n}</li>)}</ul> : <div className="leave-ok">Nothing left undone.</div>}
        <div className="leave-btns">
          <button className="btn-alt" onClick={onCancel}>Stay in town</button>
          <button className="btn-main huge" onClick={() => onPick(endWeek)}>Sleep ▸ Week {camp.week + 1}</button>
        </div>
      </div>
    </div>
  );
}

export { byId };
