// E-0394: the real run prompts (v5/src/ai/prompts/run.ts runPrompt) for the mock's quest, so the designer sees what the AI is given.
// The request is built by hand in the engine's own shapes (engine/text/ai.ts runReq / runAfterRequest, engine/quest/foresee.ts
// factWords / endWords, engine/quest/dialogue.ts endTalk words). The three mercs' persona, speech and sample lines stand in for what
// their recruit call would have written. Writes prompts.json: the before call, and the after call for each lock x trap outcome.
//   cd v5 && npx tsx ../experiments/E-0394-*/prompts.ts
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runPrompt } from '../../v5/src/ai/prompts/run';
import type { RunReq } from '../../v5/src/engine/types';

const here = path.dirname(fileURLToPath(import.meta.url));
const base: RunReq = {
  id: 'run:mock', kind: 'run', ref: 'mock', week: 12,
  title: 'Toll on the Old Bridge', hook: 'Greenskins have taken the old bridge and charge every cart that crosses it.',
  foeType: 'Greenskins', place: 'the old bridge', foes: ['Orc Bruiser'], boss: 'Gorruk the Tollkeeper',
  nodes: [
    { kind: 'fight', boss: false, foes: ['Orc Bruiser'] },
    { kind: 'check', skill: 'Roguery', place: 'Locked chest', prize: true, endsQuest: false },
    { kind: 'check', skill: 'Lore', place: 'Trapped hall', prize: false, endsQuest: false },
    { kind: 'fight', boss: true, foes: ['Orc Bruiser'] },
  ],
  party: [
    { id: 'm1', name: 'Brann Holt', persona: 'A gruff old shield-bearer who mothers the young ones', speech: 'slow, blunt, few words', speechExamples: ['Behind me. Now.', 'Eat something first.'], traits: ['Loyal', 'Stubborn'] },
    { id: 'm2', name: 'Mira Vex', persona: 'A cat-eared thief who treats every lock as a personal insult', speech: 'quick, smug, teasing', speechExamples: ['Locks are just suggestions.', 'Miss me?'], traits: ['Greedy', 'Playful'] },
    { id: 'm3', name: 'Lyse Arden', persona: 'A quiet elf archer who reads old carvings for fun', speech: 'soft, precise, a little dry', speechExamples: ['Mind the third stone.', 'Interesting. Keep still.'], traits: ['Calm', 'Curious'] },
  ],
  speaking: [0, 1, 2, 3],
  fallback: {},
};
const after = (lock: boolean, trap: boolean): RunReq => ({
  ...base,
  after: {
    facts: [
      'n1 (fight with Orc Bruiser): won; Brann took the most hits; Mira dealt the most damage.',
      `n2 (Locked chest, a Roguery check): Mira tried it and ${lock ? 'pulled it off: the prize is theirs' : 'failed: the prize is lost, the quest goes on'}.`,
      `n3 (Trapped hall, a Lore check): Lyse tried it and ${trap ? 'pulled it off: the squad got through' : 'failed: the squad got hurt, the quest goes on'}.`,
      'n4 (final fight, with the boss Gorruk the Tollkeeper): won; Brann went down (injury: cracked ribs); Lyse landed the killing blow on the boss, Gorruk the Tollkeeper; Brann took the most hits.',
    ],
    end: `End: the quest was done; came home hurt: Brann (injury: cracked ribs); brought home the full purse and ${lock ? 'an Iron-bound lockbox, ' : ''}an Unknown recruit.`,
    alive: ['m1', 'm2', 'm3'],
    talk: { m1: "Brann's injury (cracked ribs)", m2: lock ? 'Mira pulling off the Roguery check on the way' : 'Mira failing the Roguery check on the way', m3: 'Lyse felling the boss, Gorruk the Tollkeeper, after a hard fight' },
  },
});
const show = (r: RunReq) => { const p = runPrompt(r); return { system: p.system, user: p.user }; };
const out = { before: show(base), after: Object.fromEntries([[true, true], [true, false], [false, true], [false, false]].map(([l, t]) => [`${l ? 'pass' : 'fail'}-${t ? 'pass' : 'fail'}`, show(after(l!, t!))])) };
fs.writeFileSync(path.join(here, 'prompts.json'), JSON.stringify(out, null, 1));
console.log(out.before.system, '\n---\n', out.before.user, '\n=====\n', out.after['pass-fail'].system, '\n---\n', out.after['pass-fail'].user);
