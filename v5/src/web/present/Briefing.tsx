// The briefing stage (D-1117; presentation.md "The board", D-1103 points 24, 182): the picked poster's window turns live. The place at the
// quest's hour and weather, the prize behind, the foe line with the boss glowing; the picked mercs walk into their slots as they are
// added; Power fills toward the quest's target; each merc's matchup in words over its head. The send-off (point 182): the front merc
// shouts, the squad gives its battle cry and marches out, the poster is stamped SENT, then the listed Send choice goes (a click skips).
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode } from 'react';
import type { GameState, Merc, Quest } from '../../engine/types';
import { fightMerc, matchups, power, sendOffLine, squadPower, targetPower } from '../../engine/index';
import { StageView } from '../stage/StageView';
import type { Stage, StageBeat } from '../stage/stage';
import { tip } from '../kit';
import { cryOf, mercSpec, questScene } from './scene';
import { sceneBeats } from './still';
import { hold, marchOut } from './march';
import { playOnce, presentSound } from './sound';
import { speak } from '../voice';
import './present.css';

export interface BriefingHandle { sendOff: (go: () => void) => void; skip: () => void; busy: boolean }

/** Where a merc without art (or not on the stage yet) gets its tag: its slot's place (the stage's squad slots: 0.37 of the width, 0.14 a slot, D-1103 point 1303). */
const SLOT_LEFT = (i: number): number => 0.37 - i * 0.14;
const sleep = (ms: number): Promise<void> => new Promise(r => setTimeout(r, ms));

