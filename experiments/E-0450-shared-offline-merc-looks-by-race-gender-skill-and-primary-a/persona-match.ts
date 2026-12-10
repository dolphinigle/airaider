import { strict as assert } from 'node:assert';
import { ARCHETYPES, ARCHETYPE_POOLS, type Archetype } from '../../v5/src/engine/roster/archetypes';

const familyAliases: Record<string, string[]> = {
  'ancient sage': ['zen master', 'genius'],
  'bishop cynic': ['cynic', 'paranoid'],
  craftsman: ['consummate professional', 'workaholic'],
  'divine entity': ['kamidere', 'mysterious'],
  'earnest hard worker': ['workaholic', 'earnest rookie'],
  'genius scientist': ['genius', 'mad scientist'],
  'golden himbo': ['himbo', 'gentle giant'],
  'gruff grump': ['grump', 'curmudgeon'],
  'hero otaku': ['chuunibyou hero', 'idealist'],
  'holy saint': ['saint', 'zen master'],
  'hot-blooded hero': ['hot-blooded', 'knight in shining armor'],
  'idol / diva': ['showman', 'narcissist'],
  'innocent sweetheart': ['sweetheart', 'innocent'],
  'jaded cynic': ['jaded', 'cynic'],
  'lazy / laid-back': ['laid-back', 'slacker'],
  'lazy slacker': ['slacker', 'nemuidere'],
  'sadistic villain': ['sadist', 'blood knight'],
  'sly rogue': ['rogue', 'trickster'],
  'smiling schemer': ['schemer', 'smug'],
  'stoic warrior': ['the stoic', 'silent protector'],
  'strict disciplinarian': ['disciplinarian', 'by-the-book'],
  'strict perfectionist': ['perfectionist', 'control freak'],
};

const cues: Record<string, RegExp> = {
  Calm: /\b(?:unflapp\w*|calm\w*|serene\w*|relax\w*|steady|unshak\w*|level stare|stillness|quiet composure|unemotional|stoic|at ease|laid.back)\b/i,
  Patient: /\b(?:patient\w*|careful\w*|placid|tolerant|measured|methodical|deliberate\w*|meticulous\w*)\b/i,
  Kind: /\b(?:kind\w*|warmhearted|friendly|sweet\w*|caring|gentle\w*|soft.spoken|tender\w*|forgiv\w*|protect\w*|helpful|doting|apologi[sz]\w*)\b/i,
  Cruel: /\b(?:sadis\w*|cruel\w*|merciless\w*|vicious\w*|gloat\w*|heartless\w*|torment\w*|beg before|hurt people|make\w* .*suffer)\b/i,
  Brave: /\b(?:fearless\w*|bold\w*|brave\w*|courage\w*|heroic\w*|never backs down|unafraid|undeterred)\b/i,
  Craven: /\b(?:shy\w*|fearful\w*|coward\w*|timid\w*|nervous\w*|anxious\w*|flinch\w*|skittish)\b/i,
  Diligent: /\b(?:dutiful\w*|hard.work\w*|dedicat\w*|precise\w*|meticulous\w*|orderly\w*|perfection\w*|professional\w*|reliable\w*|dependab\w*|tireless|sincere|never cuts a corner|exact|disciplined|dutiful|strict\w*|disciplin\w*|observant\w*|careful\w*)\b/i,
  Greedy: /\b(?:greed\w*|hoard\w*|miser\w*|avarice|tribute|profit|look\w* .*for a cut)\b/i,
  Honest: /\b(?:honest\w*|plain.speak\w*|forthright|straightforward|keeps? (?:a|his|her|their) word|honorable|honourable|honor.bound)\b/i,
  Deceitful: /\b(?:deceit\w*|treacher\w*|cunning\w*|sly\w*|schem\w*|trick\w*|crafty|manipulat\w*|guile|double.cross\w*|backstab\w*|secret agenda)\b/i,
  Gregarious: /\b(?:charm\w*|hospitable|sociab\w*|outgoing|cheerful\w*|jovial\w*|boisterous\w*|loud\w*|garrulous|showy|showman|theatric\w*|grin\w*)\b/i,
  Quiet: /\b(?:quiet\w*|stern|grave|taciturn|reserved\w*|silent\w*|soft.spoken|watchful\w*|laconic\w*|understated|few words|no chatter|unemotional|stoic|shy\w*)\b/i,
  Humble: /\b(?:humble\w*|modest\w*|unassuming|self.effacing|apologetic\w*|meek\w*)\b/i,
  Proud: /\b(?:proud\w*|haughty|smug\w*|cocky|vain\w*|boast\w*|imperious\w*|condescend\w*|disdain\w*|snooty|titles before)\b/i,
  Lazy: /\b(?:lazy\w*|slack\w*|indolent|drowsy\w*|leisurely|snooz\w*|laid.back|sleepy)\b/i,
  Lustful: /\b(?:flirt\w*|lecher\w*|lust\w*|seduc\w*|seduct\w*|coquett\w*|winks? at)\b/i,
  Reckless: /\b(?:reckless\w*|impuls\w*|rash\w*|foolhardy|daredevil|loves? a loud fight|thrill.seek\w*)\b/i,
  Stubborn: /\b(?:stubborn\w*|unyielding\w*|obstinat\w*|immovab\w*|dig\w* .*heels in|never takes a step back)\b/i,
  Temperate: /\b(?:temperate\w*|restrain\w*|sober\w*|unflapp\w*|self.control\w*|disciplined|composed|unruffled)\b/i,
  Wrathful: /\b(?:wrath\w*|rage\w*|angry|ferocious\w*|rowdy|hot.blood\w*|grump\w*|sour\w*|snarl\w*|venge\w*|temperamental)\b/i,
  Zealous: /\b(?:zeal\w*|devout\w*|fanatic\w*|obsess\w*|doctrin\w*|fixat\w*|single.minded)\b/i,
  Cynical: /\b(?:cynic\w*|wry\w*|skept\w*|suspicious\w*|distrust\w*|paranoi\w*|jaded\w*|dry (?:humor|humour|half.smile)|sardonic\w*|trap)\b/i,
};

