// Merc card (D-0298, D-0319, D-0320; the mock's S.merc, the character sheet look): the splash and its six poses (the fixed set's
// sheet for its race, gender and top skill, D-0327); name, star, level, backstory; XP and the Level up click gated by Morale;
// HP, wage, Morale; five attributes with their small effects; battle skills (star, level, cap, ability, its mods, the combat
// sheet) and weak abilities (D-0331: base skill, its level, half power); skills, battle and work (D-0332: battle, common or specific by row
// colour; star, level, cap, attribute and the level it works at); traits by kind; injuries; room and relic; Dismiss. Thralls
// use the same card (Terror for Morale). D-0427 removed the kit and its locker; Materials are forged at the Smithy's forge.

import { useState } from 'react';
import type { Choice, Merc } from '../../engine/types';
import { ABILITIES, ATTRS, COMMON_SKILLS, TRAIT_ATTRS, isBattleSkill, type Attr, type SkillName } from '../../engine/data';
import {
  P, hungerStatus, abilityLevel, attrFrom10, attrTenths, attrBonus, signedTenths, tenths, captiveStatus, effLevel, findCaptive, fightMerc, levelWhy, maxHp, modLabel, power, skillAttr, skillBar, starCap, starText, trainedLevel, wage, worthOf, xpBar, xpToNext,
  unitStar, starUpOpen, starUpRows,
} from '../../engine/index';
import { SKILL_ICON, byId, findChoice, pct, r1 } from '../look';
import { ChoiceBtn, Profile, Face, Poses, Splash, Stars } from '../ui';
import { ScreenHead } from './common';
import { jobText } from './Board';
import { ATTR_DOES, ATTR_ICON, RelicSlot, Rest, traitIcon, unitOf } from './parts';
import { WhoIcons } from '../icons';
import type { ScreenProps } from './props';

const round1 = (x: number): number => Math.round(x * 10) / 10;
/** D-0457: an attribute's value, one decimal (the engine's tenths divided once here), and the relic's part on its own line: "11.3", "11.8 with the relic". */
function AttrValue({ m, a }: { m: Merc; a: Attr }) {
  const own = attrTenths(m, a, false), all = attrTenths(m, a);
  return <><b className="mono">{tenths(own)}</b>{all !== own ? <small>{tenths(all)} with the relic</small> : null}</>;
}
const sign = (x: number): string => (x > 0 ? `+${x}` : x < 0 ? `−${Math.abs(x)}` : '±0');

function Art({ m }: { m: Merc }) {
  return (
    <div className="box art">
      <Splash m={m} name={m.name} className="splashimg" />
      <Poses m={m} />
    </div>
  );
}

/**
 * D-0474 (D-0308, D-0468): the merc card's Skill Star-up box: each skill below 5★ with its next ½★, the listed buy ("Raise Smithing
 * to ★★½") and its cost, or the cost and what is short; the engine's rows (starUpRows) and choices (su<k>), as the CLI prints them.
 */
function StarUps({ s, cs, send, m }: Pick<ScreenProps, 's' | 'cs' | 'send'> & { m: Merc }) {
  if (!starUpOpen(s)) return <p className="note small">Skill Star-up opens with the Library: any skill rises ½★ a step for gold and goods, never Prestige.</p>;
  const rows = starUpRows(s, m);
  if (!rows.length) return <p className="note small">Every skill is at 5★.</p>;
  return (
    <div className="starups">
      {rows.map(r => {
        const c: Choice | undefined = byId(cs, r.id);
        return (
          <div key={r.skill} className="starup">
            <ChoiceBtn c={c} send={send} kind="small" why={`${r.costText}: ${r.why ?? ''}`} title={`${c?.label ?? ''} · the skill keeps its level; never Prestige`}>⬆ {SKILL_ICON[r.skill] ?? '•'} {r.skill} to <Stars n={r.to} /></ChoiceBtn>
            <span className="note small">{r.costText}{r.why ? ` · ${r.why}` : ''}</span>
          </div>
        );
      })}
    </div>
  );
}

