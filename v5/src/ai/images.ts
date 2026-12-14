// D-1215 (docs/design/unit-art.md sections 4-6): the regenerate's three OpenAI calls, Node only (the key never reaches the browser).
//   callOpenaiJson  chat completions in JSON mode at a given reasoning effort (the look write: gpt-6-luna, medium; E-0429 write.py ask)
//   generateImage   images/generations 1024x1024 (the splash and faces; E-0429 sep.mjs)
//   editImage       images/edits on input images (the sprite sheet on the template; E-0429 sepsheet.mjs)
// Images: gpt-image-2.5-sunburst at the picked quality (medium by default; D-1103 point 1559: or Grok, below), transparent background, png out; called direct, never batch (D-0581: in-game).
// Prices as E-0429 logged them. `f` is the fetch to use (tests pass a stub; no OpenAI call runs in a unit test).

import { OPENAI_URL } from './openai';
import { IMAGE_MODEL, grokImageUsd, type GptQuality, type ImageGen } from './imagegen';
export * from './imagegen';

export const IMAGE_QUALITY: GptQuality = 'medium'; // D-1103 point 1559: the default; the settings pick low, medium or high
const IMAGES_URL = 'https://api.openai.com/v1/images';

export type Fetch = typeof fetch;
export interface TextUsage { tokensIn: number; tokensOut: number; usd: number }
export interface ImageUsage { input_tokens?: number; output_tokens?: number; input_tokens_details?: { image_tokens?: number; text_tokens?: number } }

/** E-0429's text price (gpt-6-luna): $0.10 a million in, $0.50 a million out. */
export const textUsd = (tin: number, tout: number): number => (tin * 0.10 + tout * 0.50) / 1e6;
/** E-0429's image price: text in $5, image in $8, out $30 a million tokens. */
export const imageUsd = (u: ImageUsage | null | undefined): number => {
  if (!u) return 0;
  const im = u.input_tokens_details?.image_tokens ?? 0;
  return (((u.input_tokens ?? 0) - im) * 5 + im * 8 + (u.output_tokens ?? 0) * 30) / 1e6;
};

async function timed<T>(ms: number, go: (signal: AbortSignal) => Promise<T>, who = 'OpenAI'): Promise<T> {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ms);
  try { return await go(ctl.signal); } catch (e) {
    if (ctl.signal.aborted) throw new Error(`${who}: timed out after ${ms / 1000} s`);
    throw e;
  } finally { clearTimeout(timer); }
}

/** One JSON-mode chat call. Throws when the answer is not a JSON object (the caller does not retry: single-shot). */
export async function callOpenaiJson(key: string, system: string, user: string, o: { model: string; effort: string }, f: Fetch = fetch, timeoutMs = 120_000):
  Promise<{ json: Record<string, unknown>; text: string } & TextUsage> {
  return timed(timeoutMs, async signal => {
    const r = await f(OPENAI_URL, {
      method: 'POST', signal, headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: o.model, reasoning_effort: o.effort, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
    });
    const j = await r.json() as { choices?: { message?: { content?: string; refusal?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number }; error?: { message?: string } };
    if (!r.ok) throw new Error(`OpenAI ${r.status}: ${j.error?.message ?? 'error'}`);
    const m = j.choices?.[0]?.message, text = m?.content ?? '';
    const tokensIn = j.usage?.prompt_tokens ?? 0, tokensOut = j.usage?.completion_tokens ?? 0;
    let json: unknown;
    try { json = JSON.parse(text); } catch { json = null; }
    if (!json || typeof json !== 'object' || Array.isArray(json)) throw new Error(m?.refusal ? `refusal: ${m.refusal}` : 'not a JSON object');
    return { json: json as Record<string, unknown>, text, tokensIn, tokensOut, usd: textUsd(tokensIn, tokensOut) };
  });
}

type ImageReply = { data?: { b64_json?: string }[]; usage?: ImageUsage; error?: { message?: string } };
async function imageReply(r: Response): Promise<{ png: Buffer; usage: ImageUsage | null; usd: number }> {
  const j = await r.json() as ImageReply;
  if (!r.ok) throw new Error(`OpenAI image ${r.status}: ${j.error?.message ?? 'error'}`);
  const b = j.data?.[0]?.b64_json;
  if (!b) throw new Error('OpenAI image: no image in the answer');
  return { png: Buffer.from(b, 'base64'), usage: j.usage ?? null, usd: imageUsd(j.usage) };
}

/** images/generations: one 1024x1024 transparent png at quality medium. */
export function generateImage(key: string, prompt: string, f: Fetch = fetch, size = '1024x1024', timeoutMs = 180_000, quality: GptQuality = IMAGE_QUALITY) {
  return timed(timeoutMs, async signal => imageReply(await f(`${IMAGES_URL}/generations`, {
    method: 'POST', signal, headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: IMAGE_MODEL, prompt, size, quality, n: 1, background: 'transparent', output_format: 'png' }),
  })));
}

