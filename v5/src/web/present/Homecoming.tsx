// The homecoming (D-1117; presentation-plan.md "The build" item 3, D-1103 points 182, 186): the squad walks back to the fort's Entrance
// (point 889: over the hold's panorama, scene.ts homePlace; the training yard when the Entrance's art is missing); one card
// a merc comes up after the other (badges, the boss it slew, the XP filling, a level-up, their line, said on the stage too; its numbers are the recap's chart). The reward flow
// mounts it once the run has ended (Reward.tsx); Skip lands it all at once. The quest's full stats show once beneath it (Recap).
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameState, Merc } from '../../engine/types';
import { homecoming, type HomeCard } from '../../engine/index';
import { StageView } from '../stage/StageView';
import type { Stage } from '../stage/stage';
import { Face } from '../ui';
import type { Mood } from '../look';
import { Panel, num, tip, useUnitCard } from '../kit';
import { faceKey, useSpeakOnShow } from '../voice';
import { SkillIcon } from '../SkillIcon';
import { pct } from '../look';
import { homePlace, mercSpec } from './scene';
import { holdData } from '../hold/art';
import { hold } from './march';
import { playOnce, presentSound } from './sound';
import './present.css';

const CARD_MS = 900;      // a card's beat at 1x: the next one comes up after it
const pctOf = (x: number, need: number | null): number => (need ? Math.max(0, Math.min(100, (100 * x) / need)) : 100);

/** One merc's card: face, name, badges, part, the XP bar filling (a level-up fills it, flashes, then shows the new bar), its line. */
function HomeCardView({ s, c, shown, win }: { s: GameState; c: HomeCard; shown: boolean; win: boolean }) {
  const m = s.roster.mercs.find(x => x.id === c.unit) ?? s.roster.thralls.find(x => x.id === c.unit), card = useUnitCard(), hurt = c.badges.some(b => b.kind === 'hurt');
  // D-1159: the AI's face for its line when it gave one, else the rule's
  const mood: Mood = (c.face as Mood | null) ?? (hurt ? 'shocked' : c.badges.some(b => b.kind === 'mvp') || c.leveled ? 'happy' : win ? 'neutral' : 'serious');
  const [phase, setPhase] = useState(0); // 0 the bar before, 1 filled (to after, or full on a level-up), 2 the level-up's new bar
  useSpeakOnShow(m, shown && c.line ? faceKey(mood) : null, `${c.unit}:${shown}`);
  useEffect(() => {
    if (!shown) return;
    const ts = [setTimeout(() => setPhase(1), 60)];
    if (c.leveled) ts.push(setTimeout(() => setPhase(2), 700));
    return () => ts.forEach(clearTimeout);
  }, [shown, c.leveled]);
  const x = c.xp, w = !x ? 0 : phase === 0 ? pctOf(x.before, x.need) : phase === 1 ? (c.leveled ? 100 : pctOf(x.after, x.need)) : pctOf(x.after, x.need);
  return (
    <figure className={`hm-card${shown ? ' on' : ''}${c.badges.some(b => b.kind === 'mvp') ? ' mvp' : ''}${phase === 2 ? ' up' : ''}`} data-testid="victor" data-card={m ? c.unit : undefined}
      onClick={m ? () => card.openUnit(c.unit) : undefined} style={m ? { cursor: 'pointer' } : undefined}>
      <span className="hm-face"><Face m={m} name={c.name} mood={mood} /></span>
      <figcaption className="hm-body">
        <b className="hm-name">{c.name}</b>
        {/* D-1103 point 1217: the stats are the recap's chart below; the card keeps what the chart does not show, as chips (the boss it slew) */}
        {(c.badges.length > 0 || c.slew) && <span className="hm-badges">
          {c.slew && <span className="hm-badge boss" data-testid="home-slew" {...tip(['Struck the boss down', c.slew])}><span aria-hidden="true">🗡</span> Slew {c.slew}</span>}
          {c.badges.map(b => <span key={b.kind} className={`hm-badge ${b.kind}`} data-testid="home-badge" data-kind={b.kind}><span aria-hidden="true">{b.icon}</span> {b.text}</span>)}
        </span>}
        {x && <span className="hm-xp" {...tip(['Merc XP this week', x.need != null ? `${num(Math.round(x.after))} of ${num(x.need)}` : 'top level'])}>
          <span className="hm-xplab"><span>XP</span><b>+{num(Math.round(x.got))}</b>{x.need != null && <span>{num(Math.round(x.after))} / {num(x.need)}</span>}</span>
          <span className="hm-bar"><i style={{ width: `${w}%`, transition: phase === 2 ? 'none' : undefined }} /></span>
        </span>}
        {c.leveled && <span className={`hm-lvup${phase === 2 ? ' on' : ''}`} data-testid="home-lvup">LEVEL UP · Lv {c.leveled.from} → {c.leveled.to}</span>}
        {c.held && <span className="hm-held" data-testid="lvl-held">🔒 {c.held}</span>}
        {c.line && <span className="hm-line" data-testid="reward-say">“{c.line}”</span>}
      </figcaption>
    </figure>
  );
}

