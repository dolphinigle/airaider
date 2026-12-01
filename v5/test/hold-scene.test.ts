// The hold's painted scene (web/hold/scene.ts, D-1203, D-1204, D-1205, D-1207): pure layout checks on a small hold over three floors.
import { describe, expect, it } from 'vitest';
import { T5_NODE, newGame, type GameState } from '../src/engine';
import { decorSpot, sceneOf, type Item, type SceneOpts } from '../src/web/hold/scene';
import { artTier } from '../src/web/hold/art';
import { RH, RW, STAIR_DEFAULT, cellAt, colX, floorLine, rowTop, walkLine } from '../src/web/hold/geom';
import { moveWhy } from '../src/engine';

/** Ground: Dormitory t1, Work Yard t3, three open lots; floor 1: the War Room (t2) over the Work Yard and a foundation; floor -1: two
 *  dug rooms; a stair up from the ground at 1.5 and from -1 at 0.5; a Trophy cup on the first floor. */
function hold(): GameState {
  const s = newGame({ seed: 7 });
  s.base.hold.slots = { '0,0': 'Dormitory', '1,0': 'Work Yard', '2,0': '', '3,0': '', '4,0': '', '1,1': 'War Room', '2,1': '', '0,-1': '', '1,-1': '' };
  s.base.hold.stairs = { '0': 1.5, '-1': 0.5 };
  s.base.hold.decor = [{ n: 1, floor: 1, x: 2.2 }];
  s.base.buildings['Work Yard']!.tier = 3; s.base.buildings['War Room']!.tier = 2;
  return s;
}
const O: SceneOpts = { art: 'painted', fg: 'full', layer: 'rooms', season: 4, biome: 'forest' };
const scene = (o: Partial<SceneOpts> = {}) => sceneOf(hold(), { ...O, ...o });
const one = (items: Item[], key: string): Item => { const x = items.find(i => i.key === key); expect(x, key).toBeTruthy(); return x!; };

