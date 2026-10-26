// Text rendering of the current screen (ARCHITECTURE.md "Text UI"). Reads state + choices only; no rules here.

import { P, STACK_EMOJI, STATE_EMOJI, TOKEN_EMOJI } from '../engine/params';
import type { Ability, Choice, Condition, Effect, HitMod, FightState, GameEvent, GameState, Side, StackKind, StateKind, TokenKind, Unit } from '../engine/types';
import { renderCampaign } from './campaign';
import { abilityDetails, abilityEstimate, abilitySkillText, estText, modDetails, modLabel, numberCoins, rangeText, type PlainEstimate } from '../engine/index';

const TOK: Record<TokenKind, string> = {
  strength: 'Str', weak: 'Weak', blessed: 'Bless', cursed: 'Curse', keen: 'Keen', block: 'Block', vulnerable: 'Vuln', dodge: 'Dodge', ward: 'Ward',
  stun: 'Stun', haste: 'Haste', slow: 'Slow', physicalVuln: 'PhysVuln', fireVuln: 'FireVuln', frostVuln: 'FrostVuln', lightningVuln: 'LightVuln',
  chaosVuln: 'ChaosVuln', festering: 'Fester', deathward: 'Deathward', grievous: 'Grievous', grappled: 'Grappled', empowered: 'Empower', lingering: 'Linger', echo: 'Echo',
};
const STA: Record<StateKind, string> = {
  riposte: 'Riposte', taunt: 'Taunt', stealth: 'Stealth', leech: 'Leech', steeled: 'Steeled', frostguard: 'Frostguard', vengeful: 'Vengeful', guarded: 'Guarded', marked: 'Marked', dread: 'Dread',
};
const STK: Record<StackKind, string> = { bleed: 'Bleed', poison: 'Poison', burn: 'Burn', chilled: 'Chill', shocked: 'Shock', regen: 'Regen' };
const TYPE: Record<string, string> = { Physical: 'Phys', Fire: 'Fire', Frost: 'Frost', Lightning: 'Light', Chaos: 'Chaos', bloodline: 'Blood', anyElement: 'AnyElem' };
/** every status by its full name, for sentences ("vs a foe with Bleed", "lose your Strength") */
const FULL: Record<string, string> = {
  physicalVuln: 'Physical Vulnerability', fireVuln: 'Fire Vulnerability', frostVuln: 'Frost Vulnerability', lightningVuln: 'Lightning Vulnerability', chaosVuln: 'Chaos Vulnerability',
  strength: 'Strength', blessed: 'Blessed', cursed: 'Cursed', vulnerable: 'Vulnerable', festering: 'Festering', empowered: 'Empowered', lingering: 'Lingering',
  chilled: 'Chilled', shocked: 'Shocked', bleed: 'Bleed', poison: 'Poison', burn: 'Burn', regen: 'Regen',
};
const full = (k: string): string => FULL[k] ?? (TOK as Record<string, string>)[k] ?? (STA as Record<string, string>)[k] ?? k;
/** the status a breath or element card adds, by its damage type (D-0204 F22) */
const ELEMENT_WORD: Record<string, string> = { Physical: 'Bleed', Fire: 'Burn', Frost: 'Chill', Lightning: 'Shock', Chaos: 'Poison', bloodline: "its bloodline's status", anyElement: "the chosen element's status" };

const bar = (hp: number, max: number, w = 8): string => {
  const n = max > 0 ? Math.max(0, Math.min(w, Math.round((hp / max) * w))) : 0;
  return '█'.repeat(n) + '░'.repeat(w - n);
};
const pct = (x: number): string => `${Math.round(x * 100)}%`;
const ranks = (rs: number[]): string => (rs.length ? (rs.length > 1 && rs[rs.length - 1]! - rs[0]! === rs.length - 1 ? `${rs[0]}-${rs[rs.length - 1]}` : rs.join(',')) : '-');

