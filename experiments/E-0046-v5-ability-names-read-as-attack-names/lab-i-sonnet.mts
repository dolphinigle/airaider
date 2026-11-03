// E-0046: re-run logged abilities prompts with a new name line (Haiku stand-in, never Luna). Run from v5/: npx tsx ../experiments/E-0046-*/lab.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { nodeTransport, CALL_LOG } from '../../v5/src/ai/node';
const NEW = process.argv[2] ?? 'new';
const recs = readFileSync(CALL_LOG, 'utf8').split('\n').filter(l => l.includes('"kind":"abilities"')).map(l => JSON.parse(l)).filter(r => r.status === 'ok' && r.raw);
const seen = new Set<string>(), pick = recs.reverse().filter(r => { const k = r.prompt.user.split('\n')[0]; if (seen.has(k + r.id)) return false; seen.add(k + r.id); return true; }).slice(0, 24);
const t = nodeTransport('sonnet'); if (!('transport' in t)) throw new Error(t.missing);
const line = (u: string): string => { // H: the designer's line (2026-11-03), verbatim; full bio in the input
  return `name: Name it as a fantasy-skill name. It should allow someone who only read the ability name to get a rough idea of what the skill does, so things like "Flag the Gate!" is terrible, but "Cleave of the Sea" or even just "Great Cleave" is better. Lore-wise, the mercenary names their own skills, so take their bio into account. Make it sound cool, like a signature move in a polished fantasy RPG: grand and stylish. Take the bio's flavor (homeland, beast, element, temper) and leave its chores and household things out.`; // I: H + a line for style
};
const out: string[] = [];
await Promise.all(pick.map(async (r, i) => {
  const user = r.prompt.user.replace(/^name: .*$/m, line(r.prompt.user));
  const deal = [...user.matchAll(/^- ([^:]+):/gm)].map(x => x[1]);
  const schema = { type: 'object', additionalProperties: false, required: ['ability', 'name', ...(/^mods:/m.test(user) ? ['mods'] : [])], properties: { ability: { type: 'string', enum: deal }, name: { type: 'string' }, ...(/^mods:/m.test(user) ? { mods: { type: 'array', items: { type: 'string' } } } : {}) } };
  const rep = await t.transport({ name: 'abilities', system: r.prompt.system, user, schema } as any, 'sonnet', 'sonnet');
  let nw = '?'; try { nw = JSON.parse(rep.text).name; } catch { nw = String(rep.text).slice(0, 60); }
  const style = r.prompt.user.split('\n')[1].replace(/ The moves to pick from:$/, '').slice(0, 90);
  out[i] = `${JSON.parse(r.raw).ability} | old (${r.provider}): ${JSON.parse(r.raw).name} | new: ${nw} | ${style}`;
}));
writeFileSync(`${new URL(".", import.meta.url).pathname}/raw/${NEW}.txt`, out.join('\n') + '\n');
console.log(out.join('\n'));
console.log('\nsample prompt:\n' + pick[0].prompt.user.replace(/^name: .*$/m, line(pick[0].prompt.user)));
