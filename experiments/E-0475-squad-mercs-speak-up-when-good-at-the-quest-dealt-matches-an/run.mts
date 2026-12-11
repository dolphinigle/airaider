// E-0475 (D-1103 point 1216; the designer: "is merc commenting if they are good at the quest done? ... things lik eE"leave it to me" or
// something depending on their archetype etc." / "(that ai warite)S" / "(as always this is folded to the same query that ask ai to flavor a
// quest run)"): the pool of short lines a merc says at a quest's start when the job suits them (sure) or goes against them (worried), written
// once by Sonnet through the local claude CLI, one job per archetype (150). Run from v5:
//   npx tsx ../experiments/E-0475-*/run.mts run [regex]   (raw answers cached in raw/pool-<archetype>.json; a cached job is skipped)
//   npx tsx ../experiments/E-0475-*/run.mts merge         (checks, dedupes, writes v5/src/engine/data/remarks.json)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { callClaude } from '../../v5/src/ai/claude';
import { arr, obj, str } from '../../v5/src/ai/prompts/common';

const HERE = dirname(fileURLToPath(import.meta.url)), REPO = resolve(HERE, '../..'), RAW = join(HERE, 'raw');
mkdirSync(RAW, { recursive: true });
const A = JSON.parse(readFileSync(join(REPO, 'v5/src/engine/data/archetypes.json'), 'utf8')).archetypes as { name: string; what: string; gender: string; talk?: string }[];
const file = (name: string): string => join(RAW, `pool-${name.replace(/[^a-z0-9]+/gi, '-')}.json`);
const N = 60; // asked per tone; ~50 kept after the checks

const RULES = `You write short lines a mercenary says to their squadmates as a quest sets out, in a fantasy world. Two sets:
sure: the job ahead suits them. Something about it plays to what they are good at, and they step up, glad or calm about it ("leave it to me").
worried: the job ahead goes against them. Something about it works against how they fight, and they say so, uneasy or grumpy about it.
The bar is Animal Crossing dialogue: what a real person would actually say, plain everyday words, fillers welcome ("oh", "hm", "ugh").
Each line:
- two to seven words, one or two short sentences, sounding exactly like the kind of person given (their manner, their rhythm);
- fits any reason the job suits them or does not (beasts to calm, a lock to pick, foes that their way of fighting beats, foes that shrug it off): so it speaks of "this", "it", "this job", "today" or "me", and names no foe, thing, weapon, skill, element, place, person or number;
- said out loud, right now. Metaphors, sayings and punchlines are left out.
Vary the shape: a short claim, a question, a grumble, an aside to a squadmate, a nod and a few words, a feeling. Most lines open with something other than "I".
Every line different in its words and its opening. Samples of the register (other kinds of people): sure: "Oh, this one's mine." / "Finally. My kind of job." / "Stand back. I've got it." worried: "Hm. Not my kind of job." / "Ugh. This is going to hurt." / "Don't count on me much here."`;

// D-1103 point 1386 (the designer, 2026-12-11: "brainwashed should have smaller sentences, like unnaturally, kinda like mind controlled
// dialogues. eg.., Go...ing."): an archetype whose voice breaks the register above gets its own paragraph after the rules
const VOICE: Record<string, string> = {
  brainwashed: "This kind of person speaks unnaturally, like someone under mind control; for them this replaces the register, length and shape rules above: flat, mechanical, very short broken phrases; two to five words; pauses inside or between words, written as an ellipsis (\"Go...ing.\", \"Yes. ...Yes.\", \"Serve... the leader.\"); a few stock phrases come back again and again (\"All is well.\", \"Happy... to serve.\", \"Yes. ...Yes.\"); no fillers, no jokes, nothing witty, clever or self-aware, no feelings explained; plain statements, an echo, a plain question. Still plain words, still no names or numbers. Samples of the register (this kind of person): sure: \"Yes. ...Can do.\" / \"This... is mine. Serve.\" worried: \"Not... trained. ...Sorry.\" / \"Wrong. This is... wrong.\"",
};

// D-1103 point 1386: lines Claude's read dropped as witty, self-aware or open to a suggestive reading (the designer rejects clever lines)
const DROP: Record<string, string[]> = { brainwashed: ['Oh no... is forbidden. Proceeding.', 'Use me... today.', 'Punish me... later.'] };

