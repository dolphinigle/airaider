# Applies the E-0014 gear hook points to exp/sim/engine.mjs (a copy of E-0012's). Every hook is a no-op for a unit without u.gear.
import sys, pathlib
p = pathlib.Path(__file__).parent / 'sim' / 'engine.mjs'; s = p.read_text()
R = [
 # header marker
 ("// ---------- units\n", "// E-0014: gear hook points (u.gear, set by exp/gear.mjs kitUnit); all no-ops without u.gear. See exp/a-combat.md.\nexport const GSTAT = { flips: 0, capped: 0, lost: 0 };\n// ---------- units\n"),
 # heads chance
 ("export const headsP = (f, u) => clamp(f.P.headsBase + f.P.lukPerPoint * ((u.attrs?.LUK ?? 10) - 10) + S.headsShift(u),",
  "export const headsP = (f, u) => clamp(f.P.headsBase + f.P.lukPerPoint * ((u.attrs?.LUK ?? 10) - 10) + S.headsShift(u) + (u.gear?.heads || 0),"),
 # crit
 ("const critOf = (f, u, ab) => (u.merc ? f.P.mercCrit : u.crit) + S.pot(u, 'Keen') + (ab.special?.crit || 0);",
  "const critOf = (f, u, ab) => (u.merc ? f.P.mercCrit : u.crit) + S.pot(u, 'Keen') + (ab.special?.crit || 0) + (u.gear ? u.gear.crit(f, u) : 0);"),
 # increased damage (additive with STR)
 ("const offenseOf = (f, u, ab, t, base) => base * (u.merc ? 1 + f.P.strIncPerPoint * (u.attrs.STR - 10) : 1)",
  "const offenseOf = (f, u, ab, t, base) => base * (u.merc ? 1 + f.P.strIncPerPoint * (u.attrs.STR - 10) + (u.gear ? u.gear.inc(f, u, ab, t) : 0) : 1)"),
 # flip: count + capped stats + once-per-fight re-flip
 ("  const doFlip = () => (u.merc ? flip(f, u, coins, critOf(f, u, ab)) : { heads: 0, crit: !o.shown && rand(f) < critOf(f, u, ab) });",
  "  const doFlip = () => { if (!u.merc) return { heads: 0, crit: !o.shown && rand(f) < critOf(f, u, ab) };\n"
  "    let x = flip(f, u, coins, critOf(f, u, ab)); const raw = u.coinsRaw?.[ab0.name] ?? coins; GSTAT.flips++; if (raw > coins) { GSTAT.capped++; GSTAT.lost += raw - coins; }\n"
  "    if (u.gear?.reflip && !u.reflipUsed && !x.crit && (power || ab.dmg) && x.heads < 0.2 * x.n) { u.reflipUsed = true; x = flip(f, u, coins, critOf(f, u, ab)); }\n"
  "    return x; };"),
 # heal and shield amounts
 ("      if (P.healCap && u.merc && ab.target?.side === 'ally') a = Math.min(a, P.healCap * t.maxHp * (ab.target.area === 'all' ? 0.5 : 1));   // round 3 option: heal size capped vs the target's max HP\n      const h = heal(f, t, a);",
  "      if (u.gear || t.gear) a *= (u.gear ? u.gear.healMult(u, t) : 1) * (t.gear?.recvMult || 1);\n"
  "      if (P.healCap && u.merc && ab.target?.side === 'ally') a = Math.min(a, P.healCap * t.maxHp * (ab.target.area === 'all' ? 0.5 : 1));   // round 3 option: heal size capped vs the target's max HP\n      const h = heal(f, t, a); if (u.gear?.overShield && a > h) shieldAdd(f, t, u.gear.overShield * (a - h));"),
 ("    if (ab.shield) { const s = shieldAdd(f, t, amt(ab.shield));",
  "    if (ab.shield) { const s = shieldAdd(f, t, amt(ab.shield) * (u.gear?.shieldMult || 1) * (t.gear?.recvMult || 1));"),
 ("  if (sp.shieldSelf) say(f, `      ${u.name} +${shieldAdd(f, u, amt(sp.shieldSelf))} shield`);\n  if (sp.healSelf) say(f, `      ${u.name} +${heal(f, u, amt(sp.healSelf))} HP`);",
  "  if (sp.shieldSelf) say(f, `      ${u.name} +${shieldAdd(f, u, amt(sp.shieldSelf) * (u.gear ? u.gear.shieldMult * u.gear.recvMult : 1))} shield`);\n  if (sp.healSelf) say(f, `      ${u.name} +${heal(f, u, amt(sp.healSelf) * (u.gear ? u.gear.healMult(u, u) * u.gear.recvMult : 1))} HP`);"),
 # dodge charges in hit()
 ("  if (t.out || amt <= 0 || t.held) return { dealt: 0 };\n  let a = amt, sh = 0, killed = false;",
  "  if (t.out || amt <= 0 || t.held) return { dealt: 0 };\n"
  "  if (t.dodge > 0 && src && src.side !== t.side && !o.dot) { t.dodge--; say(f, `      ${t.name} DODGES`); return { dealt: 0 }; }\n"
  "  let a = amt, sh = 0, killed = false;"),
 ("  if (killed) knockOut(f, t, src);\n  return { dealt: a + sh, killed };",
  "  if (t.gear?.dodgeLow && !t.dodgeLowUsed && !killed && t.hp < 0.25 * t.maxHp) { t.dodgeLowUsed = true; t.dodge = (t.dodge || 0) + 1; }\n"
  "  if (killed) knockOut(f, t, src);\n  return { dealt: a + sh, killed };"),
 # stress taken
 ("  if (!u.merc || u.out || !n || (n > 0 && S.has(u, 'Steeled'))) return;\n",
  "  if (!u.merc || u.out || !n || (n > 0 && S.has(u, 'Steeled'))) return;\n  if (n > 0 && u.gear?.stressMult) n = Math.round(n * u.gear.stressMult);\n"),
 # debuff resistance (foe -> merc, 'fixed' rule)
 ("    return rand(f) < (spec.chance ?? P.foeStatusChance) - (k === 'Stun' && S.has(t, 'StunResist') ? P.stunResist : 0);",
  "    return rand(f) < (spec.chance ?? P.foeStatusChance) - (k === 'Stun' && S.has(t, 'StunResist') ? P.stunResist : 0) - (t.gear ? t.gear.res(k) : 0);"),
 # +1 coin on debuff flips (merc -> foe 'flip' rule) in both lands() and landChance()
 ("  const n = skillOf(src, ctx.ab), x = flip(f, src, n),", "  const n = skillOf(src, ctx.ab) + (src.gear?.debuffCoin || 0), x = flip(f, src, n),"),
 ("  return tail(skillOf(src, ab), headsP(f, src), P.landHeads)", "  return tail(skillOf(src, ab) + (src.gear?.debuffCoin || 0), headsP(f, src), P.landHeads)"),
 # status potency
 ("  if (spec.str) pt *= P.strength[spec.str]; if (meta.dot || meta.hot) pt = Math.max(1, Math.round(pt));",
  "  if (spec.str) pt *= P.strength[spec.str]; if (src.gear?.potency && src.side !== t.side && S.isNeg(k)) pt *= src.gear.potency; if (meta.dot || meta.hot) pt = Math.max(1, Math.round(pt));"),
 # speed coins
 ("s = 0; for (let i = 0; i < u.attrs.DEX; i++) s += rand(f) < p; }", "s = 0; const nd = u.attrs.DEX + (u.gear ? u.gear.speed(f, u) : 0); for (let i = 0; i < nd; i++) s += rand(f) < p; }"),
 # act: cooldown skip + act twice
 ("    const echo = S.has(u, 'Echo'); useAbility(f, u, a.ab, a.ts, false, { shown: a.shown });",
  "    const echo = S.has(u, 'Echo'); useAbility(f, u, a.ab, a.ts, false, { shown: a.shown });\n"
  "    if (u.gear) { if (u.gear.cdSkip && a.ab.cd && rand(f) < u.gear.cdSkip) u.cd[a.ab.name] = 0; if (u.gear.twice && !u.out && !f.result && rand(f) < u.gear.twice) f.queue.unshift(u.id); }"),
]
for a, b in R:
    n = s.count(a)
    if n != 1: sys.exit(f'patch target found {n}x: {a[:90]!r}')
    s = s.replace(a, b)
p.write_text(s); print('patched', len(R))
