// The fight director: turns the sim's eight recipes into per-frame visuals.
// Each beat is 1.5 s of wall time: windup -> strike -> impact (hit stop) -> hurt -> recover.
// Hit stop freezes animation time inside the beat; the beat boundary never moves.
const BEAT = 1.5;

const STYLE = {
  'fire-slash': { kind: 'melee', color: 0xff8a2a, ribbon: 0xff8030, fire: true, scorch: true },
  'fire-axe': { kind: 'melee', color: 0xff7a1a, ribbon: 0xff7020, fire: true, scorch: true },
  'frost-shot': { kind: 'ranged', color: 0x8fd8ff, impact: 0.58 },
  'spirit-ward': { kind: 'melee', color: 0x80fff0, ribbon: 0xb0fff4, ward: true },
  'storm-bolt': { kind: 'cast', color: 0xc8dcff },
  'heavy-chop': { kind: 'melee', color: 0xffb070, ribbon: 0xffe6c8, heavy: true, scorch: true },
  'poison-hit': { kind: 'melee', color: 0x7dff4a, ribbon: 0x90ff60, poison: true },
  'elite-aura': { kind: 'melee', color: 0xb060ff, ribbon: 0xc080ff, aura: true },
};
const LUNGE = { brann: 100, orc: 120 };

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - t) * (1 - t);
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
const rnd = (a, b) => a + Math.random() * (b - a);
const bez = (p0, p1, p2, u) => ({
  x: (1 - u) * (1 - u) * p0.x + 2 * (1 - u) * u * p1.x + u * u * p2.x,
  y: (1 - u) * (1 - u) * p0.y + 2 * (1 - u) * u * p1.y + u * u * p2.y,
});

export class Director {
  constructor(scene) {
    this.s = scene;
    this.key = -1;
    this.prevA = 0;
    this.acc = {};
    this.boltAt = -1;
    this.boltPaths = null;
  }

  q() { return this.s.particles.budget / 512; }

  // Continuous emitter: rate per second at high quality, scaled by budget.
  emit(name, rate, dt, f) {
    this.acc[name] = (this.acc[name] || 0) + rate * this.q() * dt;
    while (this.acc[name] >= 1) { this.acc[name] -= 1; this.s.particles.spawn(f()); }
  }

  burst(n, f) { this.s.particles.burst(Math.max(1, Math.round(n * this.q())), f); }

  resetBeat() {
    const s = this.s;
    for (const a of [s.brann, s.orc]) { a.setPose('idle'); a.place(0); a.sprite.tint = 0xffffff; a.flash.enabled = false; }
    s.aura.enabled = false; s.haze.enabled = false;
    s.ribbon.visible = false; s.ward.visible = false; s.bolt.visible = false; s.lightning.clear();
    for (const g of s.glows) { g.beam.visible = false; g.tip.visible = false; }
    this.acc = {}; this.prevA = 0; this.boltPaths = null; this.flashF = { brann: 0, orc: 0 }; this.tintT = null;
  }

  rest() {
    if (this.key !== 'rest') { this.resetBeat(); this.s.particles.clearFx(); this.key = 'rest'; }
  }