const draftManner: Record<string, string> = {
  Careful: 'deliberate, precise, diligent, strictly professional',
  Bold: 'brave, confident, loud, competitive',
  Showy: 'charming, cheerful, theatrical',
  Guarded: 'quiet, wary, watchful, understated',
  Steady: 'calm, reliable, patient, composed',
  Gentle: 'friendly, gentle, patient, protecting',
  Uncanny: 'sly, unpredictable, mischievous, secretive',
};

const contrasts = [
  ['Kind','Cruel'], ['Brave','Craven'], ['Calm','Wrathful'], ['Patient','Reckless'],
  ['Diligent','Lazy'], ['Honest','Deceitful'], ['Gregarious','Quiet'], ['Humble','Proud'],
] as const;
const canonical = new Map(ARCHETYPES.map(a => [a.name, a]));
const acceptTrait = new Map(ARCHETYPES.map(a => [a.name, new Set(
  Object.entries(ARCHETYPE_POOLS).filter(([, names]) => names.includes(a.name)).map(([trait]) => trait),
)]));
const textTraits = (text: string) => new Set(Object.entries(cues).filter(([, pattern]) => pattern.test(text)).map(([trait]) => trait));
const aliases = (family: string) => canonical.has(family) ? [family] : familyAliases[family] ?? [];
const personaTraits = new Map(ARCHETYPES.map(a => [a.name, textTraits([a.name, a.what, a.talk].join(' '))]));
const neighboringTemperaments: Record<string, string[]> = {
  'Cheerful survivor': ['Dramatic','Charmer','Unruffled'],
  'Earnest worker': ['Enduring','Docile','Resigned'],
  Charmer: ['Dramatic','Cheerful survivor','Captured noble','Schemer'],
  'Captured noble': ['Dramatic','Charmer','Defiant'],
  Defiant: ['Menacing','Dramatic','Resentful'],
  Schemer: ['Charmer','Obsessive','Cold','Menacing'],
  Enduring: ['Earnest worker','Resigned','Serene','Devoted'],
  Menacing: ['Defiant','Resentful','Obsessive','Schemer'],
  Resigned: ['Enduring','Resentful','Cold','Unruffled'],
  Resentful: ['Resigned','Menacing','Cold','Defiant'],
  Devoted: ['Docile','Serene','Enduring'],
  Docile: ['Devoted','Shy','Serene'],
  Unruffled: ['Resigned','Serene','Cheerful survivor'],
  Dramatic: ['Charmer','Cheerful survivor','Captured noble','Defiant'],
  Shy: ['Fearful','Docile','Cold'],
  Cold: ['Resentful','Resigned','Shy','Schemer'],
  Fearful: ['Shy','Cold','Resentful'],
  Serene: ['Enduring','Devoted','Docile','Unruffled'],
  Obsessive: ['Schemer','Menacing','Earnest worker'],
  Masochistic: ['Menacing','Defiant'],
};

