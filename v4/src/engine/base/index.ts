// The base (Step 3): week actions (rest, Infirmary, Tavern), the free shop phase (Training Hall, Recruiting Hall, Mine pulls (D-0216), Forge, Merchant,
// building levels, Company Prestige), merc screens (equip, kits, star-ups), the Merchant's restock, the Mine, currency drops.
// design/base.md (D-0122, D-0125, D-0129, D-0133, D-0134, D-0163), equipment.md (D-0137, D-0155), mercs.md Currencies (D-0152, D-0156).

import { P } from '../params';
import * as R from '../rng';
import type { RngState } from '../rng';
import type { BuildingKey, Campaign, Choice, Command, GameEvent, GameState, MercAction, Quest, QuestOutcome, ShopItem, Unit } from '../types';
import { Pv, deedMet, deedText, newBoard, plainTicket, recruitValue, materialValue, retagDeeds, roman } from '../campaign/board';
import { levelOffer, levelUp, levelUpPicks, levelsReady, pickOffer, rebuild, skillsFollow } from '../campaign/career';
import { H } from '../fight/hooks';
import { addStress } from '../fight/damage';
import { newFightState } from '../fight/setup';
import type { Ctx } from '../fight/core';
import { INJURIES } from '../data/injuries';
import * as T from '../text';
import { NAME, abilitiesRequest, kitRequest } from '../text/ai';
import { skillWithAttr } from '../coins';
import {
  BUILDINGS, BUILDING_EMOJI, beds, buildingText, calmPrice, forgePrice, gearMax, honePrice, lvl, medianLevel, mineRate, mineStar,
  prestigeInfo, prestigePrice, shopPrice, slots, stockOdds, stockSize, STOCK_STARS, titleOf, treatPrice, upgradeBlock, upgradePrice,
} from './economy';
import { hone, honeChance, kitModsText, makeKit, wear, wearNew } from './gear';
import { accept, acceptBlock, dismiss, expirePending, livingCount, pull, shortHanded } from './recruit';

export * from './economy';
export { forgePreview, honeChance, kitModPool, kitModsText, mercFit, type ForgePreview } from './gear';
export { acceptBlock, livingCount, shortHanded } from './recruit';

/** an item's price; working (a wipe never locks the player out, base.md): short-handed, with no recruit ticket and no gold for the
 *  plain ticket, the Merchant's plain 1★ recruit ticket is free (hiring is free, D-0270) */
export function itemPrice(camp: Campaign, i: number): number {
  const it = camp.stock![i]!;
  const plain = i === 0 && it.ticket?.kind === 'recruit' && it.ticket.star === 1;
  if (plain && shortHanded(camp) && !camp.tickets.some(t => t.kind === 'recruit') && !(camp.pending ?? []).some(p => p.kind === 'recruit')
    && camp.gold < it.price) return 0;
  return it.price;
}

const B = P.base;
const num = (camp: Campaign, u: Unit): number => camp.roster.indexOf(u) + 1;
const byId = (camp: Campaign, id: string): Unit => camp.roster.find(u => u.id === id)!;
const stars = (n: number): string => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');
export const BUILDING_ID: Record<BuildingKey, string> = {
  'Notice Board': 'board', Barracks: 'barracks', 'Recruiting Hall': 'hall', Infirmary: 'inf', Tavern: 'tav', Merchant: 'shop', Forge: 'forge', Mine: 'mine', 'Training Hall': 'train',
};

// ------------------------------------------------------------ setup and the week's turn

/** fill step-3 fields (new campaigns, and step-2 saves) */
export function ensureBase(camp: Campaign): void {
  for (const b of BUILDINGS) camp.buildings[b] ??= 1; // every building starts at Lv 1 (E-0013 C2)
  camp.actions ??= {}; camp.treat ??= {}; camp.open ??= null; camp.pending ??= []; camp.materials ??= [];
  camp.hones ??= 0; camp.starUps ??= []; camp.mineAcc ??= 0; camp.nextId ??= 1;
  for (const u of camp.roster) if (!u.dead && u.career && !u.kit && u.kitLevel) { // a step-2 merc: a plain kit at its old kit level
    u.kit = { id: `k${u.id}`, name: 'old gear', level: u.kitLevel, star: 1, mods: [], traits: [] };
    u.career.locker ??= [];
  }
}