export function statusLine(u: Unit, f?: FightState): string {
  const parts: string[] = [];
  for (const t of u.tokens) parts.push(`${TOKEN_EMOJI[t.kind]}${TOK[t.kind]}${t.plus ? '+' : ''}${t.copies > 1 ? '×' + t.copies : ''}`);
  for (const s of u.states) {
    const by = s.kind === 'guarded' && s.source && f ? ` by ${f.units[s.source]?.name ?? s.source}` : '';
    const pot = s.potency ? (s.potency < 1 ? ' ' + pct(s.potency) : ' ' + s.potency) : '';
    parts.push(`${STATE_EMOJI[s.kind]}${STA[s.kind]} ${s.turns}t${pot}${by}`);
  }
  const byKind = new Map<StackKind, string[]>();
  for (const s of u.stacks) {
    const list = byKind.get(s.kind) ?? [];
    list.push(s.count == null ? `${s.potency}` : `${s.potency}×${s.count}`);
    byKind.set(s.kind, list);
  }
  for (const [k, list] of byKind) parts.push(`${STACK_EMOJI[k]}${STK[k]} ${list.join('+')}`);
  return parts.join(' ');
}

function rankLabel(f: FightState, u: Unit): string {
  const rs: number[] = [];
  f.lines[u.side].forEach((id, i) => { if (id === u.id) rs.push(i + 1); });
  return ranks(rs).padStart(3);
}

function unitLine(f: FightState, u: Unit): string {
  const mark = f.acting === u.id ? '▶' : ' ';
  const r = rankLabel(f, u);
  if (u.corpse) return `${mark}${r} ✝ ${u.name} (corpse ${u.hp} HP)`;
  const tag = u.side === 'foe' ? `${(u.star ?? 1) > 1 ? ' ' + u.star + '★' : ''}${u.mods?.length ? ' [' + u.mods.join(', ') + ']' : ''}` : '';
  const bits = [
    `${bar(u.hp, u.maxHp)} ${u.hp}/${u.maxHp}`,
    u.shield ? `🛡${u.shield}` : '',
    u.side === 'merc' ? `😰${u.stress}` : '',
    u.deathsDoor ? "💀DEATH'S DOOR" : '',
    u.injuries.length ? `🩹${u.injuries.length}/3 (${u.injuries.join(', ')})` : '',
    statusLine(u, f),
  ].filter(Boolean);
  let line = `${mark}${r} ${u.emoji} ${u.name}${tag}  ${bits.join(' ')}`;
  if (u.load != null || u.mods?.includes('Loaded Gun')) line += u.intents?.some(i => i.big) ? '  🔫 gun LOADED' : `  🔫 gun ${u.load ?? 0}/4`;
  for (const it of u.intents ?? []) {
    const ab = u.abilities.find(a => a.id === it.ability);
    const area = ab?.target.area ?? 'one', name = f.units[it.target]?.name ?? it.target;
    const who = area === 'all' ? 'every merc' : area !== 'one' ? `${area} around ${name}` : name;
    const fx = ab?.effects.length ? ' + ' + ab.effects.map(e => effText(e, ab.hit?.type)).join(', ') : '';
    line += `\n       ⚑ intends ${ab?.name ?? it.ability} → ${who}${ab?.hit?.dmg != null ? ` (${ab.hit.dmg}${ab.hit.hits && ab.hit.hits > 1 ? '×' + ab.hit.hits : ''} ${TYPE[ab.hit.type] ?? ab.hit.type}${fx})` : fx ? ` (${fx.slice(3)})` : ''}${it.big ? ' BIG' : ''}`;
  }
  return line;
}

function lineBlock(f: FightState, side: Side): string[] {
  const seen = new Set<string>(), out: string[] = [];
  for (const id of f.lines[side]) if (!seen.has(id)) { seen.add(id); out.push(unitLine(f, f.units[id]!)); }
  return out;
}

// ------------------------------------------------------------ ability cards (what a GUI tooltip would show)

