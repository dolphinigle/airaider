// E-0215, D-0619: the archetype Persona's sample round on Sonnet as the game-AI stand-in (never OpenAI). 30 recruits with
// hand-chosen personality hands (8 of one trait, 12 of two, 10 of three; both genders; all 24 traits), one call each with the
// game's own recruit prompt and check, single-shot, cached in raw/ (gitignored). Also writes the cold-read prompt file.
// Round 3 (D-0622): the same 30, each met where its found line says (the burning wagon: a quest's find, so its stance leans
// "owes you"; the rest: the Inn), the dealt stance and name choice kept in `input`. TAG names the raw cache of a rerun (3b, 3c).
//   ROUND=3 TAG=3 v5/node_modules/.bin/tsx experiments/E-0215-…/persona-lab.mts         (--dry: write the prompts file only)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { callClaude } from '../../v5/src/ai/claude';
import { recruitPrompt } from '../../v5/src/ai/prompts/recruit';
import type { AiPrompt } from '../../v5/src/ai/types';
import { checkReply, newGame, type Merc, type RecruitReq } from '../../v5/src/engine';
import { bestSkill, fallbackPersona, newMerc, styleText, unitArchetypes } from '../../v5/src/engine/roster';
import { recruitRequest } from '../../v5/src/engine/text';

const root = new URL('./', import.meta.url), DRY = process.argv.includes('--dry'), ROUND = process.env.ROUND ?? '1', TAG = process.env.TAG ?? ROUND;
for (const d of ['raw/', 'samples/']) mkdirSync(new URL(d, root), { recursive: true });

// hard-coded: lab id, personality hand, gender
const UNITS: [string, string[], 'man' | 'woman'][] = [
  ['p01', ['Brave'], 'man'], ['p02', ['Craven'], 'woman'], ['p03', ['Calm'], 'man'], ['p04', ['Wrathful'], 'woman'],
  ['p05', ['Humble'], 'man'], ['p06', ['Lustful'], 'woman'], ['p07', ['Zealous'], 'man'], ['p08', ['Lazy'], 'woman'],
  ['p09', ['Proud', 'Kind'], 'woman'], ['p10', ['Patient', 'Cruel'], 'man'], ['p11', ['Reckless', 'Gregarious'], 'woman'], ['p12', ['Quiet', 'Honest'], 'man'],
  ['p13', ['Stubborn', 'Greedy'], 'woman'], ['p14', ['Fickle', 'Lustful'], 'man'], ['p15', ['Cynical', 'Diligent'], 'woman'], ['p16', ['Chaste', 'Temperate'], 'man'],
  ['p17', ['Deceitful', 'Brave'], 'woman'], ['p18', ['Kind', 'Lazy'], 'man'], ['p19', ['Wrathful', 'Zealous'], 'woman'], ['p20', ['Gregarious', 'Deceitful'], 'man'],
  ['p21', ['Proud', 'Cruel', 'Greedy'], 'man'], ['p22', ['Humble', 'Kind', 'Diligent'], 'woman'], ['p23', ['Brave', 'Reckless', 'Lustful'], 'man'],
  ['p24', ['Craven', 'Quiet', 'Honest'], 'woman'], ['p25', ['Calm', 'Patient', 'Cynical'], 'man'], ['p26', ['Stubborn', 'Zealous', 'Chaste'], 'woman'],
  ['p27', ['Fickle', 'Gregarious', 'Temperate'], 'man'], ['p28', ['Wrathful', 'Deceitful', 'Lazy'], 'woman'], ['p29', ['Kind', 'Cynical', 'Fickle'], 'man'],
  ['p30', ['Proud', 'Quiet', 'Diligent'], 'woman'],
];
const FOUND = ['a drifter at the back table', 'a sellsword counting coins by the fire', 'a fighter pulled from a burning wagon', 'a wanderer who bought the whole room a round', 'a hunter who barely looked up'];

