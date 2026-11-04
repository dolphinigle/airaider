// --render: full prompts only. --live: eight fresh lab artifacts, one call each through Codex Luna.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { aiRequests, checkReply, newGame } from '../../v5/src/engine/index';
import { newMerc } from '../../v5/src/engine/roster';
import { recruitRequest } from '../../v5/src/engine/text';
import { recruitPrompt } from '../../v5/src/ai/prompts/recruit';
import { callCodex } from '../../v5/src/ai/codex';
import type { AiPrompt } from '../../v5/src/ai/types';
import type { RecruitReq } from '../../v5/src/engine/types';

const folder = new URL('./', import.meta.url), prompts = new URL('prompts/', folder), samples = new URL('samples/', folder);
for (const dir of [prompts, samples]) mkdirSync(dir, { recursive: true });
const state = newGame({ seed: 7 }), starter = newGame({ seed: 135496 });
const requests: [string, RecruitReq][] = [['starter', aiRequests(starter).find(r => r.kind === 'recruit') as RecruitReq]];
for (const [name, opts] of [['recruit', { star: 3 }], ['captive', { star: 3, captive: true }], ['fighter', { star: 3, battle: 2 }]] as const) {
  const merc = newMerc(state, opts); state.roster.met.push(merc); recruitRequest(state, merc, false);
  requests.push([name, aiRequests(state).find(r => r.kind === 'recruit' && r.ref === merc.id) as RecruitReq]);
}
const instructions = {
  A: 'persona: a brief, distinctive character hook that adds something beyond the listed traits, fitting the character.',
  B: 'persona: one specific pattern in how they act or relate to people, adding character beyond the listed traits.',
};
export function hookPrompt(req: RecruitReq, variant: keyof typeof instructions): AiPrompt {
  const p = recruitPrompt(req);
  p.user = p.user.split('\n').filter(line => !line.startsWith('Persona:') && !line.startsWith('Bio:')).join('\n')
    .replace(/^persona:.*$/m, instructions[variant]) + '\n' + [
      'Persona: Acts like a himbo, but is actually very smart underneath.',
      'Persona: Treats every conversation like a business negotiation, even when flirting.',
      "Persona: Appoints himself everyone's older brother and sulks when nobody needs him.",
      'Bio: A veteran mercenary who spent his career defending the town and training younger fighters.',
      'Bio: A border guide who led caravans and smugglers through the marshes, selling safe passage to the highest bidder.',
    ].join('\n');
  return p;
}
const jobs = requests.flatMap(([name, req]) => (['A', 'B'] as const).map(variant => {
  const prompt = hookPrompt(req, variant);
  writeFileSync(new URL(`${name}-${variant}.json`, prompts), JSON.stringify(prompt, null, 2) + '\n');
  return { name, req, variant, prompt };
}));
writeFileSync(new URL('fixtures.json', samples), JSON.stringify(requests, null, 2) + '\n');
console.log(`Rendered ${jobs.length} full prompts; ${jobs.map(j => `${j.name}/${j.variant}:${j.prompt.system.length + j.prompt.user.length}`).join(' ')}`);
if (process.argv.includes('--live')) {
  const results: unknown[] = [];
  await Promise.all(jobs.map(async job => {
    const reply = await callCodex(job.prompt, 'codex-luna'), out = JSON.parse(reply.text), checked = checkReply(job.req, out);
    const result = { name: job.name, variant: job.variant, req: job.req, out, bad: checked.bad, tokensIn: reply.tokensIn, tokensOut: reply.tokensOut };
    results.push(result);
    writeFileSync(new URL('results.json', samples), JSON.stringify(results, null, 2) + '\n');
    console.log(`${job.name}/${job.variant}: ${out.persona}\n  Bio: ${out.bio}${checked.bad.length ? `\n  Rejected: ${checked.bad}` : ''}`);
    assert(!checked.bad.some(k => k === 'persona' || k === 'bio'));
  }));
}
