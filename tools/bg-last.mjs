// D-1103 point 279, a global rule: an image prompt asking for a key-colour background ends with its Background line. bgLast moves
// every line that starts "Background:" to the end, in order, so a builder that appends lines after it (effects, faces) still ends on it.
export const bgLast = text => {
  const lines = text.split('\n');
  return [...lines.filter(l => !l.startsWith('Background:')), ...lines.filter(l => l.startsWith('Background:'))].join('\n');
};
