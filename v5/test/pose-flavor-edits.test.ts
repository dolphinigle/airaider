// D-1103 point 1258 (the designer: "make pose generation work like splash: thers an "pose only" button and you can edit the poses"):
// every sprite pose line is an edit, Pose only (`regen <unit> poseonly`) writes them with no image, Redraw sprites only (`regen <unit>
// sheet`) draws the sheet from them with no writer. Point 1259 (the designer: "also make everything flavor about merc and thralls
// editalbe. in particular speech samples"): the speech samples, way of speaking, persona, voice, greeting and lines, stored as typed.
// No OpenAI or image call: the fetch and cut.py are stubbed.
import { EventEmitter } from 'node:events';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PassThrough } from 'node:stream';
import { afterAll, describe, expect, it } from 'vitest';
import { newGame, step } from '../src/engine';
import { newMerc, voiceSetOf } from '../src/engine/roster';
import { seedRng } from '../src/engine/rng';
import { barkOf, greetingOf, mercCardLine } from '../src/engine/quest/dialogue';
import type { ArtSet, EditField, GameState, LookEdits, PoseKey, UnitLook } from '../src/engine/types';
import type { Fetch } from '../src/ai/images';
import { artInput } from '../src/unitart/input';
import { LOOK_ROWS, POSE_ROWS, applyLookEdits, poseText } from '../src/unitart/edits';
import { sheetPrompt } from '../src/unitart/prompts';
import type { ArtSpec } from '../src/unitart/build';
import { regenerate, SPLASH_FILES, STEP_LABELS, withEdits, type RegenOpts } from '../server/unitart';
import { editCmd, regenCmd, type ArtTools } from '../src/cli/unitart';
import { renderScreen, textChoices } from '../src/cli/screen';

const SPEC: ArtSpec = {
  _sheet: { body: 'athletic', bulge: 'none', body_hair: 'no', look_family: 'duelist: road-worn' },
  name: 'Road-worn duelist', race: 'elf', gender: 'woman', skill: 'Fencing', furry: false,
  body: 'a lean athletic build, pale skin', face: 'a narrow elven face, pale skin, green eyes, long silver hair', details: 'a thin scar across the chin',
  clothes: 'a red sash coat over a white shirt, dark breeches, tall boots', gear: 'a curved sabre at the hip', colors: [['oxblood', '#6a1b1b'], ['brass', '#b5a642'], ['ash grey', '#8a8a8a']],
  persona: 'knight', personality: 'brave, proud; road-worn', expression: 'a cool, measuring look', height_cm: 176,
  faces: { neutral: 'a cool resting face', happy: 'a sly smile' },
  poses: { splash: 'standing tall on planted feet, the sabre drawn and lowered', idle: 'idle line', attack: 'attack line', hurt: 'hurt line', victory: 'victory line', serious: 'serious line', leisure: 'leisure line',
    rest: { pose: 'rest line', a: 'rest a line', b: 'rest b line' }, work: { trade: 'Smithing', pose: 'work line', a: 'work a line', b: 'work b line' } },
  _kit: [],
};
const LOOK: UnitLook = { seed: 1, look: { look: 'duelist: road-worn', clothes: SPEC.clothes, gear: SPEC.gear, colours: [{ name: 'oxblood', hex: '#6a1b1b', source: 'own' }] }, sources: {}, spec: SPEC as unknown as Record<string, unknown> };
const ART: ArtSet = { base: 'img/gen/m1-abc/u', drawnCm: 176, week: 0, checks: { ok: true, flags: [] }, costUsd: 0.02 };
/** The player's pose lines, one a field. */
const NEW = Object.fromEntries(POSE_ROWS.map(r => [r.key, `a new ${r.label.toLowerCase()} pose, one hand raised`])) as Record<PoseKey, string>;

const tmp: string[] = [];
afterAll(() => { for (const d of tmp) rmSync(d, { recursive: true, force: true }); });

