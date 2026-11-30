// E-0421 step 2: the test bundles (four real weeks and five recruits from the captured games) and their prompts, today's and merged.
// Writes prompts/<bundle>/<call>.txt (committed) and raw/calls.json (every call to make: id, group, mode, prompt, the requests it
// answers). Each separate call answers one request; a merged call answers several, cut apart by merge.ts's split functions.
//   npx tsx experiments/E-0421-merged-ai-calls/render.ts
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AbilitiesReq, AiRequest, MomentReq, QuestReq, RecruitReq, ReportReq, RunReq } from '../../v5/src/engine/types';
import type { AiPrompt } from '../../v5/src/ai/types';
import { promptFor } from '../../v5/src/ai/index';
import { FACTION } from '../../v5/src/engine/data/factions';
import { envoyTitle } from '../../v5/src/engine/factions/deals';
import { endMerged, recruitMerged, runMerged, startMerged } from './merge';

const here = dirname(fileURLToPath(import.meta.url));
type Seen = Record<string, { firstWeek: number; lastWeek: number; req: AiRequest }>;
const games: Record<number, Seen> = Object.fromEntries([1, 6].map(sd => [sd, (JSON.parse(readFileSync(resolve(here, `raw/requests-${sd}.json`), 'utf8')) as { reqs: Seen }).reqs]));

export interface Call { id: string; group: 'run' | 'end' | 'start' | 'recruit'; bundle: string; mode: 'separate' | 'merged'; prompt: AiPrompt; reqs: AiRequest[] }
const calls: Call[] = [];
const add = (group: Call['group'], bundle: string, mode: Call['mode'], name: string, prompt: AiPrompt, reqs: AiRequest[]): void => {
  calls.push({ id: `${bundle}/${mode}-${name}`, group, bundle, mode, prompt, reqs });
  mkdirSync(resolve(here, 'prompts', bundle), { recursive: true });
  writeFileSync(resolve(here, 'prompts', bundle, `${mode}-${name}.txt`), `=== system\n${prompt.system}\n\n=== user\n${prompt.user}\n\n=== schema\n${JSON.stringify(prompt.schema)}\n`);
};

/** the four weeks: [seed, week]; seed 1 week 29's board is made richer (a boss and a twist on one card, a faction's job on another),
 *  since the auto-player's boards are all easy and the real game's are not (the log: about a fifth of cards name a boss) */
const WEEKS: [number, number][] = [[1, 4], [1, 16], [6, 17], [1, 29]];
for (const [sd, wk] of WEEKS) {
  const g = games[sd]!, at = (id: string): AiRequest | undefined => g[id]?.req;
  const runAfter = Object.entries(g).find(([id, v]) => id.startsWith('runAfter:') && v.firstWeek === wk)?.[1].req as RunReq;
  const run = at(`run:${runAfter.ref}`) as RunReq, report = at(`report:${wk}`) as ReportReq, moment = at(`moment:${wk}`) as MomentReq | undefined;
  const quests = Object.values(g).filter(v => v.req.kind === 'quest' && v.firstWeek === wk && v.req.week === wk + 1).map(v => v.req as QuestReq);
  if (sd === 1 && wk === 29) {
    const f = FACTION.kingdom!;
    quests[0] = { ...quests[0]!, boss: true, mods: { deal: ['Thorns', 'Ambush', 'Iron-skinned'], n: 1 } };
    quests[1] = { ...quests[1]!, boss: true, faction: { name: f.name, story: f.story, form: f.form, voice: f.voice, line: f.line, envoy: envoyTitle(f), who: 'Sir Brandon Cole', leader: `${f.leader} Edmund Hale` } };
  }
  const b = `s${sd}w${wk}`;
  add('run', b, 'separate', 'run-before', promptFor(run), [run]);
  add('run', b, 'separate', 'run-after', promptFor(runAfter), [runAfter]);
  add('run', b, 'merged', 'run', runMerged(run, runAfter), [run, runAfter]);
  add('end', b, 'separate', 'report', promptFor(report), [report]);
  if (moment) add('end', b, 'separate', 'moment', promptFor(moment), [moment]);
  add('end', b, 'merged', 'end', endMerged(report, moment), moment ? [report, moment] : [report]);
  quests.forEach((q, i) => add('start', b, 'separate', `quest${i + 1}`, promptFor(q), [q]));
  add('start', b, 'merged', 'start', startMerged(quests), quests);
}
/** five recruits: a starter, and met strangers with work picks, battle picks or both */
const RECRUITS: [number, string][] = [[1, 'm1'], [1, 'm35'], [1, 'm43'], [6, 'm34'], [6, 'm91']];
for (const [sd, id] of RECRUITS) {
  const g = games[sd]!, rec = g[`recruit:${id}`]!.req as RecruitReq, ab = Object.entries(g).find(([k]) => k.startsWith(`abilities:${id}:`))![1].req as AbilitiesReq;
  const b = `s${sd}-${id}`;
  add('recruit', b, 'separate', 'recruit', promptFor(rec), [rec]);
  add('recruit', b, 'separate', 'abilities', promptFor(ab), [ab]);
  add('recruit', b, 'merged', 'recruit', recruitMerged(rec, ab), [rec, ab]);
}
writeFileSync(resolve(here, 'raw/calls.json'), JSON.stringify(calls, null, 1));
const chars = (p: AiPrompt): number => p.system.length + p.user.length + JSON.stringify(p.schema).length;
for (const c of calls) console.log(`${c.id.padEnd(34)} ${String(chars(c.prompt)).padStart(6)} chars`);