export function Homecoming({ s }: { s: GameState }) {
  const run = s.quest.run!, cards = useMemo(() => homecoming(s, run), [s, run]), win = run.result === 'win';
  const [stage, setStage] = useState<Stage | null>(null), [n, setN] = useState(0), [skipped, setSkipped] = useState(false);
  const live = useRef(true), setUp = useRef<Stage | null>(null), skipRef = useRef(false);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []); // StrictMode mounts twice
  const mercs = run.squad.map(id => s.roster.mercs.find(m => m.id === id) ?? s.roster.thralls.find(m => m.id === id)).filter((m): m is Merc => !!m);

  // the Entrance (its wall line read first; the hold loaded it already), then the squad walking in from the left; the hurt hold their
  // hurt frame, a win cheers
  useEffect(() => {
    if (!stage || setUp.current === stage) return; // once a stage (StrictMode runs effects twice)
    setUp.current = stage;
    playOnce('homecoming');
    void holdData().then(d => {
      if (!live.current) return;
      const home = homePlace(s, d.entrance);
      stage.setPlace({ location: home.location, hour: home.hour, weather: home.weather, ...(home.rooms ? { rooms: home.rooms } : {}) });
      // D-1103 point 308: spread over the yard, not lumped at the left (the front merc rightmost, as in the squad's line)
      const spread = (i: number): number => (mercs.length < 2 ? 0.5 : 0.8 - i * (0.6 / (mercs.length - 1)));
      const specs = mercs.map((m, i) => { const sp = mercSpec(m, i); return sp ? { ...sp, at: spread(i), ...(i === 0 && mercs.length > 1 ? { facing: -1 as const } : {}) } : null; }).filter((x): x is NonNullable<typeof x> => !!x); // point 309: the rightmost turns to the others
      void stage.play([{ t: 'room', room: home.room }, { t: 'spawn', actors: specs, enter: 'walk' }]).then(() => {
        if (!live.current) return;
        for (const c of cards) hold(stage, [c.unit], c.badges.some(b => b.kind === 'hurt') ? 'hurt' : win ? 'celebrate' : null);
        setN(x => Math.max(x, 1));
      });
      if (skipRef.current) stage.skip(); // Skip came before the Entrance's read
    });
  }, [stage]); // eslint-disable-line react-hooks/exhaustive-deps
  // with no stage art (or none at all) the cards still come up
  useEffect(() => { const t = setTimeout(() => setN(x => Math.max(x, 1)), 3200); return () => clearTimeout(t); }, []);

  // one card at a time: its XP ticks, a level-up, its line said on the stage
  useEffect(() => {
    if (n < 1 || n > cards.length || skipped) return;
    const c = cards[n - 1]!;
    for (let i = 0; i < 3; i++) setTimeout(() => live.current && playOnce('xp-tick', 0.6), 120 + i * 140);
    if (c.leveled) setTimeout(() => { if (!live.current) return; playOnce('level-up'); if (stage?.actors.has(c.unit)) void stage.play([{ t: 'status', actor: c.unit, set: { ring: '#e8c25a' } }]); }, 700);
    if (c.line && stage?.actors.has(c.unit)) void stage.play([{ t: 'say', actor: c.unit, text: c.line, ms: Infinity }]); // D-1103 point 1308 (the designer: "end of quest screen text bublbes shouldnt disapper"): each line stays up
    const t = setTimeout(() => setN(x => x + 1), CARD_MS);
    return () => clearTimeout(t);
  }, [n, skipped]); // eslint-disable-line react-hooks/exhaustive-deps

  const done = skipped || n > cards.length;
  const skip = (): void => {
    skipRef.current = true; setSkipped(true); setN(cards.length + 1); stage?.skip();
    for (const c of cards) if (stage) hold(stage, [c.unit], c.badges.some(b => b.kind === 'hurt') ? 'hurt' : win ? 'celebrate' : null);
    if (stage) void stage.play(cards.filter(c => c.line && stage.actors.has(c.unit)).map(c => ({ t: 'say' as const, actor: c.unit, text: c.line!, ms: Infinity }))); // point 1308: a skip shows every line, kept up
  };
  return (
    <section className="hm" data-testid="homecoming">
      <div className="hm-stage">
        <StageView quality="medium" onReady={setStage} onSound={presentSound} />
        <span className="hm-title">Home<small>{run.quest.title}</small></span>
        {!done && <button type="button" className="btn small hm-skip" data-testid="home-skip" onClick={skip}>Skip ▸</button>}
      </div>
      <div className="hm-cards">{cards.map((c, i) => <HomeCardView key={c.unit} s={s} c={c} shown={skipped || i < n} win={win} />)}</div>
    </section>
  );
}