/** the Merchant's weekly stock: always one plain 1★ recruit ticket; the rest on the tier's half-star odds, up to 4★ (4½★ past X), never 5★ (D-0270 → D-0274); rarely a hone */
export function restock(r: RngState, camp: Campaign): void {
  const L = medianLevel(camp), odds = stockOdds(camp.tier);
  const ML = Math.min(L, B.stockMaterialLevelPerTier * camp.tier); // D-0242: Prestige caps the level of material tickets sold
  const item = (kind: 'recruit' | 'material', star: number): ShopItem => {
    const lv = ML; // D-0263: recruit tickets take the material level rule (median, capped by the tier, D-0242)
    const t = plainTicket(r, kind, star, lv, T.shopTicketLine(kind, star));
    return { kind: 'ticket', ticket: t, price: shopPrice(kind === 'recruit' ? recruitValue(star, lv) : materialValue(star, lv)) };
  };
  const stock: ShopItem[] = [item('recruit', 1)]; // a wipe never locks the player out (base.md)
  for (let i = 1; i < stockSize(camp); i++) {
    const kind = R.chance(r, 0.5) ? 'recruit' : 'material';
    stock.push(item(kind, STOCK_STARS[R.weighted(r, odds.map((_, k) => k), k => odds[k]!)]!)); // half stars (D-0274)
  }
  if (stock.length > 1 && R.chance(r, B.stockHone)) stock[R.int(r, 1, stock.length - 1)] = { kind: 'hone', price: shopPrice(B.honeValue * Pv(L)) }; // D-0156
  camp.stock = stock;
}

/** the week turns: the Mine digs, the Merchant restocks, pulled ones expire, actions reset */
export function baseWeekEnd(s: GameState, camp: Campaign, ev: GameEvent[]): void {
  ensureBase(camp);
  camp.mineAcc = (camp.mineAcc ?? 0) + mineRate(camp);
  while (camp.mineAcc >= 1) { // a ≤ 1★ material ticket every 2 weeks at Lv 1 (base.md Prices)
    camp.mineAcc -= 1;
    const L = medianLevel(camp), t = plainTicket(s.rng, 'material', mineStar(camp), L, T.mineTicketLine(L));
    camp.tickets.push(t);
    ev.push({ t: 'info', text: t.line });
  }
  restock(s.rng, camp);
  expirePending(camp, ev);
  camp.actions = {}; camp.treat = {}; camp.open = null;
}

// ------------------------------------------------------------ week actions (base.md: one action a merc a week)

export const actionOf = (camp: Campaign, u: Unit): MercAction => camp.actions?.[u.id] ?? 'rest';
/** a merc booked into the Infirmary or the Tavern can't go on the quest */
export const busy = (camp: Campaign, u: Unit): boolean => actionOf(camp, u) === 'infirmary' || actionOf(camp, u) === 'tavern';
const used = (camp: Campaign, a: MercAction): number => camp.roster.filter(u => !u.dead && actionOf(camp, u) === a).length;
const actionPrice = (u: Unit, a: MercAction): number => (a === 'infirmary' ? treatPrice(u) : a === 'tavern' ? calmPrice(u) : 0);

