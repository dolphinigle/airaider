// Demo fight core for the combat proposal page. Pure: no DOM. step(dt) returns the actions that happened.
const CLS = {
  melee:  { name: 'Melee',       attr: 'STR', glyph: '⚔️', cd: 2.4, pct: 160, tough: 0.25, touch: true },
  ranged: { name: 'Ranged',      attr: 'DEX', glyph: '🏹', cd: 1.5, pct: 180, sure: true },
  black:  { name: 'Black magic', attr: 'INT', glyph: '🔮', cd: 5.0, pct: 70,  all: true },
  white:  { name: 'White magic', attr: 'CHA', glyph: '✨', cd: 3.5, pct: 110, heal: 0.2 },
  worker: { name: 'No combat skill', attr: 'best skill', glyph: '⛏️', cd: 2.4, pct: 100, touch: true },
};
const QUESTS = {
  plain:   { name: 'Plain fight',  foes: 3, hp: 1,    note: 'Three foes, nothing special.' },
  swarm:   { name: 'Swarm',        foes: 5, hp: 1.18, note: 'Five small foes.' },
  big:     { name: 'One big foe',  foes: 1, hp: 0.95, note: 'One foe holds all the HP.' },
  evasive: { name: 'Evasive',      foes: 3, hp: 1,    note: 'Each foe shrugs off the next hit (−75%), again every 4 s.' },
  thorns:  { name: 'Thorns',       foes: 3, hp: 1,    note: 'Whoever touches a foe gets hurt.' },
};
const N = { base: 10, mercHp: 100, foeHpPer: 250, foeDpsPer: 3.0, foeCd: 3, evasiveCut: 0.75, evasiveEvery: 4, thorns: 5, startSpread: 0.6 };

function makeFight(squad, questKey, rnd) {
  rnd = rnd || Math.random;
  const q = QUESTS[questKey], n = squad.length;
  const mercs = squad.map((k, i) => { const c = CLS[k]; return { id: 'm' + i, side: 'merc', k, c, hp: N.mercHp, max: N.mercHp, t: 0, cd: c.cd, hit: N.base * c.pct / 100 * c.cd, out: false, dealt: 0, taken: 0, healed: 0 }; });
  const hpEach = N.foeHpPer * n * q.hp / q.foes, dmgEach = N.foeDpsPer * n * N.foeCd / q.foes;
  const foes = Array.from({ length: q.foes }, (_, i) => ({ id: 'f' + i, side: 'foe', hp: hpEach, max: hpEach, cd: N.foeCd, t: N.foeCd * N.startSpread * rnd(), hit: dmgEach, out: false, shield: questKey === 'evasive' }));
  const S = { mercs, foes, quest: questKey, time: 0, over: null, nextRenew: N.evasiveEvery };
  const live = a => a.filter(u => !u.out);
  function hurt(acts, from, to, dmg, o) {
    o = o || {};
    let cut = false;
    if (to.side === 'foe' && to.shield && !o.sure) { dmg *= 1 - N.evasiveCut; to.shield = false; cut = true; }
    if (to.side === 'merc' && to.c.tough) dmg *= 1 - to.c.tough;
    dmg = Math.min(dmg, to.hp);
    to.hp -= dmg; from.dealt = (from.dealt || 0) + dmg; to.taken = (to.taken || 0) + dmg;
    if (to.hp <= 0.001) { to.hp = 0; to.out = true; }
    acts.push({ t: 'hit', from: from.id, to: to.id, dmg, cut, tough: to.side === 'merc' && !!to.c.tough, down: to.out, kind: o.kind });
    if (S.quest === 'thorns' && o.touch && !from.out) {
      const th = Math.min(N.thorns, from.hp); from.hp -= th; from.taken += th;
      if (from.hp <= 0.001) { from.hp = 0; from.out = true; }
      acts.push({ t: 'thorn', to: from.id, dmg: th, down: from.out });
    }
  }
  function act(acts, u) {
    if (u.side === 'foe') { const m = live(mercs)[0]; if (m) { acts.push({ t: 'swing', from: u.id, to: m.id, kind: 'foe' }); hurt(acts, u, m, u.hit, { kind: 'foe' }); } return; }
    const fs = live(foes); if (!fs.length) return;
    const c = u.c;
    if (c.all) { acts.push({ t: 'wave', from: u.id }); for (const f of fs) hurt(acts, u, f, u.hit, { kind: 'black' }); return; }
    acts.push({ t: c.touch ? 'swing' : 'bolt', from: u.id, to: fs[0].id, kind: u.k });
    hurt(acts, u, fs[0], u.hit, { sure: c.sure, touch: c.touch, kind: u.k });
    if (c.heal) {
      const hurtM = live(mercs).filter(m => m.hp < m.max).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
      if (hurtM) { const h = Math.min(u.hit * c.heal, hurtM.max - hurtM.hp); hurtM.hp += h; u.healed += h; acts.push({ t: 'heal', from: u.id, to: hurtM.id, amt: h }); }
    }
  }
  S.step = function (dt) {
    const acts = [];
    if (S.over) return acts;
    S.time += dt;
    if (S.quest === 'evasive' && S.time >= S.nextRenew) { S.nextRenew += N.evasiveEvery; for (const f of live(foes)) f.shield = true; acts.push({ t: 'renew' }); }
    for (const u of [...mercs, ...foes]) {
      if (u.out || S.over) continue;
      u.t += dt;
      if (u.t >= u.cd) { u.t -= u.cd; act(acts, u); }
      if (!live(foes).length) S.over = 'win'; else if (!live(mercs).length) S.over = 'lose';
    }
    if (!S.over && S.time > 120) S.over = 'lose';
    if (S.over) acts.push({ t: 'end', result: S.over, time: S.time });
    return acts;
  };
  return S;
}
if (typeof module !== 'undefined') module.exports = { CLS, QUESTS, N, makeFight };
