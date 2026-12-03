// The Pixi scene. Knows nothing about React; it is told the mode and the fight clock.
//
// stage
//  └ world                       filters: AdvancedBloomFilter (threshold + blur + additive)
//     ├ bgLayer                  filters: DisplacementFilter (heat haze, map = live RenderTexture)
//     │   ├ hall (parallax 0.4)
//     │   └ floor (parallax 1.0): scorch decals, haze map sprite
//     ├ actorLayer: brann, orc   (per-actor ColorMatrixFilter flash, orc GlowFilter aura)
//     ├ particles (normal blend)
//     ├ lightmap sprite          multiply; RenderTexture of ambient + additive light sprites
//     ├ fxLayer: weapon glows, ribbon MeshRope, ward ring, frost bolt, lightning Graphics,
//     │          impact AnimatedSprites, particles (additive)
//     └ flash (additive full-screen)
import {
  Container, Sprite, Graphics, MeshRope, Point, RenderTexture, TilingSprite, AnimatedSprite,
  ColorMatrixFilter, DisplacementFilter, Rectangle, Texture,
} from 'pixi.js';
import { AdvancedBloomFilter, GlowFilter } from 'pixi-filters';
import { makeFxTextures } from './textures.js';
import { Particles } from './particles.js';
import { Actor } from './actors.js';
import { Director } from './recipes.js';

const W = 1280; const H = 720;
export const PARTICLE_BUDGET = { low: 128, medium: 256, high: 512 };

