// E-0046: re-run logged abilities prompts with a new name line (Haiku stand-in, never Luna). Run from v5/: npx tsx ../experiments/E-0046-*/lab.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { nodeTransport, CALL_LOG } from '../../v5/src/ai/node';
const NEW = process.argv[2] ?? 'new';
const recs = readFileSync(CALL_LOG, 'utf8').split('\n').filter(l => l.includes('"kind":"abilities"')).map(l => JSON.parse(l)).filter(r => r.status === 'ok' && r.raw);
const seen = new Set<string>(), pick = recs.reverse().filter(r => { const k = r.prompt.user.split('\n')[0]; if (seen.has(k + r.id)) return false; seen.add(k + r.id); return true; }).slice(0, 24);
const t = nodeTransport('haiku'); if (!('transport' in t)) throw new Error(t.missing);
const line = (u: string): string => { // C: the designer's line (2026-11-03), verbatim; the mods sentence only when the move has mods
  const touch = /^mods:/m.test(u) ? ' If there are mods, you can use that as part of this name' : '';
  return `name: the move's name in a fantasy game that fits the unit, for example, something that the unit can be reasonably imagine shout as they launch the attack.${touch}`;
};
const out: string[] = [];
await Promise.all(pick.map(async (r, i) => {
  const user = r.prompt.user.replace(/^name: .*$/m, line(r.prompt.user))
    .replace(/^([^\n]*, a mercenary: [^,.]+), once [^\n]*$/m, '$1.'); // E: the trade and backstory left out of the input
  const deal = [...user.matchAll(/^- ([^:]+):/gm)].map(x => x[1]);
  const schema = { type: 'object', additionalProperties: false, required: ['ability', 'name', ...(/^mods:/m.test(user) ? ['mods'] : [])], properties: { ability: { type: 'string', enum: deal }, name: { type: 'string' }, ...(/^mods:/m.test(user) ? { mods: { type: 'array', items: { type: 'string' } } } : {}) } };
  const rep = await t.transport({ name: 'abilities', system: r.prompt.system, user, schema } as any, 'haiku', 'haiku');
  let nw = '?'; try { nw = JSON.parse(rep.text).name; } catch { nw = String(rep.text).slice(0, 60); }
  const style = r.prompt.user.split('\n')[1].replace(/ The moves to pick from:$/, '').slice(0, 90);
  out[i] = `${JSON.parse(r.raw).ability} | old (${r.provider}): ${JSON.parse(r.raw).name} | new: ${nw} | ${style}`;
}));
writeFileSync(`${new URL(".", import.meta.url).pathname}/raw/${NEW}.txt`, out.join('\n') + '\n');
console.log(out.join('\n'));
console.log('\nsample prompt:\n' + pick[0].prompt.user.replace(/^name: .*$/m, line(pick[0].prompt.user)));
