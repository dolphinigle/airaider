// D-1211, D-1215 (docs/design/unit-art.md sections 2-3): the GUI's art paths and stored scale for a regenerated set and a height edit,
// the stage's merc sheet, and the redraw client (web/redraw.ts) against a stubbed proxy: a finished job lands as artDrawn with the week,
// a failed one sends nothing. No network, no images.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import type { ArtSet, Choice, Merc, UnitLook } from '../src/engine/types';
import { artBase, frameClass, isV3, mercFace, mercImg, mercPlay, sheetCm, shownCm, spriteBase } from '../src/web/look';
import { mercSheetOf } from '../src/web/stage/assets';
import { Actor, CANVAS_PPC, type Sheet } from '../src/web/stage/actor';
import { canRedraw, redrawGame, startRedraw } from '../src/web/redraw';
import { pushToast } from '../src/web/kit';

vi.mock('../src/web/kit', async orig => ({ ...(await orig<typeof import('../src/web/kit')>()), pushToast: vi.fn() }));

const ART: ArtSet = { base: 'img/gen/m9-abc/u', drawnCm: 190, week: 2, checks: { ok: true, flags: [] }, costUsd: 0.06 };
const LOOK = { seed: 1, look: { look: 'a', clothes: 'b', gear: 'c', colours: [] }, sources: {}, spec: {} } as UnitLook;
const merc = (): Merc => newGame({ seed: 4 }).roster.mercs[0]!;

describe('D-1215: a regenerated set\'s paths', () => {
  it('every picture comes from the set\'s base; the frames and four faces are there; the canvas is v3', () => {
    const m = { ...merc(), artSet: ART };
    expect(artBase(m)).toBe('img/gen/m9-abc/u');
    expect(mercImg(m, 'splash')).toBe('img/gen/m9-abc/u-splash.webp');
    expect(mercFace(m, 'happy')).toBe('img/gen/m9-abc/u-face-happy.webp');
    expect(mercPlay(m, 'walk')!.src).toEqual(['img/gen/m9-abc/u-walk.webp', 'img/gen/m9-abc/u-walk-b.webp']);
    expect(isV3(m)).toBe(true);
    expect(frameClass('img/gen/m9-abc/u-idle-b.webp')).toBe('v3');
    expect(frameClass('img/gen/m9-abc/u-attack.webp')).toBe('v3 wide');
    expect(frameClass('img/gen/m9-abc/u-splash.webp')).toBe('');
  });
  it('a unit never regenerated keeps its shared sheet', () => {
    const m = merc();
    expect(artBase(m)).toMatch(/^img\/units\/(?:shared\/)?[a-z]+-(man|woman)\/[a-z0-9-]+$/);
    expect(mercImg(m, 'idle')).toBe(`${artBase(m)}-idle.webp`);
  });
});

describe('D-1103 point 1242: a splash-only set (a first draw)', () => {
  it('the splash and faces are its own; every sprite frame, its scale and the stage sheet are the ones it showed before; sprites can be drawn', () => {
    const m = merc(), own = { ...m, artSet: { ...ART, splashOnly: true as const }, look: { ...LOOK, spec: { poses: {} } } };
    expect(mercImg(own, 'splash')).toBe('img/gen/m9-abc/u-splash.webp');
    expect(mercImg(own, 'face')).toBe('img/gen/m9-abc/u-face.webp');
    expect(mercFace(own, 'shocked')).toBe('img/gen/m9-abc/u-face-shocked.webp');
    expect(spriteBase(own)).toBe(artBase(m));
    expect(mercImg(own, 'idle')).toBe(mercImg(m, 'idle'));
    expect(mercPlay(own, 'attack')).toEqual(mercPlay(m, 'attack'));
    expect([isV3(own), sheetCm(own), shownCm(own)]).toEqual([isV3(m), sheetCm(m), shownCm(m)]);
    expect(mercSheetOf(own)).toEqual(mercSheetOf(m));
    expect(canRedraw(own, 'sprites')).toBe(true);
    // a thrall (no shared look) falls back the same way, to the sheet by its art key
    const th = { ...m, thrall: true as const }, thOwn = { ...th, artSet: own.artSet };
    expect(mercImg(thOwn, 'walk')).toBe(mercImg(th, 'walk'));
    expect(mercImg(thOwn, 'splash')).toBe('img/gen/m9-abc/u-splash.webp');
    // once its own sprites are drawn (a set without the mark), every picture is its own
    expect(mercImg({ ...m, artSet: ART }, 'idle')).toBe('img/gen/m9-abc/u-idle.webp');
  });
});