/** The recap's four bars: each stat a colour (the game's palette), its icon and one word in the header row. */
const STATS = [
  { k: 'dealt', icon: '⚔', word: 'Damage', color: 'var(--attr-str)', tip: ['Damage dealt', "over the quest's fights"] },
  { k: 'taken', icon: '🩸', word: 'Taken', color: 'var(--attr-con)', tip: ['Damage taken'] },
  { k: 'healed', icon: '✚', word: 'Healed', color: 'var(--hp)', tip: ['HP given', 'heals and wards it gave'] },
  { k: 'kills', icon: '💀', word: 'Kills', color: 'var(--terror)', tip: ['Kills', 'foes its own hits struck down'] },
] as const;

/** The quest's full stats, once (point 186; as charts, D-1103 point 1217): a row a merc, its face big, one bar a stat against the squad's
 *  best with its number written beside it, the best of each stat crowned, the MVP first; its checks as skill chips, passed or failed. */
export function Recap({ s }: { s: GameState }) {
  const run = s.quest.run!, cards = homecoming(s), checks = run.checks ?? [];
  if (!cards.some(c => c.stats.dealt + c.stats.taken + c.stats.healed + c.stats.checks > 0)) return null;
  const many = cards.length > 1, top = (k: (typeof STATS)[number]['k']): number => Math.max(0, ...cards.map(c => c.stats[k]));
  const mvp = (c: HomeCard): boolean => c.badges.some(b => b.kind === 'mvp');
  const rows = [...cards].sort((a, b) => Number(mvp(b)) - Number(mvp(a)) || b.stats.dealt + b.stats.healed - (a.stats.dealt + a.stats.healed));
  const ck = checks.length > 0;
  return (
    <Panel className="hm-recap" testid="recap" icon={<span aria-hidden="true">📊</span>} title="The quest in numbers">
      <div className={`rc-row rc-head${ck ? ' ck' : ''}`}>
        <span />
        {STATS.map(st => <span key={st.k} className="rc-h" {...tip([...st.tip])}><span className="rc-hic" aria-hidden="true">{st.icon}</span>{st.word}</span>)}
        {ck && <span className="rc-h"><span className="rc-hic" aria-hidden="true">🎲</span>Checks</span>}
      </div>
      {rows.map(c => {
        const m = s.roster.mercs.find(x => x.id === c.unit) ?? s.roster.thralls.find(x => x.id === c.unit);
        return (
          <div key={c.unit} className={`rc-row${ck ? ' ck' : ''}${mvp(c) ? ' mvp' : ''}`} data-testid="recap-row" data-unit={c.unit}>
            <span className="rc-who"><Face m={m} name={c.name} /><span className="rc-wn"><b>{c.name.split(' ')[0]}</b>{mvp(c) && <span className="rc-mvp" data-testid="recap-mvp">👑 MVP</span>}</span></span>
            {STATS.map(st => {
              const v = c.stats[st.k], t = top(st.k), best = many && v > 0 && v === t;
              return (
                <span key={st.k} className={`rc-stat${best ? ' best' : ''}${v === 0 ? ' zero' : ''}`} style={{ ['--c' as string]: st.color }}
                  data-testid="recap-stat" data-stat={st.k} data-best={best ? '1' : undefined} {...tip([st.tip[0], `${c.name}: ${num(v)}`])}>
                  <span className="rc-track"><i style={{ width: `${t > 0 ? (100 * v) / t : 0}%` }} /></span>
                  <b className="rc-num">{num(v)}{best && <span className="rc-crown" aria-label="the most">👑</span>}</b>
                </span>
              );
            })}
            {ck && <span className="rc-checks">{!checks.some(x => x.unit === c.unit) && <span className="rc-none" {...tip(['No checks'])}>–</span>}{checks.filter(x => x.unit === c.unit).map((x, i) => (
              <span key={i} className={`rc-ck ${x.pass ? 'pass' : 'fail'}`} data-testid="recap-check" data-pass={x.pass ? '1' : '0'}
                {...tip([`${x.place ? `${x.place}: ` : ''}${x.skill} check: ${x.pass ? 'passed' : 'failed'}`, `at ${pct(x.chance)}`])}>
                <SkillIcon skill={x.skill} /><b>{x.pass ? '✓' : '✗'}</b>
              </span>
            ))}</span>}
          </div>
        );
      })}
    </Panel>
  );
}
