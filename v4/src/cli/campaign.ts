// Text screens for campaign mode: the week (roster, board, week actions), the quest preview and squad pick, the quest run, the result, the base (buildings, merc screens, Prestige).
// Reads state and choices only; every number shown comes from the engine (ARCHITECTURE.md rule 1).

import { FAMILIES } from '../engine/data/foes';
import { TRAITS } from '../engine/data/traits';
import { abilityEstimate, abilitySkillText, coinBreakdown, modLabel, skillAttrText, skillWithAttr, beneath, checkWho, checkCoins, checkHeads, checkNeed, deedText, kitCoinCap, passChance, levelsReady, levelOffer, levelUpPicks, pickOffer, roman, skillLevel, squadSize, xpToNext } from '../engine/index';
import type { BuildingKey, Campaign, Choice, GameState, Kit, Quest, QuestRun, Rank, Unit } from '../engine/types';
import { FAMILY_EMOJI, NODE_EMOJI, SKILL_EMOJI } from '../engine/text';
import {
  BUILDINGS, BUILDING_EMOJI, actionOf, bedsInfo, buildingText, calmPrice, forgePrice, gearMax, honeChance, kitModsText, lvl, medianLevel, mineInfo, mineRate,
  itemPrice, acceptBlock, prestigeInfo, slots, titleOf, treatPrice, upgradeBlock, upgradePrice, tierUnlocks,
} from '../engine/base';
import { INJURIES } from '../engine/data/injuries';
import { TRAIT_EMOJI } from '../engine/data/kitmods';
import { describe, estLine, modLines } from './screen';
import { P } from '../engine/params';

const stars = (n: number): string => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');
const pad = (s: string, n: number): string => s + ' '.repeat(Math.max(1, n - [...s].length));

function header(camp: Campaign): string {
  const pi = prestigeInfo(camp), wins = camp.history.filter(h => h.outcome === 'win').length;
  const prog = pi.next === 2 ? ` ${Math.min(wins, 2)}/2` : pi.next === 3 ? ` ${Math.min(wins, 5)}/5` : '';
  const deed = `next ${roman(pi.next)}${pi.auto ? '' : ` ${pi.price}g`}: ${pi.deed}${prog}${pi.met ? ' ✔' : ''}`;
  const cur = [(camp.hones ?? 0) ? `⚒ ${camp.hones} hone${camp.hones === 1 ? '' : 's'}` : '', (camp.starUps ?? []).length ? `🌟 star-ups ${camp.starUps!.map(stars).join(' ')}` : ''].filter(Boolean).join(' · ');
  return `══ Week ${camp.week} · 💰 ${camp.gold} gold · Prestige ${roman(camp.tier)} ${titleOf(camp.tier)} (${deed}) · 🎟 ${camp.tickets.length} ticket${camp.tickets.length === 1 ? '' : 's'}${cur ? ' · ' + cur : ''} · ${bedsInfo(camp)} · squads of ${squadSize(camp.tier)}`;
}
const kitText = (k: Kit | undefined): string => (k ? `${k.name} Lv ${k.level} ${stars(k.star)}${k.mods.length ? ' (' + kitModsText(k) + ')' : ''}` : 'no kit');
const kitFlavor = (k: Kit | undefined): string => (k?.line ? ` · "${k.line}"` : '');

/** the node line as the card shows it: ??? stays hidden unless revealed; a check shows its skill icon */
export function nodeLine(q: Quest, run?: QuestRun | null): string {
  return q.nodes.map((n, i) => {
    const hidden = n.hidden && !(run && (run.revealed[i] || i < run.at));
    const icon = hidden ? NODE_EMOJI.hidden : n.kind === 'check' ? SKILL_EMOJI[n.check!.skill] ?? NODE_EMOJI.check : NODE_EMOJI[n.kind];
    const mark = run ? (i < run.at ? '✔' : i === run.at ? '▶' : '') : '';
    return mark + icon;
  }).join(' ─ ');
}
const nodeNames = (q: Quest, run?: QuestRun | null): string => q.nodes.map((n, i) => {
  const hidden = n.hidden && !(run && (run.revealed[i] || i < run.at));
  return hidden ? '???' : n.kind === 'check' ? n.check!.skill.toUpperCase() : n.kind === 'rest' ? 'HEALING POINT' : n.kind.toUpperCase();
}).join(' – ');

