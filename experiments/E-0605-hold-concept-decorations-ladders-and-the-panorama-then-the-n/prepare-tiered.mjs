// E-0605 tiered walkways (designer, after pt 1864): the accepted finals edited so the corridors, rails and stairs change with the tier.
// An edit of the accepted picture (attached as the reference), not a redraw: the finals' look stays (pt 1864). T1 is the baseline
// (plain timber, matching the log fort). Writes prompts/tiered/<C><tier>.txt for tiers 2-4. Run: node prepare-tiered.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
// Each tier's walkway matches that tier's facade in prepare-finals.mjs TIER (timber and plaster, grey stone, pale stone with dark wood and gold).
const WALK = {
  2: { deck: 'a walkway of honey-coloured squared timber planks, its front face whitewashed plaster with a honey-coloured timber beam under the deck',
       rail: 'squared honey-coloured timber posts with a flat top rail painted terracotta red',
       stair: 'a honey-coloured timber stair with squared steps on two open timber stringers and a squared handrail on squared posts' },
  3: { deck: 'a walkway of grey stone flagstones carried on carved stone brackets at each room wall, its front face a band of dressed grey stone',
       rail: 'a stone balustrade of short round grey stone balusters under a flat stone coping',
       stair: 'a dressed grey stone stair carried on a slim arched stone stringer, with a low stone balustrade along its outer edge' },
  4: { deck: 'a walkway of polished dark wood boards edged in carved pale stone, its front face carved pale stone with a thin gold line along it',
       rail: 'slim black wrought-iron posts carrying a polished dark wood top rail, with gilded finials on the end posts',
       stair: 'a carved pale stone stair on a slim carved stone stringer, a dark wood tread on each step and a black wrought-iron handrail with gilded scrollwork' },
};
const prompt = (t) => {
  const w = WALK[t];
  return [
    'Edit the attached picture. Keep everything in it exactly as it is: the framing, the fort and every room in it, every figure and pose, the facade, roofs and Gate, the decorations, the land, sky and weather, the colours of everything else and the art style. The sky, clouds and far mountains stay exactly as sharp and detailed as they are. Change only the materials of the corridors, their front rails and the stair flights, as described below.',
    `Every corridor already in the picture, above and below the ground line, keeps its place, height and length, and becomes ${w.deck}. Its front rail becomes ${w.rail}, exactly as low as the rail it replaces. Every stair flight already in the picture keeps its place, slant and size, still linking the same two corridors, and becomes ${w.stair}; the space under each stair stays open, so the rooms behind it stay in view.`,
    'The corridors and stairs keep the same clean outlines and cel shading as the rest of the picture. One more change: any small ornament shaped like a cross, such as the tip of a crown, becomes a round gem. No text, letters or numbers anywhere.', // the cross line added after M4's first edit kept the final's cross-tipped crown; the sky line after M2 softened its mountains twice
  ].join('\n\n');
};
mkdirSync('prompts/tiered', { recursive: true });
for (const t of [2, 3, 4]) for (const c of ['M', 'T', 'X']) writeFileSync(`prompts/tiered/${c}${t}.txt`, prompt(t) + '\n');
console.log('ok');