export interface PersonaLook {
  legacyFamily?: string;
  visualArchetypes?: readonly string[];
  visualCues?: string;
  sourceTemperament?: string;
  sourcePersonality?: string;
  sourceTwist?: string;
  preferredGroup: string;
  face: string;
  action: string;
}
function profile(look: PersonaLook) {
  const names = aliases(look.legacyFamily ?? '');
  const primaries = textTraits(look.sourcePersonality ?? draftManner[look.preferredGroup]);
  const support = textTraits([look.sourceTwist, look.face, look.action, look.visualCues].join(' '));
  const relatives = names.flatMap(name => [...(personaTraits.get(name) ?? [])]);
  return { names, primaries, support, relatives, visualArchetypes: look.visualArchetypes, temperament: look.sourceTemperament ?? canonical.get(names[0])?.temperament, group: look.preferredGroup };
}

function score(a: Archetype, look: ReturnType<typeof profile>, group: string): number {
  const exact = look.names.indexOf(a.name);
  if (exact >= 0) return 1000 - exact * 100;
  let n = group === look.group ? 11 : 0;
  if (look.visualArchetypes?.includes(a.name)) n += 24;
  if (group === 'Careful' && look.group === 'Steady') n += 6;
  if (group === 'Steady' && look.group === 'Careful') n += 4;
  if (a.temperament === 'Earnest worker' && !['earnest rookie','rookie'].includes(a.name) && look.primaries.has('Craven')) n -= 4;
  if (look.temperament === a.temperament) n += 19;
  else if (look.temperament && neighboringTemperaments[a.temperament]?.includes(look.temperament)) n += 7;
  const traits = personaTraits.get(a.name)!;
  const likely = acceptTrait.get(a.name)!;
  for (const trait of look.primaries) {
    if (traits.has(trait)) n += 8;
    else if (likely.has(trait)) n += 3;
    if (a.clashes.includes(trait)) n -= 10;
  }
  for (const trait of look.support) {
    if (look.primaries.has(trait)) continue;
    if (traits.has(trait)) n += 4;
    else if (likely.has(trait)) n += 1;
    if (a.clashes.includes(trait)) n -= 3;
  }
  for (const trait of new Set(look.relatives)) if (traits.has(trait)) n += 2;
  for (const pair of contrasts) for (const [target, source] of [pair, [...pair].reverse()]) {
    if (traits.has(target) && !traits.has(source) && look.primaries.has(source) && !look.primaries.has(target)) n -= 7;
  }
  return n;
}

export function matchPersonas(people: readonly Archetype[], looks: PersonaLook[], groupFor: (a: Archetype) => string) {
  const profiles = looks.map(profile);
  const ranked = people.map(person => profiles.map(look => score(person, look, groupFor(person)))
    .map((score, index) => ({ score, index })).sort((a,b) => b.score - a.score || a.index - b.index));
  const picked = ranked.map(row => row[0].index);
  const remaining = looks.map((_, i) => picked.filter(index => index === i).length);
  let rescued = 0;
  let weakestAnchor = Infinity;
  // Give unused looks the best credible primary from any look with spare matches.
  // Match the smallest positive regret first. Exact canonical or alias matches stay assigned.
  while (remaining.some(n => n === 0)) {
    const openings = remaining.flatMap((n,i) => n === 0 ? [i] : []);
    const options = ranked.flatMap((row, person) => {
      const donor = picked[person];
      const current = row.find(candidate => candidate.index === donor)!;
      if (remaining[donor] < 2 || current.score >= 900) return [];
      return row.filter(candidate => openings.includes(candidate.index)).map(candidate => ({
        person, donor, target: candidate.index, fit: candidate.score, loss: current.score - candidate.score,
      }));
    }).sort((a,b) => Number(b.fit > 0) - Number(a.fit > 0) || a.loss - b.loss || b.fit - a.fit || a.person - b.person || a.target - b.target);
    assert(options.length, 'Every stock concept needs a plausible representative');
    const anchor = options[0];
    picked[anchor.person] = anchor.target;
    remaining[anchor.donor]--;
    remaining[anchor.target]++;
    rescued++;
    weakestAnchor = Math.min(weakestAnchor, anchor.fit);
  }
  assert(ranked.every((candidates, person) => candidates[0].score < 900 || candidates[0].index === picked[person]), 'Exact primary stock matches stay assigned');
  return { picked, rescued, weakestAnchor: Number.isFinite(weakestAnchor) ? weakestAnchor : null };
}