function SkillRow({ m, k }: { m: Merc; k: SkillName }) {
  const sb = skillBar(m, k);
  const v = m.skills[k]!, t = trainedLevel(m, k), next = P.roster.skillXpToNext[v.level];
  const attrName = skillAttr(k), eff = isBattleSkill(k) ? abilityLevel(m, k) : effLevel(m, k), common = (COMMON_SKILLS as readonly string[]).includes(k);
  // D-0332: battle, specific or common by row colour (the legend under the table)
  const [cls, why] = isBattleSkill(k) ? ['sk-battle', 'Battle skill: its ability fights at this level'] : common ? ['sk-common', 'Common skill: everyone has it'] : ['sk-specific', 'Specific skill: this merc\'s own'];
  return (
    <tr className={cls} title={why}>
      <td className="nw">{SKILL_ICON[k] ?? '•'} {k}</td>
      <td><Stars n={v.star} /></td>
      <td className="num">{t}{t < v.level ? <span className="note small" title="Morale caps the trained level"> (of {v.level})</span> : null}</td>
      <td className="num">{v.star >= 5 ? '—' : starCap(v.star)}</td>
      <td className="nw">{ATTR_ICON[attrName]} {attrName}{r1(eff) !== r1(t) ? <span className="note small"> works at {r1(eff)} with {levelWhy(m, k)}</span> : null}</td>
      <td className="num note">{next != null ? `${r1(v.xp)}/${next}` : '–'}{sb.frozen ? <span className="chip warn" title="Earned above what Morale supports: no XP until it catches up"> stopped</span> : sb.full ? <span className="chip" title="Bar full for the next level: held, nothing more banks"> held</span> : null}</td>
    </tr>
  );
}

/** D-0428 (ui-ai.md Pens: "opens its card"): a captive's card: art, Bio and Persona, its status (price, lesson), attributes, every skill at its BASE level, traits. */
function CaptiveCard({ s, cs, send, m }: Pick<ScreenProps, 's' | 'cs' | 'send'> & { m: Merc }) {
  const skills = (Object.keys(m.skills) as SkillName[]).sort((a, b) => m.skills[b]!.star - m.skills[a]!.star || m.skills[b]!.level - m.skills[a]!.level);
  return (
    <section className="screen">
      <ScreenHead title={<>{m.name} <Stars n={unitStar(m)} /></>} crumb="Pens › captive card" cs={cs} send={send} right={<ChoiceBtn c={byId(cs, 'pens')} send={send} kind="small">🔒 Pens</ChoiceBtn>} />
      <div className="mcard">
        <Art m={m} />
        <div className="box sheet">
          <div className="mhead">
            <Face m={m} big />
            <div>
              <h2>{m.name} <Stars n={unitStar(m)} /></h2>
              <p className="note">{captiveStatus(s, m)}</p>
              <Profile m={m} voice />
            </div>
          </div>
          <h3>Attributes</h3>
          <div className="attrs">{ATTRS.map(a => <div key={a}><span>{ATTR_ICON[a]} {a}</span><AttrValue m={m} a={a} /><small>{ATTR_DOES[a]}</small></div>)}</div>
          <h3>Skills (BASE levels)</h3>
          <div className="scroll"><table className="tbl">
            <thead><tr><th>Skill</th><th>Star</th><th>Lv</th><th>Cap</th><th>Attr</th><th>XP</th></tr></thead>
            <tbody>{skills.map(k => { const v = m.skills[k]!, next = P.roster.skillXpToNext[v.level], a = skillAttr(k); return (
              <tr key={k}><td className="nw">{SKILL_ICON[k] ?? '•'} {k}</td><td><Stars n={v.star} /></td><td className="num">{v.level}</td><td className="num">{v.star >= 5 ? '—' : starCap(v.star)}</td><td className="nw">{ATTR_ICON[a]} {a}</td><td className="num note">{next != null ? `${r1(v.xp)}/${next}` : '–'}</td></tr>
            ); })}</tbody>
          </table></div>
          <h3>Traits</h3>
          <div className="traits">{m.traits.map((t, i) => <span key={i} className="trait" title={t.kind}><b>{traitIcon(t.kind, t.name)} {t.skin ? `${t.name} → ${t.skin}` : t.name}</b><small>{t.kind}</small></span>)}</div>
        </div>
      </div>
      <Rest cs={cs} send={send} handled={['open']} />
    </section>
  );
}