describe('D-1103 point 1258: every sprite pose line is an edit', () => {
  it('the pose rows cover every pose the sheet reads (all but the splash), read back from a spec', () => {
    expect(POSE_ROWS.map(r => r.slot).filter((x, i, a) => a.indexOf(x) === i).sort()).toEqual(['attack', 'hurt', 'idle', 'leisure', 'rest', 'serious', 'victory', 'walk', 'windup', 'work']); // walk: D-1103 point 1371
    expect(poseText(SPEC)).toEqual({ poseIdle: 'idle line', poseLeisure: 'leisure line', poseRest: 'rest line', poseRestA: 'rest a line', poseRestB: 'rest b line',
      poseSerious: 'serious line', poseHurt: 'hurt line', poseVictory: 'victory line', poseWork: 'work line', poseWorkA: 'work a line', poseWorkB: 'work b line', poseAttack: 'attack line' });
    expect(applyLookEdits(SPEC, {})).toBe(SPEC);
  });

  it('each field: edit → the unit\'s look edits → the art input → the sheet prompt; empty undoes one; the splash pose stays', () => {
    let s: GameState = newGame({ seed: 3 });
    const id = s.roster.mercs[0]!.id;
    for (const r of POSE_ROWS) s = step(s, { t: 'edit', merc: id, field: r.field, value: NEW[r.key] }).state;
    expect(s.roster.mercs[0]!.lookEdits).toEqual(NEW);
    const sp = withEdits(LOOK, artInput(s.roster.mercs[0]!).edits).spec as unknown as ArtSpec, before = sheetPrompt(SPEC), p = sheetPrompt(sp);
    for (const r of POSE_ROWS) { expect(p, r.key).toContain(NEW[r.key]); expect(before, r.key).not.toContain(NEW[r.key]); }
    expect(sp.poses.splash).toBe(SPEC.poses.splash);
    expect(sp.poses.work.trade).toBe('Smithing');
    s = step(s, { t: 'edit', merc: id, field: 'poseIdle', value: '' }).state;
    expect(s.roster.mercs[0]!.lookEdits?.poseIdle).toBeUndefined();
    expect(sheetPrompt(withEdits(LOOK, s.roster.mercs[0]!.lookEdits).spec as unknown as ArtSpec)).toContain('idle line');
  });

  it('a Pose only write replaces the pose lines and keeps the look edits; a Look only write keeps the pose edits', () => {
    let s: GameState = newGame({ seed: 3 });
    const id = s.roster.mercs[0]!.id;
    s = step(s, { t: 'edit', merc: id, field: 'lookClothes', value: 'a blue coat' }).state;
    s = step(s, { t: 'edit', merc: id, field: 'poseHurt', value: 'old hurt' }).state;
    s = step(s, { t: 'lookWritten', merc: id, edits: { poseIdle: 'written idle', poseAttack: 'written attack' } }).state;
    expect(s.roster.mercs[0]!.lookEdits).toEqual({ clothes: 'a blue coat', poseIdle: 'written idle', poseAttack: 'written attack' });
    s = step(s, { t: 'lookWritten', merc: id, edits: { clothes: 'a red coat', body: 'tall' } }).state;
    expect(s.roster.mercs[0]!.lookEdits).toEqual({ clothes: 'a red coat', body: 'tall', poseIdle: 'written idle', poseAttack: 'written attack' });
  });

  it('the text UI card lists every pose line with its field; `regen poseonly` lands them as edits; `regen sheet` sends them', async () => {
    let s: GameState = newGame({ seed: 3 });
    const m = s.roster.mercs[0]!;
    m.artSet = ART; m.look = LOOK;
    const lines: string[] = [];
    s = editCmd(s, ['m1', 'poseRestB', 'lying', 'on', 'one', 'side'], l => lines.push(l));
    const text = lines.join('\n');
    expect(text).toContain('  Pose Rest B: lying on one side (edited: the next sprites redraw draws it)');
    expect(text).toContain('  Pose Idle: idle line');
    expect(text).toContain(POSE_ROWS.map(r => r.field).join('|'));
    expect(text).toContain('`regen m1 poseonly`');
    expect(text).toContain('`regen m1 sheet`');
    const opts: RegenOpts[] = [], inputs: unknown[] = [], out: string[] = [];
    const tools = async (): Promise<ArtTools> => ({ key: 'sk-test', missing: [], regenerate: async (i, o) => {
      opts.push(o); inputs.push(i);
      return o.part === 'poseonly' ? { look: LOOK, edits: { poseIdle: 'written idle' }, run: '/tmp/gen/m1-x', part: 'poseonly' }
        : { look: LOOK, art: { ...ART, base: 'img/gen/m1-y/u' }, run: '/tmp/gen/m1-y', part: 'sheet' };
    } });
    s = await regenCmd(s, ['m1', 'poseonly'], l => out.push(l), tools);
    expect(opts[0]).toMatchObject({ part: 'poseonly', current: { art: ART, look: LOOK } });
    expect(s.roster.mercs[0]!.lookEdits).toEqual({ poseIdle: 'written idle' }); // a write replaces the pose lines
    expect(s.roster.mercs[0]!.artNew).toBeUndefined();
    expect(out.join('\n')).toContain('`regen m1 sheet`');
    s = await regenCmd(s, ['m1', 'sheet'], l => out.push(l), tools);
    expect(opts[1]!.part).toBe('sheet');
    expect((inputs[1] as { edits?: LookEdits }).edits).toEqual({ poseIdle: 'written idle' });
    expect(s.roster.mercs[0]!.artNew?.art.base).toBe('img/gen/m1-y/u');
    // a unit with no drawn look to pose (a thrall with no art of its own): refused before any call
    const t: GameState = newGame({ seed: 3 }), refused: string[] = [];
    t.roster.thralls.push(newMerc(t, { rng: seedRng(99), id: 'm901', thrall: true }));
    await regenCmd(t, ['th1', 'sheet'], l => refused.push(l), async () => { throw new Error('no call'); });
    expect(refused.join('\n')).toMatch(/no drawn look to pose yet/);
  });
});