describe('D-1211: the shown height', () => {
  it('a unit shows at its own height; its art scales from the height it is drawn at', () => {
    const m = merc(), own = { ...m, artSet: ART };
    expect(shownCm(m)).toBe(m.heightCm);
    expect(sheetCm(own)).toBe(190);
    const old = { ...m }; delete old.heightCm;
    expect(shownCm(old)).toBe(sheetCm(old)); // an old save without a height looks as before
  });
  it('a height edit changes the shown height and the stage sheet at once (same pictures, new cm)', () => {
    let s = newGame({ seed: 4 });
    const id = s.roster.mercs[0]!.id, before = mercSheetOf(s.roster.mercs[0]!)!;
    s = step(s, { t: 'edit', merc: id, field: 'height', value: String((s.roster.mercs[0]!.heightCm ?? 170) + 6) }).state;
    const m = s.roster.mercs[0]!, after = mercSheetOf(m)!;
    expect(after.base).toBe(before.base);
    expect(after.cm).toBe(m.heightCm);
    expect(after.cm).not.toBe(before.cm);
  });
});

describe('D-1215: a regenerated set on the stage', () => {
  // the 2026-12-02 live run: a 182 cm halberdier whose idle box (502 px) runs from the halberd tip to the feet; on the box he stood 17% short
  const sheet = (ref: ReturnType<typeof mercSheetOf>): Sheet => ({ ...ref!, read: { frames: { idle: { role: 'idle', size: [640, 512], box: [207, 0, 457, 502], items: [], sources: [], points: { ground: [339, 501.8] } } }, arcs: {} }, img: {}, material: 'flesh', body: '#fff', fallback: false } as unknown as Sheet);
  it('stands at the scale its height read set, not at its idle box (a weapon held up is not height)', () => {
    const m = { ...merc(), heightCm: 182, artSet: { ...ART, drawnCm: 182 } }, ref = mercSheetOf(m)!;
    expect(ref).toMatchObject({ cm: 182, drawnCm: 182 });
    const a = new Actor({} as never, m.id, sheet(ref), 0, 1, 0.85);
    expect(182 * CANVAS_PPC * a.k).toBeCloseTo(182 * 0.85, 6); // 182 cm of the canvas is 182 cm on the stage
    const taller = new Actor({} as never, m.id, sheet(mercSheetOf({ ...m, heightCm: 190 })), 0, 1, 0.85);
    expect(taller.k / a.k).toBeCloseTo(190 / 182, 9); // a height edit rescales from the drawn height
  });
  it('a shared sheet still maps its idle box to its height', () => {
    const ref = mercSheetOf(merc())!;
    expect(ref.drawnCm).toBeUndefined();
    expect(new Actor({} as never, 'x', sheet(ref), 0, 1, 0.85).figH()).toBeCloseTo(ref.cm * 0.85, 6);
  });
});

