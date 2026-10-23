// PLACEHOLDER foes at a 'level 1' scale, ONLY to exercise the engine before the real enemy system exists. Not a design.
// Scale: a Lv 1-3 merc hits ~5-8 at 100% power and has ~30 HP. A foe hit of 3-5 is ~10-17% of a merc's HP (DD-like).
const foe = (side, ranks, more = {}) => ({ side, ranks, ...more });
export const MODS = { // PLACEHOLDER mods: data + small hook functions (SCHEMA.md Hooks)
  Regenerating: { name: 'Regenerating', hooks: { onTurnStart: ({ f, u, api }) => { const h = api.heal(f, u, Math.ceil(u.maxHp * 0.1)); if (h) api.log(f, `  ${u.name} regenerates +${h}`); } } },
  Explosive: { name: 'Explosive', hooks: { onDeath: ({ f, u, api }) => { api.log(f, `      ${u.name} explodes!`); for (const m of api.foes(f, u)) api.hit(f, u, m, 4); } } },
  Enraging: { name: 'Enraging', hooks: { onHitTaken: ({ f, u, api }) => { if (!u.enraged && u.hp > 0 && u.hp < u.maxHp / 2) { u.enraged = true; api.addStatus(f, u, u, { k: 'Raging', n: 99, pot: 0.5 }); api.log(f, `      ${u.name} ENRAGES`); } } } },
  Warding: { name: 'Warding', hooks: { onRoundStart: ({ f, u, api }) => { const a = api.allies(f, u).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]; if (a) api.shield(f, a, 3); } } },
  Armored: { name: 'Armored', stats: u => { u.def.Physical = (u.def.Physical || 0) + 0.2; } },
  Swift: { name: 'Swift', stats: u => { u.speed += 3; } },
};
export const FOES = {
  cutthroat: { name: 'Cutthroat', hp: 16, speed: 5, def: { Physical: 0.1 }, resist: 0.2, tags: ['human'], abilities: [ // front bruiser
    { name: 'Slash', from: [1, 2], target: foe('foe', [1, 2]), dmg: 5, weight: 3 },
    { name: 'Bleeding Cut', from: [1, 2], target: foe('foe', [1, 2, 3]), dmg: 3, statuses: [{ k: 'Bleed', pot: 2, n: 3, chance: 0.7 }], weight: 2 }] },
  shieldbearer: { name: 'Shieldbearer', hp: 24, speed: 2, def: { Physical: 0.3 }, resist: 0.4, resists: { Stun: 0.5 }, abilities: [ // shield/guard tank
    { name: 'Shield Bash', from: [1], target: foe('foe', [1]), dmg: 3, statuses: [{ k: 'Stun', chance: 0.5 }], cd: 3, weight: 2 },
    { name: 'Spear Jab', from: [1, 2], target: foe('foe', [1, 2]), dmg: 4, weight: 3 },
    { name: 'Guard Ally', from: [1, 2], target: foe('ally', undefined, { other: true }), statuses: [{ k: 'Guarded', n: 2 }], self: [{ k: 'Braced', n: 2 }], rule: 'lowestPct', weight: 2, when: (f, u) => !u.st.some(s => s.k === 'Guarding') }] },
  hexer: { name: 'Hexer', hp: 12, speed: 6, def: { Chaos: 0.3 }, resist: 0.2, abilities: [ // back-rank caster with a debuff
    { name: 'Hex Bolt', from: [3, 4], target: foe('foe'), dmg: 4, type: 'Chaos', weight: 3 },
    { name: 'Curse of Frailty', from: [1, 2, 3, 4], target: foe('foe'), dmg: 1, type: 'Chaos', statuses: [{ k: 'Weakened', chance: 0.8 }, { k: 'Exposed', chance: 0.8 }], rule: 'highestThreat', weight: 2 }] },
  wailer: { name: 'Wailer', hp: 13, speed: 5, resist: 0.3, abilities: [ // stress dealer
    { name: 'Dread Whisper', from: [2, 3, 4], target: foe('foe'), dmg: 2, stress: 12, weight: 3 },
    { name: 'Wail', from: [3, 4], target: foe('foe', undefined, { area: 'all' }), dmg: 1, stress: 6, cd: 2, weight: 2 }] },
  spotter: { name: 'Spotter', hp: 12, speed: 7, resist: 0.2, abilities: [ // marker
    { name: 'Mark Prey', from: [2, 3, 4], target: foe('foe'), dmg: 1, statuses: [{ k: 'Mark', n: 2, chance: 1 }], rule: 'highestThreat', when: 'noMarked', weight: 4 },
    { name: 'Throwing Knife', from: [1, 2, 3, 4], target: foe('foe', [1, 2, 3]), dmg: 3, weight: 2 }] },
  arbalest: { name: 'Arbalest', hp: 14, speed: 3, resist: 0.2, abilities: [ // mark payoff shooter
    { name: 'Heavy Bolt', from: [3, 4], target: foe('foe'), dmg: 5, special: { moreVs: { k: 'Mark', more: 0.6 } }, rule: 'marked', weight: 3 },
    { name: 'Point-Blank Shot', from: [1, 2], target: foe('foe', [1]), dmg: 4, weight: 1 }] },
  mender: { name: 'Mender', hp: 13, speed: 5, resist: 0.3, abilities: [ // healer
    { name: 'Mend', from: [2, 3, 4], target: foe('ally'), heal: 6, rule: 'lowestPct', when: 'allyHurt', cd: 1, weight: 4 },
    { name: 'Rod Smack', from: [1, 2, 3, 4], target: foe('foe', [1, 2]), dmg: 3, weight: 2 }] },
  ogre: { name: 'Ogre', size: 2, hp: 42, speed: 2, def: { Physical: 0.15, Fire: -0.2 }, resist: 0.4, resists: { Stun: 0.6 }, tags: ['brute'], abilities: [ // size-2 brute
    { name: 'Crush', from: [1, 2], target: foe('foe', [1, 2]), dmg: 9, rule: 'front', weight: 2 },
    { name: 'Sweep', from: [1, 2], target: foe('foe', [1, 2], { area: 'all' }), dmg: 4, weight: 2 },
    { name: 'Bellow', from: [1, 2], target: foe('foe', undefined, { area: 'all' }), stress: 5, statuses: [{ k: 'Slowed', chance: 0.6 }], cd: 3, weight: 1 }] },
};
// PLACEHOLDER boss: two actions a round, shows intents, calls thugs, enrages under half HP
FOES.chief = { name: 'Bandit Chief', hp: 60, speed: 5, def: { Physical: 0.2 }, resist: 0.5, resists: { Stun: 0.7 }, actions: 2, intents: true, mods: [MODS.Enraging], abilities: [
  { name: 'Wide Slash', from: [1, 2], target: foe('foe', [1, 2], { area: 'all' }), dmg: 4, weight: 2 },
  { name: 'Finish Them', from: [1, 2, 3], target: foe('foe', undefined, { pick: 'lowestHp' }), dmg: 7, weight: 2 },
  { name: 'Call Thugs', from: [1, 2, 3, 4], target: foe('self'), special: { summon: { def: FOES.cutthroat, n: 1 } }, cd: 3, weight: 3, when: (f, u) => f.lines.f.length < 3 }] };
export const GROUPS = {
  brigands: [FOES.shieldbearer, FOES.cutthroat, FOES.spotter, FOES.arbalest],
  cult: [FOES.cutthroat, FOES.wailer, FOES.hexer, FOES.mender],
  ogre: [FOES.ogre, FOES.hexer, FOES.mender],
  chief: [FOES.cutthroat, FOES.chief, { ...FOES.mender, mods: [MODS.Warding] }],
};
