// E-0429, the designer's test (2026-12-02): splash and faces in ONE generation again, with a single thin vertical cyan separator as the only
// line (no outline, no boxes, no lines between the faces). images/generations 1024x1024, gpt-image-2.5-sunburst medium, transparent, direct,
// no re-rolls. Text: prompt-final.mjs's own Subject, clothes, writing, style and rendering lines; the framing words of split.mjs.
//   node sep.mjs <tag ...>   -> raw/sep/<tag>-sep.png and its prompt; cost.json (run "sep", tag "<tag>-sep")
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tidy } from './tidy.mjs';
import { splashFacesPrompt, DEFAULT_FACES } from '../E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/prompt-final.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium', STOP = 1.95;
const KEY = fs.readFileSync(path.join(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim().replace(/^"|"$/g, '');
const dir = path.join(here, 'raw', 'sep'); fs.mkdirSync(dir, { recursive: true });
const costFile = path.join(here, 'cost.json');
const log = () => JSON.parse(fs.readFileSync(costFile, 'utf8'));
const total = () => log().reduce((s, e) => s + e.cost, 0);
const add = e => { const L = log(); L.push({ at: new Date().toISOString(), ...e }); fs.writeFileSync(costFile, JSON.stringify(L, null, 1)); };
const price = u => { const im = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - im) * 5 + im * 8 + u.output_tokens * 30) / 1e6 : 0; };
const keep = (L, pre) => L.filter(l => pre.some(p => l.startsWith(p)));
const snout = sp => sp.furry === true ? ', so the muzzle shows its length in profile' : sp.furry === 'scales' ? ', so the snout shows its length in profile' : '';
const V = process.env.VARIANT || 'sep';
const RENDER_ONLY = !!process.env.RENDER_ONLY; // sep2 (the designer's round 2): also three horizontal separators between the faces
const prompt = sp => {
  const L = splashFacesPrompt(sp).split('\n'), f = { ...DEFAULT_FACES, ...(sp.faces ?? {}) };
  return [
    `Use: one character's art for a Japanese anime mobile gacha game${sp.furry ? ' with kemono (furry) heroes' : ''}: a full-body splash on the left and four face portraits of the same character in a column on the right.`,
    ...keep(L, ['Subject:', 'Scales:']),
    V === 'v76'  // D-1213: the faces separated by gaps, not lines; the splash part exactly as sq's (the designer accepted the splashes, point 861)
      ? 'Layout: the only cyan (#00FFFF) line in the image is ONE thin straight vertical separator line running from the top edge to the bottom edge, 256 pixels from the right edge, with the splash on its left (768 pixels wide) and the faces column on its right (256 pixels wide). No outline around the image and no box or frame around the splash or around any face. Nothing touches or crosses the separator line.'
      : V === 'sq'  // the designer: "instruct the ai so the faces are all SQUARES": the sep2 layout line with the faces column as four squares
      ? 'Layout: the only cyan (#00FFFF) lines in the image are thin straight separator lines: ONE vertical line running from the top edge to the bottom edge, 256 pixels from the right edge, with the splash on its left (768 pixels wide) and the faces column on its right (256 pixels wide); and in the faces column THREE horizontal lines that divide it into four equal SQUARES, each as wide as it is tall (256 by 256 pixels), one above the other, each line running from the vertical line to the right edge of the image. No outline around the image and no box or frame around the splash or around any face. Nothing touches or crosses a separator line.'
      : V === 'sep2'
      ? 'Layout: the only lines in the image are thin straight cyan (#00FFFF) separator lines: ONE vertical line running from the top edge to the bottom edge, about three quarters of the way across, with the splash on its left (about three quarters of the width) and the faces column on its right (about a quarter); and in the faces column THREE horizontal lines that divide it into four equal parts, one above the other, each running from the vertical line to the right edge of the image. No outline around the image and no box or frame around the splash or around any face. Nothing touches or crosses a separator line.'
      : 'Layout: the only line in the image is ONE thin straight vertical cyan (#00FFFF) separator line running from the top edge to the bottom edge, about three quarters of the way across: the splash on its left (about three quarters of the width), the faces column on its right (about a quarter). No outline around the image, no box or frame around the splash or around any face, and no lines between the faces. Nothing touches or crosses the separator line.',
    `Splash: the whole body from the top of the head (hair, ears and horns included) to the soles of the feet, and everything they hold, fits inside the left part with clear empty space all round: about a tenth of the image height empty above the head and below the feet, and empty space at both sides; nothing touches the image edge or the separator. Seen from a full-body distance with the camera near chest height, the face fully visible and turned toward the viewer. Pose: ${sp.poses.splash.replace(/[.\s]+$/, '')}.`,
    `Faces: in the right column, four chest-up portraits of the same character stacked top to bottom${V === 'v76' ? ', each portrait inside an unframed square area about 230 pixels wide, with clear empty gaps between them and no lines' : V === 'sq' ? ', one in each square' : V === 'sep2' ? ', one in each of its four parts between the horizontal lines' : ' with clear empty gaps between them'}. In each, ${V === 'v76' ? '' : 'the head is large and '}the whole head with its hair${sp.furry ? ', ears' : ''} and anything on it stays inside${V === 'v76' ? ' its square' : ''}, with clear empty space above it; the portrait ends at the chest. The head is in three-quarter view, turned about 30 degrees to the right${V === 'v76' ? (sp.furry === true ? ', so the muzzle\'s length shows clearly' : sp.furry === 'scales' ? ', so the snout\'s length shows clearly' : '') : snout(sp)}, the eyes looking at the viewer; the head and shoulders move with each expression. The same face, hair, outfit and colors as the splash, in the same style. Top to bottom: 1 neutral: ${f.neutral}; 2 happy and confident: ${f.happy}; 3 serious and angry: ${f.serious}; 4 shocked and flustered, comically: ${f.shocked}.`,
    ...keep(L, ['In the splash the clothes', 'Every layer', 'Writing:', 'Style:', 'Rendering:']),
    `Background: fully transparent everywhere; the image holds only the separator line${V === 'sep2' || V === 'sq' ? 's' : ''}, the character, what they hold, their effects and the four portraits.`,
  ].join('\n');
};
for (const tag of process.argv.slice(2)) {
  const out = path.join(dir, `${tag}-${V}.png`); if (fs.existsSync(out)) continue;
  if (total() + 0.03 > STOP) { console.error('BUDGET stop'); process.exit(2); }
  const Lk = JSON.parse(fs.readFileSync(path.join(here, 'looks', tag + '.json'), 'utf8')), sp0 = Lk.spec_drawn ?? Lk.spec, sp = V === 'v76' ? { ...sp0, faces: tidy(sp0).faces } : sp0;  // v76: the splash part exactly as accepted (point 861); only the faces' lines tidied
  const p = prompt(sp); fs.writeFileSync(path.join(dir, `${tag}-${V}-prompt.txt`), p);
  if (RENDER_ONLY) { console.log('rendered', tag, V, p.split(/\s+/).length, 'words'); continue; }
  const t0 = Date.now();
  const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, prompt: p, size: '1024x1024', quality: Q, n: 1, background: 'transparent', output_format: 'png' }) });
  const j = await r.json(); if (!r.ok) { console.log('FAILED', tag, JSON.stringify(j).slice(0, 300)); continue; }
  fs.writeFileSync(out, Buffer.from(j.data[0].b64_json, 'base64'));
  add({ run: 'sep', tag: tag + '-' + V, model: MODEL, quality: Q, direct: true, usage: j.usage ?? null, seconds: (Date.now() - t0) / 1000, cost: +price(j.usage).toFixed(5) });
  console.log(tag + '-' + V, '$' + price(j.usage).toFixed(4));
}
console.log(`spent so far $${total().toFixed(4)}`);
