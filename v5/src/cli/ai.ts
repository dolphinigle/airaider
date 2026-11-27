// The text UI's AI pieces (ui-ai.md "The text UI", v4's CLI carried over by D-0322): the --ai mode, settling after each step,
// `ailog` and `prompts`. Node only. Tests, labs and the bench use off or the Claude stand-ins, never the OpenAI key (D-0322).

import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { aiRequests, newGame, step } from '../engine/index';
import type { AiRequest, GameEvent, GameState, Lean } from '../engine/types';
import { newMaterial, newMerc } from '../engine/roster';
import { abilitiesRequest, forgeRequest, materialRequest, recruitRequest } from '../engine/text';
import { AI_MODES, promptFor, settle, type AiMode, type AiOptions } from '../ai/index';
import { logToFile, nodeTransport, tailLog, V5_ROOT } from '../ai/node';
import { logTotals, prettyJson } from '../ai/log';
import { clone } from '../engine/util';
import { QUIRKS } from '../engine/text/atoms';
import { raceForAi } from '../engine/data';

/** --ai off|luna|sonnet|haiku|codex-luna|codex-sol → the options for settle, or null (off, or no transport: the fallbacks stand) */
export function aiOptions(flag: string | undefined): AiOptions | null {
  const mode = (flag ?? 'off') as AiMode; // ui-ai.md Open details: the CLI defaults to off
  if (!AI_MODES.includes(mode)) throw new Error(`--ai must be one of ${AI_MODES.join(', ')}`);
  if (mode === 'off') return null;
  const t = nodeTransport(mode);
  if ('missing' in t) { console.log(`! AI ${mode}: ${t.missing}; the game runs on its own text.`); return null; }
  return { transport: t.transport, provider: mode, onCall: rec => logToFile(rec) };
}

/** answer every waiting request (one call per artifact) and print what landed; returns the state */
export async function settleAi(s: GameState, opts: AiOptions | null, print: (e: GameEvent) => void): Promise<GameState> {
  if (!opts || !aiRequests(s).length) return s;
  const r = await settle(s, opts);
  for (const e of r.events) print(e);
  return r.state;
}

/** `ailog [--n 20] [--full] [--provider haiku]`: the call log (saves/ai-calls.jsonl), oldest first */
export function printAiLog(flags: Record<string, string>): void {
  let recs = tailLog(Number(flags.n ?? 20) * (flags.provider ? 10 : 1));
  if (flags.provider) recs = recs.filter(r => r.provider === flags.provider).slice(-Number(flags.n ?? 20));
  if (!recs.length) { console.log('No AI calls logged yet (saves/ai-calls.jsonl).'); return; }
  for (const r of recs) {
    console.log(`${r.at} ${r.kind} ${r.id} · ${r.provider} ${r.model} · ${(r.ms / 1000).toFixed(1)} s · ${r.tokensIn}/${r.tokensOut} tok · ${r.status}${r.rejected ? ` (kept fallback: ${r.rejected.join(', ')})` : ''}${r.error ? ` · ${r.error}` : ''}`);
    if (flags.full === 'true') console.log(`--- system\n${r.prompt.system}\n--- user\n${r.prompt.user}\n--- answer\n${prettyJson(r.raw)}\n`);
  }
  const t = logTotals(recs);
  console.log(`=== ${t.calls} calls: ${t.ok} ok, ${t.partial} partial, ${t.fallback} fallback · ${t.tokensIn}/${t.tokensOut} tokens · $${t.usd.toFixed(4)} Luna, ${t.subscription} on the subscription`);
}

/** A sample's key: its kind, with the run's after-call kept apart. */
export const sampleKey = (r: AiRequest): string => (r.kind === 'run' && r.after ? 'run-after' : r.kind);

