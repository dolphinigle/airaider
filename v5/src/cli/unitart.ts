// D-1215, D-1216 (docs/design/unit-redraw.md sections 2-3): the text UI's side of the unit art: `edit` (name, height, archetype, lore, the
// look and pose lines, the flavor lines: stored as typed, no AI call), `regen <unit> look|lookonly|sprites|splash|poseonly|sheet` (one redraw in process, the same regenerate the proxy server runs, its steps printed) and
// `art <unit> new|old` (the merc card's listed Keep new / Keep old). Text parity with the GUI's merc card (web/screens/MercArt.tsx).

import { step } from '../engine/index';
import type { Command, GameState, Merc } from '../engine/types';
import { IMAGE_GEN_PICKS, imageGenModel } from '../ai/imagegen';
import { artInput } from '../unitart/input';
import { LOOK_ROWS, POSE_ROWS } from '../unitart/edits';
import { localSetBase } from './shared-art';
import type { RegenOpts, RegenPart, RegenResult } from '../../server/unitart';
import type { ArtInput } from '../unitart/input';
import { eventLine, renderScreen, textChoices } from './screen';
import { earnedEpithets } from '../engine/names/epithets';
import { unitRef } from './screens/common';

export type Out = (line: string) => void;
type Field = Extract<Command, { t: 'edit' }>['field'];
/** D-1103 point 1259: the flavor fields (the speech samples first; a list's lines split on " | "). */
const FLAVOR = ['speechExamples', 'speech', 'persona', 'voice', 'greeting', 'barkJob', 'barkQuest', 'barkGift'] as const;
const FIELDS: readonly Field[] = ['name', 'ability', 'height', 'archetype', 'lore', 'title', 'body', 'background', 'backgroundShown', 'styleShown', ...LOOK_ROWS.map(r => r.field), 'bio', 'disposition', ...POSE_ROWS.map(r => r.field), ...FLAVOR]; // D-1103 point 1002: body type, and what the background and style are shown as; points 1044, 1083: every written-look line; point 1258: every sprite pose line; point 1259: the flavor lines

/** A unit named on the command line: its roster number (`m1`, or `1`), a thrall's (`th1`), a captive's id, or its name. */
export function unitArg(s: GameState, key: string): Merc | undefined {
  const ro = s.roster, k = key.trim();
  let n = /^m?(\d+)$/i.exec(k);
  if (n) return ro.mercs[Number(n[1]) - 1];
  n = /^th(\d+)$/i.exec(k);
  if (n) return ro.thralls[Number(n[1]) - 1];
  const all = [...ro.mercs, ...ro.thralls, ...(ro.pens ?? [])];
  return all.find(u => u.id === k) ?? all.find(u => u.name.toLowerCase() === k.toLowerCase());
}
const NOT_FOUND = (key: string): string => `! No unit "${key}" (name it by its roster number m1, a thrall's th1, a captive's id, or its name; \`show roster\` lists them).`;

/** On the base, stand on the unit's card (navigation only, as `tile` stands on a building's card): its Keep new / Keep old are listed there. */
function onCard(s: GameState, m: Merc): GameState {
  if (s.phase !== 'plan' || (s.screen.name === 'merc' && s.screen.id === m.id)) return s;
  return { ...s, screen: { name: 'merc', id: m.id, from: m.captive ? 'pens' : 'roster' } };
}
const show = (s: GameState, out: Out): void => out(renderScreen(s, textChoices(s)));

/** `edit <unit> name|height|archetype|lore|title <text...>`: one edit (D-1216), then the unit's card (or the engine's reason it was refused). */
export function editCmd(s: GameState, args: string[], out: Out): GameState {
  const [who = '', field = '', ...words] = args, m = unitArg(s, who);
  if (!m) { out(NOT_FOUND(who)); return s; }
  if (!(FIELDS as readonly string[]).includes(field)) { out(`! edit <unit> name|ability|height|archetype|lore|title|body|background|backgroundShown|styleShown|bio|disposition|${FLAVOR.join('|')}|${LOOK_ROWS.map(r => r.field).join('|')}|${POSE_ROWS.map(r => r.field).join('|')} <text...> (ability: its fighting ability's shown name; an archetype takes one or two, comma-separated; an empty lore clears it; body: one of its body types; background: one of the backgrounds; backgroundShown, styleShown: what it is shown as, empty for its own name; speechExamples, barkJob, barkQuest, barkGift: lines split by " | ", empty for the stock ones; speech: its tone, a habit after a semicolon; voice: an archetype; look*: a line of the written look the splash is drawn from, pose*: a sprite pose line the sheet is drawn from, empty to undo; lookColours: names, comma-separated)`); return s; }
  const r = step(s, { t: 'edit', merc: m.id, field: field as Field, value: words.join(' ') });
  for (const e of r.events) out(eventLine(e));
  s = onCard(r.state, m);
  show(s, out);
  return s;
}