export class FightScene {
  constructor(app, art, fixture, recipes) {
    this.app = app;
    this.fixture = fixture;
    this.recipes = recipes;
    const fx = (this.fx = makeFxTextures());
    const full = new Rectangle(0, 0, W, H);

    this.world = new Container({ label: 'world' });
    this.world.filterArea = full;
    this.bloom = new AdvancedBloomFilter({ threshold: 0.6, bloomScale: 1.15, brightness: 1.0, blur: 7, quality: 5 });
    this.bloom.resolution = app.renderer.resolution;
    this.world.filters = [this.bloom];
    app.stage.addChild(this.world);

    // Background: full-resolution hall, scaled to cover with parallax margin.
    this.bgLayer = new Container({ label: 'bg' });
    this.bgLayer.filterArea = full;
    this.hall = new Sprite(art.hall);
    const cover = Math.max(W / art.hall.width, H / art.hall.height) * 1.06;
    this.hall.scale.set(cover);
    this.hall.anchor.set(0.5);
    this.floor = new Container({ label: 'floor' });
    this.bgLayer.addChild(this.hall, this.floor);
    this.world.addChild(this.bgLayer);

    // Heat haze: a neutral-grey RenderTexture with scrolling noise masked to a soft blob.
    this.hazeRT = RenderTexture.create({ width: 256, height: 256 });
    this.hazeSrc = new Container();
    const grey = new Graphics().rect(0, 0, 256, 256).fill(0x808080);
    this.hazeNoise = new TilingSprite({ texture: fx.hazeNoise, width: 256, height: 256 });
    const hazeMask = new Sprite(fx.glow); hazeMask.width = 256; hazeMask.height = 256;
    this.hazeNoise.mask = hazeMask;
    this.hazeSrc.addChild(grey, this.hazeNoise, hazeMask);
    this.hazeSprite = new Sprite(this.hazeRT);
    this.hazeSprite.anchor.set(0.5, 0.7);
    this.floor.addChild(this.hazeSprite);
    this.haze = new DisplacementFilter({ sprite: this.hazeSprite, scale: 0 });
    this.haze.resolution = app.renderer.resolution;
    this.haze.enabled = false;
    this.bgLayer.filters = [this.haze];

    this.decals = [];
    for (let i = 0; i < 6; i++) {
      const d = new Sprite(fx.scorch); d.anchor.set(0.5); d.visible = false; d.label = 'scorch';
      this.floor.addChildAt(d, 0); this.decals.push({ s: d, born: -99 });
    }

    // Actors.
    this.actorLayer = new Container({ label: 'actors' });
    const [bc, oc] = fixture.actors;
    this.brann = new Actor('brann', bc, art.brann, art.anchors.brann);
    this.orc = new Actor('orc', oc, art.orc, art.anchors.orc);
    this.brann.face(oc.x); this.orc.face(bc.x);
    for (const a of [this.brann, this.orc]) {
      a.flash = new ColorMatrixFilter(); a.flash.resolution = app.renderer.resolution; a.flash.enabled = false;
      a.sprite.filters = [a.flash];
    }
    this.aura = new GlowFilter({ distance: 14, outerStrength: 0, innerStrength: 0, color: 0xb060ff, quality: 0.25 });
    this.aura.resolution = app.renderer.resolution;
    this.aura.enabled = false;
    this.orc.sprite.filters = [this.aura, this.orc.flash];
    this.actorLayer.addChild(this.brann.sprite, this.orc.sprite);
    this.world.addChild(this.actorLayer);

    // Particles.
    this.particles = new Particles(fx.atlas, PARTICLE_BUDGET.medium);
    this.world.addChild(this.particles.norm);

    // Lighting: ambient + additive lights into a half-res RenderTexture, multiplied over.
    this.lightRT = RenderTexture.create({ width: W / 2, height: H / 2 });
    this.lightSrc = new Container(); this.lightSrc.scale.set(0.5);
    this.ambient = new Graphics().rect(0, 0, W, H).fill(0xffffff);
    this.ambient.tint = 0x8a8394;
    this.lightWorld = new Container();
    this.lightSprites = [];
    for (let i = 0; i < 12; i++) {
      const l = new Sprite(fx.glow); l.anchor.set(0.5); l.blendMode = 'add'; l.visible = false;
      this.lightWorld.addChild(l); this.lightSprites.push(l);
    }
    this.lightSrc.addChild(this.ambient, this.lightWorld);
    this.lightmap = new Sprite(this.lightRT); this.lightmap.scale.set(2); this.lightmap.blendMode = 'multiply';
    this.lightmap.label = 'lightmap';
    this.world.addChild(this.lightmap);

    // FX layer (additive, emissive, above lighting).
    this.fxLayer = new Container({ label: 'fx' });
    this.glows = [0, 1].map(() => {
      const beam = new Sprite(fx.beam); beam.anchor.set(0, 0.5); beam.blendMode = 'add'; beam.visible = false;
      const tip = new Sprite(fx.glow); tip.anchor.set(0.5); tip.blendMode = 'add'; tip.visible = false;
      this.fxLayer.addChild(beam, tip);
      return { beam, tip };
    });
    this.ropePoints = Array.from({ length: 24 }, (_, i) => new Point(i, 0));
    this.ribbon = new MeshRope({ texture: fx.ribbon, points: this.ropePoints });
    this.ribbon.blendMode = 'add'; this.ribbon.visible = false; this.ribbon.label = 'ribbon';
    this.ward = new Container({ label: 'ward' });
    this.wardBubble = new Sprite(fx.ring); this.wardBubble.anchor.set(0.5); this.wardBubble.blendMode = 'add';
    this.wardFloor = new Sprite(fx.ring); this.wardFloor.anchor.set(0.5); this.wardFloor.blendMode = 'add';
    this.ward.addChild(this.wardFloor, this.wardBubble); this.ward.visible = false;
    this.bolt = new Container({ label: 'frost-bolt' });
    const boltGlow = new Sprite(fx.glow); boltGlow.anchor.set(0.5); boltGlow.scale.set(1.1); boltGlow.blendMode = 'add'; boltGlow.tint = 0x70c8ff;
    const boltCore = new Sprite(fx.atlas.shard); boltCore.anchor.set(0.5); boltCore.scale.set(1.6, 1.1); boltCore.blendMode = 'add'; boltCore.tint = 0xe0f6ff;
    this.bolt.addChild(boltGlow, boltCore); this.bolt.visible = false;
    this.lightning = new Graphics(); this.lightning.blendMode = 'add'; this.lightning.label = 'lightning';
    this.impacts = [0, 1, 2].map(() => {
      const a = new AnimatedSprite({ textures: fx.impact, autoUpdate: false, loop: false });
      a.anchor.set(0.5); a.blendMode = 'add'; a.visible = false;
      return { s: a, born: -99, dur: 0.3 };
    });
    this.fxLayer.addChild(this.ward, this.ribbon, this.bolt, this.lightning, ...this.impacts.map((i) => i.s));
    this.world.addChild(this.fxLayer, this.particles.add);

    this.flash = new Sprite(Texture.WHITE); this.flash.width = W; this.flash.height = H;
    this.flash.blendMode = 'add'; this.flash.alpha = 0; this.flash.label = 'flash';
    this.world.addChild(this.flash);

    this.cam = { x: 0, y: 0 };
    this.shake = 0;
    this.time = 0;
    this.director = new Director(this);
    this.effects = new Set();
    this.stats = {};
  }

  setQuality(q) { this.particles.setBudget(PARTICLE_BUDGET[q]); this.quality = q; }