const TO_WORD: Record<string, string> = { self: 'self', allies: 'all allies', otherAllies: 'other allies', main: 'main target', mainNeighbours: "main target's neighbours" };
const toTxt = (to?: string): string => (to && to !== 'target' ? ` (${TO_WORD[to] ?? to})` : '');
const STEP_DIR: Record<string, string> = { '1': 'fwd', '-1': 'back', either: 'fwd or back', any: 'to any rank 1-3' };
/** k: a merc's coins for a number of power / share q on this card (D-0255); without a merc the % form */
type CoinsFn = ((q: number) => number) | undefined;
const qt = (q: number, k: CoinsFn): string => (k ? `🪙${k(q)}` : pct(q));
function effText(e: Effect, type?: string, k?: CoinsFn): string {
  switch (e.k) {
    case 'token': return `${e.copies && e.copies > 1 ? e.copies + ' ' : ''}${TOK[e.token]}${e.plus ? '+' : ''}${e.chance != null ? ' ' + pct(e.chance) : ''}${toTxt(e.to)}${e.copiesPerThirdHpLost ? ' (+1 for each third of your HP lost)' : ''}${e.then?.length ? `, then ${e.then.map(x => effText(x, type, k)).join(', ')} when it wears off` : ''}`;
    case 'state': { // a merc's Riposte and Frostguard show their coins (D-0255)
      const q = !k ? undefined : e.state === 'riposte' ? e.potency ?? ((e.turns ?? 1) <= 1 ? P.riposte1 : P.riposte2) : e.state === 'frostguard' ? e.potency ?? P.dotShare : undefined;
      return `${STA[e.state]}${e.turns ? ' ' + e.turns + 't' : ''}${q != null ? ' ' + qt(q, k) : e.potency ? ' ' + (e.potency < 1 ? pct(e.potency) : e.potency) : ''}${toTxt(e.to)}`;
    }
    case 'stack': { // always with its size, defaults included, so every card reads the same (Regen 15%×3, Bleed 25%×3, Shock 25%); a merc's: its coins (Bleed 🪙3×3)
      const share = e.share ?? (e.stack === 'regen' ? P.regenShare : e.stack === 'shocked' ? P.shockedShare : P.dotShare);
      return `${STK[e.stack]} ${qt(share, e.flat == null ? k : undefined)}${e.stack === 'shocked' ? '' : '×' + (e.count ?? P.dotCount)}${toTxt(e.to)}`;
    }
    case 'elementStack': return `${ELEMENT_WORD[type ?? ''] ?? 'its element\'s status'}${k && type ? ' ' + qt(e.share ?? (type === 'Lightning' ? P.shockedShare : P.dotShare), k) : ''}${toTxt(e.to)}`;
    case 'heal': return `heal${e.power ? ' ' + qt(e.power, k) : ''}${e.flat ? ' ' + e.flat : ''}${toTxt(e.to)}`;
    case 'shield': return `shield${e.power ? ' ' + qt(e.power, k) : ''}${e.flat ? ' ' + e.flat : ''}${e.maxHpShare ? ' ' + pct(e.maxHpShare) + ' HP' : ''}${toTxt(e.to)}`;
    case 'hurt': return `hurts the ally${e.power ? ' ' + qt(e.power, k) : ''} ${TYPE[e.type]}${toTxt(e.to)}`;
    case 'leechHit': return `lifesteal ${pct(e.share)}`;
    case 'step': return `${e.first ? 'first ' : ''}${e.dir === 'any' ? 'move' : 'step'} ${STEP_DIR[String(e.dir)]}${e.n && e.n > 1 ? ' ' + e.n + ' ranks' : ''}`;
    case 'push': return `push ${e.n}`;
    case 'pull': return `pull ${e.n}`;
    case 'allyStep': return `ally steps ${e.dir === 1 ? 'fwd' : e.dir === -1 ? 'back' : 'fwd or back'}${e.n && e.n > 1 ? ' ' + e.n + ' ranks' : ''}`;
    case 'swapPair': return 'swap pair';
    case 'cleanse': return `cleanse ${Array.isArray(e.what) ? e.what.map(full).join('/') : e.what === 'all' ? 'every bad status' : 'one bad status'}${toTxt(e.to)}`;
    case 'end': return e.to === 'self' ? `then lose your ${e.what.map(full).join('/')}` : `ends ${e.what.map(full).join('/')}${toTxt(e.to)}`;
    case 'burst': return e.stack === 'regen' ? 'heals all its Regen now, then it ends' : `deals all its ${full(e.stack)} now, then it ends`;
    case 'cashIn': {
      const gain = [e.heal ? `heal ${qt(e.heal, k)}` : '', e.shield ? `shield ${qt(e.shield, k)}` : ''].filter(Boolean).join(' and ');
      return `ends ${e.what === 'bad' ? 'every bad status' : full(e.what)}${toTxt(e.to)}${gain ? `; ${gain} for each ${e.per === 'copy' ? 'copy' : e.per === 'kind' ? 'kind' : 'one'} ended${e.gainTo === 'self' ? ' (to you)' : ''}` : ''}`;
    }
    case 'spread': return `copies the target's ${full(e.stack)} to its neighbours`;
    case 'if': return `${condText(e.cond).startsWith('a foe with') ? 'against ' : 'if '}${condText(e.cond)}: ${e.then.map(x => effText(x, type, k)).join(', ')}${e.else?.length ? ' else ' + e.else.map(x => effText(x, type, k)).join(', ') : ''}`;
    case 'onKill': return `on a kill: ${[...e.then.map(x => effText(x, type, k)), e.carry ? 'the hit carries on to the next foe in reach' : '', e.keepStealth ? 'you stay hidden' : ''].filter(Boolean).join(', ')}`;
    case 'executeBelow': return `kills outright a foe under ${pct(e.share)} HP`;
    case 'clearCorpses': return `clears every corpse it hits${e.then?.length ? `; if it clears one: ${e.then.map(x => effText(x, type, k)).join(', ')}` : ''}`;
    case 'cooldowns': return `${e.to === 'self' ? 'your other cooldowns' : "the ally's cooldowns"} ${e.delta > 0 ? '+' : ''}${e.delta}`;
    case 'extraTurn': return e.to === 'self' ? 'you act again' : 'ally acts again';
    case 'stress': return `stress ${e.n > 0 ? '+' : ''}${e.n}${toTxt(e.to)}`;
    case 'summon': return `summon ${e.n} ${e.role}`;
    case 'text': return e.line;
    default: return '?';
  }
}
function targetText(t: Ability['target']): string {
  if (t.side === 'self') return 'self';
  const who = t.side === 'ally' ? 'ally' : 'foe';
  const area = t.area && t.area !== 'one' ? ' ' + t.area : '';
  return `${who} r${ranks(t.ranks ?? [1, 2, 3, 4])}${area}${t.pick ? ' ' + t.pick : ''}${t.adjacent ? ' adjacent' : ''}${t.other ? ' other' : ''}${t.withBehind ? ' +behind' : ''}`;
}
const costText = (c: Ability['cost']): string =>
  [c?.only ? `only when ${condText(c.only)}` : '', c?.cd ? `cd ${c.cd}` : '', c?.usesFight != null ? `${c.usesFight}/fight` : '', c?.usesQuest != null ? `${c.usesQuest}/quest` : '', c?.stress ? `costs ${c.stress} stress` : '', c?.hpShare ? `costs ${pct(c.hpShare)} of your max HP` : ''].filter(Boolean).join(' · ');
