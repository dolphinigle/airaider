// E-0622: the game's own redraw writer on twelve varied units, Haiku standing in for the cheap model (claude CLI, no OpenAI call).
//   cd v5 && npx tsx ../experiments/E-0622-*/sample.ts OUT render|write [unit..]
// OUT/<unit>/: input.json, writer.txt, answer.json, splash.txt (the picture prompt as the game would send it), check.json
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { newGame } from '../../v5/src/engine';
import { newMerc } from '../../v5/src/engine/roster';
import { artInput, type ArtInput } from '../../v5/src/unitart/input';
import { dealSuggestions } from '../../v5/src/unitart/deal';
import { renderWrite } from '../../v5/src/unitart/write';
import { build } from '../../v5/src/unitart/build';
import { checkSpec } from '../../v5/src/unitart/check';
import { splashPrompt } from '../../v5/src/unitart/prompts';
import { callClaude } from '../../v5/src/ai/claude';

const HERE = __dirname, [out, mode, ...only] = process.argv.slice(2), O = `${HERE}/${out}`;
/** race, gender, thrall: each race at least once, both genders, four thralls. */
const WANT: [string, string, boolean][] = [['northerner', 'man', false], ['westerner', 'woman', false], ['easterner', 'man', false], ['southerner', 'woman', false], ['elf', 'woman', false], ['orc', 'man', false],
  ['catfolk', 'woman', false], ['dragonkin', 'man', false], ['wolfkin', 'man', true], ['elf', 'man', true], ['orc', 'woman', true], ['southerner', 'man', true]];
function units(seed: number): ArtInput[] {
  const s = newGame({ seed }), got: ArtInput[] = [];
  WANT.forEach(([race, gender, thrall], k) => {
    for (let i = 0; i < 3000; i++) {
      const m = newMerc(s, { id: `m${seed}${k}${i}`, thrall }), a = artInput(m);
      if (a.race === race && a.gender === gender && !got.some(g => g.job === a.job)) { got.push(a); return; }
    }
    throw new Error(`no ${race} ${gender}`);
  });
  return got;
}
async function main() {
  const seed = Number(/\d+$/.exec(out!)?.[0] ?? 1);
  for (const [k, a] of units(622 + seed).entries()) {
    const id = `${String(k + 1).padStart(2, '0')}-${a.race}-${a.gender}${a.thrall ? '-thrall' : ''}`, dir = `${O}/${id}`;
    if (only.length && !only.includes(id.slice(0, 2))) continue;
    mkdirSync(dir, { recursive: true });
    const d = dealSuggestions(a, 7000 + seed * 100 + k), w = renderWrite(a, d);
    writeFileSync(`${dir}/input.json`, JSON.stringify({ input: a, worn: d.worn, restraint: d.restraint, inspirations: d.poses.splash }, null, 1));
    writeFileSync(`${dir}/writer.txt`, `${w.system}\n\n${w.user}\n`);
    if (mode === 'render') { console.log(id, a.job, a.main, '| words', w.user.split(/\s+/).length); continue; }
    if (!existsSync(`${dir}/answer.json`)) {
      const r = await callClaude({ name: 'art_write', system: w.system, user: w.user, schema: w.schema } as never, 'haiku', undefined, 240_000);
      writeFileSync(`${dir}/answer.json`, JSON.stringify(JSON.parse(r.text), null, 1));
    }
    const ans = JSON.parse(readFileSync(`${dir}/answer.json`, 'utf8')), b = build(a, d, ans), c = checkSpec(b.spec, d), p = splashPrompt(c.spec);
    writeFileSync(`${dir}/splash.txt`, `${p}\n`); writeFileSync(`${dir}/check.json`, JSON.stringify(c.check, null, 1));
    console.log(id, '|', ans.kind, '|', p.split(/\s+/).length, 'words | fallback', c.check.fallback.join() || '-', '| field', (c.check.by_slot.field ?? []).join('; ') || '-', '\n  ', p.split('\n')[1]!.slice(82), '\n  ', p.split('Top to bottom: ')[1]!.split('\n')[0]);
  }
}
main().catch(e => { console.error(e); process.exit(1); });