function familyDefense(f: string): string {
  const d = FAMILIES[f]?.defense ?? {};
  const weak = Object.entries(d).filter(([, v]) => (v ?? 0) < 0).map(([k]) => k), res = Object.entries(d).filter(([, v]) => (v ?? 0) > 0).map(([k]) => k);
  return [weak.length ? `weak to ${weak.join('/')}` : '', res.length ? `resists ${res.join('/')}` : ''].filter(Boolean).join(', ');
}

export function questCard(q: Quest, camp: Campaign, key: string, run?: QuestRun | null): string[] {
  const left = q.expires - camp.week + 1;
  const exp = left <= 1 ? '⏳ this week' : `⏳ ${left} weeks`;
  const out = [`${key} ${q.text.emoji} QUEST  ${pad(q.text.title, 24)} Lv ${q.level} ${stars(q.star)} · ${'👤'.repeat(q.size)} · ${FAMILY_EMOJI[q.family] ?? ''} ${q.family} · ${exp}${q.deed ? ' · 📜 DEED' : ''}`];
  const ind = ' '.repeat(key.length + 1);
  out.push(`${ind}${q.text.hook}`);
  out.push(`${ind}${nodeLine(q, run)}   ${q.length}: ${nodeNames(q, run)}`);
  const per = q.nodes.map(n => n.gold);
  const drops = q.tickets.map((t, k) => {
    const at = q.nodes.findIndex(n => n.ticket === k);
    return `🎟 ${t.kind === 'recruit' ? 'Recruit' : `Lv ${t.level} material`} ≥${stars(t.star)} (${t.value}g) at ${q.nodes[at]?.kind === 'boss' ? 'the boss' : `node ${at + 1}`}`;
  });
  out.push(`${ind}💰 ${q.gold} gold (${per[0]} a node) · value ${q.value}${drops.length ? ' · ' + drops.join(' · ') : ''} · ${familyDefense(q.family)}`);
  return out;
}

function mercLine(camp: Campaign, u: Unit, extra = ''): string[] {
  const n = camp.roster.indexOf(u) + 1;
  if (u.dead) return [`  #${n} ✝ ${u.name} (dead, Lv ${u.level})`];
  const ready = levelsReady(u), need = xpToNext(u.level);
  const c = u.career;
  const bits = [
    `Lv ${u.level} ${stars(u.star ?? 1)}`,
    `XP ${c?.xp ?? 0}/${need === Infinity ? '—' : need}${ready ? ' ⬆ LEVEL UP' : ''}`,
    `⚔kit Lv ${u.kit?.level ?? 0}`,
    `cards by rank 4·3·2·1: ${[4, 3, 2, 1].map(r => u.equipped.filter(id => u.abilities.find(a => a.id === id)?.from.includes(r as Rank)).length).join('·')}`, // the GUI's rank pips (Darkest Dungeon's)
    camp.phase === 'quest' || camp.phase === 'result' ? `❤ ${u.hp}/${u.maxHp}${u.deathsDoor ? " 💀DEATH'S DOOR" : ''}` : `❤ ${u.maxHp}`, // every quest starts at full HP (D-0163)
    `😰${u.stress}${u.stress >= 100 ? ' (refuses quests)' : ''}`,
    u.injuries.length ? `🩹${u.injuries.length}/3 ${u.injuries.join(', ')}` : '',
  ].filter(Boolean);
  const st = u.stats ? Object.entries(u.stats).map(([k, v]) => `${k} ${v}`).join(' ') : '';
  const sk = [...Object.entries(u.skills ?? {}).map(([k, v]) => `${skillWithAttr(k, u)} ${v.level}`), ...Object.entries(c?.checks ?? {}).map(([k, v]) => `${skillWithAttr(k, u)} ${v}`)].join(', '); // D-0218
  const traits = (u.mods ?? []).map(t => `${TRAITS[t]?.emoji ?? ''}${t}`).join(' ');
  return [`  #${n} ${u.emoji} ${pad(u.name, 9)} ${bits.join(' · ')}${extra}`, `       ${st} · ${sk}${traits ? ' · ' + traits : ''}`];
}