/** images/edits: the input pngs in order (the template first, then the look reference), one png at quality medium. The sprite sheet
 *  asks for 'opaque' (D-1103 point 1057, E-0462: transparent output makes the sheet's sprites soft; it is drawn on magenta and keyed). */
export function editImage(key: string, prompt: string, images: Buffer[], size: string, f: Fetch = fetch, timeoutMs = 180_000, background: 'transparent' | 'opaque' = 'transparent', quality: GptQuality = IMAGE_QUALITY) {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ model: IMAGE_MODEL, prompt, size, quality, background, output_format: 'png' })) fd.append(k, v);
  images.forEach((b, i) => fd.append('image[]', new Blob([new Uint8Array(b)], { type: 'image/png' }), `image${i + 1}.png`));
  return timed(timeoutMs, async signal => imageReply(await f(`${IMAGES_URL}/edits`, { method: 'POST', signal, headers: { authorization: `Bearer ${key}` }, body: fd })));
}

// ------------------------------------------------------------ D-1103 point 1559: the Grok image calls (the setting: ./imagegen.ts)
// xAI draws no transparent background and answers JPEG: the caller fits each answer to the size it asked and keys the magenta it asked for.

const XAI_IMAGES_URL = 'https://api.x.ai/v1/images';
type GrokReply = { data?: { b64_json?: string }[]; error?: string | { message?: string }; code?: string; usage?: { cost_in_usd_ticks?: number } };
async function grokReply(r: Response, g: Extract<ImageGen, { provider: 'grok' }>): Promise<{ png: Buffer; usage: ImageUsage | null; usd: number }> {
  const j = await r.json() as GrokReply;
  if (!r.ok) throw new Error(`xAI image ${r.status}: ${typeof j.error === 'string' ? j.error : j.error?.message ?? j.code ?? 'error'}`);
  const b = j.data?.[0]?.b64_json;
  if (!b) throw new Error('xAI image: no image in the answer');
  // E-0528: xAI's own cost (1 tick = $1e-10) includes an edit's per-input charge; the table price when it is missing
  const ticks = j.usage?.cost_in_usd_ticks;
  return { png: Buffer.from(b, 'base64'), usage: null, usd: typeof ticks === 'number' && ticks > 0 ? +(ticks / 1e10).toFixed(5) : grokImageUsd(g) };
}
/** E-0528: Grok Imagine 2.0 at medium takes 89-125 s a picture, one test over 180 s: Grok calls wait up to 6 minutes. */
const GROK_TIMEOUT_MS = 360_000;
const grokBody = (g: Extract<ImageGen, { provider: 'grok' }>, prompt: string): Record<string, unknown> =>
  ({ model: g.model, prompt, n: 1, response_format: 'b64_json', resolution: g.resolution, ...(g.model === 'grok-imagine-image-2.0' ? { quality: g.quality ?? 'medium' } : {}) });
/** xAI images/generations: one image at the aspect asked ('1:1' for the splash); the bytes are xAI's (JPEG), the caller fits them. */
export function grokGenerate(key: string, g: Extract<ImageGen, { provider: 'grok' }>, prompt: string, aspect: string, f: Fetch = fetch, timeoutMs = GROK_TIMEOUT_MS) {
  return timed(timeoutMs, async signal => grokReply(await f(`${XAI_IMAGES_URL}/generations`, {
    method: 'POST', signal, headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ ...grokBody(g, prompt), aspect_ratio: aspect }),
  }), g), 'xAI');
}
/** xAI images/edits on the input pngs in order (JSON, base64 data URIs; up to five sources, the docs say, in the order sent; the output
 *  takes the first input's aspect). One input goes as `image`, several as `images` (E-0528: works, the template and the splash; xAI adds
 *  $0.01 an input on 2.0, priced from its answer's cost). */
export function grokEdit(key: string, g: Extract<ImageGen, { provider: 'grok' }>, prompt: string, images: Buffer[], f: Fetch = fetch, timeoutMs = GROK_TIMEOUT_MS) {
  const src = images.map(b => ({ url: `data:image/png;base64,${b.toString('base64')}`, type: 'image_url' }));
  return timed(timeoutMs, async signal => grokReply(await f(`${XAI_IMAGES_URL}/edits`, {
    method: 'POST', signal, headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ ...grokBody(g, prompt), ...(src.length === 1 ? { image: src[0] } : { images: src }) }),
  }), g), 'xAI');
}
