// E-0437: the same 3 E-0213 set mercs drawn three ways with today's v76 prompts (v5/src/unitart/prompts.ts):
//   m  magenta: the background lines say plain magenta and the template's cells are filled magenta (t-v76-magenta.png, the
//      E-0213 set's look); the API call keeps background 'transparent', as E-0213's run.mjs sent it, so only the wording and
//      the template change
//   mo magenta as m, the API call's background 'opaque' (m came back with real alpha: the API's transparent setting won over
//      the magenta wording, unlike in E-0213)
//   t  transparent: today's redraw, prompts untouched
//   c  transparent with the ink fix (INK below): the designer's "make transparent as crisp as magenta with prompt change"
// Each: splash (images/generations 1024) then sheet (images/edits 1280x1008 on the template, with the variant's own splash).
// Run from v5:  npx tsx ../experiments/E-0437-*/e0437.mts <m|t|c ...>   -> raw/<variant>/<id>-splash.png, -sheet.png, -prompts.txt
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { editImage, generateImage } from '../../v5/src/ai/images';
import { SHEET_SIZE, sheetPrompt, splashPrompt } from '../../v5/src/unitart/prompts';
import type { ArtSpec } from '../../v5/src/unitart/build';

const HERE = dirname(fileURLToPath(import.meta.url));
const E213 = join(HERE, '..', 'E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass');
const KEY = readFileSync('/home/irvan/airaider/1/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)![1]!.trim();
const IDS = ['human-woman/two-handed-heavy', 'human-man/bow', 'wolfkin-man/dual-wield'];
const spec = (id: string): ArtSpec => { const [f, k] = id.split('/'); return JSON.parse(readFileSync(join(E213, 'specs', `${f}.json`), 'utf8'))[k!]; };

const MAG_SPLASH = 'Background: plain flat solid magenta (#FF00FF) everywhere; the image holds only the separator line, the character, what they hold, their effects and the four portraits.';
const MAG_SHEET = 'Background: plain flat solid magenta (#FF00FF) in every cell; the image holds only the cyan separator lines, the figures, their tools and small effects.';
const INK = 'Ink and paint: finished cel-animation ink and paint, drawn exactly as on a cel over a plain flat backdrop: every shape outlined in a bold, solid, near-black ink line, the whole outer silhouette traced by the thickest line; flat, fully opaque color fills with one hard-edged shadow tone and a glossy highlight; the figure ends at that outline in a hard, clean cut-out edge.';

// mo: generateImage/editImage as in v5/src/ai/images.ts, the background 'opaque'
const IMG = 'https://api.openai.com/v1/images', MODEL = 'gpt-image-2.5-sunburst';
const reply = async (r: Response) => { const j = await r.json() as { data?: { b64_json: string }[]; error?: unknown }; if (!j.data) throw new Error(JSON.stringify(j.error)); return { png: Buffer.from(j.data[0]!.b64_json, 'base64'), usd: 0 }; };
const genOpaque = async (prompt: string) => reply(await fetch(`${IMG}/generations`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${KEY}` },
  body: JSON.stringify({ model: MODEL, prompt, size: '1024x1024', quality: 'medium', n: 1, background: 'opaque', output_format: 'png' }) }));
const editOpaque = async (prompt: string, images: Buffer[]) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ model: MODEL, prompt, size: SHEET_SIZE, quality: 'medium', background: 'opaque', output_format: 'png' })) fd.append(k, v);
  images.forEach((b, i) => fd.append('image[]', new Blob([new Uint8Array(b)], { type: 'image/png' }), `image${i + 1}.png`));
  return reply(await fetch(`${IMG}/edits`, { method: 'POST', headers: { authorization: `Bearer ${KEY}` }, body: fd }));
};

const variant = (v: string, which: 'splash' | 'sheet', p: string): string => {
  const lines = p.split('\n'), bg = lines.findIndex(l => l.startsWith('Background:'));
  if (bg < 0) throw new Error('no Background line');
  if (v === 'm' || v === 'mo') {
    lines[bg] = which === 'splash' ? MAG_SPLASH : MAG_SHEET;
    if (which === 'sheet') lines[0] = lines[0]!.replace("the cells' backgrounds transparent", "the cells' plain magenta backgrounds");
  }
  if (v === 'c') lines.splice(bg, 0, INK);
  return lines.join('\n');
};

const run = async (v: string, id: string): Promise<number> => {
  const out = join(HERE, 'raw', v), f = id.replace('/', '__');
  mkdirSync(out, { recursive: true });
  const sp = spec(id), sPng = join(out, `${f}-splash.png`), hPng = join(out, `${f}-sheet.png`);
  const p1 = variant(v, 'splash', splashPrompt(sp)), p2 = variant(v, 'sheet', sheetPrompt(sp));
  writeFileSync(join(out, `${f}-prompts.txt`), `=== SPLASH ===\n${p1}\n\n=== SHEET ===\n${p2}\n`);
  if (process.env.DRY) return 0;
  let usd = 0;
  if (!existsSync(sPng)) { const r = v === 'mo' ? await genOpaque(p1) : await generateImage(KEY, p1); writeFileSync(sPng, r.png); usd += r.usd; console.log(v, id, 'splash'); }
  if (!existsSync(hPng)) {
    const tpl = readFileSync(v.startsWith('m') ? join(HERE, 't-v76-magenta.png') : resolve(HERE, '../../v5/server/unitart/t-v76.png'));
    const r = v === 'mo' ? await editOpaque(p2, [tpl, readFileSync(sPng)]) : await editImage(KEY, p2, [tpl, readFileSync(sPng)], SHEET_SIZE); writeFileSync(hPng, r.png); usd += r.usd;
  }
  console.log(v, id, `$${usd.toFixed(3)}`);
  return usd;
};

const vs = process.argv.slice(2);
const all = await Promise.allSettled(vs.flatMap(v => IDS.map(id => run(v, id))));
for (const r of all) if (r.status === 'rejected') console.error(String(r.reason).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…'));
console.log('total $' + all.reduce((a, r) => a + (r.status === 'fulfilled' ? r.value : 0), 0).toFixed(3));