  update(fightTime, dt, lights) {
    const s = this.s; const fx = s.effects;
    const n = Math.floor(fightTime / BEAT);
    const idx = n % s.recipes.length;
    const bt = fightTime - n * BEAT;
    const recipe = s.recipes[idx];
    const st = STYLE[recipe.id];
    if (n !== this.key) { this.resetBeat(); this.key = n; }

    const att = s[recipe.attacker]; const def = s[recipe.defender];
    const I = st.impact ?? 0.55;
    const HS = st.heavy ? 0.14 : 0.08;
    const frozen = bt >= I && bt < I + HS;
    const a = bt < I ? bt : frozen ? I : bt - HS;
    const simDt = frozen ? 0 : dt;
    const crossed = (t) => this.prevA < t && a >= t;
    // The freeze is in animation time; a slow frame that steps over it still applied it.
    if (frozen || crossed(I)) fx.add('hitStop');

    // ---- poses and lunge ----
    let caster = null; // actor whose weapon glows
    if (st.kind === 'melee') {
      const L = LUNGE[att.id];
      if (a < 0.4) { att.setPose('windup'); att.place(-14 * easeOut(a / 0.4)); } else if (a < 0.85) {
        att.setPose('attack'); att.place(lerp(-14, L, easeOut(clamp((a - 0.4) / 0.12))));
      } else { att.setPose('idle'); att.place(L * (1 - easeInOut(clamp((a - 0.85) / 0.3)))); }
      caster = att;
    } else if (st.kind === 'ranged') {
      if (a < 0.28) { att.setPose('windup'); att.place(-10 * a / 0.28); } else if (a < 0.75) { att.setPose('attack'); att.place(lerp(-10, 24, clamp((a - 0.28) / 0.1))); } else { att.setPose('idle'); att.place(24 * (1 - clamp((a - 0.75) / 0.3))); }
      caster = att;
    } else if (st.kind === 'cast') {
      if (a < 0.42) { att.setPose('windup'); att.place(-8); } else if (a < 0.95) { att.setPose('attack'); att.place(16); } else { att.setPose('idle'); att.place(16 * (1 - clamp((a - 0.95) / 0.3))); }
      caster = att;
    }
    const blocked = !!recipe.blocked;
    const hurtActor = blocked ? att : def;
    const hurtFrom = blocked ? I + 0.07 : I;
    if (blocked) {
      // The defender raises the ward (windup = casting gesture), the attacker recoils.
      def.setPose(a < 0.55 ? 'windup' : 'idle'); def.place(0);
      if (a >= hurtFrom && a < hurtFrom + 0.45) { att.setPose('hurt'); att.place(LUNGE[att.id] * 0.35 - 30 * easeOut(clamp((a - hurtFrom) / 0.2))); }
    } else if (a >= I && a < I + 0.5) {
      def.setPose('hurt'); def.place(-26 * Math.exp(-(a - I) * 6));
    } else { def.setPose('idle'); def.place(0); }

    // ---- weapon glow (localized, from per-frame grip/tip) ----
    const glowI = clamp(a / 0.35) * (a < 0.85 ? 1 : 1 - clamp((a - 0.85) / 0.35));
    this.weaponGlow(0, caster, st.color, glowI, fx);
    if (blocked) this.weaponGlow(1, def, 0x80fff0, clamp(a / 0.3) * (1 - clamp((a - 0.6) / 0.3)), fx);
    else this.weaponGlow(1, null);

    // Hit point: defender body centre, or the ward shell on a block.
    const dc = def.center();
    const ac = att.center();
    let hit = dc;
    if (blocked) hit = { x: dc.x + Math.sign(ac.x - dc.x) * 150, y: dc.y - 10 };

    // ---- ribbon on melee swings ----
    if (st.kind === 'melee') this.ribbon(att, st, a, fx); else s.ribbon.visible = false;

    // ---- impact (once per beat) ----
    if (crossed(I)) {
      s.impactAt(hit.x, hit.y, st.color, st.heavy ? 2.4 : 1.5, st.heavy ? 0.4 : 0.3);
      s.addShake(st.heavy ? 18 : recipe.element === 'storm' ? 11 : 7);
      this.flashF[hurtActor.id] = 1;
      this.burst(st.heavy ? 50 : 34, () => {
        const ang = rnd(0, Math.PI * 2); const sp = rnd(250, 700);
        return { x: hit.x, y: hit.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 120, ay: 900, drag: 2, life: rnd(0.25, 0.55), size: 0.35, tex: s.fx.atlas.spark, stretch: 0.004, tint: st.color };
      });
      fx.add('sparks');
    }
    if (a >= I && a < I + 0.35) fx.add('impact');

    // ---- tint/flash on the struck actor ----
    for (const actor of [s.brann, s.orc]) {
      const f = this.flashF[actor.id];
      if (f > 0.01) {
        actor.flash.enabled = true;
        actor.flash.matrix = [1, 0, 0, 0, f * 0.85, 0, 1, 0, 0, f * 0.85, 0, 0, 1, 0, f * 0.85, 0, 0, 0, 1, 0];
        this.flashF[actor.id] = f * Math.exp(-simDt * 14);
        fx.add('tintFlash');
      } else actor.flash.enabled = false;
    }

    // ---- element recipes ----
    const L = lights;
    if (st.fire) this.fire(att, def, a, I, simDt, L, fx, hit, crossed);
    if (recipe.id === 'frost-shot') this.frost(att, def, a, I, simDt, L, fx);
    if (st.ward) this.wardRing(def, a, I, simDt, L, fx, hit);
    if (recipe.id === 'storm-bolt') this.storm(att, def, a, I, simDt, L, fx, crossed);
    if (st.heavy) this.heavy(def, a, I, L, fx, crossed);
    if (st.poison) this.poison(att, def, a, I, simDt, L, fx, crossed, hit);
    if (st.aura) this.eliteAura(att, a, simDt, L, fx);
    if (st.scorch && crossed(I)) s.scorchAt(def.cfg.x + def.offsetX, def.cfg.ground - 4, st.heavy ? 1.3 : 1, st.heavy ? 0x6a6a6a : 0xffffff);

    this.prevA = a;
    return { simDt, beat: idx, beatTime: bt, animTime: a };
  }