export const Briefing = forwardRef<BriefingHandle, { s: GameState; q: Quest; squad: string[]; children?: ReactNode }>(function Briefing({ s, q, squad, children }, ref) {
  const sc = useMemo(() => questScene(q, s), [q.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [stage, setStage] = useState<Stage | null>(null), [ready, setReady] = useState(false), [sent, setSent] = useState(false), [going, setGoing] = useState(false);
  const shown = useRef<string[]>([]), live = useRef(true), sending = useRef<{ skip: () => void } | null>(null), setUp = useRef<Stage | null>(null);
  const box = useRef<HTMLSpanElement>(null), tags = useRef<Record<string, HTMLSpanElement | null>>({});
  const mercs = squad.map(id => s.roster.mercs.find(m => m.id === id) ?? s.roster.thralls.find(m => m.id === id)).filter((m): m is Merc => !!m);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []); // StrictMode mounts twice

  // the place, the prize and the foes, once the canvas is up
  useEffect(() => {
    if (!stage || setUp.current === stage) return; // once a stage (StrictMode runs effects twice)
    setUp.current = stage;
    (window as unknown as { __briefing?: Stage }).__briefing = stage; // GUI checks read its actors (like the dev page's __stage)
    stage.setPlace({ location: sc.location, hour: sc.hour, weather: sc.weather, ...(sc.rooms ? { rooms: sc.rooms } : {}) }); // D-1103 point 887: a raid at home
    void stage.play(sceneBeats(sc)).then(() => { if (live.current) setReady(true); });
  }, [stage, sc]);

  // the squad as picked: a new merc walks into its slot, one taken out leaves, a reordered one steps into its new slot
  const key = squad.join(',');
  useEffect(() => {
    if (!stage || !ready || sending.current) return;
    const prev = shown.current, next = squad;
    const moved = next.filter((id, i) => prev.includes(id) && prev.indexOf(id) !== i), gone = prev.filter(id => !next.includes(id));
    const added = next.filter(id => !prev.includes(id));
    const spec = (id: string): ReturnType<typeof mercSpec> => { const m = mercs.find(x => x.id === id); return m ? mercSpec(m, next.indexOf(id)) : null; };
    const beats: StageBeat[] = [];
    if (gone.length + moved.length) beats.push({ t: 'remove', ids: [...gone, ...moved] });
    const stand = moved.map(spec).filter((x): x is NonNullable<typeof x> => !!x), walk = added.map(spec).filter((x): x is NonNullable<typeof x> => !!x);
    if (stand.length) beats.push({ t: 'spawn', actors: stand, enter: 'stand' });
    if (walk.length) beats.push({ t: 'spawn', actors: walk, enter: 'walk' });
    shown.current = [...next];
    if (beats.length) void stage.play(beats);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, ready, key]);

  // the matchup tags ride over the heads (DOM over the canvas, placed each frame)
  useEffect(() => {
    if (!stage) return;
    let raf = 0;
    const place = (): void => {
      const w = box.current?.clientWidth ?? 0, h = box.current?.clientHeight ?? 0;
      // one row a merc above the highest head, the front merc's row lowest, each tag over its own merc (they never cover each other)
      const ps = squad.map((id, i) => stage.screenPos(id, 'head') ?? { x: SLOT_LEFT(i) * w, y: h * 0.3 }), top = Math.min(...ps.map(p => p.y), h);
      let y = top - 4;
      squad.forEach((id, i) => {
        const el = tags.current[id], p = ps[i]; if (!el || !p) return;
        const half = el.offsetWidth / 2, x = Math.max(half + 2, Math.min(w - half - 2, p.x)); // inside the window
        el.style.transform = `translate(${Math.round(x)}px, ${Math.round(Math.max(el.offsetHeight + 2, y))}px) translate(-50%, -100%)`;
        y -= el.offsetHeight + 3;
      });
      raf = requestAnimationFrame(place);
    };
    raf = requestAnimationFrame(place);
    return () => cancelAnimationFrame(raf);
  }, [stage, key]); // eslint-disable-line react-hooks/exhaustive-deps

  const sendOff = useCallback((go: () => void) => {
    if (!stage || sending.current || !mercs.length) { go(); return; }
    let over = false, march: ReturnType<typeof marchOut> | null = null;
    const end = (): void => { if (over) return; over = true; sending.current = null; go(); };
    sending.current = { skip: () => { stage.skip(); march?.finish(); end(); } };
    setGoing(true); // the tags make room for the shout's bubble
    const ids = mercs.map(m => m.id).filter(id => stage.actors.has(id)), sh = sendOffLine(s, q.id, squad);
    void (async () => {
      stage.skip();                                                     // the walk-ins land in their slots
      playOnce('send-off');
      if (sh && stage.actors.has(sh.unit)) { speak(mercs.find(m => m.id === sh.unit), 'angry'); await stage.play([{ t: 'say', actor: sh.unit, text: sh.line, ms: 1300, wait: true }]); } // D-1103 point 954: the shout's grunt
      if (over || !live.current) return;
      hold(stage, ids, 'celebrate');                                    // the battle cry
      for (const m of mercs) playOnce(cryOf(m));
      await sleep(900 / Math.max(0.25, stage.speed));
      if (over || !live.current) return;
      march = marchOut(stage, ids);
      await march.done;
      if (over || !live.current) return;
      setSent(true); playOnce('stamp');
      await sleep(700);
      end();
    })();
  }, [stage, mercs, s, q.id, squad]);
  useImperativeHandle(ref, () => ({ sendOff, skip: () => sending.current?.skip(), get busy() { return !!sending.current; } }), [sendOff]);

  const P = squadPower(s, squad), T = targetPower(q), top = Math.max(T * 1.35, P, 1);
  return (
    <span className="qb-art pb-brief" data-testid="briefing" ref={box} onClick={() => sending.current?.skip()}>
      <StageView quality="medium" onReady={setStage} onSound={presentSound} className="pb-canvas" />
      {mercs.map(m => {
        const ms = matchups(fightMerc(s, m, m.hp), q);
        return (
          <span key={m.id} className="pb-tag" ref={el => { tags.current[m.id] = el; }} data-testid="brief-tag" data-unit={m.id} hidden={going}>
            <b>{m.name.split(' ')[0]}</b> <span className="pb-pw">⚔ {power(s, m)}</span>
            {ms.map(c => <span key={c.trait} className={`pb-mu ${c.good ? 'ok' : 'bad'}`} {...tip([c.trait, c.why])}>{c.good ? '▲' : '▼'} {c.trait}</span>)}
          </span>
        );
      })}
      <span className="pb-power" data-testid="brief-power" {...tip(['⚔ Power sent', `the squad's Power ${P}`, `target ${T}: the Power of the squad the quest is dealt for`])}>
        <span className="pb-plab"><span>⚔ Power</span><b>{P}</b><span className="pb-pt">/ target {T}</span></span>
        <span className="pb-bar"><i className={P >= T ? 'ok' : ''} style={{ width: `${(100 * P) / top}%` }} /><span className="pb-tick" style={{ left: `${(100 * T) / top}%` }} /></span>
      </span>
      {sent && <span className="pb-stamp" data-testid="sent-stamp">SENT</span>}
      {children}
    </span>
  );
});
