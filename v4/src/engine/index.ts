// Public engine API (ARCHITECTURE.md): newGame, step, choices. Pure: no IO, no Math.random, no Date.

import { P } from './params';
import { seedRng } from './rng';
import { fightChoices, fightStep, startFight } from './fight';
import { FAMILY_NAMES, buildPack } from './data/foes';
import { generateSquad } from './data/mercgen';
import { setHooksResolver } from './fight/hooks';
import { unitHooks } from './data/hooks';
import { order } from './fight/core';
import type { Choice, Command, FightKind, GameEvent, GameState, NewGameOpts, Skirmish, StepResult, Unit } from './types';
import { campaignChoices, campaignStep, newCampaign } from './campaign';
import { starters } from './campaign/career';
import { autoPrestige, renameMerc } from './base';
import { applyAiText, pruneAi } from './text/ai';

export * from './types';
export { P } from './params';
export { able, findQuest } from './campaign';
export { renameProblem } from './base';
export { bestLevelStat, checkWho, checkCoins, checkHeads, checkNeed, beneath, levelOffer, levelUpPicks, levelsReady, nextLevelGain, passChance, pickOffer, skillLevel, xpToNext } from './campaign/career';
export { deedMet, deedText, roman, squadSize, TITLES } from './campaign/board';
export { kitCoinCap } from './fight/damage';
export { abilityAttrText, abilitySkillText, coinBreakdown, skillAttrs, skillAttrText, skillWithAttr, type CoinBreakdown } from './coins';
// D-0212: ability details and damage / heal / shield estimates (range and average)
export { abilityDetails, abilityEstimate, condWords, estText, rangeText, hitModWords, STATUS_WORD, type AbilityDetails, type DetailLine } from './fight/details';
export { numberCoins, type PlainEstimate } from './fight/estimate';
export { skillLabel } from './text';
export { modDetails, modLabel, type ModDetail } from './data/abilityMods';
// step 4: AI text requests (src/ai reads them, answers with { t: 'aiText' })
export { aiRequests, auditAi, flavorMenu, skinned, validPicks } from './text/ai';
// step 3 view helpers (the base): prices, building info, Prestige, week actions, kits
export {
  BUILDINGS, BUILDING_EMOJI, BUILDING_ID, actionOf, beds, bedsInfo, buildingText, busy, calmPrice, companyLevel, forgePrice, gearMax,
  forgePreview, honeChance, honePrice, itemPrice, kitModsText, lvl, maxLevel, medianLevel, mineInfo, mineRate, mineStar, acceptBlock, prestigeInfo, prestigePrice,
  shortHanded, slots, stockSize, tierUnlocks, titleOf, treatPrice, upgradeBlock, upgradePrice, type PrestigeInfo,
} from './base';
export { KIT_MODS, MATERIAL_TRAITS, TRAIT_EMOJI, kitModText } from './data/kitmods';

setHooksResolver(unitHooks); // run-time passives from the data port (foe mods, family twists, traits, injuries)

export const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
export const FIGHT_KINDS: FightKind[] = ['hallway', 'room', 'boss'];
export const FAMILIES = FAMILY_NAMES;

export const newGame = (opts: NewGameOpts): GameState => start(opts).state;
/** a campaign seed's starting squad, as newGame rolls it (the starters are the first draw), without the rest of the campaign: for seed search */
export const startingSquad = (seed: number): Unit[] => starters(seedRng(seed));

/** newGame plus the events of the first fight up to the first merc decision (foes may act first) */
export function start(opts: NewGameOpts): StepResult {
  const level = Math.max(1, Math.min(10, Math.round(opts.level ?? 1)));
  const size = opts.size === 3 ? 3 : 4;
  const family = opts.family && FAMILY_NAMES.includes(opts.family) ? opts.family : null;
  if (opts.mode === 'campaign') {
    const state: GameState = { v: 1, seed: opts.seed, rng: seedRng(opts.seed), mode: 'campaign', screen: 'campaign', level: 1, fight: null };
    const events: GameEvent[] = [];
    newCampaign(state, events);
    return { state, events };
  }
  const state: GameState = {
    v: 1, seed: opts.seed, rng: seedRng(opts.seed), mode: opts.mode ?? 'skirmish', screen: 'fight', level, fight: null,
    skirmish: { size, family, kind: opts.kind ?? 'hallway', squad: [], fights: 0, wins: 0, losses: 0, avoid: [] },
  };
  state.skirmish!.squad = generateSquad(state.rng, size, level);
  const events: GameEvent[] = [];
  nextFight(state, state.skirmish!.kind, events);
  return { state, events };
}

