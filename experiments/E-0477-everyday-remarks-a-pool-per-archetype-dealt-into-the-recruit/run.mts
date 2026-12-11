// E-0477 (D-1103 point 1281; the designer: "pls check why ai really likes wording things like "mind the rope, it bites"" / "yup fix it." /
// "how bout 100 per archetype instead?"): the pool of everyday remarks, written once by Sonnet through the local claude CLI, one job per
// archetype (150), as E-0474's greetings. Run from v5:
//   npx tsx ../experiments/E-0477-*/run.mts run [regex]   (raw answers cached in raw/pool-<archetype>.json; a cached job is skipped)
//   npx tsx ../experiments/E-0477-*/run.mts review [regex] (Sonnet reads each archetype's pool and marks the lines to drop; raw/review-<archetype>.json)
//   npx tsx ../experiments/E-0477-*/run.mts top          (a second writer round for each archetype kept under 100, told what was dropped; raw/top-<archetype>.json; review again)
//   npx tsx ../experiments/E-0477-*/run.mts merge         (checks, dedupes, drops the review's lines, writes v5/src/engine/data/small-talk.json)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { callClaude } from '../../v5/src/ai/claude';
import { arr, obj, str } from '../../v5/src/ai/prompts/common';

const HERE = dirname(fileURLToPath(import.meta.url)), REPO = resolve(HERE, '../..'), RAW = join(HERE, 'raw');
mkdirSync(RAW, { recursive: true });
const A = JSON.parse(readFileSync(join(REPO, 'v5/src/engine/data/archetypes.json'), 'utf8')).archetypes as { name: string; what: string; gender: string; talk?: string }[];
const file = (name: string, kind = 'pool'): string => join(RAW, `${kind}-${name.replace(/[^a-z0-9]+/gi, '-')}.json`);
const N = 120; // asked per archetype; about 100 kept after the checks

// D-0624's subjects (work, food, a squadmate, the camp, an animal, gear, sleep, the road), so the remark stops defaulting to the weather
const RULES = `You write everyday remarks a mercenary makes around the company's fort on an ordinary day, in a fantasy world: small talk to the leader or a squadmate in passing. The bar is Animal Crossing dialogue: what a real person would actually say, plain everyday words, fillers welcome ("oh", "hm", "ugh").
Each line:
- three to nine words, one or two short sentences, sounding exactly like the kind of person given (their manner, their rhythm, the small things they care about);
- about one small, real thing, said plainly: every word means what it says, and things do only what they really do (a mule kicks, the wind is cold, a rope burns your hands);
- fits anyone of that kind: no names (theirs or anyone's), no trade, skill or weapon, no place names, no numbers.
Spread the subjects across the set, each about as often: their chores and work around the fort; the food; sleep and their bed; a squadmate (as "someone", "the new one", "my bunkmate", never a name); the fort and its rooms; an animal about the place; their clothes and kit; the road and walking; the leader; how they feel today; a small plan for later. The weather a few times at most.
Vary the shape: a plain statement, a question, a complaint, a small piece of news, an aside, a thanks. Most lines open with something other than "I".
Every line different in its words and its opening. Samples of the register (other kinds of people): "Got the fence fixed. Took all morning." / "Whoever made the porridge, thank you." / "My bunkmate snores all night." / "Somebody left the gate open again." / "My boots are falling apart."`;

// D-1103 point 1386 (the designer, 2026-12-11: "brainwashed should have smaller sentences, like unnaturally, kinda like mind controlled
// dialogues. eg.., Go...ing."): an archetype whose voice breaks the register above gets its own paragraph after the rules
const VOICE: Record<string, string> = {
  brainwashed: "This kind of person speaks unnaturally, like someone under mind control; for them this replaces the register, length and shape rules above: flat, mechanical, very short broken phrases; three to six words; pauses inside or between words, written as an ellipsis (\"Go...ing.\", \"Yes. ...Yes.\", \"Serve... the leader.\"); a few stock phrases come back again and again (\"All is well.\", \"Happy... to serve.\", \"Yes. ...Yes.\"); no fillers, no jokes, nothing witty, clever or self-aware, no feelings explained; plain statements, an echo, a plain question. Still plain words, still no names or numbers. Samples of the register (this kind of person): \"Floor... swept. All is well.\" / \"Ate. ...Ate the soup.\" / \"Boots... clean. Good boots.\"",
};

const jobs = A.map(a => ({
  key: a.name, system: VOICE[a.name] ? `${RULES}\n\n${VOICE[a.name]}` : RULES,
  user: `The kind of person: ${a.name}${a.gender === 'man' ? ' (a man)' : a.gender === 'woman' ? ' (a woman)' : ''}. ${a.what}${a.talk ? ` How they talk: ${a.talk}.` : ''}\n\nWrite one hundred twenty lines for this kind of person.`,
  schema: obj({ lines: arr(str, N + 15, N - 15) }),
}));

