// D-1186: render the prompts the name change touched (recruit for a merc and a captive, a faction quest card, a boss-win departure call
// with an epithet), for the zero-context reader check. usage: npx tsx scripts/render-name-prompts.ts <outDir>
import { writeFileSync, mkdirSync } from 'node:fs';
import { aiRequests, newGame } from '../src/engine/index';
import { newMerc } from '../src/engine/roster';
import { questRequest, recruitRequest } from '../src/engine/text';
import { FACTION, envoyName } from '../src/engine/factions';
import { promptFor } from '../src/ai/index';
import { runPrompt } from '../src/ai/prompts/run';
import type { RunReq } from '../src/engine/types';

const out = process.argv[2] ?? '/tmp/name-prompts';
mkdirSync(out, { recursive: true });
const dump = (name: string, p: { system: string; user: string; schema: unknown }): void =>
  writeFileSync(`${out}/${name}.txt`, `SYSTEM:\n${p.system}\n\nUSER:\n${p.user}\n\nSCHEMA:\n${JSON.stringify(p.schema, null, 1)}\n`);

const s = newGame({ seed: 77 });
const merc = newMerc(s, { leans: [{ group: 'Trait', kind: 'race', name: 'southerner', strength: 'guaranteed' }], ticket: 'Stranger (recruit) ★★: a drifter from the salt marsh' });
s.ai.requests = [];
recruitRequest(s, merc, false);
dump('recruit-merc', promptFor(aiRequests(s).find(r => r.ref === merc.id)!));
const cap = newMerc(s, { captive: true, leans: [{ group: 'Trait', kind: 'race', name: 'orc', strength: 'guaranteed' }], ticket: 'Stranger (captive) ★★: a chained smuggler from the river docks' });
s.ai.requests = [];
recruitRequest(s, cap, false);
dump('recruit-captive', promptFor(aiRequests(s).find(r => r.ref === cap.id)!));
// a faction quest card: a board quest handed to the Northern Jarldom (factions open later in play)
{
  const g = newGame({ seed: 77 }), q = g.quest.board[0]!, f = FACTION.jarldom!;
  q.faction = { id: f.id, envoy: envoyName(g, f), favour: {} };
  g.ai.requests = [];
  questRequest(g, q);
  dump('quest-faction', promptFor(aiRequests(g).find(r => r.kind === 'quest' && r.ref === q.id)!));
}
const run: RunReq = {
  id: 'runAfter:q1', kind: 'run', ref: 'q1', week: 12, title: 'The Drowned Mill', hook: 'Bandits hold the old mill. Clear them out!', foeType: 'Bandits', place: 'the old mill',
  foes: ['Bandit Cutthroat'], boss: 'Bandit Widow', nodes: [{ kind: 'fight', boss: true, foes: [] }], speaking: [0],
  party: [
    { id: 'm1', name: s.roster.mercs[0]!.name, persona: 'Stoic veteran', speech: 'blunt, few words', traits: ['Brave'], epithet: 'the Unbroken' },
    { id: 'm2', name: s.roster.mercs[1]!.name, persona: 'Cheerful hothead', speech: 'loud, boasting', traits: ['Hothead'] },
  ],
  fallback: {},
  after: { facts: ['n1 (final fight, with the boss Bandit Widow): won; nobody went down.'], end: 'The quest was won.', alive: ['m1', 'm2'], talk: { m1: 'the boss going down', m2: 'the gold' } },
} as RunReq;
dump('run-after-epithet', runPrompt(run));
console.log('wrote', out);
