// D-1103 points 1559, 1569, 1793. Only the two Sunburst models are selectable.
export const IMAGE_MODEL = 'gpt-image-2.5-sunburst';
export const IMAGE_MODEL_26 = 'gpt-image-2.6-sunburst';
export type ImageModel = typeof IMAGE_MODEL | typeof IMAGE_MODEL_26;
export type GptQuality = 'low' | 'medium' | 'high';
export type ImageGen = { provider: 'gpt'; model: ImageModel; quality: GptQuality };
/** D-1103 point 2455: what v6's art was drawn with, so a unit liked in play is of the same quality. */
export const DEFAULT_IMAGE_GEN: ImageGen = { provider: 'gpt', model: IMAGE_MODEL_26, quality: 'high' };
export const DEFAULT_IMAGE_PICK = 'gpt-26-high';

// Preserve existing preference IDs for 2.5.
export const IMAGE_GEN_PICKS = ([IMAGE_MODEL_26, IMAGE_MODEL] as const).flatMap(model =>
  (['low', 'medium', 'high'] as const).map(quality => ({
    id: model === IMAGE_MODEL ? `gpt-${quality}` : `gpt-26-${quality}`,
    label: `GPT ${model === IMAGE_MODEL ? '2.5' : '2.6'} ${quality}`,
    gen: (): ImageGen => ({ provider: 'gpt', model, quality }),
  })));

export function parseImageGen(v: unknown): ImageGen | null {
  if (!v || typeof v !== 'object') return null;
  const { provider, quality, model = IMAGE_MODEL } = v as Record<string, unknown>;
  if (provider !== 'gpt' || (model !== IMAGE_MODEL && model !== IMAGE_MODEL_26)) return null;
  if (quality !== 'low' && quality !== 'medium' && quality !== 'high') return null;
  return { provider, model, quality };
}
export const imageGenModel = (g: ImageGen): string => `${g.model} ${g.quality}`;

// ------------------------------------------------------------ D-1103 point 1560: the look and pose writer is a setting too
// The designer: "also another settings: need to allow choosing what AI to use for generating look/poses too, including grok". The writer
// answers one JSON object (no schema; build.ts reads it): Luna is gpt-6-luna at medium through the OpenAI API (the default, E-0429's);
// Sonnet and Haiku through the claude CLI (the subscription); Grok is grok-4.3 at low reasoning through the xAI API (XAI_API_KEY); Grok
// (subscription) through the grok CLI.
// D-1103 point 1562 (the designer: "it should provide the same option as ai writer PLUS groks"): the AI writer's five, then the two Groks
export type ArtWriter = 'opus' | 'luna' | 'sonnet' | 'haiku' | 'codex-luna' | 'codex-sol' | 'grok' | 'grok-sub';
export const DEFAULT_ART_WRITER: ArtWriter = 'opus';
export const ART_WRITER_PICKS: { id: ArtWriter; label: string; note: string }[] = [
  { id: 'opus', label: 'Opus', note: 'the claude CLI, your Claude subscription; the default, v6\'s writer' },
  { id: 'luna', label: 'Luna', note: 'gpt-6-luna, OpenAI key, about $0.002 a write' },
  { id: 'sonnet', label: 'Sonnet', note: 'the claude CLI, your Claude subscription' },
  { id: 'haiku', label: 'Haiku', note: 'the claude CLI, your Claude subscription' },
  { id: 'codex-luna', label: 'Luna (Codex)', note: 'the codex CLI, your ChatGPT plan' },
  { id: 'codex-sol', label: 'Sol (Codex)', note: 'the codex CLI, your ChatGPT plan' },
  { id: 'grok', label: 'Grok', note: 'grok-4.3 (xAI\'s cheapest), XAI_API_KEY, paid per write' },
  { id: 'grok-sub', label: 'Grok (subscription)', note: 'grok-4.7 (the grok CLI\'s only model), your Grok plan; slow' },
];
export const parseArtWriter = (v: unknown): ArtWriter | null => (ART_WRITER_PICKS.some(p => p.id === v) ? v as ArtWriter : null);