describe('D-1103 point 1258: the two pose parts on the server (stubbed fetch and cut)', () => {
  const reply = (j: unknown) => new Response(JSON.stringify(j), { status: 200, headers: { 'content-type': 'application/json' } });
  const usage = { input_tokens: 10, output_tokens: 10 };
  const answer = { poses: Object.fromEntries(['idle', 'windup', 'attack', 'hurt', 'victory', 'serious', 'leisure', 'rest', 'work'].map(k => [k, k === 'rest' || k === 'work' ? { line: `writer ${k}`, a: `writer ${k} a`, b: `writer ${k} b` } : { line: `writer ${k}` }])) };
  const stub = () => {
    const asked: { url: string; body: unknown }[] = [];
    const f = (async (url: string | URL | Request, init?: RequestInit) => {
      const u = String(url); asked.push({ url: u, body: init?.body });
      if (u.endsWith('/chat/completions')) return reply({ choices: [{ message: { content: JSON.stringify(answer) } }], usage: { prompt_tokens: 100, completion_tokens: 100 } });
      return reply({ data: [{ b64_json: Buffer.from('sheet').toString('base64') }], usage });
    }) as Fetch;
    return { f, asked };
  };
  const spawn = ((_cmd: string, _args: string[], o: { cwd: string }) => {
    const child = Object.assign(new EventEmitter(), { stdout: new PassThrough(), stderr: new PassThrough() });
    setTimeout(() => { writeFileSync(join(o.cwd, 'report.json'), JSON.stringify({ checks: { ok: true, flags: [] } })); child.emit('close', 0); }, 5);
    return child;
  }) as never;
  const input = { id: 'm7', name: 'Testa', race: 'elf', gender: 'woman', background: 'Sellsword', weapon: 'sabre', styles: ['Fencing'], battle: ['Melee'],
    traits: ['Brave'], personality: ['Brave'], archetypes: ['knight'], persona: 'knight', bio: 'A sellsword.', workSkills: ['Smithing'], body: 'athletic', heightCm: 176, job: 'Smithing' };

  it('poseonly: one writer call, no image, the pose lines as edits; sheet: no writer, the sheet from the kept splash and the edited poses', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'unitart-pose-')); tmp.push(dir);
    const old = join(dir, 'm7-old'); mkdirSync(old);
    for (const x of SPLASH_FILES) writeFileSync(join(old, x), `old ${x}`);
    const current = { art: { ...ART, base: 'img/gen/m7-old/u' }, look: LOOK };
    const one = stub(), steps: string[] = [];
    const w = await regenerate(input, { key: 'sk-test', dir, fetch: one.f, seed: 5, part: 'poseonly', current, onStep: (_n, _of, l) => steps.push(l), spawn });
    expect(one.asked.map(a => a.url.split('/').pop())).toEqual(['completions']);
    expect(steps).toEqual(STEP_LABELS.poseonly);
    expect(w.art).toBeUndefined();
    expect(w.edits).toEqual(poseText(w.look.spec));
    expect(Object.keys(w.edits!).length).toBeGreaterThanOrEqual(12); // every sheet pose (the spec check's fallbacks stand in for a too-short line)
    expect(w.edits!.poseIdle).not.toBe(SPEC.poses.idle);
    for (const r of LOOK_ROWS) expect(w.edits?.[r.key], r.key).toBeUndefined(); // the look lines are not touched
    // the player edits one; Redraw sprites only draws them all, the edit as typed
    const edits = { ...w.edits, poseHurt: 'doubled over, one knee down, a hand on the ribs' };
    const two = stub(), steps2: string[] = [];
    const r = await regenerate({ ...input, edits }, { key: 'sk-test', dir, fetch: two.f, seed: 6, part: 'sheet', current, onStep: (_n, _of, l) => steps2.push(l), spawn });
    expect(two.asked.map(a => a.url.split('/').pop())).toEqual(['edits']); // no writer call
    expect(steps2[1]).toBe('Reading the poses');
    const fd = two.asked[0]!.body as FormData;
    expect(fd.get('background')).toBe('opaque'); // D-1245: every sprite sheet on magenta
    const prompt = String(fd.get('prompt'));
    for (const k of Object.keys(edits) as PoseKey[]) expect(prompt, k).toContain(edits[k]);
    const run = join(dir, r.run.split('/').pop()!);
    for (const x of SPLASH_FILES) expect(readFileSync(join(run, x), 'utf8')).toBe(`old ${x}`); // the splash and faces stay
    expect(readFileSync(join(run, 'sheet.png'), 'utf8')).toBe('sheet');
    expect((r.look.spec as unknown as ArtSpec).poses.splash).toBe(SPEC.poses.splash);
    expect(poseText(r.look.spec)).toMatchObject({ poseHurt: edits.poseHurt });
    expect(r.art!.splashOnly).toBeUndefined();
    // no kept look: refused before any call
    const none = stub();
    await expect(regenerate(input, { key: 'sk-test', dir, fetch: none.f, part: 'sheet' })).rejects.toThrow(/^Redraw the look and splash first/);
    await expect(regenerate(input, { key: 'sk-test', dir, fetch: none.f, part: 'poseonly' })).rejects.toThrow(/^Redraw the look and splash first/);
    expect(none.asked).toEqual([]);
  });
});