export function epithetCmd(s: GameState, args: string[], out: Out): GameState {
  const [who = '', number = ''] = args, m = unitArg(s, who);
  if (!m) { out(NOT_FOUND(who)); return s; }
  const title = earnedEpithets(m)[Number(number) - 1];
  if (!title) { out('! Choose an earned epithet by its number on the unit card.'); return s; }
  const r = step(s, { t: 'epithet', merc: m.id, milestone: title.id }); // D-1103 point 1284: display only, no rename
  for (const e of r.events) out(eventLine(e));
  const result = onCard(r.state, m);
  show(result, out);
  return result;
}

/** What the redraw needs: the OpenAI key, the missing tools in words, and the regenerate itself (tests pass a stub). */
export interface ArtTools { key: string | null; missing: string[]; regenerate: (input: ArtInput, o: RegenOpts) => Promise<RegenResult> }
/** The live tools, loaded on first use (the pools and prompts load only for a redraw). Every call lands in the AI log (D-1103 point 915). */
export async function liveArtTools(): Promise<ArtTools> {
  const [{ loadKey, logToFile }, { claudeBin }, srv] = await Promise.all([import('../ai/node'), import('../ai/claude'), import('../../server/unitart')]);
  const key = loadKey();
  const missing = [...(key ? [] : ['no OpenAI key']), ...(claudeBin() ? [] : ['no claude CLI']), ...(srv.pythonFound() ? [] : ['no python3 with numpy and PIL'])];
  return { key, missing, regenerate: (input, o) => srv.regenerate(input, { ...o, log: r => logToFile(r) }) };
}

const READ_SOURCE: Record<string, string> = { luna: 'Luna read the height', haiku: 'Haiku read the height', alpha: 'the height came from the figure’s outline' };
const PARTS = ['look', 'lookonly', 'sprites', 'splash', 'poseonly', 'sheet'] as const; // splash: D-1103 point 1044; lookonly: point 1083; poseonly, sheet: point 1258

/**
 * `regen <unit> look|lookonly|sprites|splash`: redraw a merc's or a thrall's art (D-1103 point 1055; a captive's is fixed, D-0911), D-1103 point 915's two
 * buttons. look: a new look, splash and faces, the current sprites kept (a merc on shared art keeps the set's, point 927); sprites: new
 * poses and sprites on the current look and splash (a kept look, or the shared set's, point 923); lookonly (point 1083): the look writer
 * alone, no image, its whole look into the unit's look edits (the card lists them; `edit` any, then `regen <unit> splash`). The steps print as they run; the new art then waits beside the
 * old (artDrawn, the week it was drawn) until `art <unit> new|old`. A failed run keeps nothing.
 */