function actionTag(camp: Campaign, u: Unit): string {
  const a = actionOf(camp, u);
  return a === 'infirmary' ? `  ⚕ Infirmary (${camp.treat?.[u.id] ?? 'an injury'})` : a === 'tavern' ? '  🍺 Tavern' : '';
}

function roster(camp: Campaign, tag: (u: Unit) => string = () => ''): string[] {
  const fallen = camp.roster.filter(u => u.dead); // the dead keep their #n (choices key on it) but leave the list
  return ['ROSTER', ...camp.roster.filter(u => !u.dead).flatMap(u => mercLine(camp, u, tag(u))), ...(fallen.length ? [`  ✝ Fallen: ${fallen.map(u => `${u.name} (Lv ${u.level})`).join(', ')}`] : [])];
}

function choicesBlock(cs: Choice[]): string[] {
  const out = ['Choices:'];
  cs.forEach((c, i) => out.push(`  ${String(i + 1).padStart(2)}. [${c.id}] ${c.label}`));
  if (!cs.length) out.push('  (none)');
  return out;
}

export function renderCampaign(state: GameState, cs: Choice[]): string {
  const camp = state.campaign!, out: string[] = [header(camp)];
  switch (camp.phase) {
    case 'week': {
      const merc = openMerc(camp);
      if (merc) { out.push(...mercScreen(camp, merc)); break; }
      out.push(...roster(camp, u => actionTag(camp, u) || (u.dead ? '' : '  · rests')));
      out.push(`WEEK ACTIONS (non-goers): rest −${P.camp.rest} stress free · ⚕ Infirmary ${slots(camp, 'Infirmary')} beds · 🍺 Tavern ${slots(camp, 'Tavern')} seats`);
      out.push('THE BOARD');
      const who = (q: Quest): string[] => q.nodes.filter(n => n.check && !n.hidden).map(n => `    ${SKILL_EMOJI[n.check!.skill] ?? '🎲'} ${checkWho(camp.roster, q.level, q.star, n.check!.skill)}`); // the GUI's check tooltip
      camp.board.forEach((q, i) => out.push(...questCard(q, camp, `[${q.slot ?? i + 1}]`), ...who(q)));
      if (camp.reserve) out.push(...questCard(camp.reserve, camp, '[R]').map((l, i) => (i === 0 ? l + ' · RESERVED' : l)), ...who(camp.reserve));
      else out.push('[R] (no reserved quest)');
      if (camp.tickets.length) out.push('TICKETS: ' + camp.tickets.map(t => `${t.kind} ≥${stars(t.star)}${t.level ? ' Lv ' + t.level : ''}`).join(', '));
      break;
    }
    case 'prep': {
      const plan = camp.plan!, q = camp.board.find(x => x.id === plan.quest) ?? camp.reserve!;
      out.push('QUEST PREVIEW');
      out.push(...questCard(q, camp, '   '));
      if (q.text.image) out.push(`    🖼 ${q.text.image}`);
      const checks = q.nodes.filter(n => n.check && !n.hidden).map(n => n.check!);
      const pool = (plan.squad.length ? plan.squad.map(id => camp.roster.find(u => u.id === id)!) : camp.roster).filter(u => !u.dead);
      for (const ck of checks) { // the engine sends the goer with the best chance (D-0126)
        const need = checkNeed(q.level, q.star);
        const best = pool.map(u => ({ u, c: checkCoins(u, ck.skill), pct: passChance(checkCoins(u, ck.skill), checkHeads(u), need) })).sort((a, b) => b.pct - a.pct)[0];
        out.push(`    ${SKILL_EMOJI[ck.skill] ?? '🎲'} ${skillWithAttr(ck.skill)} check: ${need} heads needed${best ? ` · best ${plan.squad.length ? 'goer' : 'merc'}: ${best.u.name}, ${coinBreakdown(best.u, ck.skill)!.text}${skillLevel(best.u, ck.skill) ? '' : ' (untrained)'}, ${Math.round(best.pct * 100)}%` : ''}`);
      }
      const proud = camp.roster.filter(u => !u.dead && beneath(u.level, q.level)[0]); // D-0105: show the stress before the pick
      if (proud.length) { const [st, inc] = beneath(Math.max(...proud.map(u => u.level)), q.level); out.push(`    😤 Beneath me: ${proud.map(u => `${u.name} Lv ${u.level}`).join(', ')} would take up to +${st} stress a node and ${Math.round(inc * 100)}% increased stress on this Lv ${q.level} quest`); }
      out.push(`SQUAD ${plan.squad.length}/${q.size} (order = formation, rank 1 first): ${plan.squad.map((id, i) => `${i + 1}. ${camp.roster.find(u => u.id === id)!.name}`).join('  ') || '—'}`);
      out.push(...roster(camp, u => { const i = plan.squad.indexOf(u.id); return (i >= 0 ? `  ◀ rank ${i + 1}` : u.dead ? '' : actionTag(camp, u) || '  · rests') + (!u.dead && beneath(u.level, q.level)[0] ? ' 😤 beneath me' : ''); }));
      break;
    }
    case 'quest': {
      const run = camp.run!;
      out.push(...questCard(run.quest, camp, '   ', run));
      out.push(`Found so far: 💰 ${run.gold}${run.tickets.length ? ` · 🎟 ${run.tickets.length}` : ''}${run.goldInc ? ` (squad quest gold ${run.goldInc > 0 ? '+' : ''}${Math.round(run.goldInc * 100)}%)` : ''}${run.boon ? ` · next fight: ${run.boon.token} on every ${run.boon.side}` : ''}`);
      out.push(...run.lines.slice(-14).map(l => '  ' + l));
      out.push('SQUAD (rank 1 first)');
      run.squad.forEach((id, i) => {
        const u = camp.roster.find(x => x.id === id)!;
        out.push(u.dead ? `  ✝ ${u.name} (dead)` : `  ${i + 1}. ${u.emoji} ${pad(u.name, 9)} ❤ ${u.hp}/${u.maxHp}${u.deathsDoor ? " 💀DEATH'S DOOR" : ''} 😰${u.stress}${u.injuries.length ? ` 🩹${u.injuries.length}/3 ${u.injuries.join(', ')}` : ''}`);
      });
      break;
    }
    case 'result': {
      const r = camp.last!;
      out.push(`RESULT: ${r.quest.text.title} · ${r.outcome.toUpperCase()}`);
      out.push(...r.lines.map(l => '  ' + l));
      out.push(...roster(camp));
      break;
    }
    case 'shop': out.push(...shopScreen(camp)); break;
  }
  out.push(...choicesBlock(cs));
  return out.join('\n');
}