/** the week's action choices for mercs not in the squad: Infirmary (one injury), Tavern (−50 stress), back to rest */
export function actionChoices(camp: Campaign, squad: string[]): Choice[] {
  const out: Choice[] = [];
  for (const u of camp.roster) {
    if (u.dead || squad.includes(u.id)) continue;
    const n = num(camp, u), a = actionOf(camp, u), refund = actionPrice(u, a);
    if (a !== 'rest') out.push({ id: `rest${n}`, label: `${u.name} rests instead (refund ${refund})`, group: 'actions', cmd: { t: 'setAction', merc: u.id, action: 'rest' } });
    if (a !== 'infirmary' && u.injuries.length && used(camp, 'infirmary') < slots(camp, 'Infirmary') && camp.gold + refund >= treatPrice(u)) {
      const one = u.injuries.length === 1;
      u.injuries.forEach((inj, i) => out.push({ id: `i${n}${one ? '' : 'abc'[i]}`, label: `${u.name} to the Infirmary: treat ${inj} (${treatPrice(u)} gold, ${used(camp, 'infirmary')}/${slots(camp, 'Infirmary')} beds)`, group: 'actions', cmd: { t: 'setAction', merc: u.id, action: 'infirmary', injury: inj } }));
    }
    if (a !== 'tavern' && u.stress > 0 && used(camp, 'tavern') < slots(camp, 'Tavern') && camp.gold + refund >= calmPrice(u)) {
      out.push({ id: `t${n}`, label: `${u.name} to the Tavern: −${B.calmStress} stress (${calmPrice(u)} gold, ${used(camp, 'tavern')}/${slots(camp, 'Tavern')} seats)`, group: 'actions', cmd: { t: 'setAction', merc: u.id, action: 'tavern' } });
    }
  }
  return out;
}

/** book a week action; Infirmary and Tavern are paid now and refunded if changed back */
export function setAction(camp: Campaign, cmd: Extract<Command, { t: 'setAction' }>, ev: GameEvent[]): void {
  const u = byId(camp, cmd.merc), was = actionOf(camp, u);
  camp.gold += actionPrice(u, was);
  camp.gold -= actionPrice(u, cmd.action);
  camp.actions![u.id] = cmd.action;
  if (cmd.action === 'infirmary' && cmd.injury) camp.treat![u.id] = cmd.injury; else delete camp.treat![u.id];
  ev.push({ t: 'info', text: cmd.action === 'infirmary' ? `${u.name} checks into the Infirmary (${cmd.injury}).` : cmd.action === 'tavern' ? `${u.name} heads to the Tavern.` : `${u.name} will rest.` });
}

/** every merc who didn't go takes its week action when the week's quest is done (base.md) */
export function applyWeekActions(s: GameState, camp: Campaign, ev: GameEvent[], went: string[]): void {
  const stay = camp.roster.filter(u => !u.dead && !went.includes(u.id));
  if (!stay.length) return;
  const c: Ctx = { s, f: newFightState(stay, []), ev, holdEnd: true };
  for (const u of stay) {
    const a = actionOf(camp, u);
    if (a === 'infirmary') {
      const inj = camp.treat?.[u.id] && u.injuries.includes(camp.treat[u.id]!) ? camp.treat[u.id]! : u.injuries[0];
      if (!inj) continue;
      u.injuries.splice(u.injuries.indexOf(inj), 1);
      rebuild(u); // Cracked Ribs gives its max HP back
      ev.push({ t: 'info', text: `⚕ The Infirmary treats ${u.name}'s ${INJURIES[inj]?.emoji ?? ''}${inj} (${u.injuries.length}/3 left).` });
    } else if (a === 'tavern') {
      const n = Math.round(B.calmStress * Math.max(0, 1 + (H(u).tavernMore ?? 0))); // Gregarious / Quiet, Fluffy kits
      if (u.stress > 0) addStress(c, u, -n);
    } else {
      const n = Math.round(P.camp.rest * Math.max(0, 1 + (H(u).restMore ?? 0))); // rest: −8 stress (Quiet / Gregarious ±25%)
      if (u.stress > 0) addStress(c, u, -n);
    }
  }
}

// ------------------------------------------------------------ dismiss a merc (designer 2026-10-25, working)

/** why a merc can't be dismissed now, or null: only between quests (the week and shop phases), never a goer in the planned squad, never the last living merc */
export function dismissBlock(camp: Campaign, u: Unit): string | null {
  if (u.dead) return 'fallen';
  if (camp.plan?.squad.includes(u.id)) return 'in the planned squad';
  if (camp.phase !== 'week' && camp.phase !== 'shop') return 'only between quests';
  if (livingCount(camp) <= 1) return 'the last merc stays';
  return null;
}

