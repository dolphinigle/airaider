// D-1191 (FT-058, E-0421): render the game's merged calls as it asks them (the run's one call at departure, a board's one call) from
// seeded weeks played by the auto-player with the AI off, for the zero-context reader check; with --haiku, ask each once through the
// game's claude transport (Haiku, never OpenAI) and show how the answer cut back into each request (auditAi: the fields that keep their
// fallback). Writes nothing under saves/ (no call log).
//   npx tsx scripts/merged-calls.ts <outDir> [--haiku]
import { mkdirSync, writeFileSync } from 'node:fs';
import { aiRequests, choices, newGame, step } from '../src/engine/index';
import type { AiRequest, GameState, QuestReq } from '../src/engine/types';
import { autoPick } from '../src/cli/policy';
import { aiCommands, aiLog, callGroups, promptFor } from '../src/ai/index';
import { claudeTransport } from '../src/ai/claude';
import { FACTION } from '../src/engine/data/factions';
import { envoyTitle } from '../src/engine/factions/deals';

const out = process.argv[2] ?? '/tmp/merged-calls', haiku = process.argv.includes('--haiku');
mkdirSync(out, { recursive: true });

/** every call group the engine asks over the weeks, its last version, by the week it was first seen */
function capture(seed: number, weeks: number): { week: number; g: AiRequest[] }[] {
  let s: GameState = newGame({ seed });
  const seen = new Map<string, { week: number; g: AiRequest[] }>();
  const take = (): void => { for (const g of callGroups(aiRequests(s))) { const k = g.map(r => r.id).join(' + '); seen.set(k, { week: seen.get(k)?.week ?? s.week, g: JSON.parse(JSON.stringify(g)) as AiRequest[] }); } };
  take();
  for (let i = 0; i < 200000 && s.week <= weeks; i++) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; take(); }
  return [...seen.values()];
}

const picks: [string, AiRequest[]][] = [];
for (const [seed, wks] of [[1, [4, 16, 29]], [6, [17]]] as const) {
  const all = capture(seed, Math.max(...wks));
  for (const wk of wks) {
    const run = all.find(x => x.week === wk && x.g[0]!.kind === 'run' && x.g.length === 2);
    const board = all.find(x => x.week === wk && x.g[0]!.kind === 'quest' && (x.g[0] as QuestReq).week === wk + 1);
    if (run) picks.push([`s${seed}w${wk}-run`, run.g]);
    if (board) {
      const qs = board.g as QuestReq[];
      // the auto-player's boards are easy; one board is made rich by hand (E-0421's render.ts): a boss and a twist, a faction's job, a strange foe with a find
      if (seed === 1 && wk === 29 && qs.length >= 3) {
        const f = FACTION.kingdom!;
        qs[0] = { ...qs[0]!, boss: true, mods: { deal: ['Thorns', 'Ambush', 'Iron-skinned'], n: 1 } };
        qs[1] = { ...qs[1]!, boss: true, drops: [{ kind: 'relic', star: 'plain', leans: [], is: [] }], faction: { name: f.name, story: f.story, form: f.form, voice: f.voice, line: f.line, envoy: envoyTitle(f), who: 'Sir Brandon Cole', leader: `${f.leader} Edmund Hale` } };
        qs[2] = { ...qs[2]!, foeType: 'Unknown', pairs: ['weak to fire, resists frost', 'weak to holy, resists dark'], drops: [{ kind: 'recruit', star: 'fine', leans: ['Doctor'], is: ['wolfkin', 'woman'] }] };
      }
      picks.push([`s${seed}w${wk}-board`, qs]);
    }
  }
}

for (const [name, g] of picks) {
  const p = promptFor(g);
  writeFileSync(`${out}/${name}.txt`, `=== system\n${p.system}\n\n=== user\n${p.user}\n\n=== schema\n${JSON.stringify(p.schema)}\n`);
  console.log(`${name.padEnd(16)} ${g.length} requests, ${p.system.length + p.user.length} chars`);
}
if (haiku) {
  const results: Record<string, unknown> = {};
  await Promise.all(picks.map(async ([name, g]) => {
    const cmds = await aiCommands(g, { transport: claudeTransport('haiku'), provider: 'haiku' });
    const rec = aiLog.find(r => r.id === g.map(x => x.id).join(' + '))!;
    results[name] = { ms: rec.ms, status: rec.status, rejected: rec.rejected ?? [], error: rec.error, raw: rec.raw, cut: cmds };
    console.log(`${name.padEnd(16)} ${(rec.ms / 1000).toFixed(1)} s ${rec.status}${rec.rejected ? ` rejected: ${rec.rejected.join(', ')}` : ''}${rec.error ? ` error: ${rec.error}` : ''}`);
  }));
  writeFileSync(`${out}/haiku.json`, JSON.stringify(results, null, 1));
}
