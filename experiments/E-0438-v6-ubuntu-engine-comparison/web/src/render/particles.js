// GPU particles: two Pixi ParticleContainers (additive + normal blend) over one atlas.
// The quality budget is the number of VISIBLE particles: effect particles have priority,
// parallax weather (ash + embers at three depths) fills the rest, so a busy scene shows
// exactly `budget` particles. Flipbook particles swap atlas frames per lifetime (uvs dynamic).
import { ParticleContainer, Particle } from 'pixi.js';

const W = 1280; const H = 720;
const DEPTHS = [0.45, 0.8, 1.35];

export class Particles {
  constructor(atlas, budget) {
    this.atlas = atlas;
    const dyn = { position: true, rotation: true, vertex: true, uvs: true, color: true };
    this.add = new ParticleContainer({ texture: atlas.dot, dynamicProperties: dyn, blendMode: 'add' });
    this.norm = new ParticleContainer({ texture: atlas.dot, dynamicProperties: dyn, blendMode: 'normal' });
    this.add.label = 'particles-add'; this.norm.label = 'particles-normal';
    this.fx = []; // live effect records
    this.weather = []; // live weather records
    this.free = [];
    this.setBudget(budget);
    this.stats = { visible: 0, fxVisible: 0, weatherVisible: 0, live: 0 };
    this.flipbookLive = 0;
  }

  setBudget(n) {
    this.budget = n;
    const cap = Math.ceil(n * 1.4);
    while (this.free.length + this.fx.length + this.weather.length < cap) {
      this.free.push({ p: new Particle({ texture: this.atlas.dot, anchorX: 0.5, anchorY: 0.5 }) });
    }
    this.cap = cap;
  }

  _take() {
    // Effects never exceed the budget on their own: past it, the oldest effect particle is reused.
    if (this.fx.length >= this.budget) return this.fx.shift();
    if (this.free.length) return this.free.pop();
    if (this.weather.length) return this.weather.pop();
    return this.fx.shift(); // oldest effect particle
  }

  // opts: x,y,vx,vy,ax,ay,drag,life,size,size1,alpha,tint,tex|frames,fps,layer,rot,spin,stretch
  spawn(o) {
    const r = this._take();
    if (!r) return null;
    Object.assign(r, {
      kind: 'fx', age: 0, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, ax: o.ax || 0, ay: o.ay || 0,
      drag: o.drag || 0, life: o.life || 1, s0: o.size ?? 0.5, s1: o.size1 ?? o.size ?? 0.5,
      a: o.alpha ?? 1, tint: o.tint ?? 0xffffff, tex: o.tex || this.atlas.dot, frames: o.frames || null,
      fps: o.fps || 12, layer: o.layer || 'add', rot: o.rot ?? 0, spin: o.spin || 0, stretch: o.stretch || 0,
    });
    this.fx.push(r);
    return r;
  }

  burst(n, f) { for (let i = 0; i < n; i++) this.spawn(f(i)); }

  _spawnWeather(cam) {
    const r = this.free.pop();
    if (!r) return;
    const depth = DEPTHS[(Math.random() * 3) | 0];
    const ember = Math.random() < 0.3;
    Object.assign(r, {
      kind: 'weather', depth, ember, age: 0, seed: Math.random() * 10,
      // Born anywhere in view and faded in, so the visible count tracks the budget.
      x: Math.random() * W + cam.x * depth, y: Math.random() * H + cam.y * depth,
      vx: (ember ? 8 : 18) * depth, vy: (ember ? -22 : 34) * depth, life: Infinity,
      s0: (ember ? 0.12 : 0.18) * depth, a: ember ? 0.75 : 0.32 + 0.2 * depth,
      tint: ember ? 0xffa050 : 0xd8d2cc, tex: ember ? this.atlas.dot : this.atlas.ash, frames: null,
      layer: ember ? 'add' : 'norm', rot: Math.random() * 6.28, spin: (Math.random() - 0.5) * 2,
    });
    this.weather.push(r);
  }

  update(dt, cam) {
    const add = this.add.particleChildren; const norm = this.norm.particleChildren;
    add.length = 0; norm.length = 0;
    let fxVisible = 0; let weatherVisible = 0; let flip = 0;
    // Effect particles.
    for (let i = this.fx.length - 1; i >= 0; i--) {
      const r = this.fx[i];
      r.age += dt;
      if (r.age >= r.life) { this.fx.splice(i, 1); this.free.push(r); continue; }
      const k = Math.max(0, 1 - r.drag * dt);
      r.vx = (r.vx + r.ax * dt) * k; r.vy = (r.vy + r.ay * dt) * k;
      r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.spin * dt;
      const t = r.age / r.life;
      const p = r.p;
      if (r.frames) { p.texture = r.frames[Math.min(r.frames.length - 1, Math.floor(t * r.frames.length))]; flip++; } else p.texture = r.tex;
      const s = r.s0 + (r.s1 - r.s0) * t;
      if (r.stretch) {
        const sp = Math.hypot(r.vx, r.vy);
        p.rotation = Math.atan2(r.vy, r.vx); p.scaleX = s * (1 + sp * r.stretch); p.scaleY = s;
      } else { p.rotation = r.rot; p.scaleX = s; p.scaleY = s; }
      p.x = r.x - cam.x; p.y = r.y - cam.y;
      const fade = Math.min(1, t / 0.08) * (t > 0.55 ? 1 - (t - 0.55) / 0.45 : 1);
      p.tint = r.tint; p.alpha = r.a * fade;
      (r.layer === 'add' ? add : norm).push(p);
      if (p.alpha > 0.02 && p.x > -32 && p.x < W + 32 && p.y > -32 && p.y < H + 32) fxVisible++;
    }
    // Weather fills the visible budget left over by effects.
    const target = Math.max(0, this.budget - fxVisible);
    while (this.weather.length > target) this.free.push(this.weather.pop());
    while (this.weather.length < target && this.free.length) this._spawnWeather(cam);
    for (const r of this.weather) {
      r.age += dt;
      r.x += (r.vx + Math.sin(r.age * 1.3 + r.seed) * 12 * r.depth) * dt; r.y += r.vy * dt; r.rot += r.spin * dt;
      // Parallax: deeper layers move less with the camera. Wrap inside the view.
      let px = r.x - cam.x * r.depth; let py = r.y - cam.y * r.depth;
      if (px < -24) { r.x += W + 40; px += W + 40; } else if (px > W + 24) { r.x -= W + 40; px -= W + 40; }
      if (py > H + 24) { r.y -= H + 40; py -= H + 40; } else if (py < -24) { r.y += H + 40; py += H + 40; }
      const p = r.p;
      p.texture = r.tex; p.x = px; p.y = py; p.rotation = r.rot;
      p.scaleX = p.scaleY = r.s0; p.tint = r.tint;
      p.alpha = r.a * (0.15 + 0.85 * Math.min(1, r.age / 0.4)) * (r.ember ? 0.6 + 0.4 * Math.sin(r.age * 9 + r.seed * 5) : 1);
      (r.layer === 'add' ? add : norm).push(p);
      if (p.alpha > 0.02) weatherVisible++;
    }
    this.add.update(); this.norm.update();
    this.flipbookLive = flip;
    this.stats.fxVisible = fxVisible; this.stats.weatherVisible = weatherVisible;
    this.stats.visible = fxVisible + weatherVisible; this.stats.live = this.fx.length + this.weather.length;
  }

  clearFx() { while (this.fx.length) this.free.push(this.fx.pop()); }
}