/** the merc leaves for good with its worn kit and locker; the bed frees up; no refund (a booked Infirmary / Tavern week is refunded, it never happens) */
function dismissMerc(camp: Campaign, u: Unit, ev: GameEvent[]): void {
  const a = actionOf(camp, u), refund = actionPrice(u, a);
  camp.gold += refund;
  delete camp.actions![u.id]; delete camp.treat![u.id];
  camp.roster.splice(camp.roster.indexOf(u), 1);
  camp.open = camp.phase === 'shop' ? 'Barracks' : null;
  const kits = [u.kit, ...(u.career?.locker ?? [])].filter((k): k is NonNullable<typeof k> => !!k).map(k => k.name);
  ev.push({ t: 'info', text: `👋 ${u.name} leaves the company${kits.length ? `, taking ${kits.join(', ')}` : ''}. ${bedsInfo(camp)}.${refund ? ` The ${a === 'infirmary' ? 'Infirmary' : 'Tavern'} booking is refunded (${refund} gold).` : ''}` });
}

const cleanName = (s: string): string => s.replace(/\s+/g, ' ').trim();
/** why a new name won't do, or null (the GUI asks before it sends the rename) */
export function renameProblem(camp: Campaign, id: string, name0: string): string | null {
  const name = cleanName(name0);
  if (name.length < 2 || name.length > 24 || !NAME.test(name)) return 'A name is 2–24 letters, spaces, apostrophes or hyphens.';
  if (camp.roster.some(x => x.id !== id && x.name === name)) return `${name} is already in the company.`;
  return null;
}
/** the player renames a merc: free text, so checked here (2–24 Latin letters, spaces, apostrophes, hyphens; no name twice) */
export function renameMerc(camp: Campaign, id: string, name0: string, ev: GameEvent[]): void {
  const u = camp.roster.find(x => x.id === id), name = cleanName(name0), bad = renameProblem(camp, id, name0);
  if (!u || bad) { ev.push({ t: 'error', text: bad ?? `No merc ${id}.` }); return; }
  ev.push({ t: 'info', text: `✎ ${u.name} is now ${name}.` });
  u.name = name;
  if (u.career) u.career.renamed = true;
}

// ------------------------------------------------------------ currencies (mercs.md Currencies, equipment.md; D-0152, D-0155, D-0156)

/** rare drops on a won quest: a hone (0.11 × clamp((tier−1)/4, 0.25, 1), D-0155) and, very rarely, a star-up */
export function questDrops(r: RngState, camp: Campaign, q: Quest, outcome: QuestOutcome, log: (t: string) => void): void {
  if (outcome !== 'win') return;
  if (R.chance(r, B.honeDrop * Math.min(1, Math.max(0.25, (camp.tier - 1) / 4)))) { camp.hones = (camp.hones ?? 0) + 1; log('⚒ A hone turns up in the loot!'); }
  if (q.star >= 2 && R.chance(r, B.starUpDrop)) {
    const tier = q.star >= 5 && R.chance(r, B.starUpTop) ? 4.5 : Math.min(4, q.star);
    (camp.starUps ??= []).push(tier);
    log(`🌟 A ${stars(tier)} star-up turns up in the loot!`);
  }
}

/** a star-up: +1★ up to its tier, skill stars rise with it, and the merc's level resets (D-0152, D-0156) */
function starUp(camp: Campaign, u: Unit, tier: number, ev: GameEvent[]): void {
  camp.starUps!.splice(camp.starUps!.indexOf(tier), 1);
  const c = u.career!, was = u.star ?? 1, now = Math.min(tier, was + 1), d = now - was;
  u.star = now; c.info.star = now;
  for (const k of [...c.info.battle, ...c.info.checks, ...(c.info.lv3Rolled ?? []), ...(c.info.lv5Rolled ?? [])]) k.star = Math.min(5, k.star + d);
  u.level = 1; c.xp = 0;
  if (c.stats0) u.stats = { ...c.stats0 };
  skillsFollow(u); // D-0244: every skill follows the merc back to Lv 1
  ev.push({ t: 'info', text: `🌟 ${u.name} rises to ${stars(now)}! Back to Lv 1, every skill to Lv 1.` });
}

// ------------------------------------------------------------ the shop phase: screens and their choices

const back: Choice = { id: 'back', label: 'Back', cmd: { t: 'open', place: null } };

