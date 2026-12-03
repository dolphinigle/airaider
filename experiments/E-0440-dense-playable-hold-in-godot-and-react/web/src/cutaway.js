// PixiJS 8 cutaway: hand-painted room art per tile with the posted workers' sprites standing
// in it, layered in two depth rows, with staggered idle/work motion. Pure decoration: the canvas
// takes no pointer input (React room buttons sit above it), so sprites never block a room click.
import 'pixi.js/unsafe-eval';
import { Application, Assets, Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';

// The room button's solid plates (see style.css): workers stand between them.
export const TOP_PLATE = 30;
export const BOTTOM_PLATE = 34;

export class Cutaway {
  constructor() {
    this.app = null;
    this.tex = {};
    this.tiles = new Map(); // roomId -> { root, art, workers, mask, rect }
    this.workerSprites = []; // { sprite, baseX, baseY, baseScale, phase, mode, roomId, personId }
    this.rects = [];
    this.data = null;
    this.reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
    this.time = 0;
  }

  async init(host, fixture, assetsBase) {
    const app = new Application();
    const w = host.clientWidth, h = host.clientHeight;
    await app.init({
      width: w, height: h, backgroundAlpha: 0, antialias: true, resolution: window.devicePixelRatio || 1,
      autoDensity: true, preference: 'webgl', hello: false,
    });
    app.canvas.className = 'cutaway-canvas';
    app.canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(app.canvas);
    this.app = app;
    Assets.setPreferences({ preferWorkers: false });
    const files = new Set();
    for (const r of fixture.rooms) files.add(r.art);
    for (const c of fixture.crew) files.add(c.sprite);
    const list = [...files].filter(Boolean);
    const urls = list.map((f) => assetsBase + f);
    const loaded = await Assets.load(urls);
    list.forEach((f, i) => { this.tex[f] = loaded[urls[i]]; });
    for (const r of fixture.rooms) {
      const root = new Container();
      const art = new Sprite(Texture.EMPTY);
      const shade = new Graphics();
      const workers = new Container();
      workers.sortableChildren = true;
      const mask = new Graphics();
      root.addChild(art, shade, workers, mask);
      root.mask = mask;
      app.stage.addChild(root);
      this.tiles.set(r.id, { root, art, shade, workers, mask, rect: null, room: r });
    }
    app.ticker.add((t) => this.tick(t.deltaMS));
  }

  resize(w, h) {
    if (this.app && (this.app.renderer.width !== w || this.app.renderer.height !== h)) this.app.renderer.resize(w, h);
  }

  // rects: [{ id, x, y, w, h }] in canvas pixels (CSS px), measured from the React room buttons.
  setLayout(rects) {
    this.rects = rects;
    for (const r of rects) {
      const t = this.tiles.get(r.id);
      if (!t) continue;
      t.rect = r;
      t.root.position.set(r.x, r.y);
      t.mask.clear().roundRect(0, 0, r.w, r.h, 8).fill(0xffffff);
      const src = this.tex[t.room.art];
      if (src) {
        // Cover-crop the painting into the tile.
        const s = Math.max(r.w / src.width, r.h / src.height);
        const fw = r.w / s, fh = r.h / s;
        const fx = (src.width - fw) / 2, fy = (src.height - fh) / 2;
        t.art.texture = new Texture({ source: src.source, frame: new Rectangle(src.frame.x + fx, src.frame.y + fy, fw, fh) });
        t.art.width = r.w; t.art.height = r.h;
      }
    }
    this.rebuildWorkers();
  }

  // data: { fixture, postings, selectedRoom, selectedPerson }
  setData(data) {
    this.data = data;
    this.rebuildWorkers();
  }

  rebuildWorkers() {
    if (!this.app || !this.data) return;
    const { fixture, postings, selectedPerson, selectedRoom } = this.data;
    this.workerSprites = [];
    let order = 0;
    for (const [roomId, t] of this.tiles) {
      for (const child of t.workers.removeChildren()) child.destroy();
      const r = t.rect;
      if (!r) continue;
      // Dim unselected rooms slightly so the selected one reads first; plates stay solid in DOM.
      t.shade.clear().rect(0, 0, r.w, r.h).fill({ color: 0x0b0f10, alpha: roomId === selectedRoom ? 0 : 0.18 });
      const crew = fixture.crew.filter((c) => postings[c.id] === roomId);
      const n = crew.length;
      if (!n) continue;
      const floor = r.h - BOTTOM_PLATE - 3;
      const band = r.h - TOP_PLATE - BOTTOM_PLATE;
      const twoRows = n >= 4;
      const back = twoRows ? Math.floor(n / 2) : 0;
      crew.forEach((c, i) => {
        const tex = this.tex[c.sprite];
        if (!tex) return;
        const inBack = i < back;
        const rowCount = inBack ? back : n - back;
        const idx = inBack ? i : i - back;
        // Back row sits between front-row figures (staggered), a little higher and smaller.
        const slot = inBack ? (idx + 1) / (rowCount + 1) : (idx + 0.5) / rowCount;
        const span = r.w - 24;
        const x = 12 + span * (twoRows ? slot : (idx + 1) / (n + 1));
        const targetH = band * (inBack ? 0.74 : twoRows ? 0.9 : 0.94);
        let scale = targetH / tex.height;
        const maxW = r.w * (twoRows ? 0.36 : n === 1 ? 0.6 : 0.42);
        if (tex.width * scale > maxW) scale = maxW / tex.width;
        const y = inBack ? floor - band * 0.12 : floor;
        if (c.id === selectedPerson) {
          const ring = new Graphics()
            .ellipse(x, y - 1, Math.max(16, tex.width * scale * 0.42), 6).fill({ color: 0x3fc1b0, alpha: 0.55 })
            .ellipse(x, y - 1, Math.max(16, tex.width * scale * 0.42), 6).stroke({ width: 2, color: 0xe6c36a, alpha: 0.95 });
          ring.zIndex = inBack ? 5 : 15;
          t.workers.addChild(ring);
        }
        const s = new Sprite(tex);
        s.anchor.set(0.5, 1);
        s.position.set(x, y);
        s.scale.set(scale);
        if (inBack) s.tint = 0xc9c3b8;
        s.zIndex = inBack ? 10 : 20;
        s.eventMode = 'none';
        t.workers.addChild(s);
        order += 1;
        this.workerSprites.push({
          sprite: s, baseX: x, baseY: y, baseScale: scale,
          phase: (order * 2.399) % (Math.PI * 2), // golden-angle stagger
          mode: (order % 3 === 0) ? 'idle' : 'work', roomId, personId: c.id,
          speed: 0.85 + ((order * 37) % 23) / 100,
        });
      });
    }
  }

  tick(dms) {
    if (this.reduced) return;
    this.time += dms / 1000;
    const t = this.time;
    for (const w of this.workerSprites) {
      const p = t * w.speed * Math.PI * 2;
      if (w.mode === 'work') {
        // Rhythmic lean and dip: a tool stroke without new art.
        const stroke = Math.sin(p * 0.75 + w.phase);
        w.sprite.rotation = stroke * 0.035;
        w.sprite.y = w.baseY + Math.max(0, stroke) * 1.6;
        w.sprite.scale.set(w.baseScale, w.baseScale * (1 - Math.max(0, stroke) * 0.012));
      } else {
        // Idle: slow breathing and weight shift.
        const b = Math.sin(p * 0.35 + w.phase);
        w.sprite.rotation = 0;
        w.sprite.x = w.baseX + Math.sin(p * 0.18 + w.phase) * 1.2;
        w.sprite.scale.set(w.baseScale, w.baseScale * (1 + b * 0.012));
      }
    }
  }

  // Smoke helper: canvas-space centre of a worker sprite drawn in a room (to click "through" it).
  spritePoint(roomId) {
    const w = this.workerSprites.find((x) => x.roomId === roomId);
    const t = this.tiles.get(roomId);
    if (!w || !t?.rect) return null;
    const b = w.sprite.getBounds();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2, personId: w.personId };
  }

  workerCount(roomId) {
    return this.workerSprites.filter((x) => x.roomId === roomId).length;
  }
}
