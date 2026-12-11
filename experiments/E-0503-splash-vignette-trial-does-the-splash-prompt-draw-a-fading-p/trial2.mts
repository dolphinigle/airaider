// E-0503 round 2 (D-1103 point 1401, the designer: "can be even larger though" / "id liek to see like 4 samples"): the large Vignette line as
// prompts.ts renders it, on Mara Pinc's two logged splash prompts, each with the default vignette (a look written before point 1401) and
// with a written one (Claude's, the shape the writer is asked for). One image each, quality medium.
import { readFileSync, writeFileSync } from 'node:fs';
import { generateImage } from '../../v5/src/ai/images';
import { DEFAULT_VIGNETTE } from '../../v5/src/unitart/edits';
const LOG = '/home/irvan/airaider/1/v5/saves/ai-calls.jsonl', OUT = new URL('./raw/', import.meta.url);
const key = readFileSync('/home/irvan/airaider/1/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)![1]!.trim().replace(/^["']|["']$/g, '');
const recs = readFileSync(LOG, 'utf8').split('\n').filter(l => l.includes('"art-splash"') && l.includes('c554')).map(l => JSON.parse(l));
const OLD = 'Background: fully transparent everywhere; the image holds only the separator line, the character, what they hold, their effects and the four portraits.';
// the two lines exactly as prompts.ts writes them (point 1401)
const lines = (v: string): string => `Vignette: behind the splash character, a partial background of ${v.replace(/[.\s]+$/, '')}, large, filling most of the splash part behind the whole figure, that fades out to transparent only near the edges of the splash part, never a hard-edged rectangle; the faces have none.\nBackground: fully transparent everywhere; the image holds only the separator line, the character, what they hold, their effects, the splash's vignette and the four portraits.`;
const A = recs.find(r => r.id === 'c554-mxiya7b8')!.prompt.user as string, B = recs.find(r => r.id === 'c554-mxixxer3')!.prompt.user as string;
const cases: Record<string, [string, string]> = {
  a1: [A, DEFAULT_VIGNETTE],
  a2: [A, 'a cramped fort smithy: the glowing hearth, a soot-black anvil and a rack of finished collars and chains'],
  b1: [B, DEFAULT_VIGNETTE],
  b2: [B, 'a stone forge yard at dusk: a quench barrel, a stack of iron bars and a weapon rack'],
};
await Promise.all(Object.entries(cases).map(async ([k, [u, v]]) => {
  if (!u.includes(OLD)) throw new Error(`${k}: no old Background line`);
  const p = u.replace(OLD, lines(v));
  writeFileSync(new URL(`${k}-prompt.txt`, OUT), p);
  const img = await generateImage(key, p);
  writeFileSync(new URL(`${k}.png`, OUT), img.png);
  console.log(k, 'ok', `$${img.usd.toFixed(3)}`);
}));
