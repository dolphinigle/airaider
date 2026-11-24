// E-0402 (D-1103 point 282): the API's transparent background in place of the magenta key, one test per art type still on a key
// colour: a location room's sky (E-0398), a goods icon sheet (E-0379), a merc splash with its faces and a merc sprite sheet drawn
// from it (E-0206 prompt-final via E-0213). Each prompt is its own builder's (or its saved render) with only the key-colour words
// changed by clear(), the Background line last (point 279). gpt-image-2.5-sunburst, direct.   node run.mjs prompts | run
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url)), EXP = path.join(here, '..');
const dir = p => path.join(EXP, fs.readdirSync(EXP).find(d => d.startsWith(p + '-')));
const { splashFacesPrompt, spritePrompt } = await import(path.join(dir('E-0206'), 'prompt-final.mjs'));
const { bgLast } = await import(path.join(EXP, '..', 'tools', 'bg-last.mjs'));
const MODEL = 'gpt-image-2.5-sunburst';
const out = path.join(here, 'out'); fs.mkdirSync(out, { recursive: true });

const SKY_T = 'Every part of the picture where sky would show, the open sky and each gap of sky between trees or through windows, is left fully transparent, with crisp edges and no haze, mist or soft fading into it; the land and buildings themselves are fully opaque.';
const clear = t => bgLast(t
  .replace(/Every part of the picture where sky would show[^.]*\./, SKY_T)
  .replace('one flat solid pure magenta (#FF00FF) background, the same everywhere, with no shadow on it', 'a fully transparent background, with no shadow on it')
  .replaceAll('plain flat solid magenta (#FF00FF)', 'transparent')
  .replaceAll('plain magenta inside', 'transparent inside')
  .replaceAll('keeping its cyan boxes and magenta background exactly where they are', 'keeping its cyan boxes exactly where they are, the inside of every box transparent')
  .replaceAll('an empty magenta band', 'an empty band').replaceAll('separated by thin magenta gaps', 'separated by thin empty gaps'))
  .replace(/^(.*)(Every part of the picture where sky would show[^.]*\.)(.*)$/s, (m, a, sky, b) => `${a}${b}\n${sky}`); // the sky line last (point 279)

const merc = (() => { const f = path.join(dir('E-0213'), 'specs', 'catkin-woman.json'); const S = JSON.parse(fs.readFileSync(f, 'utf8'));
  const k = Object.keys(S).find(k => !k.startsWith('_')); return { id: 'catkin-woman/' + k, sp: S[k] }; })();
const template = cm => { const f = path.join(dir('E-0213'), 'templates', `t-${cm}.png`);
  if (!fs.existsSync(f)) execFileSync('python3', [path.join(dir('E-0213'), 'make-template.py'), String(cm), f]); return f; };
const TESTS = {
  room: { gen: true, size: '1824x1024', quality: 'medium', prompt: clear(fs.readFileSync(path.join(dir('E-0398'), 'bulk/waterside/slimes/raw/room-sea-arch-prompt.txt'), 'utf8')) },
  icons: { gen: true, size: '1024x1024', quality: 'low', prompt: clear(fs.readFileSync(path.join(dir('E-0379'), 'prompts/icons-1.txt'), 'utf8')) },
  'merc-splash': { gen: true, size: '1024x1024', quality: 'medium', prompt: clear(splashFacesPrompt(merc.sp)) },
  'merc-sheet': { gen: false, size: '1280x1024', quality: 'medium', prompt: clear(spritePrompt(merc.sp, { template: true, standin: true })),
    images: () => [template(merc.sp.height_cm), path.join(out, 'merc-splash.png')] },
};
for (const [k, t] of Object.entries(TESTS)) fs.writeFileSync(path.join(out, `${k}-prompt.txt`), t.prompt);
if (process.argv[2] === 'run') {
  const KEY = fs.readFileSync('/home/irvan/airaider/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
  const price = u => { const i = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - i) * 5 + i * 8 + u.output_tokens * 30) / 1e6 : 0; };
  const costFile = path.join(here, 'cost.json');
  const draw = async k => {
    const t = TESTS[k], dest = path.join(out, `${k}.png`);
    if (fs.existsSync(dest)) return console.log('done already', k);
    let r;
    if (t.gen) r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, prompt: t.prompt, size: t.size, quality: t.quality, n: 1, background: 'transparent', output_format: 'png' }) });
    else { const fd = new FormData();
      for (const [a, b] of Object.entries({ model: MODEL, prompt: t.prompt, size: t.size, quality: t.quality, n: '1', background: 'transparent', output_format: 'png' })) fd.append(a, b);
      for (const f of t.images()) fd.append('image[]', new Blob([fs.readFileSync(f)], { type: 'image/png' }), path.basename(f));
      r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd }); }
    const j = await r.json();
    if (!j.data) return console.log('failed', k, JSON.stringify(j.error ?? j).slice(0, 300));
    fs.writeFileSync(dest, Buffer.from(j.data[0].b64_json, 'base64'));
    const log = JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]');
    log.push({ at: new Date().toISOString(), tag: k, size: t.size, quality: t.quality, usage: j.usage ?? null, cost: +price(j.usage).toFixed(5) }); fs.writeFileSync(costFile, JSON.stringify(log, null, 1));
    console.log('saved', k, '$' + price(j.usage).toFixed(4));
  };
  await Promise.all(['room', 'icons', 'merc-splash'].map(draw)); // the merc sheet is drawn from the splash
  await draw('merc-sheet');
}