  weaponGlow(slot, actor, color, intensity, fx) {
    const g = this.s.glows[slot];
    if (!actor || intensity <= 0.01) { g.beam.visible = false; g.tip.visible = false; return; }
    const w = actor.weapon();
    if (!w.grip && !w.tip) { g.beam.visible = false; g.tip.visible = false; return; }
    if (w.grip && w.tip) {
      const dx = w.tip.x - w.grip.x; const dy = w.tip.y - w.grip.y; const len = Math.hypot(dx, dy);
      g.beam.visible = true; g.beam.position.set(w.grip.x, w.grip.y); g.beam.rotation = Math.atan2(dy, dx);
      g.beam.anchor.set(16 / 256, 0.5);
      g.beam.scale.set((len / 224) * 1.08, 0.42 + 0.1 * intensity); g.beam.tint = color; g.beam.alpha = 0.9 * intensity;
    } else g.beam.visible = false;
    const p = w.tip || w.grip;
    g.tip.visible = true; g.tip.position.set(p.x, p.y); g.tip.tint = color;
    g.tip.scale.set(0.5 + 0.6 * intensity + 0.08 * Math.sin(this.s.time * 30)); g.tip.alpha = intensity;
    fx.add('weaponGlow');
  }

  ribbon(att, st, a, fx) {
    const s = this.s; const r = s.ribbon;
    if (a < 0.4 || a > 0.8) { r.visible = false; return; }
    const L = LUNGE[att.id];
    const p0 = att.weapon('windup', -14 * att.dir).tip;
    const p2 = att.weapon('attack', L * att.dir).tip;
    if (!p0 || !p2) { r.visible = false; return; }
    const p1 = { x: (p0.x + p2.x) / 2 + att.dir * 40, y: Math.min(p0.y, p2.y) - (st.heavy ? 200 : 150) };
    const uh = easeOut(clamp((a - 0.4) / 0.13));
    const ut = Math.min(uh - 0.04, Math.pow(clamp((a - 0.45) / 0.32), 0.8));
    if (uh - ut < 0.02) { r.visible = false; return; }
    const pts = s.ropePoints; const N = pts.length;
    for (let i = 0; i < N; i++) {
      const u = lerp(Math.max(0, ut), uh, i / (N - 1));
      const b = bez(p0, p1, p2, u);
      pts[i].set(b.x, b.y);
    }
    r.visible = true; r.tint = st.ribbon; r.alpha = a < 0.62 ? 1 : 1 - (a - 0.62) / 0.18;
    r.scale.set(1);
    fx.add('ribbon');
  }

