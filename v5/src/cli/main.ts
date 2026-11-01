// Text UI (placeholder): the v5 CLI grows here, the way v4's src/cli did (ARCHITECTURE.md "Text UI").
import { choices, newGame } from '../engine';

const seed = Number(process.argv[process.argv.indexOf('--seed') + 1]) || 1;
const state = newGame({ seed });
console.log(`airaider v5 (placeholder) · seed ${state.seed}`);
const cs = choices(state);
console.log(cs.length ? cs.map((c, i) => `${i + 1}. [${c.id}] ${c.label}`).join('\n') : '(no choices yet)');
