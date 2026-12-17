// This self-contained module is also sealed into the E-0554 production handoff.
const views = {
  low: 'looking slightly up from the',
  high: 'looking diagonally down from the',
  side: 'in near profile from the',
  level: 'at eye level from the front',
};

export function directSplash(look, prompt) {
  const view = look.splashScene?.view;
  if (!view) return prompt;
  const [angle, side] = view.split('-');
  if (!Object.hasOwn(views, angle) || !['left', 'right'].includes(side) || view !== angle + '-' + side) {
    throw new Error('Unknown splash view ' + view);
  }
  // Promote the authored action and release the fixed front-facing portrait direction
  // only in the splash. Retain the full-body framing and the four portrait instructions.
  const fixed = 'Splash: at full-body distance with the camera near chest height, show the whole figure from hair, ears or horns to soles. Keep the face fully visible and turned toward the viewer. ';
  const line = prompt.split('\n').find(s => s.startsWith(fixed));
  const split = line?.indexOf(' Pose: ');
  if (!line || split < 0) throw new Error('Unknown offline splash layout');
  const pose = line.slice(split + ' Pose: '.length);
  const framing = line.slice(fixed.length, split)
    .replace('clear space below and beside the pose', 'painted space below and beside the pose');
  return prompt.replace(line, () => 'Splash: ' + pose + ' Full-body view ' + views[angle] + ' ' + side +
    '. Show the whole figure from hair, ears or horns to soles, with the face readable. ' + framing);
}