  fire(att, def, a, I, dt, L, fx, hit, crossed) {
    const s = this.s; const fl = s.fx.atlas.flame; const sm = s.fx.atlas.smoke;
    const w = att.weapon();
    // Flames licking along the blade while it is up.
    if (a > 0.05 && a < 0.9 && (w.grip || w.tip)) {
      const g = w.grip || w.tip; const t = w.tip || w.grip;
      this.emit('blade', 240, dt, () => {
        const u = Math.random(); const x = lerp(g.x, t.x, u); const y = lerp(g.y, t.y, u);
        return { x: x + rnd(-6, 6), y, vx: rnd(-20, 20), vy: rnd(-140, -70), life: rnd(0.35, 0.6), size: rnd(0.45, 0.7), size1: 0.15, frames: fl, tint: 0xffc890, alpha: 0.55 };
      });
      const p = t;
      L.push({ x: p.x, y: p.y, r: 300, color: 0xff7a30, i: 0.65 + 0.2 * Math.sin(s.time * 37) * Math.sin(s.time * 13) });
      fx.add('fire');
    }
    if (crossed(I)) {
      this.burst(90, () => {
        const ang = rnd(0, Math.PI * 2); const sp = rnd(60, 340);
        return { x: hit.x, y: hit.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 80, drag: 3, ay: -140, life: rnd(0.4, 0.8), size: rnd(0.7, 1.2), size1: 0.3, frames: fl, tint: 0xffb070, alpha: 0.4 };
      });
      this.burst(40, () => ({ x: hit.x + rnd(-20, 20), y: hit.y + rnd(-20, 20), vx: rnd(-200, 200), vy: rnd(-380, -80), ay: 260, life: rnd(0.6, 1.1), size: 0.12, tint: 0xffb060 }));
    }
    // The struck ground keeps burning; smoke rises from it.
    if (a >= I) {
      const gx = def.cfg.x + def.offsetX; const gy = def.cfg.ground - 6;
      this.emit('ground', 130, dt, () => ({ x: gx + rnd(-60, 60), y: gy, vx: rnd(-10, 10), vy: rnd(-120, -60), life: rnd(0.4, 0.7), size: rnd(0.6, 0.9), size1: 0.2, frames: fl, tint: 0xffb070, alpha: 0.5 }));
      this.emit('smoke', 40, dt, () => ({ x: gx + rnd(-50, 50), y: gy - 60, vx: rnd(-15, 15), vy: rnd(-60, -30), life: rnd(1.0, 1.6), size: 0.9, size1: 2.0, frames: sm, tint: 0x2a2420, alpha: 0.55, layer: 'norm' }));
      L.push({ x: gx, y: gy - 60, r: 340, color: 0xff6a20, i: 0.7 + 0.25 * Math.sin(s.time * 29) });
      fx.add('fire');
    }
    // Heat haze over the background where it burns.
    s.haze.enabled = true;
    const h = clamp((a - 0.05) / 0.4);
    s.haze.scale.x = s.haze.scale.y = 16 * h;
    const hx = a >= I ? def.cfg.x + def.offsetX : (w.tip || w.grip || hit).x;
    const hy = a >= I ? def.cfg.ground - 90 : (w.tip || w.grip || hit).y;
    s.hazeSprite.position.set(hx, hy); s.hazeSprite.scale.set(1.7, 2.0);
  }