const landName = (w: string): string => (w.endsWith('Vuln') ? w.slice(0, -4) + ' Vuln' : w);

/** a Condition in words (payoffs, gear "when" clauses) */
export function condText(c: Condition): string {
  switch (c.k) {
    case 'targetHas': return `a foe with ${c.status === 'any' ? 'any status' : c.status === 'bad' ? 'a bad status' : full(c.status)}`;
    case 'selfHas': return `you have ${c.status === 'any' ? 'any status' : c.status === 'bad' ? 'a bad status' : full(c.status)}`;
    case 'targetHpBelow': return `target under ${pct(c.share)} HP`;
    case 'selfHpBelow': return `you under ${pct(c.share)} HP`;
    case 'selfHpFull': return 'you at full HP';
    case 'targetShielded': return 'shielded target';
    case 'targetIsBoss': return 'a boss';
    case 'round': return c.max === 1 ? 'round 1' : `rounds 1-${c.max}`;
    case 'fromRank': return `from rank ${ranks(c.ranks)}`;
    case 'allyHurt': return `an ally under ${pct(c.share)} HP`;
    case 'not': return c.cond.k === 'selfHpFull' ? 'you are hurt (not at full HP)' : `not ${condText(c.cond)}`;
  }
}
const hitModText = (m: HitMod, k?: CoinsFn): string => {
  switch (m.k) {
    case 'moreVs': return `+${pct(m.more)} vs ${condText(m.cond)}`;
    case 'morePerBad': return `+${pct(m.more)} per bad status${m.consume ? ', ends them' : ''}`;
    case 'execute': return `up to +${pct(m.upTo)} by target HP lost`;
    case 'desperate': return `up to +${pct(m.upTo)} by your HP lost`;
    case 'payback': return `up to +${pct(m.upTo)} by damage taken since your last turn`;
    case 'perSelf': return `+${pct(m.more)} per ${m.status === 'riposte' ? 'turn of Riposte' : full(m.status)} on you${m.end ? ', ends it' : ''}`;
    case 'whileStealth': return `${qt(m.power, k)} from Stealth`;
    case 'crit': return `+${pct(m.add)} crit`;
    case 'increased': return `+${pct(m.inc)} increased${m.cond ? ' vs ' + condText(m.cond) : ''}`;
  }
};