describe('D-1103 point 1259: every flavor line is an edit, stored as typed', () => {
  const card = (s: GameState): string => renderScreen(s, textChoices(s));
  it('speech samples: one a line (or " | "), at most 4 of 200 letters; the card line and the AI read them; empty: the stock line', () => {
    let s: GameState = newGame({ seed: 4 });
    const m = s.roster.mercs[1]!, id = m.id;
    s = step(s, { t: 'edit', merc: id, field: 'speechExamples', value: 'Soup again?\nFine. I\'ll go.' }).state;
    expect(s.roster.mercs[1]!.speechExamples).toEqual(['Soup again?', 'Fine. I\'ll go.']);
    expect(mercCardLine(s, s.roster.mercs[1]!)).toBe('Soup again?');
    s = step(s, { t: 'edit', merc: id, field: 'speechExamples', value: 'One. | Two. | Three.' }).state;
    expect(s.roster.mercs[1]!.speechExamples).toEqual(['One.', 'Two.', 'Three.']);
    expect(step(s, { t: 'edit', merc: id, field: 'speechExamples', value: 'a|b|c|d|e' }).events.some(e => e.t === 'error')).toBe(true);
    expect(step(s, { t: 'edit', merc: id, field: 'speechExamples', value: 'x'.repeat(201) }).events.some(e => e.t === 'error')).toBe(true);
    s = step(s, { t: 'edit', merc: id, field: 'speechExamples', value: '' }).state;
    expect(s.roster.mercs[1]!.speechExamples).toBeUndefined();
    expect(mercCardLine(s, s.roster.mercs[1]!)).toBeTruthy(); // the stock line
  });

  it('way of speaking, persona, voice, greeting and the three bark lists; empty goes back to the stock text', () => {
    let s: GameState = newGame({ seed: 4 });
    const id = s.roster.mercs[1]!.id;
    const ed = (field: EditField, value: string) => { s = step(s, { t: 'edit', merc: id, field, value }).state; return s.roster.mercs[1]!; };
    expect(ed('speech', 'dry; ends every line with a question').speech).toBe('dry; ends every line with a question');
    expect(ed('persona', 'Grumpy cook with a soft heart').persona).toBe('Grumpy cook with a soft heart');
    expect(ed('voice', 'sweetheart').voice).toBe('sweetheart');
    expect(step(s, { t: 'edit', merc: id, field: 'voice', value: 'space pirate' }).events.some(e => e.t === 'error')).toBe(true);
    expect(ed('greeting', 'Name\'s Bo. I cook.').greeting).toBe('Name\'s Bo. I cook.');
    expect(greetingOf(s, s.roster.mercs[1]!)).toBe('Name\'s Bo. I cook.');
    expect(ed('barkJob', 'Back to the pots. | Fine, fine.').barks?.job).toEqual(['Back to the pots.', 'Fine, fine.']);
    expect(['Back to the pots.', 'Fine, fine.']).toContain(barkOf(s, s.roster.mercs[1]!, 'job'));
    expect(ed('barkQuest', 'Road again.').barks?.quest).toEqual(['Road again.']);
    expect(ed('barkGift', 'For me?').barks?.gift).toEqual(['For me?']);
    expect(ed('barkJob', '').barks?.job).toBeUndefined();
    expect(ed('greeting', '').greeting).toBeUndefined();
    expect(greetingOf(s, s.roster.mercs[1]!)).toBeTruthy(); // the stock greeting
    expect(ed('voice', '').voice).toBeUndefined();
    const text = card({ ...s, screen: { name: 'merc', id, from: 'roster' } });
    expect(text).toContain('  Way of speaking: dry; ends every line with a question');
    expect(text).toContain('  Lines: given a job the stock lines; sent on a quest “Road again.”; given a relic “For me?”');
    expect(text).toContain('speechExamples|speech|persona|voice|greeting|barkJob|barkQuest|barkGift');
  });

  it('a thrall: speech samples, way of speaking, persona, greeting and lines edit as a merc\'s (D-1103 point 1388); the text UI takes them', () => {
    let s: GameState = newGame({ seed: 4 });
    const th = newMerc(s, { rng: seedRng(99), id: 'm901', thrall: true });
    s.roster.thralls.push(th);
    s = step(s, { t: 'edit', merc: th.id, field: 'speechExamples', value: 'Yes, master.\nAs you say.' }).state;
    s = step(s, { t: 'edit', merc: th.id, field: 'persona', value: 'Quiet, watchful captive' }).state;
    expect(s.roster.thralls[0]!).toMatchObject({ speechExamples: ['Yes, master.', 'As you say.'], persona: 'Quiet, watchful captive' });
    expect(step(s, { t: 'edit', merc: th.id, field: 'greeting', value: 'Hi' }).events.some(e => e.t === 'error')).toBe(false);
    expect(step(s, { t: 'edit', merc: th.id, field: 'barkJob', value: 'Hi' }).events.some(e => e.t === 'error')).toBe(false);
    const lines: string[] = [];
    s = editCmd(s, ['th1', 'speechExamples', 'I', 'will.', '|', 'Not', 'again.'], l => lines.push(l));
    expect(s.roster.thralls[0]!.speechExamples).toEqual(['I will.', 'Not again.']);
    const text = lines.join('\n');
    expect(text).toContain('  Speech samples: “I will.” · “Not again.”');
    expect(text).toContain('`edit th1 speechExamples|speech|persona|voice|greeting|barkJob|barkQuest|barkGift <text>`'); // point 1402: and its voice
    expect(text).toContain('Greeting:');
  });

  it('D-1103 point 1402: a thrall picks any disposition\'s voice set; it stays through a disposition change; empty goes back; a captive has none', () => {
    let s: GameState = newGame({ seed: 4 });
    const th = newMerc(s, { rng: seedRng(99), id: 'm901', thrall: true });
    th.disposition = 'Defiant';
    s.roster.thralls.push(th);
    const g = th.traits.find(t => t.kind === 'gender')!.name, setOf = () => voiceSetOf(s.roster.thralls[0]!);
    expect(setOf()).toBe(`thrall-defiant--${g}`);
    s = step(s, { t: 'edit', merc: th.id, field: 'voice', value: 'content in slavery' }).state;
    expect(s.roster.thralls[0]!.thrallVoice).toBe('Content in slavery');
    expect(setOf()).toBe(`thrall-content-in-slavery--${g}`);
    s = step(s, { t: 'edit', merc: th.id, field: 'disposition', value: 'Longing' }).state;
    expect(setOf()).toBe(`thrall-content-in-slavery--${g}`); // the pick stays
    expect(step(s, { t: 'edit', merc: th.id, field: 'voice', value: 'crusader' }).events.some(e => e.t === 'error')).toBe(true); // a merc archetype is no thrall set
    const lines: string[] = [];
    s = editCmd(s, ['th1', 'voice'], l => lines.push(l));
    expect(s.roster.thralls[0]!.thrallVoice).toBeUndefined();
    expect(setOf()).toBe(`thrall-longing--${g}`);
    expect(lines.join('\n')).toContain("  Voice: Longing (its disposition's)");
    const cap = newMerc(s, { rng: seedRng(98), id: 'm902', captive: true });
    s.roster.pens.push(cap);
    expect(step(s, { t: 'edit', merc: cap.id, field: 'voice', value: 'Longing' }).events.some(e => e.t === 'error')).toBe(true);
  });
});