  frost(att, def, a, I, dt, L, fx) {
    const s = this.s;
    const start = att.weapon('attack', 24 * att.dir).tip || att.center();
    const end = def.center();
    if (a >= 0.3 && a < I) {
      const u = (a - 0.3) / (I - 0.3);
      const p = { x: lerp(start.x, end.x, u), y: lerp(start.y, end.y, u) - Math.sin(u * Math.PI) * 50 };
      const vy = (end.y - start.y) - Math.cos(u * Math.PI) * Math.PI * 50;
      s.bolt.visible = true; s.bolt.position.set(p.x, p.y); s.bolt.rotation = Math.atan2(vy, end.x - start.x);
      this.emit('trail', 420, dt, () => ({ x: p.x + rnd(-6, 6), y: p.y + rnd(-6, 6), vx: rnd(-40, 40), vy: rnd(-40, 40), drag: 2, life: rnd(0.3, 0.6), size: rnd(0.15, 0.3), size1: 0.05, tint: 0x9fe0ff }));
      this.emit('mist', 60, dt, () => ({ x: p.x, y: p.y, vx: rnd(-20, 20), vy: rnd(-20, 20), life: 0.8, size: 0.5, size1: 1.2, frames: s.fx.atlas.smoke, tint: 0xd0f0ff, alpha: 0.45, layer: 'norm' }));
      L.push({ x: p.x, y: p.y, r: 260, color: 0x6ab8ff, i: 0.9 });
      fx.add('frostProjectile');
    } else s.bolt.visible = false;
    if (this.prevA < I && a >= I) {
      this.burst(70, () => {
        const ang = rnd(0, Math.PI * 2); const sp = rnd(120, 520);
        return { x: end.x, y: end.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, ay: 600, drag: 1.5, life: rnd(0.5, 0.9), size: rnd(0.35, 0.6), tex: s.fx.atlas.shard, rot: ang, spin: rnd(-8, 8), tint: 0xc8f0ff };
      });
      this.burst(30, () => ({ x: end.x + rnd(-30, 30), y: end.y + rnd(-40, 40), vx: rnd(-40, 40), vy: rnd(-30, 10), life: rnd(0.9, 1.3), size: 0.8, size1: 1.8, frames: s.fx.atlas.smoke, tint: 0xe0f6ff, alpha: 0.5, layer: 'norm' }));
    }
    if (a >= I && a < I + 0.8) {
      def.sprite.tint = 0x9fd8ff; fx.add('tintFlash');
      L.push({ x: end.x, y: end.y, r: 280, color: 0x5aa8ff, i: 0.8 * (1 - (a - I) / 0.8) });
    }
  }

  wardRing(def, a, I, dt, L, fx, hit) {
    const s = this.s; const w = s.ward;
    const on = clamp((a - 0.05) / 0.25) * (1 - clamp((a - 1.15) / 0.25));
    if (on <= 0.01) { w.visible = false; return; }
    const c = def.center(); const top = def.top();
    const radius = (def.cfg.ground - top.y) * 0.62;
    const pulse = a >= I ? Math.exp(-(a - I) * 7) : 0;
    w.visible = true;
    s.wardBubble.position.set(c.x, c.y - 10);
    s.wardBubble.scale.set(((radius * 2) / 256) * 0.8 * (1 + 0.1 * pulse), ((radius * 2) / 256) * (1 + 0.1 * pulse));
    s.wardBubble.rotation = s.time * 0.6; s.wardBubble.alpha = on * (0.55 + 0.45 * pulse); s.wardBubble.tint = 0x80fff0;
    s.wardFloor.position.set(c.x, def.cfg.ground - 4);
    s.wardFloor.scale.set((radius * 2.2) / 256, (radius * 0.7) / 256);
    s.wardFloor.rotation = 0; s.wardFloor.alpha = on * 0.9; s.wardFloor.tint = 0x60ffe8;
    this.emit('motes', 170, dt, () => {
      const ang = rnd(0, Math.PI * 2);
      return { x: c.x + Math.cos(ang) * radius * 0.8, y: def.cfg.ground - 10 + Math.sin(ang) * 30, vx: 0, vy: rnd(-120, -50), life: rnd(0.6, 1.1), size: rnd(0.12, 0.22), tint: 0x9ffff4 };
    });
    if (this.prevA < I && a >= I) {
      this.burst(50, () => {
        const ang = rnd(-1.2, 1.2) + (hit.x > c.x ? 0 : Math.PI); const sp = rnd(150, 420);
        return { x: hit.x, y: hit.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, drag: 3, life: rnd(0.3, 0.6), size: rnd(0.2, 0.35), tex: s.fx.atlas.spark, stretch: 0.004, tint: 0xb0fff8 };
      });
    }
    L.push({ x: c.x, y: c.y, r: 360, color: 0x40d8c8, i: on * (0.6 + 0.4 * pulse) });
    fx.add('wardRing');
  }