export function step(input: GameState, cmd: Command): StepResult {
  if (cmd.t === 'aiText') { // step 4: AI text is no player choice; it is checked against its request, never refused with an error
    const state = clone(input), events: GameEvent[] = [];
    applyAiText(state, cmd.id, cmd.out, events);
    return { state, events };
  }
  if (cmd.t === 'rename') { // free text: never a listed choice; any campaign screen but a fight
    if (input.mode !== 'campaign' || input.screen === 'fight') return { state: input, events: [{ t: 'error', text: 'Rename a merc between fights.' }] };
    const state = clone(input), events: GameEvent[] = [];
    renameMerc(state.campaign!, cmd.merc, cmd.name, events);
    return events.some(e => e.t === 'error') ? { state: input, events } : { state, events };
  }
  if (!choices(input).some(c => sameCmd(c.cmd, cmd))) return { state: input, events: [{ t: 'error', text: `Illegal command: ${JSON.stringify(cmd)}` }] };
  const state = clone(input), events: GameEvent[] = [];
  if (state.mode === 'campaign') { campaignStep(state, cmd, events); autoPrestige(state, events); pruneAi(state); }
  else if (cmd.t === 'newFight') {
    const sk = state.skirmish!;
    if (cmd.fresh) {
      sk.squad = generateSquad(state.rng, sk.size, state.level);
      sk.fights = 0; sk.wins = 0; sk.losses = 0;
      events.push({ t: 'info', text: 'A fresh squad signs on.' });
    }
    nextFight(state, cmd.kind ?? sk.kind, events);
  } else {
    fightStep(state, cmd, events);
    if (state.fight?.result) afterFight(state, cmd, events);
  }
  return { state, events };
}

export function choices(state: GameState): Choice[] {
  if (state.mode === 'campaign') return state.screen === 'fight' && state.fight && !state.fight.result ? fightChoices(state) : campaignChoices(state);
  if (state.screen === 'fightEnd' || !state.fight || state.fight.result) return endChoices(state);
  return fightChoices(state);
}

// ------------------------------------------------------------ skirmish (Step 1): one squad, fight after fight

const living = (sk: Skirmish): Unit[] => sk.squad.filter(u => !u.dead);

function endChoices(state: GameState): Choice[] {
  const sk = state.skirmish!, out: Choice[] = [];
  if (living(sk).length) {
    out.push({ id: 'next', label: `Next ${sk.kind} fight, same squad`, cmd: { t: 'newFight', kind: sk.kind } });
    for (const k of FIGHT_KINDS) if (k !== sk.kind) out.push({ id: k, label: `A ${k} fight, same squad`, cmd: { t: 'newFight', kind: k } });
  }
  for (const k of [sk.kind, ...FIGHT_KINDS.filter(x => x !== sk.kind)]) out.push({ id: k === sk.kind ? 'new' : `new-${k}`, label: `New squad, ${k} fight`, cmd: { t: 'newFight', kind: k, fresh: true } });
  return out;
}

/** a pack for the squad that still stands; HP, stress, injuries and Death's Door carry, no HP back (D-0173) */
function nextFight(state: GameState, kind: FightKind, events: GameEvent[]): void {
  const sk = state.skirmish!;
  const pack = buildPack(state.rng, { level: state.level, kind, family: sk.family ?? undefined, mercs: sk.size, avoid: sk.avoid });
  sk.kind = kind;
  sk.fights++;
  sk.avoid = [...sk.avoid, pack.sig].slice(-2);
  sk.pack = pack.text;
  startFight(state, clone(living(sk)), pack.units, events, pack.templates);
}

/** the squad leaves the fight as it stands; dead mercs stay dead; retreat costs stress (quests.md) */
function afterFight(state: GameState, cmd: Command, events: GameEvent[]): void {
  const sk = state.skirmish!, f = state.fight!;
  const mercs = Object.values(f.units).filter(u => u.side === 'merc');
  const front = order(f, 'merc');
  const byId = new Map(mercs.map(u => [u.id, u]));
  const after = [...front.map(id => byId.get(id)!), ...sk.squad.filter(u => !front.includes(u.id)).map(u => byId.get(u.id) ?? u)];
  if (cmd.t === 'retreat') {
    for (const u of after) {
      if (u.dead) continue;
      const was = u.stress;
      u.stress = Math.min(P.stressMax, u.stress + P.stressRetreat); // working: retreat stress caps at 100, no HP loss (retreat brings no new injuries)
      if (u.stress > was) events.push({ t: 'stress', unit: u.id, amount: u.stress - was, total: u.stress, text: `${u.name} +${u.stress - was} stress from the retreat (${u.stress}).` });
    }
  }
  sk.squad = clone(after);
  if (f.result === 'win') sk.wins++; else sk.losses++;
  const dead = after.filter(u => u.dead).length;
  events.push({ t: 'info', text: `Squad after fight ${sk.fights}: ${after.length - dead} standing${dead ? `, ${dead} dead` : ''} · record ${sk.wins}W ${sk.losses}L.` });
}

function sameCmd(a: Command, b: Command): boolean {
  const norm = (x: Command): string => JSON.stringify(Object.entries(x).filter(([, v]) => v !== undefined).sort(([p], [q]) => p.localeCompare(q)));
  return norm(a) === norm(b);
}