describe('D-1215: the redraw client', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); vi.mocked(pushToast).mockClear(); });
  const toasts = (): string[] => vi.mocked(pushToast).mock.calls.map(c => c[0].text ?? '');
  const reply = (body: unknown, ok = true) => Promise.resolve({ ok, status: ok ? 200 : 503, json: () => Promise.resolve(body) });

  it('posts the merc\'s facts, polls the job and sends artDrawn with the week it finished in', async () => {
    vi.useFakeTimers();
    const calls: string[] = [], sent: Choice[] = [];
    let polls = 0;
    vi.stubGlobal('fetch', (url: string, init?: { body?: string }) => {
      calls.push(url);
      if (url.endsWith('/art/start')) { expect(JSON.parse(init!.body!)).toMatchObject({ input: { id: m.id }, part: 'look' }); expect(JSON.parse(init!.body!).current).toBeUndefined(); return reply({ job: 'j1' }); }
      return reply(polls++ ? { step: 11, of: 11, label: 'Done', done: true, result: { look: LOOK, art: { ...ART, week: 0 } } } : { step: 3, of: 11, label: 'Drawing splash and faces', done: false });
    });
    const s = newGame({ seed: 4 }), m = s.roster.mercs[0]!;
    await startRedraw(m, 5, c => sent.push(c));
    expect(sent).toEqual([]);
    await vi.advanceTimersByTimeAsync(1600);
    expect(calls.filter(u => u.includes('/art/job?id=j1'))).toHaveLength(2);
    expect(sent).toHaveLength(1);
    const cmd = sent[0]!.cmd as Extract<Choice['cmd'], { t: 'artDrawn' }>;
    expect(cmd).toMatchObject({ t: 'artDrawn', merc: m.id, art: { base: ART.base, week: 5 } });
    // the engine takes it as new art waiting, and lists Keep new / Keep old on the card
    let g = step(step(s, { t: 'open', screen: 'roster' }).state, { t: 'open', screen: 'merc', id: m.id }).state; // the week opens on the hold (D-1199): the card through the roster
    g = step(g, cmd).state;
    expect(choices(g).filter(c => c.cmd.t === 'artKeep').map(c => c.label.replace(/: .*/, ''))).toEqual(['Keep new art', 'Keep old art']); // point 919: the label names the unit
  });
  it('a failed job stores nothing and says why in a toast', async () => {
    const sent: Choice[] = [], m = newGame({ seed: 4 }).roster.mercs[1]!;
    vi.stubGlobal('fetch', (url: string) => (url.endsWith('/art/start') ? reply({ job: 'j2' }) : reply({ step: 4, of: 11, label: 'x', done: true, error: 'The image call failed' })));
    await startRedraw(m, 1, c => sent.push(c));
    expect(sent).toEqual([]);
    expect(toasts()).toEqual([`${m.name}'s redraw failed: The image call failed`]);
  });
  it('a redraw that finishes after another game opened is not kept (merc ids repeat across games)', async () => {
    const sent: Choice[] = [], m = newGame({ seed: 4 }).roster.mercs[0]!;
    vi.stubGlobal('fetch', (url: string) => (url.endsWith('/art/start') ? reply({ job: 'j3' }) : reply({ step: 11, of: 11, label: 'Done', done: true, result: { look: LOOK, art: ART } })));
    redrawGame(4);
    const run = startRedraw(m, 1, c => sent.push(c));
    redrawGame(9);
    await run;
    redrawGame(null);
    expect(sent).toEqual([]);
    expect(toasts()[0]).toMatch(/another game is open now/);
  });
  it('D-1103 point 915: poses and sprites on the merc\'s own look, or the shared set it shows (point 923); both parts send the kept art and look', async () => {
    const bodies: Record<string, unknown>[] = [], m = newGame({ seed: 4 }).roster.mercs[0]!;
    vi.stubGlobal('fetch', (url: string, init?: { body?: string }) => { if (init?.body) bodies.push(JSON.parse(init.body)); return reply({ error: 'stop here' }, false); });
    expect(canRedraw(m, 'look')).toBe(true);
    expect(canRedraw(m, 'sprites')).toBe(true); // the shared set's look
    await startRedraw(m, 1, () => {}, 'sprites');
    expect(bodies[0]).toMatchObject({ part: 'sprites', set: artBase(m) });
    expect(bodies[0]!.current).toBeUndefined();
    expect(canRedraw({ ...m, traits: m.traits.filter(t => t.kind !== 'race') }, 'sprites')).toBe(false); // no art key: nothing to pose
    bodies.length = 0;
    const own = { ...m, artSet: ART, look: { ...LOOK, spec: { poses: {} } } };
    expect(canRedraw(own, 'sprites')).toBe(true);
    await startRedraw(own, 1, () => {}, 'sprites');
    await startRedraw(own, 1, () => {}, 'look');
    expect(bodies.map(b => b.part)).toEqual(['sprites', 'look']);
    for (const b of bodies) expect(b.current).toEqual({ art: ART, look: own.look });
  });
  it('a proxy that cannot draw art stores nothing', async () => {
    const sent: Choice[] = [];
    vi.stubGlobal('fetch', () => reply({ error: 'no key' }, false));
    await startRedraw(newGame({ seed: 4 }).roster.mercs[2]!, 1, c => sent.push(c));
    expect(sent).toEqual([]);
    expect(toasts()[0]).toMatch(/redraw failed: no key$/);
  });
});
