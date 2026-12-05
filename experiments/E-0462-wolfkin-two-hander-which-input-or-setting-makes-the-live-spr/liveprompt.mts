// E-0462: today's live sheet prompt for the set's wolfkin-man two-handed-heavy: v5/server/unitart.ts setLook (the E-0354 spec, as the
// GUI's sprites redraw on a set merc reads it) through v5/src/unitart/prompts.ts sheetPrompt. The live call also runs the pose writer
// first; here the spec's own (E-0213 wolf4) poses go in unchanged, so only the prompt's fixed text and layout differ from the old one.
import { writeFileSync } from 'node:fs';
import { setLook } from '../../v5/server/unitart';
import { sheetPrompt } from '../../v5/src/unitart/prompts';
const look = setLook('img/units/wolfkin-man/two-handed-heavy');
writeFileSync(new URL('./prompt-live.txt', import.meta.url), sheetPrompt(look.spec as any) + '\n');
console.log('ok');
