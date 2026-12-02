// D-1215, D-1216 (docs/design/unit-art.md sections 2-3): the text UI's side of the unit art: `edit` (name, height, archetype, lore:
// stored as typed, no AI call), `regen` (one redraw in process, the same regenerate the proxy server runs, its steps printed) and
// `art <unit> new|old` (the merc card's listed Keep new / Keep old). Text parity with the GUI's merc card (web/screens/MercArt.tsx).

import { step } from '../engine/index';
import type { Command, GameState, Merc } from '../engine/types';
import { artInput } from '../unitart/input';
import type { RegenOpts, RegenResult } from '../../server/unitart';
import type { ArtInput } from '../unitart/input';
import { eventLine, renderScreen, textChoices } from './screen';
import { unitRef } from './screens/common';

export type Out = (line: string) => void;
type Field = Extract<Command, { t: 'edit' }>['field'];
const FIELDS: readonly Field[] = ['name', 'height', 'archetype', 'lore', 'title'];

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
  if (!(FIELDS as readonly string[]).includes(field)) { out('! edit <unit> name|height|archetype|lore|title <text...> (an archetype takes one or two, comma-separated; an empty lore clears it)'); return s; }
  const r = step(s, { t: 'edit', merc: m.id, field: field as Field, value: words.join(' ') });
  for (const e of r.events) out(eventLine(e));
  s = onCard(r.state, m);
  show(s, out);
  return s;
}

/** What the redraw needs: the OpenAI key, the missing tools in words, and the regenerate itself (tests pass a stub). */
export interface ArtTools { key: string | null; missing: string[]; regenerate: (input: ArtInput, o: RegenOpts) => Promise<RegenResult> }
/** The live tools, loaded on first use (the pools and prompts load only for a redraw). */
export async function liveArtTools(): Promise<ArtTools> {
  const [{ loadKey }, { claudeBin }, srv] = await Promise.all([import('../ai/node'), import('../ai/claude'), import('../../server/unitart')]);
  const key = loadKey();
  const missing = [...(key ? [] : ['no OpenAI key']), ...(claudeBin() ? [] : ['no claude CLI']), ...(srv.pythonFound() ? [] : ['no python3 with numpy and PIL'])];
  return { key, missing, regenerate: srv.regenerate };
}

const READ_SOURCE: Record<string, string> = { haiku: 'Haiku read the height', alpha: "the height came from the figure's outline (Haiku's read failed)" };

/**
 * `regen <unit>`: redraw a merc's art (not a thrall's or a captive's: their art is fixed, D-0911), about 2 minutes. The steps print as
 * they run; the new art then waits beside the old (artDrawn, the week it was drawn) until `art <unit> new|old`. A failed run keeps nothing.
 */
export async function regenCmd(s: GameState, args: string[], out: Out, tools: () => Promise<ArtTools> = liveArtTools): Promise<GameState> {
  const who = args[0] ?? '', m = unitArg(s, who);
  if (!m) { out(NOT_FOUND(who)); return s; }
  if (m.thrall || m.captive) { out(`! ${m.name} is a ${m.thrall ? 'thrall' : 'captive'}: only a merc's art can be redrawn (thralls and captives keep their art).`); return s; }
  if (m.artNew) { out(`! New art already waits for ${m.name}: \`art ${unitRef(s, m)} new\` or \`art ${unitRef(s, m)} old\` first.`); return s; }
  const t = await tools();
  if (t.missing.length || !t.key) { out(`Art drawing is off: ${t.missing.join(', ') || 'no OpenAI key'}.`); return s; }
  out(`Redrawing ${m.name}: about 2 minutes, about $0.06`);
  let r: RegenResult;
  try {
    r = await t.regenerate(artInput(m), { key: t.key, onStep: (n, of, label) => out(`[${n}/${of}] ${label}`) });
  } catch (e) {
    out(`! The redraw failed: ${(e instanceof Error ? e.message : String(e)).replace(/[.\s]+$/, '')}. Nothing was kept; you can try again.`);
    return s;
  }
  const res = step(s, { t: 'artDrawn', merc: m.id, look: r.look, art: { ...r.art, week: s.week } });
  for (const e of res.events) out(eventLine(e));
  s = onCard(res.state, m);
  show(s, out);
  const ref = unitRef(s, m);
  out(`New art: ${r.art.base} (folder ${r.run}) · cost $${r.art.costUsd.toFixed(3)} · ${READ_SOURCE[r.readSource ?? ''] ?? 'no height read reported'}`);
  out(r.art.checks.ok ? 'Checks: all passed' : `Checks: ${r.art.checks.flags.join('; ') || 'failed'} (some frames may be cut off; you can redraw again)`);
  out(`Type \`art ${ref} new\` to keep it or \`art ${ref} old\` to keep the old art.`);
  return s;
}

/** `art <unit> new|old`: the card's listed Keep new / Keep old (on the base, in the planning phase). */
export function artCmd(s: GameState, args: string[], out: Out): GameState {
  const [who = '', keep = ''] = args, m = unitArg(s, who);
  if (!m) { out(NOT_FOUND(who)); return s; }
  if (keep !== 'new' && keep !== 'old') { out('! art <unit> new|old'); return s; }
  if (!m.artNew) { out(`! No new art waits for ${m.name} (\`regen ${unitRef(s, m)}\` draws some).`); return s; }
  if (s.phase !== 'plan') { out('! Keep new or old art on the base, in the planning phase.'); return s; }
  s = onCard(s, m);
  const c = textChoices(s).find(x => x.cmd.t === 'artKeep' && x.cmd.keep === keep);
  if (!c) { out(`! ${m.name}'s card lists no Keep ${keep} art now.`); return s; }
  const r = step(s, c.cmd);
  for (const e of r.events) out(eventLine(e));
  show(r.state, out);
  return r.state;
}