export function MercCard({ s, cs, send }: ScreenProps) {
  const m = unitOf(s, s.screen.id ?? '');
  const [sure, setSure] = useState(false);
  const captive = m ? undefined : findCaptive(s, s.screen.id ?? '');
  if (captive) return <CaptiveCard s={s} cs={cs} send={send} m={captive} />;
  if (!m) return <section className="screen"><ScreenHead title="Merc card" cs={cs} send={send} /><p className="note">Gone.</p></section>;
  const lv = byId(cs, 'lv'), dm = byId(cs, 'dm'), bar = xpBar(m), full = bar.full;
  const need = P.morale.forLevel[m.level + 1], mor = m.thrall ? 'Terror' : 'Morale';
  const fm = m.thrall ? null : fightMerc(s, m, maxHp(m));
  // D-0332: the skills table lists every skill, battle skills first, then by star and level
  const skills = (Object.keys(m.skills) as SkillName[]).sort((a, b) => Number(isBattleSkill(b)) - Number(isBattleSkill(a)) || m.skills[b]!.star - m.skills[a]!.star || m.skills[b]!.level - m.skills[a]!.level);
  const housing = s.base.buildings[m.thrall ? 'Captive Quarters' : 'Dormitory'], ri = housing?.rooms.findIndex(r => r.occupant === m.id) ?? -1;
  const xpPct = xpToNext(m) === Infinity ? 100 : Math.min(100, (100 * m.xp) / xpToNext(m));
  return (
    <section className="screen">
      <ScreenHead title={<>{m.name} <Stars n={unitStar(m)} /></>} crumb={`Roster › ${m.thrall ? 'thrall' : 'merc'} card`} cs={cs} send={send} />
      <div className="mcard">
        <Art m={m} />
        <div className="box sheet">
          <div className="mhead">
            <Face m={m} big />
            <div>
              <h2>{m.name} <Stars n={unitStar(m)} /></h2>
              <WhoIcons m={m} />
              <p className="note">Lv {m.level} {m.thrall ? 'thrall' : 'merc'} · {jobText(s, m.id)} · joined week {m.joined}</p>
              <Profile m={m} voice />
            </div>
          </div>
          <div className="kv">
            <span>XP</span>
            <span className="row end">
              <span className="xpbar" title={`${m.xp} / ${xpToNext(m)}`}><i style={{ width: `${xpPct}%` }} /></span>
              <span className="mono">{m.xp}/{xpToNext(m) === Infinity ? 'max' : xpToNext(m)}</span>
              <ChoiceBtn c={lv} send={send} kind="small go" why={!full ? 'XP not full yet' : `Needs ${mor} ${need ?? '–'}`}>⤒ Level up{lv ? ` to ${m.level + 1}` : ''}</ChoiceBtn>
              {bar.frozen ? <span className="chip warn" title={bar.why}>XP stopped: {mor} {r1(m.morale)} supports Lv {bar.support}</span>
                : full && !lv && need != null ? <span className="chip warn" title="D-0390: the bar holds one full level and takes no more until the click">full, held · needs {mor} {need} (has {r1(m.morale)})</span> : null}
            </span>
          </div>
          {hungerStatus(m).map(h => <div key={h.need} className="kv"><span>{h.need} (D-0426, D-0449)</span><span className="chip warn">{h.need === 'Food' ? '🍽' : '💧'} {h.text}</span></div>)}
          <div className="kv"><span>HP · Wage · {mor}</span><span className="mono">{m.hp}/{maxHp(m)}{m.wound ? ' (wounded: no medicine)' : ''} · {m.thrall ? '–' : `${wage(m)}g/wk`} · {r1(m.morale)} (supports Lv {m.moraleLevel})</span></div>
          {fm && <div className="kv"><span>Power · dodge · damage taken · crit</span><span className="mono">{power(s, m)} · {pct(fm.dodge)} · {pct(fm.damageTaken)} · {pct(fm.crit)}</span></div>}

          <h3>Attributes</h3>
          <div className="attrs">{ATTRS.map(a => {
            // D-0325: its skills' level; D-0457: tenths, one decimal, the relic's part apart ("11.3 (11.8 with the relic)"); the % to one decimal
            const own = attrTenths(m, a, false), d = round1(attrBonus(m, a) * 100), k = round1(P.roster.skillAttr * attrFrom10(m, a) * 100);
            return <div key={a} title={own !== m.attrs[a] ? `rolled ${tenths(m.attrs[a])}` : undefined}><span>{ATTR_ICON[a]} {a}</span><AttrValue m={m} a={a} /><small>{sign(d)}% {ATTR_DOES[a]} · {sign(k)}% its skills</small></div>;
          })}</div>

          {(!m.thrall || m.battle.length + m.weak.length > 0) && <>
            <h3>Battle</h3>
            {m.battle.map(b => {
              const v = m.skills[b.skill], ab = fm?.abilities.find(x => x.id === b.ability), def = ABILITIES[b.ability];
              return (
                <div key={b.skill} className="bsk">
                  <div className="row spread"><span><b>{SKILL_ICON[b.skill]} {b.skin ?? b.skill}</b> {v && <Stars n={v.star} />}</span><span className="mono">Lv {trainedLevel(m, b.skill)}{v ? ` / cap ${v.star >= 5 ? '—' : starCap(v.star)}` : ''}</span></div>
                  <div><b>{b.name}</b>{def ? <span className="note"> · {def.effect}</span> : null}</div>
                  {ab && <div className="note small">fights at Lv {r1(ab.level)} · hits {Math.round(ab.hit)} {ab.damageType} every {r1(ab.cooldown)}s · worth {r1(worthOf(ab.id))}%/s</div>}
                  {b.mods.length > 0 && <div className="row">{b.mods.map((x, i) => <span key={i} className="chip gold">{modLabel(x)}</span>)}</div>}
                </div>
              );
            })}
            {m.weak.map(w => { // D-0331: a weak ability, half power, on a non-battle skill (its level, no mods)
              const v = m.skills[w.base], ab = fm?.abilities.find(x => x.weak && x.skill === w.base), def = ABILITIES[w.ability];
              return (
                <div key={`weak:${w.base}`} className="bsk">
                  <div className="row spread"><span><b>{SKILL_ICON[w.base] ?? '•'} {w.base}</b> {v && <Stars n={v.star} />} <span className="chip" title="A weak ability (D-0331): half the power of a battle skill's, based on this skill and its level">weak · half power</span></span><span className="mono">Lv {r1(abilityLevel(m, w.base))}</span></div>
                  <div><b>{w.name}</b>{def ? <span className="note"> · {def.name !== w.name ? `${def.name}: ` : ''}{def.effect}</span> : null}</div>
                  {ab && <div className="note small">hits {Math.round(ab.hit)} {ab.damageType} every {r1(ab.cooldown)}s · worth {r1(worthOf(ab.id))}%/s</div>}
                </div>
              );
            })}
            {!m.battle.length && !m.weak.length && <p className="note">No ability: stands idle in a fight, goes for checks.</p>}
          </>}

          <h3>Skills</h3>
          <div className="scroll"><table className="tbl">
            <thead><tr><th>Skill</th><th>Star</th><th>Lv</th><th>Cap</th><th>Attr</th><th>XP</th></tr></thead>
            <tbody>{skills.map(k => <SkillRow key={k} m={m} k={k} />)}</tbody>
          </table></div>
          <p className="note small sk-legend"><span className="sk-key sk-battle">battle</span> its ability fights at this level · <span className="sk-key sk-specific">specific</span> this merc's own · <span className="sk-key sk-common">common</span> everyone has it</p>

          <h3 title="D-0308, D-0468: no unit is a dead end">Skill Star-up <span className="note small">½★ a step for gold and goods, each step dearer, never Prestige; the skill keeps its level</span></h3>
          <StarUps s={s} cs={cs} send={send} m={m} />

          <h3>Traits</h3>
          <div className="traits">{m.traits.map((t, i) => {
            const shift = Object.entries(TRAIT_ATTRS[t.name] ?? {}).map(([a, n]) => `${a} ${signedTenths(n as number)}`).join(', ');
            const mo = P.morale.traitMorale[t.name];
            return <span key={i} className="trait" title={t.kind}><b>{traitIcon(t.kind, t.name)} {t.skin ? `${t.name} → ${t.skin}` : t.name}</b><small>{t.kind}{shift ? ` · ${shift}` : ''}{mo ? ` · Morale ${sign(mo)}` : ''}</small></span>;
          })}</div>
          {m.injuries.length > 0 && <div className="traits">{m.injuries.map((x, i) => <span key={i} className="trait inj"><b>✚ {x.name}</b><small>{x.attr} {signedTenths(P.roster.injuryAttrTenths)} until healed (Infirmary)</small></span>)}<span className="note">{m.injuries.length}/{P.roster.maxInjuries}: the next one kills</span></div>}

          <h3>Room · relic</h3>
          {ri >= 0 ? <>
            <p>{m.thrall ? 'Cell' : 'Room'} {ri + 1} · wants {m.wants.map(w => `${w.group} ${w.value}`).join(', ') || 'nothing'}</p>
            <RelicSlot s={s} cs={cs} send={send} slot={{ kind: m.thrall ? 'cell' : 'room', index: ri }} />
          </> : <p className="note">No room.</p>}
          {!m.thrall && <>
            <h3>Equipped relic</h3>
            <RelicSlot s={s} cs={cs} send={send} slot={{ kind: 'equip', unit: m.id }} />
          </>}

          {dm && (
            <div className="row end">
              {!sure ? <button type="button" className="btn small danger" onClick={() => setSure(true)}>Dismiss…</button>
                : <><span className="warnline">Dismiss {m.name} for good?</span><ChoiceBtn c={dm} send={send} kind="small danger">Yes, dismiss</ChoiceBtn><button type="button" className="btn small" onClick={() => setSure(false)}>Keep</button></>}
            </div>
          )}
        </div>
      </div>
      <Rest cs={cs} send={send} handled={['levelUp', 'dismiss', 'placeRelic', 'unplaceRelic', 'starUp']} />
    </section>
  );
}