// ------------------------------------------------------------ step 3: the base, buildings, merc screen, Prestige

const openMerc = (camp: Campaign): Unit | undefined => (camp.open?.startsWith('merc:') ? camp.roster.find(u => u.id === camp.open!.slice(5)) : undefined);
const ticketsLine = (camp: Campaign, kind?: 'recruit' | 'material'): string[] => {
  const ts = camp.tickets.map((t, i) => ({ t, i })).filter(x => !kind || x.t.kind === kind);
  return ts.length ? ['TICKETS', ...ts.map(({ t, i }) => `  p${i + 1}: ${t.kind} ≥${stars(t.star)}${t.level ? ` Lv ${t.level}` : ''} (value ${t.value}) · ${t.line}`)] : [`TICKETS: none${kind ? ' (' + kind + ')' : ''}`];
};

function buildingLine(camp: Campaign, b: BuildingKey): string {
  const block = upgradeBlock(camp, b), next = lvl(camp, b) + 1;
  const up = block === 'max level' ? 'max' : `→ Lv ${next} ${upgradePrice(camp, b)}g${block ? ` (${block})` : ''}`;
  return `  ${BUILDING_EMOJI[b]} ${pad(b, 16)} Lv ${lvl(camp, b)} · ${buildingText(camp, b)} · ${up}`;
}