/** D-0219: each mod on the ability with what it does, one a line: "✦ Ice: deals Frost instead of Physical; 10% more damage" */
export const modLines = (ab: Ability, indent: string): string[] => modDetails(ab).map(m => `${indent}✦ ${m.name}: ${m.text}`);

/**
 * where: the card's ranks and target as text (the CLI's "r1-3→foe r1-2"); the GUI passes its own, the rank circles showing the ranks.
 * u: the merc holding it: each number shows its own coins ("🪙10 Phys", "Bleed 🪙3×3", D-0255); without one (a foe, a budget table) the % form.
 */
export function describe(ab: Ability, where: (from: Ability['from'], t: Ability['target']) => string = (from, t) => `r${ranks(from)}→${targetText(t)}`, u?: Unit): string {
  const k: CoinsFn = u?.side === 'merc' ? q => numberCoins(u, ab, q) : undefined;
  if (ab.rider) { // a support card: its own part, then the attack it brings from the attack's own ranks (D-0121 → D-0173)
    const { rider, cost, ...atk } = ab;
    const w = where(ab.from, rider.target);
    return [`${w ? w + ': ' : ''}${rider.effects.map(e => effText(e, undefined, k)).join(', ')}`, `+ attack ${describe({ ...atk, from: rider.atkFrom ?? ab.from }, where, u)}`, costText(cost)].filter(Boolean).join(' · ');
  }
  const parts = [where(ab.from, ab.target)];
  if (ab.hit) {
    const h = ab.hit;
    const extra = [h.hits && h.hits > 1 ? `×${h.hits}` : '', h.splash ? `, ${pct(h.splash)} of it to the foe beside` : '', h.chain ? `, then ${h.chain.slice(1).map(pct).join('/')} of it to the foes behind` : ''].join('');
    const mods = (h.mods ?? []).map(m => hitModText(m, k)).join(', ');
    parts.push(`${h.dmg != null ? h.dmg : qt(h.power, k)} ${TYPE[h.type] ?? h.type}${extra}${mods ? ' (' + mods + ')' : ''}`);
  }
  if (ab.effects.length) parts.push(ab.effects.map(e => effText(e, ab.hit?.type, k)).join(', '));
  const cost = costText(ab.cost);
  if (cost) parts.push(cost);
  return parts.filter(Boolean).join(' · ');
}

