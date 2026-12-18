// E-0557. The recovery worker loads these exact bytes after the pose renderer.
export const EVENT_STYLE = "Style: a polished, high-quality, finished game illustration, richly detailed: textured materials, worn and lived-in surfaces, layered light and shadow, depth behind the figures and small props that tell whose place this is; bright Japanese mobile RPG anime art. Smooth clean digital colouring, crisp controlled linework, hard-edged cel shadows, glossy highlights and a clear rim of light. Richly detailed, hand-inked: bold dark outlines, dense ink hatching in the shadows of muscles, cloth and leather, textured strokes on hair and fur, painted shading layered over the cel shadows. The light and colours fit this scene's mood, weather and hour. No text, letters or numbers anywhere.";
export const KEYED_PORTRAITS = 'Background: a fully opaque image. Paint the entire left scene solidly to the top, bottom, left edge and cyan divider, including every corner. Only the rightmost quarter behind the four portraits is flat pure magenta (#FF00FF). Keep magenta off the figures.';
const light = 'Let the scene’s light reflect from the surrounding materials onto the figure, shaping the face, clothes and gear.';

export function eventFinish(prompt, mode, lighting = light) {
  if (mode !== 'opaque' && mode !== 'alpha') throw new Error('Select an explicit portrait delivery mode');
  const lines = prompt.trimEnd().split('\n');
  if (!lines.some(s => s.includes('768 × 1024 pixels (3:4)')) || !lines.at(-1).startsWith('Background: opaque painted scene')) {
    throw new Error('Expected a full painted offline splash');
  }
  const kept = lines.filter(s => !/^(Writing|Rendering):/.test(s));
  const style = kept.findIndex(s => s.startsWith('Style:'));
  if (style < 0 || kept.length !== lines.length - 2) throw new Error('Unexpected splash finish');
  kept[style] = EVENT_STYLE;
  kept.splice(-1, 0, lighting);
  if (mode === 'opaque') {
    const faces = kept.findIndex(s => s.startsWith('Faces:'));
    if (faces < 0) throw new Error('Missing face strip');
    kept[faces] = kept[faces].replace(/each portrait inside an unframed square area about .*? wide, with clear empty gaps between them and no lines\./,
      'each centred inside a 205-pixel square, with plain magenta on all four sides and between portraits.')
      .replace('clear empty space above it', 'magenta space above it');
    kept[kept.length - 1] = KEYED_PORTRAITS;
  }
  return kept.join('\n');
}