function upgradeChoice(camp: Campaign, b: BuildingKey): Choice[] {
  if (upgradeBlock(camp, b)) return [];
  return [{ id: 'up', label: `Upgrade ${b} to Lv ${lvl(camp, b) + 1} for ${upgradePrice(camp, b)} gold: ${buildingText(camp, b, lvl(camp, b) + 1)}`, group: 'upgrade', cmd: { t: 'upgrade', building: b } }];
}

const offerText = (u: Unit, name: string): string => {
  const o = pickOffer(u, name);
  if (!o) return skillWithAttr(name);
  const st = '★'.repeat(Math.floor(o.star)) + (o.star % 1 ? '½' : '');
  return `${skillWithAttr(name)} ${st}${o.cards.length ? `, cards: ${o.cards.map(a => a.name).join(', ')}` : ''}`; // D-0218 → D-0244: "Holy (CHA) ★★, cards: Smite, Bless"
};

/** level ups at the Training Hall: 0.10 P(new level), no week; the Lv 3 / Lv 5 skill pick (D-0102, D-0104) */
function levelChoices(camp: Campaign, only?: Unit): Choice[] {
  const out: Choice[] = [];
  for (const u of only ? [only] : camp.roster) {
    if (u.dead || !levelsReady(u)) continue;
    const picks = levelUpPicks(u), n = num(camp, u), { coins, offer } = levelOffer(u);
    const head = `Level up ${u.name} to Lv ${u.level + 1}: +1 ${coins.join(', +1 ')}, and +1`;
    for (const st of offer) { // D-0252 → D-0253: the third coin is the player's pick of two
      if (picks.length) picks.forEach((p, i) => out.push({ id: `lv${n}${'abc'[i]}${st.toLowerCase()}`, label: `${head} ${st}; learn ${offerText(u, p)}`, group: 'level', cmd: { t: 'levelUp', merc: u.id, pick: p, stat: st } }));
      else out.push({ id: `lv${n}${st.toLowerCase()}`, label: `${head} ${st}`, group: 'level', cmd: { t: 'levelUp', merc: u.id, stat: st } });
    }
  }
  return out;
}

function pendingChoices(camp: Campaign, kind: 'recruit' | 'material'): Choice[] {
  const out: Choice[] = [];
  for (const p of (camp.pending ?? []).filter(x => x.kind === kind)) {
    const what = kind === 'recruit' ? `${p.unit!.name} (${stars(p.star)})` : `${p.material!.name} (Lv ${p.material!.level} ${stars(p.star)})`;
    if (!acceptBlock(camp, p)) out.push({ id: `h${p.id}`, label: `${kind === 'recruit' ? 'Hire' : 'Take'} ${what} (free)`, group: 'pending', cmd: { t: 'accept', pending: p.id } });
    out.push({ id: `x${p.id}`, label: `Let ${what} go`, group: 'pending', cmd: { t: 'dismiss', pending: p.id } });
  }
  return out;
}
const pullChoices = (camp: Campaign, kind: 'recruit' | 'material'): Choice[] => camp.tickets.flatMap((t, i) => (t.kind === kind
  ? [{ id: `p${i + 1}`, label: `Pull ${t.kind} ticket ≥${stars(t.star)}${t.level ? ` Lv ${t.level}` : ''}`, group: 'pull', cmd: { t: 'pull', ticket: i } as Command }] : []));

function mercChoices(state: GameState, camp: Campaign, u: Unit): Choice[] {
  const out: Choice[] = [];
  if (camp.phase === 'shop') out.push(...levelChoices(camp, u));
  if (!u.dead) {
    u.abilities.forEach((a, i) => {
      const on = u.equipped.includes(a.id);
      if (on || u.equipped.length < 4) out.push({ id: `e${i + 1}`, label: `${on ? 'Unequip' : 'Equip'} ${a.name}`, group: 'equip', cmd: { t: 'equip', merc: u.id, ability: a.id } });
    });
    (u.career?.locker ?? []).forEach((k, i) => out.push({ id: `w${i + 1}`, label: `Wear ${k.name} (Lv ${k.level} ${stars(k.star)}, ${kitModsText(k)})`, group: 'kit', cmd: { t: 'wear', merc: u.id, kit: k.id } }));
    for (const tier of [...new Set(camp.starUps ?? [])]) if ((u.star ?? 1) < tier && camp.phase === 'shop') out.push({ id: `su${tier}`, label: `Use a ${stars(tier)} star-up on ${u.name}: ${stars(u.star ?? 1)} → ${stars(Math.min(tier, (u.star ?? 1) + 1))}, back to Lv 1`, group: 'currency', cmd: { t: 'starUp', merc: u.id, tier } });
  }
  if (!dismissBlock(camp, u)) out.push({ id: 'dismiss', label: `Dismiss ${u.name} for good (leaves with the worn kit and the locker, frees a bed, no refund)`, group: 'dismiss', cmd: { t: 'dismissMerc', merc: u.id } });
  void state;
  return out;
}