  // ---- helpers used by the director ----
  impactAt(x, y, tint, scale = 1.4, dur = 0.3) {
    const i = this.impacts.reduce((a, b) => (a.born < b.born ? a : b));
    i.born = this.time; i.dur = dur; i.s.position.set(x, y); i.s.tint = tint; i.s.scale.set(scale);
    i.s.visible = true; i.s.gotoAndStop(0);
  }

  scorchAt(x, y, scale = 1, tint = 0xffffff) {
    const d = this.decals.reduce((a, b) => (a.born < b.born ? a : b));
    d.born = this.time; d.s.position.set(x, y); d.s.scale.set(scale * 1.1, scale * 0.32); d.s.tint = tint;
    d.s.rotation = 0; d.s.visible = true;
  }

  addShake(a) { this.shake = Math.max(this.shake, a); }

  // ---- per frame ----
  // mode: 'idle' | 'fight'; fightTime in seconds (wall clock since send), dt real seconds.
  update(dt, mode, fightTime) {
    this.time += dt;
    const fx = this.effects; fx.clear();
    const lights = [];
    // Static key lights of the hall.
    lights.push({ x: 640, y: 420, r: 760, color: 0x55483a, i: 1 });
    lights.push({ x: 180, y: 160, r: 520, color: 0x34405a, i: 1 });
    fx.add('lighting');

    let simDt = dt;
    if (mode === 'fight') {
      const out = this.director.update(fightTime, dt, lights);
      simDt = out.simDt;
    } else {
      this.director.rest(dt);
    }

    // Camera: slow sway (parallax) + decaying shake.
    this.shake *= Math.exp(-dt * 9);
    const sx = (Math.random() * 2 - 1) * this.shake; const sy = (Math.random() * 2 - 1) * this.shake;
    this.cam.x = Math.sin(this.time * 0.23) * 16 + sx;
    this.cam.y = Math.sin(this.time * 0.31) * 6 + sy;
    if (this.shake > 0.5) fx.add('shake');
    fx.add('parallax');
    this.hall.position.set(W / 2 - this.cam.x * 0.4, H / 2 - this.cam.y * 0.4);
    this.floor.position.set(-this.cam.x, -this.cam.y);
    this.actorLayer.position.set(-this.cam.x, -this.cam.y);
    this.fxLayer.position.set(-this.cam.x, -this.cam.y);
    this.lightWorld.position.set(-this.cam.x, -this.cam.y);

    // Particles (fx + parallax weather).
    this.particles.update(simDt, this.cam);
    fx.add('particles'); fx.add('weather');
    if (this.particles.flipbookLive > 0) fx.add('flipbook');

    // Impact flipbooks.
    for (const i of this.impacts) {
      if (!i.s.visible) continue;
      const t = (this.time - i.born) / i.dur;
      if (t >= 1) { i.s.visible = false; continue; }
      i.s.gotoAndStop(Math.min(7, Math.floor(t * 8)));
      fx.add('flipbook');
    }
    // Scorch decals fade over 5 s.
    for (const d of this.decals) {
      if (!d.s.visible) continue;
      const age = this.time - d.born;
      if (age > 5) { d.s.visible = false; continue; }
      d.s.alpha = 0.85 * Math.min(1, age / 0.1) * (1 - age / 5);
      fx.add('scorch');
    }

    // Heat haze map: scroll noise upward and re-render the map texture.
    if (this.haze.enabled) {
      this.hazeNoise.tilePosition.y -= 70 * dt;
      this.hazeNoise.tilePosition.x = Math.sin(this.time * 1.7) * 6;
      this.app.renderer.render({ container: this.hazeSrc, target: this.hazeRT, clear: true });
      fx.add('heatHaze');
    }

    // Lightmap.
    for (let k = 0; k < this.lightSprites.length; k++) {
      const s = this.lightSprites[k]; const l = lights[k];
      if (!l) { s.visible = false; continue; }
      s.visible = true; s.position.set(l.x, l.y); s.scale.set(l.r / 64); s.tint = l.color; s.alpha = Math.min(1, l.i);
    }
    this.app.renderer.render({ container: this.lightSrc, target: this.lightRT, clear: true });

    this.flash.alpha = Math.max(0, this.flash.alpha - dt * 3.5);
    if (this.flash.alpha > 0.01) fx.add('flash');
    fx.add('bloom');

    this.stats = {
      visible: this.particles.stats.visible,
      fxVisible: this.particles.stats.fxVisible,
      weatherVisible: this.particles.stats.weatherVisible,
      poses: { brann: this.brann.pose, orc: this.orc.pose },
    };
  }
}