describe('the hold scene', () => {
  it('a corridor segment tops 48 over the floor line and is 60 high (12 hangs below)', () => {
    const { frame, items } = scene(), c = one(items, 'corr:1,0');
    expect(c.rect.y).toBe(floorLine(frame, 0) - 48);
    expect(c.rect.h).toBe(60);
    expect(c.src).toBe('img/hold/parts/corridor-above-t3.webp');
    expect(one(items, 'corr:0,-1').src).toBe('img/hold/parts/corridor-below-t1.webp');
  });

  it('pillars: every seam plus both ends of each floor, each in the higher tier of its two sides', () => {
    const { items } = scene(), on = (fl: number) => items.filter(i => i.cls === 'pillar' && i.key.endsWith(`,${fl}`));
    expect(on(0)).toHaveLength(4 + 2); // 5 columns: 4 seams
    expect(on(1)).toHaveLength(1 + 2);
    expect(on(-1)).toHaveLength(1 + 2);
    expect(one(items, 'pillar:0,0').tier).toBe(1);
    expect(one(items, 'pillar:1,0').tier).toBe(3); // Dormitory t1 | Work Yard t3
    expect(one(items, 'pillar:2,0').tier).toBe(3); // Work Yard t3 | open lot t1
    expect(one(items, 'pillar:2,1').tier).toBe(2);
  });

  it('a floor with a gap: the walkway bridges it, but no pillar stands with air both sides', () => {
    const s = hold();
    s.base.hold.slots['4,1'] = ''; // floor 1: columns 1, 2 and 4 (air at 3)
    const { items } = sceneOf(s, O), keys = items.filter(i => i.cls === 'pillar' && i.key.endsWith(',1')).map(i => i.key).sort();
    expect(keys).toEqual(['pillar:1,1', 'pillar:2,1', 'pillar:3,1', 'pillar:4,1', 'pillar:5,1']);
    expect(items.filter(i => i.cls === 'corr' && i.key.endsWith(',1'))).toHaveLength(4);
    delete s.base.hold.slots['2,1']; // columns 1 and 4: air at 2 and 3
    const gap = sceneOf(s, O).items.filter(i => i.cls === 'pillar' && i.key.endsWith(',1')).map(i => i.key).sort();
    expect(gap).toEqual(['pillar:1,1', 'pillar:2,1', 'pillar:4,1', 'pillar:5,1']); // none at 3, between two air columns
  });

  it('a roof over a built room with air above, none over an open foundation or under another room; a corner pier at each run end', () => {
    const { items } = scene(), roofs = items.filter(i => i.cls === 'roof').map(i => i.key);
    expect(roofs.sort()).toEqual(['roof:0,0', 'roof:1,1']); // the Work Yard has the War Room above; the lots and the foundation none
    for (const k of ['end:roof:l:0,0', 'end:roof:r:0,0', 'end:roof:l:1,1', 'end:roof:r:1,1']) one(items, k);
    expect(one(items, 'end:roof:r:1,1').flip).toBe(true);
    expect(one(items, 'end:roof:l:1,1').flip).toBe(false);
    expect(items.filter(i => i.cls === 'snow')).toHaveLength(2); // winter: snow on each roof segment
    expect(scene({ season: 2 }).items.filter(i => i.cls === 'snow')).toHaveLength(0);
  });

  it('walkway ends by the floor: upper above the ground, ground, below ground; at both ends, the right one mirrored', () => {
    const { frame, items } = scene();
    const l = one(items, 'end:upper:l:1'), r = one(items, 'end:upper:r:1');
    expect([l.rect.x, r.rect.x, r.flip]).toEqual([colX(1), colX(3), true]);
    expect(l.src).toBe('img/hold/parts/edge-upper-t2.webp');
    expect(one(items, 'end:ground:l:0').rect.y).toBe(floorLine(frame, 0) - 48 - 7);
    expect(one(items, 'end:below:r:-1').src).toBe('img/hold/parts/edge-below-t1.webp');
  });

  it('the dirt walk runs from the stage edges to the ground floor ends', () => {
    const { frame, items } = scene(), l = one(items, 'dirt:l'), r = one(items, 'dirt:r');
    expect([l.rect.x, l.rect.x + l.rect.w]).toEqual([0, colX(0)]);
    expect([r.rect.x, r.rect.x + r.rect.w]).toEqual([colX(5), frame.w]);
    expect(l.rect.y).toBe(floorLine(frame, 0) - 48);
  });

  it('a stair stands with its bottom step on the lower walking line and its top tread on the upper one', () => {
    const a = { top: 0.1, bot: 0.9, w: 400, h: 600 };
    for (const anchors of [undefined, { 'parts/stairs-above-t3': a }]) {
      const { frame, items } = scene({ anchors }), st = one(items, 'stair:0'), A = anchors ? a : STAIR_DEFAULT;
      expect(st.src).toBe('img/hold/parts/stairs-above-t3.webp'); // the Work Yard's tier at x 1.5
      expect(st.rect.y + A.bot * st.rect.h).toBeCloseTo(walkLine(frame, 0));
      expect(st.rect.y + A.top * st.rect.h).toBeCloseTo(walkLine(frame, 1));
      expect(st.rect.x + st.rect.w / 2).toBeCloseTo(colX(1.5));
    }
    expect(one(scene().items, 'stair:-1').src).toBe('img/hold/parts/stairs-below-t1.webp');
  });

  it('a decoration stands 16 over its floor line', () => {
    const { frame, items } = scene(), d = one(items, 'decor:0');
    expect(d.rect.y + d.rect.h).toBe(floorLine(frame, 1) - 16);
    expect([d.rect.x, d.name]).toEqual([colX(2.2), 'Trophy cup']);
  });

  it('chibi keeps the cells and flat corridor strips and drops the stairs, decorations and scenery', () => {
    const { items } = scene({ art: 'chibi' });
    expect(items.filter(i => /stair|decor|pano|pillar|roof|cap|dirt|snow/.test(i.cls))).toEqual([]);
    expect(items.filter(i => i.cls.startsWith('corr flat'))).toHaveLength(3);
    expect(one(items, 'room:1,0').src).toBe('img/hold/chibi/workyard-t3.webp');
  });

  it('the foreground levels: [stairs, decorations] full 1/1, faded stairs .2/1, faded .3/.3, hidden 0/0; Build shows both solid', () => {
    const op = (o: Partial<SceneOpts>) => { const { items } = scene(o); return [one(items, 'stair:0').opacity, one(items, 'decor:0').opacity]; };
    expect(op({ fg: 'full' })).toEqual([1, 1]);
    expect(op({ fg: 'stairs' })).toEqual([0.2, 1]);
    expect(op({ fg: 'faded' })).toEqual([0.3, 0.3]);
    expect(op({ fg: 'hidden' })).toEqual([0, 0]);
    expect(op({ fg: 'hidden', layer: 'build' })).toEqual([1, 1]);
  });

  it('rooms: the art tier and place, an open slot by its place, the old picture as fallback; the tier override paints every room', () => {
    const { items } = scene();
    expect(one(items, 'room:1,1')).toMatchObject({ src: 'img/hold/rooms/warroom-above-t2.webp', fb: 'img/buildings/warroom-t2.jpg', name: 'War Room' });
    expect(one(items, 'open:0,-1').src).toBe('img/hold/open/open-below.webp');
    expect(one(items, 'open:2,1').src).toBe('img/hold/open/open-above.webp');
    expect(one(scene({ tier: 6 }).items, 'room:0,0')).toMatchObject({ src: 'img/hold/rooms/dormitory-above-t6.webp', fb: 'img/buildings/dormitory-t4.jpg' });
    expect(one(items, 'pano')).toMatchObject({ src: 'img/hold/pano/forest-s4.webp', fb: 'img/hold/pano/plains-s4.webp' });
  });

  it('a building with no slot (a hand-made state) is drawn in the first open slot it may take', () => {
    const s = hold();
    s.base.buildings.Inn = { ...s.base.buildings['War Room']!, name: 'Inn' };
    expect(one(sceneOf(s, O).items, 'room:2,0').name).toBe('Inn');
  });

  it('Build mode: the world takes in the floors a slot can be opened on (floor 2 over the foundation, floor -2 under the dug rooms)', () => {
    expect(scene().frame).toMatchObject({ top: 1, bot: -1 });
    const { frame } = scene({ layer: 'build' });
    expect(frame).toMatchObject({ top: 2, bot: -2 });
  });

  it('Build mode: the cell under a world point, none off the columns or the floors', () => {
    const { frame: f } = scene();
    expect(cellAt(f, colX(1) + 10, rowTop(f, 1) + 5)).toEqual({ col: 1, floor: 1 });
    expect(cellAt(f, colX(4) + RW - 1, rowTop(f, -1) + RH - 1)).toEqual({ col: 4, floor: -1 });
    expect(cellAt(f, colX(0) - 1, rowTop(f, 0) + 5)).toBeNull(); // the dirt walk's column
    expect(cellAt(f, colX(5) + 1, rowTop(f, 0) + 5)).toBeNull();
    expect(cellAt(f, colX(2), rowTop(f, 1) - 5)).toBeNull(); // the sky band over the top floor
  });

  it('Build mode: a dragged decoration lands on the nearest walkway, held on it; the ground runs on over the dirt walk', () => {
    const s = hold(), { frame: f } = sceneOf(s, O);
    expect(decorSpot(s, f, colX(2.5), floorLine(f, 1) - 16 + 30)).toEqual({ floor: 1, x: 2.5 });
    expect(decorSpot(s, f, colX(4.5), floorLine(f, 1) - 40)).toEqual({ floor: 1, x: 3 }); // floor 1 runs over columns 1-2: its right end
    expect(decorSpot(s, f, colX(-0.6), floorLine(f, 0) - 10)).toEqual({ floor: 0, x: -0.6 }); // the dirt walk left of the hold
    expect(decorSpot(s, f, colX(0.25), floorLine(f, -1) + 100)).toEqual({ floor: -1, x: 0.25 });
  });

  it('Build mode: a drag reads the move rule the engine applies (open slot, swap, placement both ways)', () => {
    const s = hold();
    expect(moveWhy(s, '0,0', '2,0')).toBe('');
    expect(moveWhy(s, '0,0', '1,0')).toBe('');
    expect(moveWhy(s, '0,0', '3,1')).toBe('That slot is not open yet');
    s.base.hold.slots['0,-1'] = 'Mine';
    expect(moveWhy(s, '0,-1', '2,0')).toBe('Mine: goes below ground only');
    expect(moveWhy(s, '1,0', '0,-1')).toBe('Mine: goes below ground only'); // the swap would bring the Mine up
  });

  it('the art tier is the engine tier, plus one once the T5 upgrade is bought', () => {
    expect(artTier({ tier: 4, nodes: { [T5_NODE]: 1 } })).toBe(5);
    expect(artTier({ tier: 4, nodes: {} })).toBe(4);
    expect(artTier({ tier: 2, nodes: { 'up:x': 1 } })).toBe(2);
  });
});