export async function regenCmd(s: GameState, args: string[], out: Out, tools: () => Promise<ArtTools> = liveArtTools): Promise<GameState> {
  const [who = '', part = ''] = args, m = unitArg(s, who);
  if (!m) { out(NOT_FOUND(who)); return s; }
  if (m.captive) { out(`! ${m.name} is a captive: a merc's or a thrall's art can be redrawn (a captive keeps its art).`); return s; } // D-1103 point 1055
  const ref = unitRef(s, m);
  if (!(PARTS as readonly string[]).includes(part)) { out(`! regen ${ref} look|lookonly|sprites|splash|poseonly|sheet: look redraws the look, splash and faces (keeping the sprites); lookonly writes a new look into the card's look lines, no picture (edit any line, then splash draws it); sprites redraws the poses and sprites (keeping the look and splash); splash redraws the splash and faces from the written look as it reads now, your edits included (keeping the look and sprites); poseonly writes new poses into the card's pose lines, no picture (edit any, then sheet draws them); sheet redraws the sprites from the current splash and the pose lines as they read now, your edits included (keeping the look and splash).`); return s; }
  if (m.artNew) { out(`! New art already waits for ${m.name}: \`art ${ref} new\` or \`art ${ref} old\` first.`); return s; }
  const set = localSetBase(m), keeps = (!!m.artSet && !!m.look?.spec) || !!set; // point 923: a merc on the shared set art poses the set's look
  if (part !== 'look' && !keeps) { out(`! ${m.name} has no drawn look to ${part === 'sprites' || part === 'poseonly' || part === 'sheet' ? 'pose' : 'draw again'} yet: \`regen ${ref} look\` first (the look and splash; the sprites come after).`); return s; }
  const pick = args.slice(2).join(' ');
  const gen = pick ? IMAGE_GEN_PICKS.find(x => x.label === 'GPT ' + pick)?.gen() : undefined;
  if (pick && !gen) { out('! Choose 2.5 or 2.6 followed by low, medium or high.'); return s; }
  const t = await tools();
  if (t.missing.length || !t.key) { out(`Art drawing is off: ${t.missing.join(', ') || 'no OpenAI key'}.`); return s; }
  const posed = POSE_ROWS.some(r => m.lookEdits?.[r.key] != null);
  if (gen) out(`Image setting: ${imageGenModel(gen)}. The prices below are the default's, 2.6 high.`);
  out(part === 'lookonly' ? `Writing a new look for ${m.name} (no picture; the art stays): about a minute, on your Claude subscription`
    : part === 'poseonly' ? `Writing new poses for ${m.name} (no picture; the art stays): about a minute, on your Claude subscription`
    : part === 'sheet' ? `Redrawing ${m.name}'s sprites from the current splash and the pose lines${posed ? ' (your edits on them)' : ''} (the look and splash stay): a few minutes, about $0.07`
    : part === 'splash' ? `Redrawing ${m.name}'s splash and faces from the written look${m.lookEdits ? ' (your edits on it)' : ''} (the look and sprites stay): a few minutes, about $0.055`
    : part === 'sprites' ? `Redrawing ${m.name}'s poses and sprites (the look and splash stay): a few minutes, about $0.07`
    : `Redrawing ${m.name}'s look and splash (the sprites stay${keeps ? '' : '; `regen ' + ref + ' sprites` draws its own after'}): a few minutes, about $0.055`); // point 1242: never the sprites with the splash
  let r: RegenResult;
  try {
    r = await t.regenerate(artInput(m), { key: t.key, gen, part: part as RegenPart, ...(m.artSet ? { current: { art: m.artSet, ...(m.look ? { look: m.look } : {}) } } : {}), ...(set ? { set } : {}),
      onStep: (n, of, label) => out(`[${n}/${of}] ${label}`) });
  } catch (e) {
    out(`! The redraw failed: ${(e instanceof Error ? e.message : String(e)).replace(/[.\s]+$/, '')}. Nothing was kept; you can try again.`);
    return s;
  }
  if (!r.art) { // point 1083: Look only: its lines become the unit's look edits (point 1258: Pose only, its pose lines)
    const res = step(s, { t: 'lookWritten', merc: m.id, edits: r.edits ?? {} });
    for (const e of res.events) out(eventLine(e));
    s = onCard(res.state, m);
    show(s, out);
    out(part === 'poseonly' ? `Type \`edit ${ref} poseIdle <text>\` (or any pose line) to change it, then \`regen ${ref} sheet\` to draw them.`
      : `Type \`edit ${ref} lookClothes <text>\` (or any look line) to change it, then \`regen ${ref} splash\` to draw it.`);
    return s;
  }
  const res = step(s, { t: 'artDrawn', merc: m.id, look: r.look, art: { ...r.art, week: s.week } });
  for (const e of res.events) out(eventLine(e));
  s = onCard(res.state, m);
  show(s, out);
  out(`New art: ${r.art.base} (folder ${r.run}) · cost $${r.art.costUsd.toFixed(3)} · ${r.art.splashOnly ? `the splash and faces only: it shows the shared sprites until \`regen ${ref} sprites\`` : r.part === 'look' || r.part === 'splash' ? 'the sprites are the current ones' : READ_SOURCE[r.readSource ?? ''] ?? 'no height read reported'}`);
  out(r.art.checks.ok ? 'Checks: all passed' : `Checks: ${r.art.checks.flags.join('; ') || 'failed'} (some frames may be cut off; you can redraw again)`);
  out(`Type \`art ${ref} new\` to keep it or \`art ${ref} old\` to keep the old art.`);
  return s;
}

/** `art <unit> new|old`: the card's listed Keep new / Keep old (on the base, in the planning phase). */
export function artCmd(s: GameState, args: string[], out: Out): GameState {
  const [who = '', keep = ''] = args, m = unitArg(s, who);
  if (!m) { out(NOT_FOUND(who)); return s; }
  if (keep !== 'new' && keep !== 'old') { out('! art <unit> new|old'); return s; }
  if (!m.artNew) { out(`! No new art waits for ${m.name} (\`regen ${unitRef(s, m)} look\` draws some).`); return s; }
  if (s.phase !== 'plan') { out('! Keep new or old art on the base, in the planning phase.'); return s; }
  s = onCard(s, m);
  const c = textChoices(s).find(x => x.cmd.t === 'artKeep' && x.cmd.keep === keep);
  if (!c) { out(`! ${m.name}'s card lists no Keep ${keep} art now.`); return s; }
  const r = step(s, c.cmd);
  for (const e of r.events) out(eventLine(e));
  show(r.state, out);
  return r.state;
}