  storm(att, def, a, I, dt, L, fx, crossed) {
    const s = this.s; const g = s.lightning;
    const tip = att.weapon().tip || att.top();
    const target = def.center();
    const casting = a >= 0.4 && a < I + 0.05;
    const striking = a >= I && a < I + 0.32;
    if (casting || striking) {
      if (this.boltAt < 0 || s.time - this.boltAt > 0.05 || !this.boltPaths) {
        this.boltAt = s.time;
        const paths = [];
        if (casting) paths.push(bolt({ x: tip.x, y: tip.y }, { x: tip.x + rnd(-80, 80), y: -30 }, 5, 50));
        if (striking) {
          const main = bolt({ x: target.x + rnd(-90, 90), y: -30 }, target, 6, 70);
          paths.push(main);
          for (let k = 0; k < 2; k++) {
            const from = main[8 + ((Math.random() * (main.length - 16)) | 0)];
            paths.push(bolt(from, { x: from.x + rnd(-160, 160), y: from.y + rnd(60, 200) }, 4, 30));
          }
          paths.push(bolt(target, { x: target.x + rnd(-60, 60), y: def.cfg.ground }, 3, 18));
        }
        this.boltPaths = paths;
      }
      g.clear();
      for (const [w, color, alpha] of [[14, 0x4070ff, 0.35], [6, 0x9cc4ff, 0.8], [2.2, 0xffffff, 1]]) {
        for (const p of this.boltPaths) {
          g.moveTo(p[0].x, p[0].y);
          for (let i = 1; i < p.length; i++) g.lineTo(p[i].x, p[i].y);
          g.stroke({ width: w, color, alpha, cap: 'round', join: 'round' });
        }
      }
      fx.add('lightning');
      L.push({ x: casting ? tip.x : target.x, y: casting ? tip.y : target.y, r: 420, color: 0xa0c0ff, i: 1 });
      if (striking) {
        this.emit('arcs', 260, dt, () => {
          const ang = rnd(0, Math.PI * 2); const sp = rnd(200, 600);
          return { x: target.x, y: target.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, drag: 4, life: rnd(0.15, 0.35), size: 0.3, tex: s.fx.atlas.spark, stretch: 0.005, tint: 0xd0e4ff };
        });
      }
    } else { g.clear(); this.boltPaths = null; }
    if (crossed(I)) {
      s.flash.alpha = 0.20; s.flash.tint = 0xdde8ff;
      s.scorchAt(def.cfg.x + def.offsetX, def.cfg.ground - 4, 1.1, 0xb0b8ff);
      this.burst(80, () => {
        const ang = rnd(Math.PI, Math.PI * 2); const sp = rnd(200, 700);
        return { x: target.x, y: def.cfg.ground - 10, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, ay: 1200, life: rnd(0.4, 0.8), size: 0.28, tex: s.fx.atlas.spark, stretch: 0.004, tint: 0xeef4ff };
      });
    }
    if (a >= I && a < I + 0.25) L.push({ x: 640, y: 300, r: 1800, color: 0xffffff, i: 1 - (a - I) / 0.25 });
  }