const s0 = newGame({ seed: 2152 });
/** a merc rolled the game's way, then given the hand and gender (the Looks word follows the gender; its rolled mood stays), its fallback Persona redealt */
function make(traits: string[], gender: string, i: number, captive = false): { m: Merc; req: RecruitReq } {
  const m = newMerc(s0, { captive, battle: i % 3 ? 1 : 0, ticket: `Stranger (${captive ? 'captive' : 'recruit'}) ★★: ${captive ? 'a smiling smuggler in irons' : FOUND[i % FOUND.length]}`, dropLevel: 3 });
  m.traits = m.traits.filter(t => t.kind !== 'personality').map(t => (t.kind === 'gender' ? { ...t, name: gender }
    : t.kind === 'body' ? { ...t, name: gender === 'woman' ? t.name.replace('Handsome', 'Beautiful') : t.name.replace('Beautiful', 'Handsome') } : t));
  const at = m.traits.findIndex(t => t.kind === 'mood' || t.kind === 'style');
  m.traits.splice(at < 0 ? m.traits.length : at, 0, ...traits.map(name => ({ kind: 'personality' as const, name })));
  const deal = unitArchetypes(s0.seed, m);
  m.persona = fallbackPersona(deal); m.archetypes = deal.slice(0, 1).map(d => d.name);
  s0.roster.met.push(m);
  s0.ai.requests = [];
  recruitRequest(s0, m, false, i % FOUND.length === 2 ? 'quest' : 'inn'); // D-0614: the wagon's survivor was got out by the company
  return { m, req: s0.ai.requests.find(r => r.kind === 'recruit') as RecruitReq };
}
const units = UNITS.map(([id, traits, gender], i) => ({ id, traits, gender, ...make(traits, gender, i) }));

// the cold-read file: three recruits (one, two, three traits; a woman and a man among them), exactly as sent
const show = (title: string, p: AiPrompt): string => `######## ${title}\n=== system\n${p.system}\n\n=== user\n${p.user}\n\n=== schema\n${JSON.stringify(p.schema, null, 1)}\n`;
writeFileSync(new URL('samples/persona-prompts.txt', root), [0, 8, 20].map(i => {
  const u = units[i]!;
  return show(`recruit, ${['one', 'two', 'three'][u.traits.length - 1]} trait${u.traits.length > 1 ? 's' : ''} (${u.traits.join(', ')}; ${u.gender}; stance ${u.req.stance}, ${u.req.named ? 'named' : 'not named'})`, recruitPrompt(u.req));
}).join('\n'));
if (DRY) process.exit(0);

async function call(key: string, p: AiPrompt): Promise<Record<string, unknown> | null> {
  const path = new URL(`raw/persona-r${TAG}-sonnet-${key}.json`, root);
  if (existsSync(path)) return (JSON.parse(readFileSync(path, 'utf8')) as { out: Record<string, unknown> | null }).out;
  try {
    const reply = await callClaude(p, 'sonnet', undefined, 180_000), out = JSON.parse(reply.text) as Record<string, unknown>;
    writeFileSync(path, JSON.stringify({ out, prompt: p }, null, 2));
    return out;
  } catch (e) { writeFileSync(path, JSON.stringify({ out: null, error: String(e), prompt: p }, null, 2)); return null; }
}