/** One request of every kind from a seeded game (the engine's own hooks on a scratch copy), for `prompts` and the tests. */
export function sampleRequests(seed: number): AiRequest[] {
  return sampleEntries(seed).map(([, r]) => r);
}
/** The samples by file key: each kind's (sampleKey) plus `recruit-captive`, a captive Stranger's reveal (D-0428: the same recruit call). */
export function sampleEntries(seed: number): [string, AiRequest][] {
  let s = newGame({ seed });
  const out = new Map<string, AiRequest>();
  const take = (st: GameState): void => { for (const r of aiRequests(st)) if (!out.has(sampleKey(r)) || (r.kind === 'quest' && r.drops.length > (out.get('quest') as typeof r).drops.length)) out.set(sampleKey(r), r); };
  take(s);
  // a met recruit (not a starter: its skills are picked) and its battle skill's ability call
  // D-0466: its ticket's leans (Guaranteed, so they apply): a skill, a battle skill and a race, given to the call as facts
  const leans: Lean[] = [{ group: 'Skill', name: 'Doctor', star: 2, strength: 'guaranteed' }, { group: 'Skill', name: 'Magic', star: 2, strength: 'guaranteed' }, { group: 'Trait', kind: 'race', name: 'northerner', strength: 'guaranteed' }];
  const x = clone(s), m = newMerc(x, { leans, battle: 1, ticket: 'Stranger (recruit) ★★: a drifter from the salt marsh' });
  x.roster.met.push(m);
  x.ai.requests = [];
  recruitRequest(x, m, false); // the reveal's own hook (roster's reveal calls it the same way)
  if (m.battle[0]) abilitiesRequest(x, m, m.battle[0]);
  const mat = newMaterial(x, 2, 100, 'Unidentified material ★★: a bundle of oily hides', [
    { group: 'Element', name: 'Fire', star: 1.5, strength: 'guaranteed' }, { group: 'Trait', kind: 'Type', name: 'Metalwork', strength: 'probably' }, { group: 'Skill', name: 'Mining', strength: 'guaranteed' },
  ]);
  // two found qualities, so the sample shows a picked one beside the wild one (mercs.md: the merc picker)
  if (mat.qualities.filter(q => q.group !== 'Skill').length < 2) mat.qualities.unshift({ group: mat.qualities[0]!.group === 'Style' ? 'Element' : 'Style', value: mat.qualities[0]!.group === 'Style' ? 'Fire' : 'Tribal', star: 1 });
  x.roster.materials.push(mat); materialRequest(x, mat);
  // D-0427, D-1096: a forged relic's naming call (made by hand here: the Material as Metalwork, a Tool, one trait; relics.md section 10)
  const relic = { id: 'r9001', name: 'Tribal Tool', type: 'Metalwork' as const, subtype: 'Tool', star: 2, value: 90, craftsmanship: 2, slot: null, text: mat.text,
    qualities: [...mat.qualities], traits: ['Sturdy' as const] };
  x.roster.relics.push(relic); forgeRequest(x, relic, mat.name);
  x.ai.requests.forEach(r => out.set(sampleKey(r), r));
  // D-0428: a captive ticket's Stranger, met (the reveal's hook, as for a recruit); its Persona and Bio stay neutral (D-0340)
  const y = clone(s), c = newMerc(y, { captive: true, leans: [{ group: 'Skill', name: 'Roguery', star: 2, strength: 'guaranteed' }], dropLevel: 4, ticket: 'Stranger (captive) ★★: a chained smuggler from the river docks' });
  y.roster.met.push(c);
  y.ai.requests = [];
  recruitRequest(y, c, false);
  const capReq = y.ai.requests.find(r => r.kind === 'recruit');
  // a theme, through the engine's command
  const th = step(s, { t: 'theme', building: 'Work Yard', text: 'a moonlit grove tended by woodcutters' }).state;
  take(th);
  // a run: the first quest with its squad, then End week
  for (const cmd of [{ t: 'selectQuest', quest: s.quest.board[0]!.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }] as const) s = step(s, cmd).state;
  take(s);
  // the Base report's bubbles: the run played out, the week resolved
  s = step(s, { t: 'goAll' }).state;
  take(s);
  // X2 (D-0466, D-0467): the quest card's finds get their Guaranteed leans as given facts; a week-1 board deals plain ones, so the
  // sample adds a find with two leans (a skill and a race) to show that variant of the call
  const qr = out.get('quest');
  if (qr?.kind === 'quest' && !qr.drops.some(d => d.leans?.length || d.is?.length)) out.set('quest', { ...qr, drops: [...qr.drops, { kind: 'recruit', star: 'fine', leans: ['Doctor'], is: ['wolfkin', 'woman'] }] });
  // D-0548: a recruit with a dealt speech quirk (rare, so the sample adds one)
  const rec = out.get('recruit'), quirkReq = rec?.kind === 'recruit' ? { ...rec, quirk: rec.quirk ?? QUIRKS[0]! } : undefined;
  // D-0821: the recruit card once for each other human race, so each mask is pinned in place (the sample recruit is a northern human)
  const masks = rec?.kind === 'recruit' ? (['westerner', 'easterner', 'southerner'] as const).map(r => [`recruit-${r}`, { ...rec, race: raceForAi(r) }] as [string, AiRequest]) : [];
  return [...out.entries(), ...(capReq ? [['recruit-captive', capReq] as [string, AiRequest]] : []), ...(quirkReq ? [['recruit-quirk', quirkReq] as [string, AiRequest]] : []), ...masks];
}

/** `prompts [--seed 7]`: render one prompt of each kind to test/prompts/<kind>.txt; prints each one's size in characters */
export function renderPrompts(seed: number): void {
  const dir = resolve(V5_ROOT, 'test/prompts');
  mkdirSync(dir, { recursive: true });
  for (const [k, r] of sampleEntries(seed)) {
    const p = promptFor(r);
    writeFileSync(resolve(dir, `${k}.txt`), `=== system\n${p.system}\n\n=== user\n${p.user}\n\n=== schema\n${JSON.stringify(p.schema, null, 1)}\n`);
    console.log(`${k.padEnd(14)} ${String(p.system.length + p.user.length).padStart(5)} chars (system ${p.system.length} + user ${p.user.length}) → test/prompts/${k}.txt`);
  }
}