// the designer, 2026-12-09: "make sure they are high quality then, no more of the "bites" thing and other weird ass stuffs"
const REVIEW = `You check lines of everyday small talk written for a kind of person in a fantasy mercenary game, before they are used as examples for a cheap model. The bar is Animal Crossing dialogue and one test: would a real person of this kind actually say this, out loud, in passing, in these words?
Keep a line only when all of these hold:
- it says one small, real thing plainly, and every word means what it says: things do only what they really do (a rope does not bite, walls do not listen, the wind does not howl at anyone);
- it reads clearly the first time, with nothing odd, forced, clever or quotable about it;
- it sounds like this kind of person;
- it fits any leader and any company: no title or form of address that fixes the leader's sex or rank (lord, lady, sir, ma'am, captain), no names.
List every line that fails, with its number and a few words on why. Most lines should pass; list only real failures.`;
// the writer rounds and their reviews: the first (pool-), the top-up (top-)
const ROUNDS = [['pool', 'review'], ['top', 'review-top']] as const;
const linesOf = (name: string, kind: string): string[] => existsSync(file(name, kind)) ? (JSON.parse(readFileSync(file(name, kind), 'utf8')).out as { lines: string[] }).lines : [];
const dropsOf = (name: string, kind: string): { line: string; why: string }[] => existsSync(file(name, kind)) ? JSON.parse(readFileSync(file(name, kind), 'utf8')).drop : [];
const reviewJobs = ROUNDS.flatMap(([w, r]) => A.flatMap(a => {
  const lines = linesOf(a.name, w);
  return lines.length ? [{ key: a.name, out: r, lines, user: `The kind of person: ${a.name}. ${a.what}${a.talk ? ` How they talk: ${a.talk}.` : ''}\n\nThe lines:\n${lines.map((l, i) => `${i + 1}. ${l}`).join('\n')}` }] : [];
}));
const KEEP = 100;
/** the lines merge keeps for one archetype (both rounds, each minus its review's drops), and the round lines it saw */
function keptFor(a: { name: string; talk?: string }): { xs: string[]; raw: number; dropped: number; reviewed: boolean } {
  const seen = new Set<string>(), xs: string[] = [], freeCaps = /title|move|dark lord/.test(a.talk ?? ''), cued = new Set((a.talk ?? '').match(/\b[A-Z][a-z]+\b/g) ?? []);
  let raw = 0, dropped = 0, reviewed = true;
  for (const [w, r] of ROUNDS) {
    const ls = linesOf(a.name, w);
    if (ls.length && !existsSync(file(a.name, r))) reviewed = false;
    const rv = new Set(dropsOf(a.name, r).map(d => d.line));
    for (const l0 of ls) {
      raw++;
      const l = l0.trim().replace(/^["“](.*)["”]$/, '$1').replace(/["“”]/g, "'").replace(/\s+/g, ' '), k = l.toLowerCase().replace(/[^a-z ]/g, '').trim(), n = l.split(' ').length;
      const midCaps = !freeCaps && l.split(/(?<=[.!?…]["”']?)\s+/).some(x => x.split(' ').slice(1).some(y => /^[A-Z]/.test(y) && !/^I(?:'[a-z]+)?\W*$/.test(y) && !cued.has(y.replace(/\W/g, ''))));
      if (rv.has(l0)) { dropped++; continue; }
      // the designer, 2026-12-09: "just dont have reviews etc": the review stopped at 91 of 150; its two commonest faults are filtered in code for all (E-0478's FIGURATIVE and ADDRESS)
      if (/\b(bites?|biting|bit me|stings? (?:me|you)|howls? at|whispers? to me|screams? at|sings? to me|groans? at|creaks? at|calling my name|kicked the bucket)\b/i.test(l) || /\b(my lord|my lady|milord|milady|sir|ma'am|madam|captain|commander|boss)\b/i.test(l)) { dropped++; continue; }
      if (n < 3 || n > 9 || l.length > 60 || /[\d{}<>*_`\n]/.test(l) || midCaps || seen.has(k)) continue;
      seen.add(k); xs.push(l);
    }
  }
  return { xs: xs.slice(0, KEEP), raw, dropped, reviewed };
}

if (process.argv[2] === 'review') {
  const only = process.argv[3] ? new RegExp(process.argv[3]) : null;
  let next = 0, done = 0;
  const work = async (): Promise<void> => {
    while (next < reviewJobs.length) {
      const j = reviewJobs[next++]!, f = file(j.key, j.out);
      if (existsSync(f) || (only && !only.test(j.key))) continue;
      for (let tries = 0; tries < 2; tries++) {
        try {
          const r = await callClaude({ name: 'review', system: REVIEW, user: j.user, schema: obj({ drop: arr(obj({ n: { type: 'integer' } as never, why: str })) }) }, 'sonnet', undefined, 600_000);
          const drop = (JSON.parse(r.text) as { drop: { n: number; why: string }[] }).drop.map(d => ({ ...d, line: j.lines[d.n - 1] ?? '' }));
          writeFileSync(f, JSON.stringify({ key: j.key, drop }, null, 1));
          console.log(`${j.key} reviewed: ${drop.length} of ${j.lines.length} dropped (${++done})`);
          break;
        } catch (e) { console.log(`${j.key} review failed: ${String(e).slice(0, 160)}`); }
      }
    }
  };
  await Promise.all([work(), work()]);
} else if (process.argv[2] === 'top') {
  const todo = A.filter(a => existsSync(file(a.name)) && !existsSync(file(a.name, 'top')) && keptFor(a).xs.length < KEEP);
  console.log(`${todo.length} archetypes under ${KEEP}`);
  let next = 0, done = 0;
  const work = async (): Promise<void> => {
    while (next < todo.length) {
      const a = todo[next++]!, k = keptFor(a), want = Math.ceil((KEEP - k.xs.length) * 1.4) + 10, drops = dropsOf(a.name, 'review').slice(0, 12);
      const user = `The kind of person: ${a.name}${a.gender === 'man' ? ' (a man)' : a.gender === 'woman' ? ' (a woman)' : ''}. ${a.what}${a.talk ? ` How they talk: ${a.talk}.` : ''}\n\nAn earlier set for this kind of person lost these lines in review, for the reason given:\n${drops.map(d => `- "${d.line}": ${d.why}`).join('\n')}\nThey speak to the leader as "you", or with no address at all.\n\nWrite ${want} new lines for this kind of person, each different from these: ${k.xs.slice(0, 40).map(x => `"${x}"`).join(' ')}`;
      for (let tries = 0; tries < 2; tries++) {
        try {
          const r = await callClaude({ name: 'pool', system: RULES, user, schema: obj({ lines: arr(str, want + 15, Math.max(5, want - 15)) }) }, 'sonnet', undefined, 600_000);
          writeFileSync(file(a.name, 'top'), JSON.stringify({ key: a.name, user, out: JSON.parse(r.text), tokensIn: r.tokensIn, tokensOut: r.tokensOut }));
          console.log(`${a.name} topped up: ${want} asked (${++done})`);
          break;
        } catch (e) { console.log(`${a.name} top failed: ${String(e).slice(0, 160)}`); }
      }
    }
  };
  await Promise.all([work(), work()]);
} else if (process.argv[2] === 'run') {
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
  // Kept (keptFor): both rounds minus their reviews' drops; a line of 3-9 words (the speech example's own length) and at most 60
  // characters, no digit or markup, no capitalised word mid-sentence (a name or a place; "I" and its forms aside, and a word the
  // archetype's talk cue capitalises; the chuunibyou kinds keep their capitals, E-0474), once in its archetype (case and punctuation
  // aside). The figurative count is reported, not filtered.
  const FIG = /\b(bites?|biting|bit me|stings?|howls?|whispers?|screams?|sings?|groans?|creaks? at)\b/i;
  const pool: Record<string, string[]> = {}, report: string[] = [], unreviewed: string[] = [];
  let raw = 0, kept = 0, fig = 0, dropped = 0;
  for (const a of A) {
    const k = keptFor(a);
    pool[a.name] = k.xs; kept += k.xs.length; raw += k.raw; dropped += k.dropped; fig += k.xs.filter(x => FIG.test(x)).length;
    if (!k.reviewed) unreviewed.push(a.name);
    report.push(`${a.name} ${k.xs.length}/${k.raw}`);
  }
  writeFileSync(join(REPO, 'v5/src/engine/data/small-talk.json'), JSON.stringify(pool, null, 1) + '\n');
  const sizes = Object.values(pool).map(x => x.length);
  console.log(`kept ${kept} of ${raw}; per archetype min ${Math.min(...sizes)} max ${Math.max(...sizes)}; under ${KEEP}: ${sizes.filter(x => x < KEEP).length}; figurative-word lines ${fig}; dropped by the review ${dropped}; unreviewed ${unreviewed.join(', ') || 'none'}`);
  console.log(report.join('; '));
} else console.log(jobs.length, 'jobs\n', jobs[0]!.system, '\n\n', jobs[0]!.user);
