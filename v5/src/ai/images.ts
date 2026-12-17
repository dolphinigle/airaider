// D-1215 (docs/design/unit-redraw.md sections 4-6): the regenerate's three OpenAI calls, Node only (the key never reaches the browser).
//   callOpenaiJson  chat completions in JSON mode at a given reasoning effort (the look write: gpt-6-luna, medium; E-0429 write.py ask)
//   generateImage   images/generations 1024x1024, opaque (the splash and faces; E-0429 sep.mjs, D-1103 point 1599)
//   editImage       images/edits on input images (the sprite sheet on the template; E-0429 sepsheet.mjs)
// Images: gpt-image-2.5-sunburst at the picked quality (medium by default; D-1103 point 1559), transparent background, png out; called direct, never batch (D-0581: in-game).
// Prices as E-0429 logged them. `f` is the fetch to use (tests pass a stub; no OpenAI call runs in a unit test).

import { OPENAI_URL } from './openai';
import { IMAGE_MODEL, type GptQuality } from './imagegen';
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
/** D-1103 point 1599: the game asks for 'opaque' (the splash a full illustration, the faces on magenta): transparent output draws softer. */
export function generateImage(key: string, prompt: string, f: Fetch = fetch, size = '1024x1024', timeoutMs = 180_000, quality: GptQuality = IMAGE_QUALITY, background: 'transparent' | 'opaque' = 'transparent') {
  return timed(timeoutMs, async signal => imageReply(await f(`${IMAGES_URL}/generations`, {
    method: 'POST', signal, headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: IMAGE_MODEL, prompt, size, quality, n: 1, background, output_format: 'png' }),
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

