// Demo fight core for the combat proposal page (v2: weapon styles, healing limits, the enrage clock). Pure: no DOM.
// A unit's rules = its class row merged with its style row. step(dt) returns the actions that happened.
const CLS = {
  melee:  { name: 'Melee',       attr: 'STR', glyph: '⚔️', cd: 2.4, pct: 160, tough: 0.25, touch: true },
  ranged: { name: 'Ranged',      attr: 'DEX', glyph: '🏹', cd: 1.5, pct: 180, sure: true },
  black:  { name: 'Black magic', attr: 'INT', glyph: '🔮', cd: 5.0, pct: 70,  all: true },
  white:  { name: 'White magic', attr: 'CHA', glyph: '✨', cd: 3.5, pct: 110 },
  worker: { name: 'No combat skill', attr: 'best skill', glyph: '⛏️', cd: 2.4, pct: 100, touch: true },
};
const STYLES = {
  melee: {
    guard:   { name: 'Shield',       skins: 'sword and shield, spear and shield', rule: 'takes 40% less instead of 25%', tough: 0.4, pct: 135 },
    cleave:  { name: 'Great weapon', skins: 'two-handed sword, great axe, maul',   rule: 'the swing also hits the next foe for half', cleave: 0.5, pct: 125 },
    flurry:  { name: 'Twin blades',  skins: 'twin swords, daggers, fists',         rule: 'twice as fast, half the hit', cd: 1.2 },
    counter: { name: 'Spear',        skins: 'spear, halberd, glaive',              rule: 'strikes back when it is hit', counter: 0.35, pct: 120 },
    rage:    { name: 'Berserker',    skins: 'war axe, flail, claws',               rule: 'hits harder the more hurt it is', rage: 0.9, pct: 130 },
  },
  ranged: {
    rapid:    { name: 'Bow',             skins: 'short bow, recurve bow',       rule: 'fast, small shots' },
    heavy:    { name: 'Crossbow',        skins: 'crossbow, arbalest, hand cannon', rule: 'slow, heavy bolts', cd: 4 },
    fan:      { name: 'Throwing blades', skins: 'knives, javelins, chakrams',   rule: 'hits the front two foes', two: true, pct: 115 },
    marksman: { name: 'Longbow',         skins: 'longbow, hunting rifle',       rule: 'picks off the weakest foe', weakest: true, cd: 2, pct: 170 },
    pin:      { name: 'Sling',           skins: 'sling, bolas, net',            rule: "knocks the target's attack bar back", push: 0.7, cd: 2, pct: 135 },
  },
  black: {
    fire:      { name: 'Fire',      skins: 'fire',      rule: 'the biggest blast' },
    frost:     { name: 'Frost',     skins: 'frost',     rule: "knocks every foe's attack bar back", push: 0.6, pct: 52 },
    lightning: { name: 'Lightning', skins: 'lightning', rule: 'half the blast, twice as often', cd: 2.5 },
    dark:      { name: 'Dark',      skins: 'dark',      rule: 'foes it hits cannot heal for 6 s', noHeal: 6, pct: 60 },
  },
  white: {
    mend:    { name: 'Holy light', skins: 'holy light, prayer',  rule: 'heals the most hurt fighter', heal: 0.22 },
    regrow:  { name: 'Nature',     skins: 'nature, spirits',     rule: 'heals every hurt fighter a little', regrow: 0.09 },
    ward:    { name: 'Ward',       skins: 'runes, guardian spirit', rule: 'blocks part of the next hit on the front fighter', ward: 0.3 },
    rally:   { name: 'Song',       skins: 'war song, drums, banner', rule: "pushes the others' attack bars forward", rally: 0.16, pct: 100 },
  },
  worker: { plain: { name: 'Improvised', skins: 'pickaxe, ladle, hammer', rule: 'one plain hit at half strength' } },
};
const QUESTS = {
  plain:   { name: 'Plain fight',  foes: 3, hp: 1,    note: 'Three foes, nothing special.' },
  swarm:   { name: 'Swarm',        foes: 5, hp: 1.18, note: 'Five small foes.' },
  big:     { name: 'One big foe',  foes: 1, hp: 0.95, note: 'One foe holds all the HP.' },
  evasive: { name: 'Evasive',      foes: 3, hp: 1,    note: 'Each foe shrugs off the next hit (−75%), again every 4 s.' },
  thorns:  { name: 'Thorns',       foes: 3, hp: 1,    note: 'Whoever touches a foe gets hurt.' },
  regen:   { name: 'Regenerating', foes: 3, hp: 0.85, note: 'Foes heal 4% of their HP a second.' },
};
const N = { base: 10, mercHp: 100, foeHpPer: 250, foeDpsPer: 3.0, foeCd: 3, evasiveCut: 0.75, evasiveEvery: 4, thorns: 5, startSpread: 0.6,
  regen: 0.04, enrageAt: 30, enrageRate: 0.05, helpCap: 0.25 };