/** the Mine (D-0216): pull material tickets and buy or let go of what comes out, like recruits at the Recruiting Hall */
const mineChoices = (camp: Campaign): Choice[] => [...pullChoices(camp, 'material'), ...pendingChoices(camp, 'material'), ...upgradeChoice(camp, 'Mine')];

function forgeChoices(camp: Campaign): Choice[] {
  const out: Choice[] = [];
  (camp.materials ?? []).forEach((m, mi) => {
    const kl = Math.min(m.level, gearMax(camp)), price = forgePrice(kl, m.star);
    if (camp.gold < price) return;
    for (const u of camp.roster) if (!u.dead) out.push({ id: `f${mi + 1}-${num(camp, u)}`, label: `Forge ${m.name} into a Lv ${kl} ${stars(m.star)} kit for ${u.name} (${price} gold; worn now Lv ${u.kit?.level ?? 0})`, group: 'forge', cmd: { t: 'forge', material: m.id, merc: u.id } });
  });
  if ((camp.hones ?? 0) > 0) for (const u of camp.roster) {
    if (u.dead) continue;
    const kits = [...(u.kit ? [u.kit] : []), ...(u.career?.locker ?? [])];
    kits.forEach((k, i) => {
      if (k.level >= gearMax(camp) || camp.gold < honePrice(k.level)) return;
      out.push({ id: `hn${num(camp, u)}${i ? 'bcd'[i - 1] : ''}`, label: `Hone ${u.name}'s ${k.name} Lv ${k.level} → ${k.level + 1} (${honePrice(k.level)} gold + 1 hone, ${Math.round(honeChance(k.star) * 100)}%, a fail destroys it)`, group: 'hone', cmd: { t: 'hone', merc: u.id, kit: k.id } });
    });
  }
  return [...out, ...upgradeChoice(camp, 'Forge')];
}

/** the open screen's choices (shop phase), or the base's (every building, the mercs, Prestige, end the week) */
export function shopChoices(state: GameState): Choice[] {
  const camp = state.campaign!, open = camp.open ?? null;
  if (open?.startsWith('merc:')) { const u = byId(camp, open.slice(5)); return u ? [...mercChoices(state, camp, u), back] : [back]; }
  switch (open) {
    case 'Training Hall': return [...levelChoices(camp), back];
    case 'Recruiting Hall': return [...pullChoices(camp, 'recruit'), ...pendingChoices(camp, 'recruit'), back];
    case 'Forge': return [...forgeChoices(camp), back];
    case 'Mine': return [...mineChoices(camp), back];
    case 'Merchant': return [...(camp.stock ?? []).flatMap((it, i) => (camp.gold >= itemPrice(camp, i) ? [{ id: `buy${i + 1}`, label: `Buy ${it.kind === 'hone' ? 'a hone' : `a ${it.ticket!.kind} ticket ≥${stars(it.ticket!.star)}${it.ticket!.level ? ` Lv ${it.ticket!.level}` : ''}`} for ${itemPrice(camp, i)} gold`, group: 'buy', cmd: { t: 'buy', item: i } as Command }] : [])), ...upgradeChoice(camp, 'Merchant'), back];
    case 'Prestige': { const pi = prestigeInfo(camp); return [...(pi.block ? [] : [{ id: 'buy', label: `Buy Prestige ${roman(pi.next)}: ${pi.title} for ${pi.price} gold`, cmd: { t: 'prestige' } as Command }]), back]; }
    case null: break;
    default: return [...upgradeChoice(camp, open as BuildingKey), back];
  }
  const out: Choice[] = BUILDINGS.map(b => ({ id: BUILDING_ID[b], label: `${BUILDING_EMOJI[b]} ${b} Lv ${lvl(camp, b)}`, group: 'buildings', cmd: { t: 'open', place: b } }));
  { const pi = prestigeInfo(camp); out.push({ id: 'prestige', label: `👑 Company Prestige (next: ${roman(pi.next)}, ${pi.auto ? `deed: ${pi.deed}` : `${pi.price} gold${pi.met ? ', deed met' : ''}`})`, cmd: { t: 'open', place: 'Prestige' } }); }
  for (const u of camp.roster) if (!u.dead) out.push({ id: `m${num(camp, u)}`, label: `${u.name}: merc screen`, group: 'mercs', cmd: { t: 'open', place: `merc:${u.id}` } });
  const owed = camp.roster.filter(u => !u.dead && levelsReady(u) > 0); // D-0264: level ups are mandatory before the week ends
  if (!owed.length) out.push({ id: 'done', label: `End week ${camp.week}`, cmd: { t: 'continue' } });
  return out;
}

