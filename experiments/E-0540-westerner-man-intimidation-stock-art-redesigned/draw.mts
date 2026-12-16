// the game's own regenerate on the stock set's (new) spec: the splash and faces, then the sheet. From v5: npx tsx ../experiments/E-05*/draw.mts
import { execSync } from 'node:child_process'; import { writeFileSync } from 'node:fs'; import { join } from 'node:path';
import { regenerate, setLook } from '../../v5/server/unitart';
const HERE = new URL('.', import.meta.url).pathname, DIR = join(HERE, 'raw', 'runs'), key = execSync('grep "^OPENAI_API_KEY=" ~/airaider/1/.env | cut -d= -f2-', { encoding: 'utf8' }).trim().replace(/^["']|["']$/g, '');
const set = 'img/units/westerner-man/intimidation', input: any = { id: 'wmi', name: 'Debt collector', race: 'westerner', gender: 'man', heightCm: 184, background: 'Debt collector', styles: [], battle: [], traits: [], personality: [], archetypes: [], persona: 'Charming debt collector', bio: '', workSkills: ['Intimidation'], body: 'athletic', job: 'Intimidation' };
const look = setLook(set), step = (n: number, of: number, l: string): void => console.log(n, of, l);
const a = await regenerate(input, { key, dir: DIR, part: 'splash', set, seed: 7, onStep: step }); console.log(a.run, a.art?.checks.flags);
const b = await regenerate(input, { key, dir: DIR, part: 'sheet', current: { art: a.art!, look: a.look ?? look }, seed: 7, onStep: step }); console.log(b.run, b.art?.checks.flags);
writeFileSync(join(HERE, 'runs.json'), JSON.stringify({ splash: a.run, sheet: b.run, art: b.art }, null, 1));
