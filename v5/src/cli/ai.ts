// The text UI's AI pieces (ui-ai.md "The text UI", v4's CLI carried over by D-0322): the --ai mode, settling after each step,
// `ailog` and `prompts`. Node only. Tests, labs and the bench use off or the Claude stand-ins, never the OpenAI key (D-0322).

import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { aiRequests, newGame, step } from '../engine/index';
import type { AiRequest, GameEvent, GameState, Lean } from '../engine/types';
import { newMerc, newRelic } from '../engine/roster';
import { abilitiesRequest, recruitRequest, thrallRequest } from '../engine/text';
import { newsWords, speakerTone, thrallWords } from '../engine/text/ai';
import { CALENDAR_EVENTS } from '../engine/events/data';
import { AI_MODES, promptFor, settle, type AiMode, type AiOptions } from '../ai/index';
import { logToFile, nodeTransport, resetLog, tailLog, V5_ROOT } from '../ai/node';
import { logTotals, prettyJson } from '../ai/log';
import { clone } from '../engine/util';
import { QUIRKS } from '../engine/text/atoms';
import { epithetWeek } from '../engine/names/epithets';
import { P } from '../engine/params';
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

/** `ailog [--n 20] [--full] [--provider haiku] [--reset]`: the call log (saves/ai-calls.jsonl), oldest first; --reset empties it (the GUI's Reset) */
export function printAiLog(flags: Record<string, string>): void {
  if (flags.reset === 'true') { console.log(`AI log reset: ${resetLog()} calls moved to saves/ai-calls.old.jsonl.`); return; }
  let recs = tailLog(Number(flags.n ?? 20) * (flags.provider ? 10 : 1));
  if (flags.provider) recs = recs.filter(r => r.provider === flags.provider).slice(-Number(flags.n ?? 20));
  if (!recs.length) { console.log('No AI calls logged yet (saves/ai-calls.jsonl).'); return; }
  for (const r of recs) {
    console.log(`${r.at} ${r.kind} ${r.id} · ${r.provider} ${r.model} · ${(r.ms / 1000).toFixed(1)} s · ${r.tokensIn}/${r.tokensOut} tok · ${r.status}${r.rejected ? ` (kept fallback: ${r.rejected.join(', ')})` : ''}${r.error ? ` · ${r.error}` : ''}`);
    if (flags.full === 'true') console.log(`--- system\n${r.prompt.system}\n--- user\n${r.prompt.user}\n--- answer\n${prettyJson(r.raw)}\n`);
  }
  const t = logTotals(recs);
  console.log(`=== ${t.calls} calls: ${t.ok} ok, ${t.partial} partial, ${t.fallback} fallback · ${t.tokensIn}/${t.tokensOut} tokens · $${t.usd.toFixed(4)} API (images $${t.usdImages.toFixed(4)}, everything else $${t.usdOther.toFixed(4)}), ${t.subscription} on the subscription`); // D-1103 point 1235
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
  const take = (st: GameState): void => { for (const r of aiRequests(st)) if (!out.has(sampleKey(r))) out.set(sampleKey(r), r); };
  take(s);
  const veteran = clone(s);
  veteran.week += P.epithets.minWeeks;
  const doctor = veteran.roster.mercs[0]!;
  doctor.skills.Doctor = { level: 1, xp: 0, star: P.epithets.stars };
  doctor.backstory = 'A former sailmaker who sews wounds with a curved needle.';
  const epithet = epithetWeek(veteran)!.naming;
  // a met recruit (not a starter: its skills are picked) and its battle skill's ability call
  // D-0466: its ticket's leans (Guaranteed, so they apply): a skill, a battle skill and a race, given to the call as facts
  const leans: Lean[] = [{ group: 'Skill', name: 'Doctor', star: 2, strength: 'guaranteed' }, { group: 'Skill', name: 'Magic', star: 2, strength: 'guaranteed' }, { group: 'Trait', kind: 'race', name: 'northerner', strength: 'guaranteed' }];
  const x = clone(s), m = newMerc(x, { leans, battle: 1, ticket: 'Stranger (recruit) ★★: a drifter from the salt marsh' });
  x.roster.met.push(m);
  x.ai.requests = [];
  recruitRequest(x, m); // the reveal's own hook (roster's reveal calls it the same way)
  const atk = m.battle[0] ?? m.improvised; if (atk) abilitiesRequest(x, m, atk); // D-1103 point 1200: a tie at the top star may make Doctor the main skill (an improvised attack)
  // D-1178: a relic revealed from its Unknown (the reveal's own hook, roster's newRelic: rolled, then its relic call)
  newRelic(x, 2, 100, 'Unidentified relic ★★: a bundle of oily hides');
  x.ai.requests.forEach(r => out.set(sampleKey(r), r));
  // D-0428: a captive ticket's Stranger, met (the reveal's hook, as for a recruit); its Persona and Bio stay neutral (D-0340)
  const y = clone(s), c = newMerc(y, { captive: true, leans: [{ group: 'Skill', name: 'Roguery', star: 2, strength: 'guaranteed' }], dropLevel: 4, ticket: 'Stranger (captive) ★★: a chained smuggler from the river docks' });
  y.roster.met.push(c);
  y.ai.requests = [];
  recruitRequest(y, c);
  const capReq = y.ai.requests.find(r => r.kind === 'recruit');
  // D-1103 point 1388: that captive made a thrall (Defiant), its own lines asked; and a Brainwashed one, the designer's manner line on it
  const thrallOf = (d: string): AiRequest | undefined => {
    const z = clone(y), t = z.roster.met.find(u => u.id === c.id)!;
    Object.assign(t, { thrall: true, disposition: d, speech: 'clipped, sullen' });
    delete t.captive;
    z.ai.requests = [];
    thrallRequest(z, t);
    return z.ai.requests.find(r => r.kind === 'thrall');
  };
  const thrallReqs = (['Defiant', 'Brainwashed'] as const).flatMap(d => { const r = thrallOf(d); return r ? [[d === 'Defiant' ? 'thrall' : 'thrall-brainwashed', r] as [string, AiRequest]] : []; });
  // a theme, through the engine's command
  const th = step(s, { t: 'theme', building: 'Work Yard', text: 'a moonlit grove tended by woodcutters' }).state;
  take(th);
  // a run: the first quest with its squad, then End week
  s = step(s, { t: 'open', screen: 'board' }).state; // D-1199: the week opens on the hold, the board one door away
  for (const cmd of [{ t: 'selectQuest', quest: s.quest.board[0]!.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }] as const) s = step(s, cmd).state;
  take(s);
  // the Base report's bubbles: the run played out, the week resolved
  s = step(s, { t: 'goAll' }).state;
  take(s);
  // D-0548: a recruit with a dealt speech quirk (rare, so the sample adds one)
  const rec = out.get('recruit'), quirkReq = rec?.kind === 'recruit' ? { ...rec, quirk: rec.quirk ?? QUIRKS[0]! } : undefined;
  // D-0821: the recruit card once for each other human race, so each mask is pinned in place (the sample recruit is a northern human)
  const masks = rec?.kind === 'recruit' ? (['westerner', 'easterner', 'southerner'] as const).map(r => [`recruit-${r}`, { ...rec, race: raceForAi(r) }] as [string, AiRequest]) : [];
  // D-1187: the week report's call also writing the next paper's headline comments (a winter week's, the calendar's own words)
  const rep = out.get('report'), rm = s.roster.mercs.at(-1);
  const paperReq = rep?.kind === 'report' && rm ? { ...rep, speakers: [...rep.speakers, { unit: rm.id, who: `${rm.name} (plain)`, about: newsWords({ title: CALENDAR_EVENTS.winter.title, line: CALENDAR_EVENTS.winter.flavor, good: false }), paper: { id: CALENDAR_EVENTS.winter.id, week: s.week + 1, title: CALENDAR_EVENTS.winter.title } }] } : undefined;
  // D-1103 points 1140, 1141: a thrall speaks too, said to be one, with its disposition (a sample thrall at the Farm)
  const thrallReq = rep?.kind === 'report' && rm ? { ...rep, speakers: [...rep.speakers.slice(0, 2), { unit: rm.id, who: `${rm.name}${thrallWords({ ...rm, thrall: true })} (${speakerTone({ ...rm, thrall: true, disposition: 'Defiant' }, '')})`, about: 'worked at the Farm' }] } : undefined;
  const reportVariants: [string, AiRequest][] = rep?.kind === 'report' ? [
    // D-1103 point 1889: the epithet its own call
    ['epithet', { id: `epithet:${epithet.unit}:${epithet.milestone}`, kind: 'epithet', ref: epithet.unit, week: s.week, naming: epithet, fallback: {} }], ...(thrallReq ? [['report-thrall', thrallReq] as [string, AiRequest]] : []),
  ] : [];
  return [...out.entries(), ...reportVariants, ...thrallReqs, ...(capReq ? [['recruit-captive', capReq] as [string, AiRequest]] : []), ...(quirkReq ? [['recruit-quirk', quirkReq] as [string, AiRequest]] : []), ...(paperReq ? [['report-paper', paperReq] as [string, AiRequest]] : []), ...masks];
}

/** `prompts [--seed 7]`: render one prompt of each call to test/prompts/<kind>.txt; prints each one's size in characters. D-1191: as the
 *  game asks them: the run's two requests in one prompt (run.txt) */
export function renderPrompts(seed: number): void {
  const dir = resolve(V5_ROOT, 'test/prompts'), entries = sampleEntries(seed), of = (k: string): AiRequest | undefined => entries.find(([x]) => x === k)?.[1];
  mkdirSync(dir, { recursive: true });
  for (const [k, r] of entries) {
    if (k === 'run-after') continue;
    const p = k === 'run' ? promptFor([r, of('run-after')!]) : promptFor(r);
    writeFileSync(resolve(dir, `${k}.txt`), `=== system\n${p.system}\n\n=== user\n${p.user}\n\n=== schema\n${JSON.stringify(p.schema, null, 1)}\n`);
    console.log(`${k.padEnd(14)} ${String(p.system.length + p.user.length).padStart(5)} chars (system ${p.system.length} + user ${p.user.length}) → test/prompts/${k}.txt`);
  }
}