  heavy(def, a, I, L, fx, crossed) {
    const s = this.s;
    if (crossed(I)) {
      const gx = def.cfg.x + def.offsetX; const gy = def.cfg.ground - 6;
      this.burst(60, () => ({ x: gx + rnd(-90, 90), y: gy - rnd(0, 20), vx: rnd(-160, 160), vy: rnd(-90, -10), drag: 2.2, life: rnd(1.0, 1.6), size: rnd(0.8, 1.2), size1: 2.4, frames: s.fx.atlas.smoke, tint: 0x8a7a68, alpha: 0.6, layer: 'norm' }));
      this.burst(40, () => ({ x: gx + rnd(-30, 30), y: gy - 10, vx: rnd(-320, 320), vy: rnd(-520, -180), ay: 1500, life: rnd(0.6, 1.0), size: rnd(0.18, 0.32), tex: s.fx.atlas.shard, rot: rnd(0, 6), spin: rnd(-12, 12), tint: 0x5a5048, layer: 'norm' }));
    }
    if (a >= I && a < I + 0.6) { fx.add('dust'); L.push({ x: def.cfg.x, y: def.cfg.ground - 120, r: 300, color: 0xffa060, i: 0.6 * (1 - (a - I) / 0.6) }); }
  }

  poison(att, def, a, I, dt, L, fx, crossed, hit) {
    const s = this.s; const w = att.weapon();
    if (a > 0.08 && a < 0.9 && (w.tip || w.grip)) {
      const p = w.tip || w.grip;
      this.emit('drip', 140, dt, () => ({ x: p.x + rnd(-8, 8), y: p.y, vx: rnd(-20, 20), vy: rnd(-20, 40), ay: 900, life: rnd(0.4, 0.7), size: rnd(0.12, 0.2), tint: 0x8aff50 }));
      fx.add('poison');
    }
    if (crossed(I)) {
      this.burst(70, () => ({ x: hit.x + rnd(-30, 30), y: hit.y + rnd(-40, 30), vx: rnd(-90, 90), vy: rnd(-70, 10), drag: 1.2, life: rnd(1.0, 1.5), size: rnd(0.7, 1.0), size1: 2.2, frames: s.fx.atlas.smoke, tint: 0x4f9a22, alpha: 0.6, layer: 'norm' }));
    }
    if (a >= I) {
      const c = def.center();
      this.emit('bubbles', 120, dt, () => ({ x: c.x + rnd(-60, 60), y: c.y + rnd(-60, 80), vx: rnd(-10, 10), vy: rnd(-90, -40), life: rnd(0.5, 0.9), size: rnd(0.1, 0.2), tint: 0xa0ff60 }));
      def.sprite.tint = (Math.sin(s.time * 14) > 0) ? 0x9cff88 : 0xc8ffb8; fx.add('tintFlash');
      L.push({ x: c.x, y: c.y, r: 320, color: 0x40c020, i: 0.7 });
      fx.add('poison');
    }
  }

  eliteAura(att, a, dt, L, fx) {
    const s = this.s;
    const on = clamp(a / 0.2) * (1 - clamp((a - 1.25) / 0.2));
    s.aura.enabled = on > 0.01;
    s.aura.outerStrength = on * (2.6 + 1.4 * Math.sin(s.time * 10));
    const c = att.center(); const top = att.top();
    this.emit('wisps', 180, dt, () => ({ x: c.x + rnd(-80, 80), y: att.cfg.ground - rnd(0, att.cfg.ground - top.y), vx: rnd(-15, 15), vy: rnd(-110, -50), life: rnd(0.6, 1.0), size: rnd(0.4, 0.6), size1: 0.9, frames: s.fx.atlas.smoke, tint: 0xa050ff, alpha: 0.7 }));
    L.push({ x: c.x, y: c.y, r: 360, color: 0x8040d0, i: on * 0.8 });
    if (on > 0.01) fx.add('outlineAura');
  }
}

// Midpoint-displacement lightning polyline.
function bolt(a, b, depth, spread) {
  let pts = [a, b];
  let sp = spread;
  for (let d = 0; d < depth; d++) {
    const next = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1]; const q = pts[i];
      const mx = (p.x + q.x) / 2; const my = (p.y + q.y) / 2;
      const nx = -(q.y - p.y); const ny = q.x - p.x; const nl = Math.hypot(nx, ny) || 1;
      const o = (Math.random() * 2 - 1) * sp;
      next.push({ x: mx + (nx / nl) * o, y: my + (ny / nl) * o }, q);
    }
    pts = next; sp *= 0.55;
  }
  return pts;
}
