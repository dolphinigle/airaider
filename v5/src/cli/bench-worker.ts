// The bench's seed worker (`--jobs N`, bench.ts): a forked child that applies the run's overrides once, then plays each seed the
// parent hands it and sends the whole SeedRun back (advanced IPC serialization: structured clone, so Infinity and undefined survive).
import { applySets, playSeed } from './bench';
import { setIgnoreOptional, setProfile } from './policy';

type Msg = { t: 'init'; sets?: string; profile?: string; ignore: boolean } | { t: 'seed'; i: number; seed: number; weeks: number };
process.on('message', (m: Msg) => {
  if (m.t === 'init') { applySets(m.sets); if (m.profile) setProfile(m.profile); setIgnoreOptional(m.ignore); return; }
  process.send!({ i: m.i, run: playSeed(m.seed, m.weeks) });
});