const outs = await Promise.all(units.map(u => call(u.id, recruitPrompt(u.req))));
const rows = units.map((u, i) => {
  const out = outs[i] ?? {}, c = checkReply(u.req, out), r = u.req, ex = (c.ok.speechExamples as string[] | undefined) ?? [];
  return {
    id: u.id,
    // the engine's inputs, as the prompt shows them
    input: {
      gender: u.gender, race: r.race, background: r.background, found: r.found, personality: u.traits, traits: r.traits, quirk: r.quirk ?? null,
      known: r.known, fights: r.fights, work: r.work, battle: r.battle, rooms: r.styles, initial: r.initial,
      fightingStyle: styleText(u.m) || null, topSkill: bestSkill(u.m),
      dealt: r.archetypes.map(a => ({ name: a.name, trait: a.trait, what: a.what })), stance: r.stance ?? null, named: r.named ?? null,
    },
    // the model's full reply, then what the game's check kept
    out,
    kept: {
      name: (c.ok.name as string) ?? null, archetypes: (c.ok.archetypes as string[]) ?? null, persona: (c.ok.persona as string) ?? null,
      background: (c.ok.background as string) ?? null, speech: (c.ok.speech as string) ?? null, cares: typeof out.cares === 'string' ? out.cares : null, greeting: (c.ok.greeting as string) ?? null,
      cardLine: ex[0] ?? null, remark: ex[1] ?? null, bio: (c.ok.bio as string) ?? null, work: c.ok.work ?? null, battle: c.ok.battle ?? null, room: c.ok.room ?? null,
    },
    archetypesOk: !c.bad.includes('archetypes'), personaOk: !c.bad.includes('persona'), bad: c.bad,
    fallbackPersona: u.m.persona,
  };
});
writeFileSync(new URL(`samples/persona-round${ROUND}.json`, root), JSON.stringify(rows, null, 2) + '\n');
const q = (x: unknown): string => (typeof x === 'string' && x ? `“${x}”` : '(rejected)');
const md = [
  `# E-0215 Persona round ${ROUND}${TAG !== ROUND ? ` (${TAG})` : ''} (Sonnet stand-in, ${Number(ROUND) >= 3 ? 'D-0622' : 'D-0619'})`, '',
  'Thirty recruits (mercs, no captives): 8 of one personality trait, 12 of two, 10 of three, both genders, all 24 traits. Summary table first, then each recruit in full: the engine\'s inputs (the six dealt archetypes with the trait that dealt each) and every field the call wrote, as the game\'s check kept it. Fallback: the Persona with the AI off.', '',
  '| id | traits | gender | took | Persona | ok (arch / persona) | fallback |', '|---|---|---|---|---|---|---|',
  ...rows.map(r => `| ${r.id} | ${r.input.personality.join(', ')} | ${r.input.gender} | ${Array.isArray(r.out.archetypes) ? (r.out.archetypes as string[]).join(' + ') : '-'} | ${r.out.persona ?? '-'} | ${r.archetypesOk ? 'yes' : 'NO'} / ${r.personaOk ? 'yes' : 'NO'} | ${r.fallbackPersona} |`),
  '', '| id | Persona | speech | cares | stance | named | greeting | card line |', '|---|---|---|---|---|---|---|---|',
  ...rows.map(r => `| ${r.id} | ${r.kept.persona ?? '-'} | ${r.kept.speech ?? '-'} | ${r.kept.cares ?? '-'} | ${r.input.stance ?? '-'} | ${r.input.named ? 'yes' : 'no'} | ${q(r.kept.greeting)} | ${q(r.kept.cardLine)} |`),
  '',
  ...rows.flatMap(r => [
    `## ${r.id} ${r.kept.name ?? '(name rejected)'}: ${r.input.personality.join(', ')} (${r.input.gender})`, '',
    `- **Inputs:** ${r.input.race} ${r.input.gender}, once a ${r.input.background.toLowerCase()}; met as ${r.input.found}. Traits shown: ${r.input.traits.join(', ')}.${r.input.quirk ? ` Quirk: ${r.input.quirk}.` : ''} Top skill: ${r.input.topSkill}; fighting style: ${r.input.fightingStyle ?? 'none'}; knows ${r.input.known.join(', ') || '-'}; fights with ${r.input.fights.join(', ') || '-'}; work deal ${r.input.work.deal.join(', ') || '-'} (pick ${r.input.work.n}); battle deal ${r.input.battle.deal.join(', ') || '-'} (pick ${r.input.battle.n}).`,
    `- **Dealt:** ${r.input.dealt.map(d => `${d.name} (${d.trait})`).join(', ')}${r.input.stance ? ` · **Stance:** ${r.input.stance} · **Named:** ${r.input.named ? 'yes' : 'no'}` : ''}`,
    `- **Took:** ${Array.isArray(r.out.archetypes) ? (r.out.archetypes as string[]).join(' + ') : '-'} · **Persona:** ${q(r.out.persona)}${r.personaOk && r.archetypesOk ? '' : ` (check: ${r.bad.join(', ')})`}`,
    `- **Trade:** ${r.kept.background ?? '-'} · **Picks:** work ${JSON.stringify(r.kept.work)}, battle ${JSON.stringify(r.kept.battle)}, room ${r.kept.room ?? '-'} · **Speech:** ${r.kept.speech ?? '-'}${r.kept.cares ? ` · **Cares:** ${r.kept.cares}` : ''}`,
    `- **Greeting:** ${q(r.kept.greeting)}`, `- **Card line:** ${q(r.kept.cardLine)} · **Remark:** ${q(r.kept.remark)}`, `- **Bio:** ${r.kept.bio ?? '(rejected)'}`,
    ...(r.bad.length ? [`- Rejected fields: ${r.bad.join(', ')}`] : []), '',
  ]),
];
writeFileSync(new URL(`samples/persona-round${ROUND}.md`, root), md.join('\n'));
console.log(JSON.stringify(rows.map(r => ({ id: r.id, traits: r.input.personality.join(','), took: r.out.archetypes, persona: r.out.persona, bad: r.bad })), null, 0));