function makeFight(squad, questKey, rnd) {
  rnd = rnd || Math.random;
  const q = QUESTS[questKey], n = squad.length;
  const mercs = squad.map((s, i) => {
    const k = s.k || s, st = s.style || Object.keys(STYLES[k])[0], c = Object.assign({}, CLS[k], STYLES[k][st]);
    c.cls = CLS[k].name; c.glyph = CLS[k].glyph;
    return { id: 'm' + i, side: 'merc', k, st, c, hp: N.mercHp, max: N.mercHp, t: 0, cd: c.cd, hit: N.base * c.pct / 100 * c.cd, out: false, dealt: 0, taken: 0, healed: 0, ward: 0, help: N.helpCap * N.mercHp, got: 0 };
  });
  const hpEach = N.foeHpPer * n * q.hp / q.foes, dmgEach = N.foeDpsPer * n * N.foeCd / q.foes;
  const foes = Array.from({ length: q.foes }, (_, i) => ({ id: 'f' + i, side: 'foe', hp: hpEach, max: hpEach, cd: N.foeCd, t: N.foeCd * N.startSpread * rnd(), hit: dmgEach, out: false, shield: questKey === 'evasive', noHealUntil: 0, dealt: 0, taken: 0 }));
  const S = { mercs, foes, quest: questKey, time: 0, over: null, nextRenew: N.evasiveEvery, enrage: 0 };
  const live = a => a.filter(u => !u.out);
  const healable = () => live(mercs).filter(m => m.k !== 'white' && m.hp < m.max && m.help > 0.01); // a white mage is never healed
  function hurt(acts, from, to, dmg, o) {
    o = o || {};
    let cut = false, warded = 0;
    if (to.side === 'foe' && to.shield && !o.sure) { dmg *= 1 - N.evasiveCut; to.shield = false; cut = true; }
    if (to.side === 'merc' && to.c.tough) dmg *= 1 - to.c.tough;
    if (to.side === 'merc' && to.ward > 0) { warded = Math.min(dmg, to.ward, to.help); dmg -= warded; to.help -= warded; to.got += warded; if (to.wardBy) to.wardBy.healed += warded; to.ward = 0; }
    dmg = Math.min(dmg, to.hp);
    to.hp -= dmg; from.dealt += dmg; to.taken += dmg;
    if (to.hp <= 0.001) { to.hp = 0; to.out = true; }
    acts.push({ t: 'hit', from: from.id, to: to.id, dmg, cut, warded, tough: to.side === 'merc' && !!to.c.tough, down: to.out, kind: o.kind });
    if (S.quest === 'thorns' && o.touch && !from.out) {
      const th = Math.min(N.thorns, from.hp); from.hp -= th; from.taken += th;
      if (from.hp <= 0.001) { from.hp = 0; from.out = true; }
      acts.push({ t: 'thorn', to: from.id, dmg: th, down: from.out });
    }
    if (to.side === 'merc' && to.c.counter && !to.out && !from.out && !o.counter) { // Spear: strikes back when hit
      acts.push({ t: 'swing', from: to.id, to: from.id, kind: to.k });
      hurt(acts, to, from, to.hit * to.c.counter, { touch: true, kind: to.k, counter: true });
    }
  }
  function push(acts, f, sec) { if (!f.out) { f.t = Math.max(0, f.t - sec); acts.push({ t: 'push', to: f.id }); } }
  function mend(acts, u, m, amt) { // every fighter can be helped for only helpCap of its HP a fight (heals and wards share it)
    const h = Math.min(amt, m.max - m.hp, m.help);
    if (h <= 0.01) { if (m.help <= 0.01 && !m.capped) { m.capped = true; acts.push({ t: 'capped', to: m.id }); } return; }
    m.hp += h; m.help -= h; m.got += h; u.healed += h; acts.push({ t: 'heal', from: u.id, to: m.id, amt: h });
  }
  function act(acts, u) {
    if (u.side === 'foe') {
      const m = live(mercs)[0];
      if (m) { acts.push({ t: 'swing', from: u.id, to: m.id, kind: 'foe' }); hurt(acts, u, m, u.hit * (1 + S.enrage), { kind: 'foe' }); }
      return;
    }
    const fs = live(foes); if (!fs.length) return;
    const c = u.c;
    let hit = u.hit;
    if (c.rage) hit *= 1 + c.rage * (1 - u.hp / u.max);
    if (c.all) {
      acts.push({ t: 'wave', from: u.id, style: u.st });
      for (const f of fs) { hurt(acts, u, f, hit, { kind: 'black' }); if (c.push) push(acts, f, c.push); if (c.noHeal && !f.out) f.noHealUntil = S.time + c.noHeal; }
    } else {
      const first = c.weakest ? fs.slice().sort((a, b) => a.hp - b.hp)[0] : fs[0];
      const targets = c.two ? fs.slice(0, 2) : [first];
      for (const f of targets) { acts.push({ t: c.touch ? 'swing' : 'bolt', from: u.id, to: f.id, kind: u.k }); hurt(acts, u, f, hit, { sure: c.sure, touch: c.touch, kind: u.k }); if (c.push) push(acts, f, c.push); }
      if (c.cleave && !u.out) { const nx = live(foes).find(f => f !== first); if (nx) hurt(acts, u, nx, hit * c.cleave, { touch: true, kind: u.k }); }
    }
    if (u.out) return;
    // White magic's help rides on its hit: there is no heal without an attack, and a white mage is never the one helped.
    if (c.heal) { const m = healable().sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (m) mend(acts, u, m, hit * c.heal); }
    if (c.regrow) for (const m of healable()) mend(acts, u, m, hit * c.regrow);
    if (c.ward) { const m = live(mercs).find(x => x.k !== 'white'); if (m && m.help > 0.01) { m.ward = hit * c.ward; m.wardBy = u; acts.push({ t: 'ward', to: m.id }); } }
    if (c.rally) for (const m of live(mercs)) if (m !== u && m.k !== 'white') { m.t += c.rally * m.cd; acts.push({ t: 'rally', to: m.id }); }
  }
  S.step = function (dt) {
    const acts = [];
    if (S.over) return acts;
    S.time += dt;
    S.enrage = Math.max(0, S.time - N.enrageAt) * N.enrageRate; // the clock: after enrageAt every foe hit grows
    if (S.quest === 'evasive' && S.time >= S.nextRenew) { S.nextRenew += N.evasiveEvery; for (const f of live(foes)) f.shield = true; acts.push({ t: 'renew' }); }
    if (S.quest === 'regen') for (const f of live(foes)) if (f.noHealUntil <= S.time) f.hp = Math.min(f.max, f.hp + N.regen * f.max * dt);
    for (const u of [...mercs, ...foes]) {
      if (u.out || S.over) continue;
      u.t += dt;
      if (u.t >= u.cd) { u.t -= u.cd; act(acts, u); }
      if (!live(foes).length) S.over = 'win'; else if (!live(mercs).length) S.over = 'lose';
    }
    if (!S.over && S.time > 240) S.over = 'lose';
    if (S.over) acts.push({ t: 'end', result: S.over, time: S.time });
    return acts;
  };
  return S;
}
if (typeof module !== 'undefined') module.exports = { CLS, STYLES, QUESTS, N, makeFight };