const jobs = A.map(a => ({
  key: a.name, system: VOICE[a.name] ? `${RULES}\n\n${VOICE[a.name]}` : RULES,
  user: `The kind of person: ${a.name}${a.gender === 'man' ? ' (a man)' : a.gender === 'woman' ? ' (a woman)' : ''}. ${a.what}${a.talk ? ` How they talk: ${a.talk}.` : ''}\n\nWrite ${N} sure lines and ${N} worried lines for this kind of person.`,
  schema: obj({ sure: arr(str, N + 10, N - 10), worried: arr(str, N + 10, N - 10) }),
}));

if (process.argv[2] === 'run') {
  const only = process.argv[3] ? new RegExp(process.argv[3]) : null;
  let next = 0, done = 0;
  const work = async (): Promise<void> => {
    while (next < jobs.length) {
      const j = jobs[next++]!, f = file(j.key);
      if (existsSync(f) || (only && !only.test(j.key))) continue;
      for (let tries = 0; tries < 2; tries++) {
        try {
          const r = await callClaude({ name: 'pool', system: j.system, user: j.user, schema: j.schema }, 'sonnet', undefined, 600_000);
          writeFileSync(f, JSON.stringify({ key: j.key, user: j.user, out: JSON.parse(r.text), tokensIn: r.tokensIn, tokensOut: r.tokensOut }));
          console.log(`${j.key} ok (${++done})`);
          break;
        } catch (e) { console.log(`${j.key} failed: ${String(e).slice(0, 160)}`); }
      }
    }
  };
  await Promise.all([work(), work()]);
} else if (process.argv[2] === 'merge') {
  // Kept: a line of 2-8 words and at most 50 characters (a bubble is three to eight words, ten at most, P.ai.dialogueWords), no digit or
  // markup, no capitalised word mid-sentence (a name or a place; "I" and its forms aside), no word for a way of fighting (GEAR), once in
  // its archetype and tone (case and punctuation aside), and not in both tones.
  // the cold read (E-0475): "Oof. My fists won't help here." dealt to a dark-magic caster; a line naming a way of fighting fits only some
  // mercs of the kind, so it goes
  const GEAR = /\b(fists?|punch\w*|swords?|blades?|axes?|bows?|arrows?|spells?|magic\w*|fire|frost|ice|lightning|holy|steel|shields?|daggers?|knife|knives|hammers?|claws?|weapons?|muscles?)\b/i;
  const pool: Record<string, { sure: string[]; worried: string[] }> = {}, report: string[] = [];
  let raw = 0, kept = 0;
  const clean = (xs0: string[] | undefined, seen: Set<string>, drop: readonly string[] = []): string[] => {
    const xs: string[] = [];
    for (const l0 of xs0 ?? []) {
      raw++;
      const l = l0.trim().replace(/^["“]|["”]$/g, '').replace(/\s+/g, ' '), k = l.toLowerCase().replace(/[^a-z ]/g, '').trim(), w = l.split(' ').length;
      const midCaps = l.split(/(?<=[.!?…]["”]?)\s+/).some(s => s.split(' ').slice(1).some(x => /^[A-Z]/.test(x) && !/^I(?:'[a-z]+)?\W*$/.test(x)));
      if (w < 2 || w > 8 || l.length > 50 || /[\d{}<>*_`\n]/.test(l) || midCaps || seen.has(k) || GEAR.test(l) || drop.includes(l)) continue;
      seen.add(k); xs.push(l);
    }
    return xs;
  };
  for (const a of A) {
    const out = existsSync(file(a.name)) ? JSON.parse(readFileSync(file(a.name), 'utf8')).out as { sure: string[]; worried: string[] } : undefined;
    const seen = new Set<string>(), sure = clean(out?.sure, seen, DROP[a.name]), worried = clean(out?.worried, seen, DROP[a.name]);
    pool[a.name] = { sure, worried }; kept += sure.length + worried.length;
    report.push(`${a.name} ${sure.length}+${worried.length}`);
  }
  writeFileSync(join(REPO, 'v5/src/engine/data/remarks.json'), JSON.stringify(pool, null, 1) + '\n');
  const sizes = Object.values(pool).flatMap(x => [x.sure.length, x.worried.length]);
  console.log(`kept ${kept} of ${raw}; per archetype and tone min ${Math.min(...sizes)} max ${Math.max(...sizes)}; missing ${A.filter(a => !pool[a.name]?.sure.length).map(a => a.name).join(', ') || 'none'}`);
  console.log(report.join('; '));
} else console.log(jobs.length, 'jobs\n', jobs[0]!.system, '\n\n', jobs[0]!.user);