function kitBlock(state: GameState, f: FightState, u: Unit, cs: Choice[]): string[] {
  const rank = f.lines[u.side].indexOf(u.id) + 1;
  return u.equipped.map(id => {
    const ab = u.abilities.find(a => a.id === id);
    if (!ab) return `    ? ${id}`;
    const cd = u.cooldowns[id] ?? 0, used = ab.cost?.usesFight != null ? u.uses[id] ?? 0 : u.questUses?.[id] ?? 0, lim = ab.cost?.usesFight ?? ab.cost?.usesQuest;
    const offered = cs.some(c => c.cmd.t === 'ability' && c.cmd.ability === id);
    const why = cd > 0 ? `cd ${cd}` : lim != null && used >= lim ? 'used up' : !ab.from.includes(rank as 1) ? 'wrong rank' : !offered ? 'no target in reach' : '';
    const mods = ab.mods?.length ? ` {${ab.mods.map(modLabel).join(', ')}}` : '';
    const est = estLine(abilityEstimate(u, ab, state));
    return `    ${why ? '✗' : '•'} ${ab.name}${ab.base ? ` (${ab.base})` : ''}${ab.skill ? ' [' + abilitySkillText(ab, u) + ']' : ''}${mods}${why ? ' [' + why + ']' : ''}: ${describe(ab, undefined, u)}${est ? ` · ${est}` : ''}`;
  });
}

/** the plain estimate in one bit: "dmg 0–10 · heal 2–6"; the average only in the details (D-0212 → D-0214) */
export function estLine(e: PlainEstimate, withAvg = false): string {
  const t = withAvg ? estText : rangeText;
  return [e.dmg ? `dmg ${t(e.dmg)}` : '', e.heal ? `heal ${t(e.heal)}` : '', e.shield ? `shield ${t(e.shield)}` : ''].filter(Boolean).join(' · ');
}

/** an ability's full details as text lines (the GUI's details panel, D-0212) */
export function detailLines(u: Unit, ab: Ability, state?: GameState | null, target?: string, indent = '    '): string[] {
  const d = abilityDetails(u, ab, { state, target });
  const out = [`${ab.name}${ab.base ? ` (${ab.base})` : ''} [${abilitySkillText(ab, u)}]${d.mods.length ? ' {' + d.mods.map(m => m.name).join(', ') + '}' : ''}`, d.summary];
  for (const m of d.mods) out.push(`Mod: ✦ ${m.name}: ${m.text}`);
  const est = [estLine(d.estimate, true), d.estimate.vsDmg ? `vs ${d.estimate.vs}: dmg ${estText(d.estimate.vsDmg)}` : ''].filter(Boolean).join(' · ');
  if (est) out.push(`Estimate: ${est}${d.hits > 1 ? ` (all ${d.hits} hits)` : ''}`);
  out.push(`Ranks: ${d.fromText} → ${d.targets}`);
  if (d.power) out.push(`Power: ${d.power}${d.type ? ', ' + d.type : ''}`);
  if (d.coins) out.push(`Coins: ${d.coins.text} · ${pct(d.coins.headsPct)} heads each${d.coins.critPct != null ? ` · ${pct(d.coins.critPct)} crit` : ''}`);
  for (const m of d.hitMods) out.push(`Hit: ${m}`);
  for (const e of d.effects) out.push(`Effect: ${e.text}`);
  if (d.rider) out.push(`Rider: ${d.rider.text}`);
  const cost = [d.cooldown ? `cooldown ${d.cooldown} round${d.cooldown > 1 ? 's' : ''}` : 'no cooldown', d.uses ?? '', ...d.costs].filter(Boolean).join(' · ');
  out.push(`Cost: ${cost}`);
  for (const n of d.notes) out.push(`Note: ${n}`);
  return out.map((l, i) => (i ? indent + '  ' : indent) + l);
}

// ------------------------------------------------------------ choices and the screen

