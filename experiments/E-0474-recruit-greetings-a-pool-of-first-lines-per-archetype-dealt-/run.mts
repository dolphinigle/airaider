// E-0474 (D-1103 point 1214; the designer: "pls fix the intro dialogues, most are saying "yeah, im xxx. im yyy"???" / "i would suggest you to
// do something similar: create like 100-200 lines PER ARCHETYPE then engine can randomly give some it to the ai as inspiration"): the pool of
// first greetings, written once by Sonnet through the local claude CLI, one job per archetype (150). Run from v5:
//   npx tsx ../experiments/E-0474-*/run.mts run [regex]   (raw answers cached in raw/pool-<archetype>.json; a cached job is skipped)
//   npx tsx ../experiments/E-0474-*/run.mts merge         (checks, dedupes, writes v5/src/engine/data/greetings.json)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { callClaude } from '../../v5/src/ai/claude';
import { arr, obj, str } from '../../v5/src/ai/prompts/common';

const HERE = dirname(fileURLToPath(import.meta.url)), REPO = resolve(HERE, '../..'), RAW = join(HERE, 'raw');
mkdirSync(RAW, { recursive: true });
const A = JSON.parse(readFileSync(join(REPO, 'v5/src/engine/data/archetypes.json'), 'utf8')).archetypes as { name: string; what: string; gender: string; talk?: string }[];
const file = (name: string): string => join(RAW, `pool-${name.replace(/[^a-z0-9]+/gi, '-')}.json`);

const RULES = `You write the first words a person says out loud when they meet the leader of a small mercenary company, in a fantasy world. The leader may hire them; they have only just met. The bar is Animal Crossing dialogue: what a real person would actually say, plain everyday words, short sentences, fillers welcome ("uh", "hm", "so").
Each line:
- eight to sixteen words, one to three short sentences, sounding exactly like the kind of person given (their manner, their rhythm, the small things they care about);
- fits anyone of that kind: no names (theirs or anyone's), no trade, skill or weapon, no place names, no numbers;
- spoken to the leader's face, right now. Things a stranger does not say on meeting are left out: metaphors, sayings, punchlines, life stories.
Vary the shape across the set. Use all of these, mixed: a question to the leader; a remark on the camp, the food, the weather or the leader's looks; a complaint; a small joke; a short nod and a few words; terms or pay; why they came (heard you were hiring, nowhere better to be, owe you one, want a fight, want to see what you are like); how they feel right now. Most lines open with something other than "I".
Their stance toward joining varies too: a few are keen, most are weighing the company up, and some barely care. Nobody begs or fawns.
Every line different in its words and its opening. Samples of the register (other kinds of people): "Oh. You're the one hiring? Thought you'd be taller." / "Is there food here? I walked all morning." / "Pay's weekly, right? Good. Then we can talk." / "Hmph. It's not like I came here for you or anything."`;

// D-1103 point 1386 (the designer, 2026-12-11: "brainwashed should have smaller sentences, like unnaturally, kinda like mind controlled
// dialogues. eg.., Go...ing."): an archetype whose voice breaks the register above gets its own paragraph after the rules
const VOICE: Record<string, string> = {
  brainwashed: "This kind of person speaks unnaturally, like someone under mind control; for them this replaces the register, length and shape rules above: flat, mechanical, very short broken phrases; four to eight words, in two to four tiny fragments; pauses inside or between words, written as an ellipsis (\"Go...ing.\", \"Yes. ...Yes.\", \"Serve... the leader.\"); a few stock phrases come back again and again (\"All is well.\", \"Happy... to serve.\", \"Yes. ...Yes.\"); no fillers, no jokes, nothing witty, clever or self-aware, no feelings explained; plain statements, an echo, a plain question. Still plain words, still no names or numbers. Samples of the register (this kind of person): \"Hello. ...Leader. I... serve.\" / \"New... leader. Good. ...Good.\" / \"Work. Give... me... work, please.\"",
};

// D-1103 point 1386: lines Claude's read dropped as witty, self-aware or open to a suggestive reading (the designer rejects clever lines)
const DROP: Record<string, string[]> = { brainwashed: ['Agreed. ...What did I agree?', 'Tall. You are... tall. Or not.', 'Please... use me. For tasks.'] };

const jobs = A.map(a => ({
  key: a.name, system: VOICE[a.name] ? `${RULES}\n\n${VOICE[a.name]}` : RULES,
  user: `The kind of person: ${a.name}${a.gender === 'man' ? ' (a man)' : a.gender === 'woman' ? ' (a woman)' : ''}. ${a.what}${a.talk ? ` How they talk: ${a.talk}.` : ''}\n\nWrite one hundred sixty lines for this kind of person.`,
  schema: obj({ lines: arr(str, 180, 140) }),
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
  // Kept: a line of 4-18 words and at most 120 characters (the greeting's caps are 22 words and 140, leaving room for the skill and the
  // name the call adds), no digit or markup, no capitalised word mid-sentence (a name or a place; "I" and its forms aside,
  // and a word the archetype's talk cue capitalises, as the opportunist's "Chief"; an archetype whose cue gives itself a title or names its
  // moves keeps its capitals: the chuunibyou kinds), once in its archetype (case and punctuation aside).
  const pool: Record<string, string[]> = {}, report: string[] = [];
  let raw = 0, kept = 0;
  for (const a of A) {
    const out = existsSync(file(a.name)) ? JSON.parse(readFileSync(file(a.name), 'utf8')).out as { lines: string[] } : undefined;
    const seen = new Set<string>(), xs: string[] = [], freeCaps = /title|move|dark lord/.test(a.talk ?? ''), cued = new Set((a.talk ?? '').match(/\b[A-Z][a-z]+\b/g) ?? []);
    for (const l0 of out?.lines ?? []) {
      raw++;
      // a quote inside a line becomes single (the prompt wraps each line in double quotes)
      const l = l0.trim().replace(/^["“](.*)["”]$/, '$1').replace(/["“”]/g, "'").replace(/\s+/g, ' '), k = l.toLowerCase().replace(/[^a-z ]/g, '').trim(), w = l.split(' ').length;
      const midCaps = !freeCaps && l.split(/(?<=[.!?…]["”]?)\s+/).some(s => s.split(' ').slice(1).some(x => /^[A-Z]/.test(x) && !/^I(?:'[a-z]+)?\W*$/.test(x) && !cued.has(x.replace(/\W/g, ''))));
      if (w < 4 || w > 18 || l.length > 120 || /[\d{}<>*_`\n]/.test(l) || midCaps || seen.has(k) || DROP[a.name]?.includes(l)) continue;
      seen.add(k); xs.push(l);
    }
    pool[a.name] = xs; kept += xs.length;
    report.push(`${a.name} ${xs.length}/${out?.lines.length ?? 0}`);
  }
  writeFileSync(join(REPO, 'v5/src/engine/data/greetings.json'), JSON.stringify(pool, null, 1) + '\n');
  const sizes = Object.values(pool).map(x => x.length);
  console.log(`kept ${kept} of ${raw}; per archetype min ${Math.min(...sizes)} max ${Math.max(...sizes)}; missing ${A.filter(a => !pool[a.name]?.length).map(a => a.name).join(', ') || 'none'}`);
  console.log(report.join('; '));
} else console.log(jobs.length, 'jobs\n', jobs[0]!.system, '\n\n', jobs[0]!.user);