function shopScreen(camp: Campaign): string[] {
  const merc = openMerc(camp);
  if (merc) return mercScreen(camp, merc);
  const out: string[] = [];
  const open = camp.open ?? null;
  if (open && open !== 'Prestige') out.push(buildingLine(camp, open as BuildingKey));
  switch (open) {
    case null: {
      out.push('THE BASE (shop phase: free, no merc-week)');
      out.push(...BUILDINGS.map(b => buildingLine(camp, b)));
      out.push(...roster(camp));
      out.push(...ticketsLine(camp));
      if ((camp.pending ?? []).length) out.push('WAITING: ' + camp.pending!.map(p => `${p.kind === 'recruit' ? p.unit!.name : p.material!.name} ${stars(p.star)} (until week ${p.until})`).join(' · '));
      if ((camp.materials ?? []).length) out.push('MATERIALS: ' + camp.materials!.map(m => `${m.name} Lv ${m.level} ${stars(m.star)}`).join(' · '));
      break;
    }
    case 'Training Hall':
      out.push(...camp.roster.filter(u => !u.dead).map(u => `  ${u.name} Lv ${u.level} · XP ${u.career?.xp ?? 0}/${xpToNext(u.level)}${levelsReady(u) ? ' · ⬆ ready (must level up before the week ends)' : ''}`));
      break;
    case 'Recruiting Hall': {
      out.push(`  ${bedsInfo(camp)} · hiring is free (D-0270)`);
      out.push(...ticketsLine(camp, 'recruit'));
      for (const p of (camp.pending ?? []).filter(x => x.kind === 'recruit')) out.push(...recruitCard(camp, p.unit!, `WAITING until week ${p.until} · hire free${acceptBlock(camp, p) ? ` (can't hire: ${acceptBlock(camp, p)})` : ''}`));
      break;
    }
    case 'Forge': {
      out.push(`  Highest kit level ${gearMax(camp)} · ⚒ hones ${camp.hones ?? 0}`);
      { const t = camp.tickets.filter(x => x.kind === 'material').length, w = (camp.pending ?? []).filter(x => x.kind === 'material').length;
        if (t || w) out.push(`  ⛏ Material tickets are pulled at the Mine (${t} ticket${t === 1 ? '' : 's'}, ${w} waiting to take).`); } // D-0216
      out.push('MATERIALS: ' + ((camp.materials ?? []).map(m => `${m.name} Lv ${m.level} ${stars(m.star)} (${m.traits.join(', ')}) · forge ${forgePrice(Math.min(m.level, gearMax(camp)), m.star)}g`).join(' · ') || 'none'));
      out.push('KITS (worn · spares)');
      for (const u of camp.roster.filter(x => !x.dead)) out.push(`  ${u.name} Lv ${u.level}: ${kitText(u.kit)}${(u.career?.locker ?? []).length ? ' · ' + u.career!.locker!.map(k => kitText(k)).join(' · ') : ''}`);
      break;
    }
    case 'Merchant':
      out.push(...(camp.stock ?? []).map((it, i) => `  ${i + 1}. ${it.kind === 'hone' ? '⚒ a hone' : `🎟 ${it.ticket!.kind} ticket ≥${stars(it.ticket!.star)}${it.ticket!.level ? ` Lv ${it.ticket!.level}` : ''}`} · ${itemPrice(camp, i)} gold`));
      if (!(camp.stock ?? []).length) out.push('  (sold out until next week)');
      break;
    case 'Infirmary':
    case 'Tavern':
      out.push(`  Booked in the week phase: ${camp.roster.filter(u => !u.dead).map(u => `${u.name} ${open === 'Infirmary' ? `${u.injuries.length} injuries (${treatPrice(u)}g)` : `😰${u.stress} (${calmPrice(u)}g)`}`).join(' · ')}`);
      break;
    case 'Mine': { // D-0216: pull material tickets here, like recruits at the Recruiting Hall
      out.push(...ticketsLine(camp, 'material'));
      for (const p of (camp.pending ?? []).filter(x => x.kind === 'material')) out.push(`  WAITING until week ${p.until}: ${p.material!.name} Lv ${p.material!.level} ${stars(p.star)} · ${p.material!.traits.map(t => (TRAIT_EMOJI[t] ?? '') + t).join(' ')} · take free · then the Forge: ${forgePrice(Math.min(p.material!.level, gearMax(camp)), p.star)}g`);
      if ((camp.materials ?? []).length) out.push(`  Taken, at the Forge: ${camp.materials!.map(m => `${m.name} Lv ${m.level} ${stars(m.star)}`).join(' · ')}`);
      break;
    }
    case 'Prestige': {
      const pi = prestigeInfo(camp);
      out.push(`COMPANY PRESTIGE ${roman(camp.tier)} · ${titleOf(camp.tier)}`);
      out.push(`  Next: ${roman(pi.next)} ${pi.title} · ${pi.auto ? 'free, comes the moment the deed is met' : `${pi.price} gold`} · deed: ${pi.deed} ${pi.met ? '✔' : '✘'}`);
      out.push(`  Unlocks: ${pi.unlocks.join(' · ')}`);
      out.push(`  Then: ${roman(pi.next + 1)} · deed: ${deedText(pi.next + 1)} · ${tierUnlocks(pi.next + 1).join(' · ')}`);
      out.push(`  Wins so far: ${camp.history.filter(h => h.outcome === 'win').length} · ${camp.history.map(h => `${h.outcome[0]!.toUpperCase()} Lv${h.level}${stars(h.star)} ${h.length}`).join(', ')}`);
      break;
    }
    default: break;
  }
  return out;
}

function recruitCard(camp: Campaign, u: Unit, tag: string): string[] {
  const i = u.career!.info;
  return [`  ${u.emoji} ${u.name} · ${stars(u.star ?? 1)} ${i.gender} ${i.people ?? ''} ${i.race} ${i.background} · ${tag}`, `     ${u.career!.line ?? ''}`, ...mercDetail(u).map(l => '   ' + l)];
}

/** a skill as the merc names it, with its attribute(s) (D-0021, D-0218): "Hallowed Hand (Holy, CHA)", "Holy (CHA)" */
function skillName(u: Unit, k: string): string {
  const x = u.career?.skins?.[k], a = skillAttrText(k, u);
  return x && x !== k ? `${x} (${k}${a ? ', ' + a : ''})` : a ? `${k} (${a})` : k;
}

function mercDetail(u: Unit): string[] {
  const c = u.career, i = c?.info;
  const st = u.stats ? Object.entries(u.stats).map(([k, v]) => `${k} ${v}${i?.talents.includes(k as never) ? (i.talents[0] === i.talents[1] ? '++' : '+') : ''}`).join(' ') : '';
  const bs = (i?.battle ?? []).map(k => `${skillName(u, k.name)} Lv ${u.skills?.[k.name]?.level ?? 0} ${stars(k.star)}`);
  const cs = (i?.checks ?? []).map(k => `${SKILL_EMOJI[k.name] ?? ''}${skillName(u, k.name)} Lv ${c?.checks[k.name] ?? 0} ${stars(k.star)}`);
  const out = [`  Stats: ${st} · ❤ ${u.maxHp} max HP`, `  Battle: ${bs.join(' · ')}`, `  Checks: ${cs.join(' · ')}`];
  const picks = u.career && levelsReady(u) ? levelUpPicks(u) : [];
  if (u.career && levelsReady(u)) { const o = levelOffer(u); out.push(`  Lv ${u.level + 1} level up: +1 ${o.coins.join(', +1 ')}, and +1 to one you pick: ${o.offer.join(' / ')}`); } // D-0252
  if (picks.length) { // revealed at the pick (D-0104)
    out.push(`  Lv ${u.level + 1} pick, 1 of 3:`);
    for (const p of picks) {
      const o = pickOffer(u, p);
      if (!o) continue;
      out.push(`    ${skillWithAttr(p)} ${stars(o.star)}${o.cards.length ? ', comes with:' : ''}`);
      for (const a of o.cards) out.push(`      ${a.name}${a.mods?.length ? ' {' + a.mods.map(modLabel).join(', ') + '}' : ''}: ${describe(a, undefined, u)}${withEst(u, a)}`, ...modLines(a, '        '));
    }
  } else if (i?.lv3Rolled && !i.battle.some(k => k.from === 3)) out.push(`  Lv 3 pick: 1 of 3 (hidden until then)`);
  out.push(`  Traits: ${(u.mods ?? []).map(t => `${TRAITS[t]?.emoji ?? ''}${t} (${TRAITS[t]?.text ?? ''})`).join(' · ')}`);
  return out;
}

/** the plain estimate after an ability line (D-0212) */
const withEst = (u: Unit, a: Parameters<typeof abilityEstimate>[1]): string => { const e = estLine(abilityEstimate(u, a)); return e ? ` · ${e}` : ''; };

function mercScreen(camp: Campaign, u: Unit): string[] {
  const c = u.career!, n = camp.roster.indexOf(u) + 1;
  const out = [`MERC #${n} ${u.emoji} ${u.name} · Lv ${u.level} ${stars(u.star ?? 1)} · ${c.info.gender} ${c.info.people ?? ''} ${c.info.race} ${c.info.background}${c.line ? ' · ' + c.line : ''}`];
  out.push(`  XP ${c.xp}/${xpToNext(u.level)}${levelsReady(u) ? ' · ⬆ LEVEL UP ready at the Training Hall (before the week ends)' : ''} · quests won ${c.quests} · ❤ ${u.maxHp} max · 😰${u.stress}`);
  out.push(`  Injuries ${u.injuries.length}/3: ${u.injuries.map(x => `${INJURIES[x]?.emoji ?? ''}${x} (${INJURIES[x]?.text ?? ''})`).join(' · ') || 'none'}`);
  if (c.image) out.push(`  🖼 ${c.image}`);
  out.push(...mercDetail(u));
  out.push(`  Kit (worn): ${kitText(u.kit)}${u.kit?.traits.length ? ' · traits ' + u.kit.traits.join(', ') : ''} · coin cap ${kitCoinCap(u) ?? '—'}${kitFlavor(u.kit)}`);
  (c.locker ?? []).forEach((k, i) => out.push(`  Locker w${i + 1}: ${kitText(k)}${(camp.hones ?? 0) ? ` · hone ${Math.round(honeChance(k.star) * 100)}%` : ''}`));
  out.push(`  Abilities (${u.equipped.length}/4 equipped${c.manualEquip ? ', your pick' : ', auto'}):`);
  u.abilities.forEach((a, i) => out.push(`   e${i + 1} ${u.equipped.includes(a.id) ? '◆' : '◇'} ${a.name}${a.base ? ` (${a.base})` : ''} [${abilitySkillText(a, u)}]${a.mods?.length ? ' {' + a.mods.map(modLabel).join(', ') + '}' : ''}: ${describe(a, undefined, u)}${withEst(u, a)}`, ...modLines(a, '        ')));
  out.push(`  (info <ability name> or info e<k>: an ability's full details)`);
  return out;
}