export function choiceLine(state: GameState, c: Choice, n: number): string {
  const p = c.preview, bits: string[] = [];
  const name = (id: string): string => state.fight?.units[id]?.name ?? id;
  if (p?.coins != null) bits.push(`${p.coins}🪙@${pct(p.headsPct ?? 0)}${p.coinsText ? ` [${p.coinsText}]` : ''}`); // the GUI preview's coins and their source (D-0218, D-0255)
  if (p?.estBy && Object.keys(p.estBy).length > 1) { // D-0212: range and average, all hits summed
    const rs = Object.entries(p.estBy);
    const same = rs.every(([, r]) => rangeText(r) === rangeText(rs[0]![1]));
    bits.push(same ? `dmg ${rangeText(rs[0]![1])} each` : 'dmg ' + rs.map(([id, r]) => `${name(id)} ${rangeText(r)}`).join(', '));
  } else if (p?.est) bits.push(`dmg ${rangeText(p.est)}`);
  if (p?.healEst) bits.push(`heal ${rangeText(p.healEst)}`);
  if (p?.shieldEst) bits.push(`shield ${rangeText(p.shieldEst)}`);
  if (p?.land?.length) {
    const by = new Map<string, string[]>();
    for (const l of p.land) { const k = l.what; by.set(k, [...(by.get(k) ?? []), `${name(l.unit)} ${pct(l.pct)}`]); }
    for (const [what, list] of by) {
      const ps = p.land.filter(l => l.what === what).map(l => l.pct);
      bits.push(ps.every(x => x === ps[0]) ? `${landName(what)} ${pct(ps[0]!)}` : `${landName(what)} ${list.join('/')}`);
    }
  }
  if (p?.note) bits.push(p.note);
  return `  ${String(n).padStart(2)}. [${c.id}] ${c.label}${bits.length ? '  (' + bits.join(' · ') + ')' : ''}`;
}

export function renderScreen(state: GameState, cs: Choice[]): string {
  if (state.campaign && state.screen !== 'fight') return renderCampaign(state, cs);
  const f = state.fight, sk = state.skirmish, run = state.campaign?.run;
  const out: string[] = [];
  const head = run ? [`Week ${state.campaign!.week} · ${run.quest.text.title} Lv ${run.quest.level} ${'★'.repeat(run.quest.star)} · node ${run.at + 1}/${run.quest.nodes.length}`] : [`Lv ${state.level} ${state.mode}`];
  if (sk) head.push(`${sk.kind} fight #${sk.fights}`, `${sk.wins}W ${sk.losses}L`);
  if (f) head.push(`round ${f.round}`);
  if (f?.result) head.push(f.result.toUpperCase());
  out.push('══ ' + head.join(' · '));
  if (f && !f.result) {
    const next = f.queue.map(id => f.units[id]!).filter(u => !u.dead && !u.corpse);
    if (next.length) out.push('Next: ' + next.map(u => u.name).join(' ▸ '));
    out.push('MERCS (rank 1 = front)');
    out.push(...lineBlock(f, 'merc'));
    const fallen = Object.values(f.units).filter(u => u.side === 'merc' && u.dead);
    for (const u of fallen) out.push(`    ✝ ${u.name} (dead)`);
    out.push('FOES');
    out.push(...lineBlock(f, 'foe'));
    if (f.acting) {
      const u = f.units[f.acting]!;
      out.push(`Acting: ${u.emoji} ${u.name} (rank ${f.lines.merc.indexOf(u.id) + 1}) · ${u.stats ? Object.entries(u.stats).map(([k, v]) => k + ' ' + v).join(' ') : ''}${u.mods?.length ? ' · traits ' + u.mods.join(', ') : ''}`);
      out.push(...kitBlock(state, f, u, cs));
    }
  }
  if (f?.result && sk) {
    out.push('Squad:');
    for (const u of sk.squad) out.push(`  ${u.emoji} ${u.name}${u.dead ? ' ✝ dead' : `  ${u.hp}/${u.maxHp} HP 😰${u.stress}${u.deathsDoor ? " 💀DEATH'S DOOR" : ''}${u.injuries.length ? ' 🩹' + u.injuries.join(', ') : ''}`}`);
  }
  out.push('Choices:');
  cs.forEach((c, i) => out.push(choiceLine(state, c, i + 1)));
  if (!cs.length) out.push('  (none)');
  return out.join('\n');
}

/** one readable line per event; turn and round headers stand out */
export function eventLine(e: GameEvent): string {
  if (e.t === 'round') return `\n${e.text}`;
  if (e.t === 'turn') return `▸ ${e.text}`;
  if (e.t === 'error') return `! ${e.text}`;
  if (e.t === 'fightEnd') return `\n★ ${e.text}`;
  if (e.t === 'check') return ''; // its line also comes as info
  return `  ${e.text}`;
}
