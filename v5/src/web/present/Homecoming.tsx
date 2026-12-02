// The homecoming (D-1117; presentation-plan.md "The build" item 3, D-1103 points 182, 186): the squad walks back to the fort's Entrance
// (point 889: over the hold's panorama, scene.ts homePlace; the training yard when the Entrance's art is missing); one card
// a merc comes up after the other (their part, badges, the XP filling, a level-up, their line, said on the stage too). The reward flow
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
import { homePlace, mercSpec } from './scene';
import { holdData } from '../hold/art';
import { hold } from './march';
import { playOnce, presentSound } from './sound';
import './present.css';

const CARD_MS = 900;      // a card's beat at 1x: the next one comes up after it
const pctOf = (x: number, need: number | null): number => (need ? Math.max(0, Math.min(100, (100 * x) / need)) : 100);

/** One merc's card: face, name, badges, part, the XP bar filling (a level-up fills it, flashes, then shows the new bar), its line. */
function HomeCardView({ s, c, shown, win }: { s: GameState; c: HomeCard; shown: boolean; win: boolean }) {
  const m = s.roster.mercs.find(x => x.id === c.unit), card = useUnitCard(), hurt = c.badges.some(b => b.kind === 'hurt');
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
        {c.badges.length > 0 && <span className="hm-badges">{c.badges.map(b => <span key={b.kind} className={`hm-badge ${b.kind}`} data-testid="home-badge" data-kind={b.kind}><span aria-hidden="true">{b.icon}</span> {b.text}</span>)}</span>}
        <span className="hm-part" data-testid="home-part">{c.part}</span>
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
  const mercs = run.squad.map(id => s.roster.mercs.find(m => m.id === id)).filter((m): m is Merc => !!m);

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
    if (c.line && stage?.actors.has(c.unit)) void stage.play([{ t: 'say', actor: c.unit, text: c.line, ms: 2200 }]);
    const t = setTimeout(() => setN(x => x + 1), CARD_MS);
    return () => clearTimeout(t);
  }, [n, skipped]); // eslint-disable-line react-hooks/exhaustive-deps

  const done = skipped || n > cards.length;
  const skip = (): void => { skipRef.current = true; setSkipped(true); setN(cards.length + 1); stage?.skip(); for (const c of cards) if (stage) hold(stage, [c.unit], c.badges.some(b => b.kind === 'hurt') ? 'hurt' : win ? 'celebrate' : null); };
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

/** The quest's full stats, once (point 186): per merc its damage dealt (a bar against the squad's best), kills, damage taken, HP given, checks. */
export function Recap({ s }: { s: GameState }) {
  const cards = homecoming(s), top = Math.max(1, ...cards.map(c => c.stats.dealt));
  if (!cards.some(c => c.stats.dealt + c.stats.taken + c.stats.healed + c.stats.checks > 0)) return null;
  return (
    <Panel className="hm-recap" testid="recap" icon={<span aria-hidden="true">📊</span>} title="The quest in numbers">
      {cards.map(c => {
        const m = s.roster.mercs.find(x => x.id === c.unit), k = c.stats;
        return (
          <div key={c.unit} className="hm-row" data-testid="recap-row" data-unit={c.unit}>
            <span className="hm-rwho"><Face m={m} name={c.name} /><b>{c.name.split(' ')[0]}</b></span>
            <span className="hm-dealt" {...tip(['Damage dealt', `${num(k.dealt)} over the quest's fights`])}><span aria-hidden="true">⚔</span><b>{num(k.dealt)}</b><span className="hm-dbar"><i style={{ width: `${(100 * k.dealt) / top}%` }} /></span></span>
            <span className="hm-stat" {...tip(['Kills', 'foes its own hits struck down'])}><span aria-hidden="true">💀</span><b>{k.kills}</b> kills</span>
            <span className="hm-stat" {...tip(['Damage taken'])}><span aria-hidden="true">🩸</span><b>{num(k.taken)}</b> taken</span>
            <span className="hm-stat" {...tip(['HP given', 'heals and wards it gave'])}><span aria-hidden="true">✚</span><b>{num(k.healed)}</b> given</span>
            {k.checks > 0 && <span className="hm-stat" {...tip(['Checks', `${k.passed} of ${k.checks} passed`])}><span aria-hidden="true">🎲</span><b>{k.passed}/{k.checks}</b> checks</span>}
          </div>
        );
      })}
    </Panel>
  );
}
