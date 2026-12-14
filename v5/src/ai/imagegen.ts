// D-1103 point 1559: the image AI as a setting, browser-safe (the settings' picks; src/ai/images.ts makes the calls, Node only).
// The designer: "add another settings: image generator ai should be changeable. add: grok (both image gens, the cheaper and the standard
// ones) and resolution, both via grok api key. ... also add: gpt low, gpt medium, gpt hight. default at gpt medium" (for the in-game image
// gen). GPT: gpt-image at the picked quality (OpenAI key). Grok: xAI's grok-imagine-image ($0.02 an image) or grok-imagine-image-2.0
// (standard, quality medium: $0.06 at 1k, $0.08 at 2k, xAI's /v1/image-generation-models table, 2026-12-14) at 1k or 2k (XAI_API_KEY).

export const IMAGE_MODEL = 'gpt-image-2.5-sunburst';
export type GptQuality = 'low' | 'medium' | 'high';
export type GrokImageModel = 'grok-imagine-image' | 'grok-imagine-image-2.0';
/** D-1103 point 1566 (the designer: "for grok imagine 2.0 its missing the 1k low in the settings?" / "should have both 1k low and 1k
 *  medium"): Grok Imagine 2.0 at quality low or medium (xAI's table: low $0.04 at 1k, $0.06 at 2k; medium $0.06, $0.08); Grok Imagine has no quality */
export type GrokQuality = 'low' | 'medium';
export type ImageGen = { provider: 'gpt'; quality: GptQuality } | { provider: 'grok'; model: GrokImageModel; resolution: '1k' | '2k'; quality?: GrokQuality };
export const DEFAULT_IMAGE_GEN: ImageGen = { provider: 'gpt', quality: 'medium' };
/** The settings' picks, in order (a Grok pick's resolution is its own setting). */
export const IMAGE_GEN_PICKS: { id: string; label: string; gen: (res: '1k' | '2k') => ImageGen }[] = [
  { id: 'gpt-low', label: 'GPT low', gen: () => ({ provider: 'gpt', quality: 'low' }) },
  { id: 'gpt-medium', label: 'GPT medium', gen: () => ({ provider: 'gpt', quality: 'medium' }) },
  { id: 'gpt-high', label: 'GPT high', gen: () => ({ provider: 'gpt', quality: 'high' }) },
  { id: 'grok', label: 'Grok Imagine', gen: res => ({ provider: 'grok', model: 'grok-imagine-image', resolution: res }) },
  { id: 'grok-2-low', label: 'Grok Imagine 2.0 low', gen: res => ({ provider: 'grok', model: 'grok-imagine-image-2.0', resolution: res, quality: 'low' }) },
  { id: 'grok-2', label: 'Grok Imagine 2.0 medium', gen: res => ({ provider: 'grok', model: 'grok-imagine-image-2.0', resolution: res, quality: 'medium' }) },
];
/** A request's image AI, checked (anything else: null). */
export function parseImageGen(v: unknown): ImageGen | null {
  const g = v as Partial<{ provider: string; quality: string; model: string; resolution: string }> | null;
  if (!g || typeof g !== 'object') return null;
  if (g.provider === 'gpt' && (g.quality === 'low' || g.quality === 'medium' || g.quality === 'high')) return { provider: 'gpt', quality: g.quality };
  if (g.provider === 'grok' && (g.model === 'grok-imagine-image' || g.model === 'grok-imagine-image-2.0') && (g.resolution === '1k' || g.resolution === '2k'))
    return g.model === 'grok-imagine-image-2.0' ? { provider: 'grok', model: g.model, resolution: g.resolution, quality: g.quality === 'low' ? 'low' : 'medium' } : { provider: 'grok', model: g.model, resolution: g.resolution };
  return null;
}
export const imageGenModel = (g: ImageGen): string => (g.provider === 'gpt' ? `${IMAGE_MODEL} ${g.quality}` : `${g.model} ${g.resolution}${g.model === 'grok-imagine-image-2.0' ? ` ${g.quality ?? 'medium'}` : ''}`);
/** xAI's price of one image (its models table; an edit's input image is billed too, its price unlisted: not counted). */
export const grokImageUsd = (g: Extract<ImageGen, { provider: 'grok' }>): number =>
  g.model === 'grok-imagine-image' ? 0.02 : (g.resolution === '2k' ? 0.08 : 0.06) - (g.quality === 'low' ? 0.02 : 0);


// ------------------------------------------------------------ D-1103 point 1560: the look and pose writer is a setting too
// The designer: "also another settings: need to allow choosing what AI to use for generating look/poses too, including grok". The writer
// answers one JSON object (no schema; build.ts reads it): Luna is gpt-6-luna at medium through the OpenAI API (the default, E-0429's);
// Sonnet and Haiku through the claude CLI (the subscription); Grok is grok-4.3 at low reasoning through the xAI API (XAI_API_KEY); Grok
// (subscription) through the grok CLI.
// D-1103 point 1562 (the designer: "it should provide the same option as ai writer PLUS groks"): the AI writer's five, then the two Groks
export type ArtWriter = 'luna' | 'sonnet' | 'haiku' | 'codex-luna' | 'codex-sol' | 'grok' | 'grok-sub';
export const DEFAULT_ART_WRITER: ArtWriter = 'luna';
export const ART_WRITER_PICKS: { id: ArtWriter; label: string; note: string }[] = [
  { id: 'luna', label: 'Luna', note: 'gpt-6-luna, OpenAI key, about $0.002 a write' },
  { id: 'sonnet', label: 'Sonnet', note: 'the claude CLI, your Claude subscription' },
  { id: 'haiku', label: 'Haiku', note: 'the claude CLI, your Claude subscription' },
  { id: 'codex-luna', label: 'Luna (Codex)', note: 'the codex CLI, your ChatGPT plan' },
  { id: 'codex-sol', label: 'Sol (Codex)', note: 'the codex CLI, your ChatGPT plan' },
  { id: 'grok', label: 'Grok', note: 'grok-4.3 (xAI\'s cheapest), XAI_API_KEY, paid per write' },
  { id: 'grok-sub', label: 'Grok (subscription)', note: 'grok-4.7 (the grok CLI\'s only model), your Grok plan; slow' },
];
export const parseArtWriter = (v: unknown): ArtWriter | null => (ART_WRITER_PICKS.some(p => p.id === v) ? v as ArtWriter : null);