/** a new tier: its board and Merchant stock (D-0236, D-0242); `why` ends the line (the gold, or the deed) */
function tierUp(state: GameState, why: string, ev: GameEvent[]): void {
  const camp = state.campaign!;
  camp.tier++;
  retagDeeds(camp); // the reserve now serves the new next deed or not (D-0134)
  ev.push({ t: 'info', text: `👑 Prestige ${roman(camp.tier)}! The company is now the ${titleOf(camp.tier)} (${why}).` });
  camp.board = newBoard(state.rng, camp); // D-0236: a new tier, a new board (its stars and squad size); the reserve stays
  restock(state.rng, camp); // D-0242: and a new Merchant stock, at the new tier's levels
  ev.push({ t: 'info', text: 'The Notice Board posts new work for the company, and the Merchant restocks.' });
}

/** D-0256: a deed tier (II–X) comes the moment its deed is met, free; checked after every campaign step outside a planned or running quest */
export function autoPrestige(state: GameState, ev: GameEvent[]): void {
  const camp = state.campaign;
  if (!camp || camp.run || state.screen === 'fight' || camp.phase === 'prep' || camp.phase === 'quest') return;
  const n = ev.length;
  while (camp.tier + 1 <= P.camp.autoTierTo && deedMet(camp, camp.tier + 1)) tierUp(state, `deed met: ${deedText(camp.tier + 1)}`, ev);
  if (camp.phase === 'result' && camp.last) for (const e of ev.slice(n)) if (e.t === 'info') camp.last.lines.push(e.text); // the result screen shows it
}

/** the week phase's extras: merc screens (equip, kits) open from the board */
export function weekMercChoices(state: GameState): Choice[] | null {
  const camp = state.campaign!, open = camp.open ?? null;
  if (open?.startsWith('merc:')) { const u = byId(camp, open.slice(5)); return u ? [...mercChoices(state, camp, u), back] : [back]; }
  return null;
}
export const mercOpenChoices = (camp: Campaign): Choice[] => camp.roster.filter(u => !u.dead).map(u => ({ id: `m${num(camp, u)}`, label: `${u.name}: merc screen`, group: 'mercs', cmd: { t: 'open', place: `merc:${u.id}` } }));

// ------------------------------------------------------------ commands

