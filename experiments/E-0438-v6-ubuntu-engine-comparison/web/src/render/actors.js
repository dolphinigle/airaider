// A fighter: one Sprite whose texture swaps between pose frames.
// Scale comes from frame height (fixture height / frame height, same for every pose),
// so the 1280-wide attack frames keep the body size of the 640-wide ones.
// Facing is derived from the art: the attack frame's weapon side tells which way the
// source faces; the actor is flipped when that is away from its opponent.
import { Sprite } from 'pixi.js';

const POSES = ['idle', 'windup', 'attack', 'hurt'];

// Alpha bounds of a frame, read once at load from the decoded image.
function alphaBounds(texture) {
  const res = texture.source.resource;
  const w = texture.source.pixelWidth; const h = texture.source.pixelHeight;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(res, 0, 0);
  const d = ctx.getImageData(0, 0, w, h).data;
  let x0 = w; let x1 = 0; let y0 = h; let y1 = 0; let mass = 0; let mx = 0;
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (d[(y * w + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        mass++; mx += x;
      }
    }
  }
  return { x0, x1, y0, y1, massX: mass ? mx / mass : w / 2 };
}

export class Actor {
  constructor(id, cfg, textures, meta) {
    this.id = id;
    this.cfg = cfg; // {name, x, ground, height}
    this.tex = textures; // pose -> Texture
    this.meta = meta; // pose -> {size, grip?, tip?, head?}
    this.cellW = meta.idle.size[0];
    this.scale = cfg.height / meta.idle.size[1];
    this.bounds = {};
    for (const p of POSES) this.bounds[p] = alphaBounds(textures[p]);
    // Source facing: does the attack frame reach right of its body cell?
    this.sourceFacing = this.bounds.attack.massX > this.cellW / 2 ? 1 : -1;
    this.dir = 1;
    this.sprite = new Sprite(textures.idle);
    this.sprite.label = id;
    this.pose = 'idle';
    this.offsetX = 0;
    this.setPose('idle');
  }

  face(otherX) {
    const want = otherX >= this.cfg.x ? 1 : -1;
    this.dir = want;
    this.flipped = want !== this.sourceFacing;
    this.setPose(this.pose);
  }

  // Body origin inside the frame: the centre of the body cell (two-cell attacks keep
  // the body in the cell opposite the weapon side).
  originX(pose) {
    const w = this.meta[pose].size[0];
    if (w === this.cellW) return w / 2;
    return this.sourceFacing > 0 ? this.cellW / 2 : w - this.cellW / 2;
  }

  setPose(pose) {
    this.pose = pose;
    const [w, h] = this.meta[pose].size;
    const s = this.sprite;
    s.texture = this.tex[pose];
    s.anchor.set(this.originX(pose) / w, 1);
    s.scale.set(this.scale * (this.flipped ? -1 : 1), this.scale);
    s.position.set(this.cfg.x + this.offsetX, this.cfg.ground);
    void h;
  }

  place(offsetX) {
    this.offsetX = offsetX * this.dir; // positive = toward the opponent
    this.sprite.position.set(this.cfg.x + this.offsetX, this.cfg.ground);
  }

  // Frame pixel -> world (scene) coordinates for a pose at an offset.
  toWorld(pose, fx, fy, offsetX = this.offsetX) {
    const [, h] = this.meta[pose].size;
    const sx = this.flipped ? -1 : 1;
    return {
      x: this.cfg.x + offsetX + (fx - this.originX(pose)) * this.scale * sx,
      y: this.cfg.ground - (h - fy) * this.scale,
    };
  }

  // Weapon from per-frame metadata: {grip, tip} in world coords; either may be null.
  weapon(pose = this.pose, offsetX = this.offsetX) {
    const m = this.meta[pose];
    return {
      grip: m.grip ? this.toWorld(pose, m.grip[0], m.grip[1], offsetX) : null,
      tip: m.tip ? this.toWorld(pose, m.tip[0], m.tip[1], offsetX) : null,
    };
  }

  // Body centre from the idle frame's alpha bounds (stable target for hits).
  center(offsetX = this.offsetX) {
    const b = this.bounds.idle;
    const cx = this.cellW / 2; // body cell centre
    return this.toWorld('idle', cx, b.y0 + (b.y1 - b.y0) * 0.45, offsetX);
  }

  top(offsetX = this.offsetX) {
    return this.toWorld('idle', this.cellW / 2, this.bounds.idle.y0, offsetX);
  }

  halfWidth() { return ((this.bounds.idle.x1 - this.bounds.idle.x0) / 2) * this.scale; }
}

export { POSES };
