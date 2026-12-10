import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { globSync } from 'node:fs';
import { join } from 'node:path';
import { offlinePrompts, primaryKit } from '../../v6/tools/merc-looks/prompts';
import { buildingWorkFor, preservedWork } from '../../v6/tools/merc-looks/work-poses';

const out = new URL('./raw/pose-audit-specs.jsonl', import.meta.url);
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
        const sheet = stock ? null : offlinePrompts(spec).sheet;
        const workSlot = !stock && look.work && look.styleLook && !look.work.pose && !preservedWork.has(look.seedName ?? '')
          ? buildingWorkFor(look.work.trade, look.name, look.style === 'Animal companion').source : look?.work?.source ?? null;
        const retained = [];
        if (!stock) for (const [label, root] of [['E-0450', productionDir], ['E-0483', pilotDir]]) {
          const p = join(root!, id!);
          if (existsSync(join(p, 'spec.json')) && (existsSync(join(p, 'sheet.png')) || existsSync(join(p, 'sheet.candidate.png')))) {
            const prior = read(join(p, 'spec.json'));
            const promptFile = join(p, 'sheet-prompt.txt');
            const prompt = existsSync(promptFile) ? readFileSync(promptFile, 'utf8').trimEnd() : '';
            retained.push({label, native:existsSync(join(p,'sheet.png')), differs: Object.keys(spec.poses).filter(k=>JSON.stringify(spec.poses[k])!==JSON.stringify(prior.poses?.[k])), promptMatches:!!prompt && sha(prompt)===sha(sheet!.trimEnd())});
          }
        }
        result.push({raceGender,skill,style,slot:slot+1,id:id ?? `stock:${stockKey}`,stock,
          name:spec.name,seed:look?.seedName ?? null,kit:spec.gear,primary:primaryKit(spec.gear),
          poseKit:look?.poseKit ?? null, inherited:slot<3, workSlot, poses:spec.poses,
          sheet:sheet ? sheet.split('\n').filter(line => /^(?:Top row|Middle row|Bottom row|Effects:)/.test(line)) : null, retained});
      }
    }
  }
}
writeFileSync(out,result.map(r=>JSON.stringify(r)).join('\n')+'\n');
console.log(`Audited ${result.length} slots.`);