/** true when the command was a base command */
export function baseStep(state: GameState, cmd: Command, ev: GameEvent[]): boolean {
  const camp = state.campaign!, r = state.rng;
  switch (cmd.t) {
    case 'open': camp.open = cmd.place; return true;
    case 'setAction': setAction(camp, cmd, ev); return true;
    case 'upgrade': {
      const price = upgradePrice(camp, cmd.building);
      camp.gold -= price;
      camp.buildings[cmd.building] = lvl(camp, cmd.building) + 1;
      ev.push({ t: 'info', text: `${BUILDING_EMOJI[cmd.building]} ${cmd.building} reaches Lv ${lvl(camp, cmd.building)} (${price} gold): ${buildingText(camp, cmd.building)}.` });
      return true;
    }
    case 'levelUp': {
      const u = byId(camp, cmd.merc), had = u.career?.info.battle.length ?? 0; // D-0264: free
      for (const text of levelUp(u, cmd.pick, cmd.stat)) ev.push({ t: 'info', text });
      const k = u.career?.info.battle[had];
      if (k?.from === 3) abilitiesRequest(camp, u, k.name); // D-0279: the Lv 3 skill's call when it is picked
      return true;
    }
    case 'pull': pull(r, camp, cmd.ticket, ev); return true;
    case 'accept': accept(camp, cmd.pending, ev); return true;
    case 'dismiss': dismiss(camp, cmd.pending, ev); return true;
    case 'dismissMerc': dismissMerc(camp, byId(camp, cmd.merc), ev); return true;
    case 'buy': {
      const price = itemPrice(camp, cmd.item), it = camp.stock!.splice(cmd.item, 1)[0]!;
      camp.gold -= price;
      if (it.kind === 'hone') { camp.hones = (camp.hones ?? 0) + 1; ev.push({ t: 'info', text: `🛒 Bought a hone for ${price} gold.` }); }
      else { camp.tickets.push(it.ticket!); ev.push({ t: 'info', text: `🛒 Bought a ${it.ticket!.kind} ticket ≥${stars(it.ticket!.star)} for ${price} gold${price ? '' : ' (the Merchant takes pity: free)'}.` }); }
      return true;
    }
    case 'forge': {
      const mi = camp.materials!.findIndex(m => m.id === cmd.material), m = camp.materials![mi]!, u = byId(camp, cmd.merc);
      const kit = makeKit(r, camp, u, m), price = forgePrice(kit.level, kit.star);
      camp.gold -= price;
      camp.materials!.splice(mi, 1);
      const scrapped = wearNew(u, kit);
      kitRequest(camp, u, kit, m.name); // step 4: the AI names and flavors the kit (equipment.md)
      ev.push({ t: 'info', text: `⚒ The Forge turns ${m.name} into ${u.name}'s new kit: Lv ${kit.level} ${stars(kit.star)}, ${kitModsText(kit)} (${price} gold).${scrapped ? ` The locker is full: ${scrapped} is scrapped.` : ''}` });
      return true;
    }
    case 'hone': {
      const u = byId(camp, cmd.merc), k = [u.kit, ...(u.career?.locker ?? [])].find(x => x?.id === cmd.kit)!;
      const price = honePrice(k.level);
      camp.gold -= price; camp.hones = (camp.hones ?? 1) - 1;
      ev.push({ t: 'info', text: hone(r, camp, u, cmd.kit) + ` (${price} gold)` });
      return true;
    }
    case 'wear': { const u = byId(camp, cmd.merc); wear(u, cmd.kit); ev.push({ t: 'info', text: `${u.name} now wears ${u.kit!.name} (Lv ${u.kit!.level}).` }); return true; }
    case 'equip': {
      const u = byId(camp, cmd.merc), i = u.equipped.indexOf(cmd.ability), a = u.abilities.find(x => x.id === cmd.ability)!;
      if (i >= 0) u.equipped.splice(i, 1); else u.equipped.push(cmd.ability);
      u.career!.manualEquip = true;
      ev.push({ t: 'info', text: `${u.name} ${i >= 0 ? 'unequips' : 'equips'} ${a.name} (${u.equipped.length}/4).` });
      return true;
    }
    case 'starUp': starUp(camp, byId(camp, cmd.merc), cmd.tier, ev); return true;
    case 'prestige': { // past X only: the deed tiers come by themselves (D-0256)
      const price = prestigePrice(camp);
      camp.gold -= price;
      tierUp(state, `${price} gold`, ev);
      return true;
    }
    default: return false;
  }
}

export const mineInfo = (camp: Campaign): string => `${mineRate(camp)} a week, ${mineStar(camp)}★, Lv ${medianLevel(camp)} (progress ${Math.round((camp.mineAcc ?? 0) * 100)}%)`;
export const bedsInfo = (camp: Campaign): string => `${livingCount(camp)}/${beds(camp)} beds`;
