// The author stages the picture in the action itself. Only the cover illustration
// leaves the fixed portrait framing. Keep every sizing and margin instruction.
export function directSplash(look, prompt) {
  if (!look.splashScene?.plan) return prompt;
  const fixed = 'Splash: at full-body distance with the camera near chest height, show the whole figure from hair, ears or horns to soles. Keep the face fully visible and turned toward the viewer. ';
  const line = prompt.split('\n').find(s => s.startsWith(fixed));
  const split = line?.indexOf(' Pose: ');
  if (!line || split < 0) throw new Error('Unknown offline splash layout');
  const pose = line.slice(split + ' Pose: '.length);
  const framing = line.slice(fixed.length, split)
    .replace('clear space below and beside the pose', 'painted space below and beside the pose');
  return prompt.replace(line, () => 'Splash: ' + pose +
    ' Show the whole figure from hair, ears or horns to soles, with the face readable. ' + framing);
}
