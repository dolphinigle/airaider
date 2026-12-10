import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { globSync } from 'node:fs';
import { join } from 'node:path';
import { offlinePrompts, primaryKit } from '../../v6/tools/merc-looks/prompts';
import { buildingWorkFor, preservedWork } from '../../v6/tools/merc-looks/work-poses';

const stage = process.argv[2] === 'before' ? 'before' : 'after';
const out = new URL(`./raw/pose-${stage}.jsonl`, import.meta.url);
const file = (pattern: string) => globSync(pattern)[0]!;
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const looks = read('v6/tools/merc-looks/looks.json');
const map = read('v6/tools/merc-looks/style-mapping.json');
const stockDir = file('experiments/E-0354-*/specs');
const productionDir = file('experiments/E-0450-*/raw/draws');
const pilotDir = file('experiments/E-0483-*/raw');
// prepare has a diagnostic entrypoint as well as the exported current renderer.
process.argv[2] = '--audit';
const { artSpec } = await import('../../v6/tools/merc-looks/prepare');
const result = [];

for (const [raceGender, skills] of Object.entries(map.tables) as [string, any][]) {
  const stockTable = read(join(stockDir, `${raceGender}.json`));
  for (const [skill, styles] of Object.entries(skills) as [string, any][]) {
    for (const [style, [ids]] of Object.entries(styles) as [string, [Array<string|null>]][]) {
      for (const [slot, id] of ids.entries()) {
        let slug = style.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        if (style === 'Unorthodox') slug += '-' + skill;
        if (['Fire','Frost','Lightning','Dark','Elemental','Blood'].includes(style)) slug += '-magic';
        if (skill === 'spirit' && style === 'Nature') slug = 'spirit-nature';
        const look = id ? looks[id] : null;
        const stockKey = look?.legacyKey ?? `${raceGender}/${slug}`;
        const stock = id === null || !!look?.legacyKey;
        const spec = stock ? stockTable[stockKey.split('/')[1]!] : artSpec(look, look.archetypes ?? []);
        if (!spec?.poses) throw new Error('Missing pose spec for ' + (id ?? stockKey));
        const prompts = stock ? null : offlinePrompts(spec);
        const sheet = prompts?.sheet ?? null;
        const workSlot = !stock && look.work && look.styleLook && !look.work.pose && !preservedWork.has(look.seedName ?? '')
          ? buildingWorkFor(look.work.trade, look.name, look.style === 'Animal companion').source : look?.work?.source ?? null;
        const retained = [];
        if (!stock) for (const [label, root] of [['E-0450', productionDir], ['E-0483', pilotDir]]) {
          const p = join(root!, id!);
          const native = existsSync(join(p,'sheet.png'));
          const candidate = existsSync(join(p,'sheet.candidate.png'));
          const hasSplash = existsSync(join(p,'splash.png'));
          if (existsSync(join(p,'spec.json')) && (native || candidate || hasSplash)) {
            const prior = read(join(p, 'spec.json'));
            const receipt = Object.fromEntries(['splash','sheet'].map(role => {
              const file = join(p, `${role}-prompt.txt`);
              return [role, existsSync(file) ? sha(readFileSync(file, 'utf8')) : null];
            }));
            retained.push({label, native, candidate, hasSplash, receipt,
              differs: Object.keys(spec.poses).filter(k=>JSON.stringify(spec.poses[k])!==JSON.stringify(prior.poses?.[k])),
              promptMatches: receipt.sheet === sha(sheet! + '\n')});
          }
        }
        result.push({raceGender,skill,style,slot:slot+1,id:id ?? `stock:${stockKey}`,stock,
          name:spec.name,seed:look?.seedName ?? null,kit:spec.gear,primary:primaryKit(spec.gear),
          poseKit:look?.poseKit ?? null, styleLook:!!look?.styleLook, authoredStrike:!!(look?.windup || look?.attack), inherited:slot<3, workSlot, poses:spec.poses,
          prompts, sheet:sheet ? sheet.split('\n').filter(line => /^(?:Top row|Middle row|Bottom row|Effects:)/.test(line)) : null, retained});
      }
    }
  }
}
writeFileSync(out,result.map(r=>JSON.stringify(r)).join('\n')+'\n');
console.log(`Audited ${result.length} slots.`);
