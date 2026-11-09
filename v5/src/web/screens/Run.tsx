// Quest run (D-0305, D-0319, D-0320; ui-ai.md "The weekly path"): the autobattle played back from the engine's events. The squad
// holds the left, foes or a check's prop enter from the right while the ground scrolls (walk pose), hits play attack and hurt poses
// with damage numbers, HP bars, tokens and outs (a ranged or magic hit flies a bolt coloured by its damage type); wins and passed
// checks end in the celebrate pose. Nothing waits for a click: the screen plays each node as the engine resolves it (`go`, kept
// once it has played) and Retreat is a button any time: pressed while a fight plays, it sends `retreat` with the fight's current
// second instead, which cuts that fight there (D-0326; the text UI's `retreat <second>`); between nodes it sends `retreat`. Animation comes only from the events' fields (D-0208).

import { useEffect, useRef, useState } from 'react';
import type { Foe, GameEvent, GameState, Merc } from '../../engine/types';
import { checkPreview, choices, maxHp, nextFight, oddsText, restOfRun, step } from '../../engine/index';
import { KIND_ICON, PROPS, RANGED_SKILLS, SKILL_ICON, boltTone, byId, cap, checkProp, foeImg, pct, tokenLabel, type Pose } from '../look';
import { TicketChips } from '../icons';
import { Face, HpBar, Sprite, Stars } from '../ui';
import { sfx } from '../sound';
import type { ScreenProps } from './props';

interface Actor {
  id: string; name: string; side: 'merc' | 'foe' | 'prop'; hp: number; max: number; pose: Pose; down: boolean; x: number;
  boss?: boolean; merc?: Merc; family?: string; prop?: string; tokens: string[]; leaving?: boolean;
}
interface Pop { key: number; id: string; text: string; cls: string }
interface Bolt { key: number; from: string; to: string; tone: string } // a ranged or magic hit in flight
interface Line { key: number; text: string; cls?: string }

const MS_PER_SIM_SECOND = 110; // playback pace at 1×: a minute-long fight plays in about 7 s
const TRAVEL_MS = 1000;
const BOLT_MS = 240;  // a bolt's flight at 1×, about the attack pose's flash
const mercX = (i: number): number => 30 - i * 11;           // the front (first living) stands nearest the foes
const foeX = (j: number, n: number): number => (n <= 1 ? 72 : 58 + (j * 34) / (n - 1));

function mercActors(s: GameState): Actor[] {
  const run = s.quest.run!;
  return run.squad.filter(id => !run.deaths.includes(id)).map((id, i) => {
    const m = s.roster.mercs.find(x => x.id === id);
    return { id, name: m?.name ?? id, side: 'merc' as const, hp: run.hp[id] ?? 0, max: m ? maxHp(m) : 1, pose: 'idle' as Pose, down: false, x: mercX(i), merc: m, tokens: [] };
  });
}

/** What comes next, as the text UI's run screen shows it (fight odds from nextFight; a check's goer and odds from checkPreview). */
function NextNode({ s }: { s: GameState }) {
  const run = s.quest.run, n = run?.quest.nodes[run.at];
  if (!run || run.result || !n) return null;
  if (n.kind === 'fight') {
    const f = nextFight(s);
    if (!f) return null;
    const e = f.estimate;
    return <span title={f.foes.map(x => `${x.name}${x.boss ? ' (boss)' : ''} ${x.hp} HP, hits ${x.hit} every ${x.timer}s`).join(' · ')}> · next: {n.boss ? 'boss fight' : 'fight'}, {f.foes.length} foes · odds <b>{oddsText(e)}</b> ({e.note}) · about {e.seconds}s · costs about {e.hpLost} HP · the rest: {f.rest.note}</span>;
  }
  const before = run.quest.nodes.slice(0, run.at).filter(x => x.kind === 'check').length;
  const c = checkPreview(s, run.quest, run.squad.filter(id => !run.deaths.includes(id)))[before];
  const rest = restOfRun(s); // E-0043 playtest r9: the fights behind a check, from the HP now (the text UI's run screen too)
  return c ? <span> · next: {SKILL_ICON[c.skill] ?? ''} {c.skill} check by {c.name} ({c.skill} {c.level}) <b>{pct(c.chance)}</b> (pass +{n.pass.amount}g / fail {n.fail.kind === 'fail' ? 'ends the quest' : `−${n.fail.amount}g`}){rest ? ` · the rest: ${rest.note}` : ''}</span> : null;
}

/** Keep an edge merc's bubble inside the stage while its tail still points back to them. */
function fitSpeech(el: HTMLDivElement | null): void {
  const stage = el?.closest('.qstage');
  if (!el || !stage) return;
  el.style.marginLeft = '0px';
  const b = el.getBoundingClientRect(), area = stage.getBoundingClientRect();
  const shift = Math.max(area.left + 8 - b.left, Math.min(0, area.right - 8 - b.right));
  el.style.marginLeft = `${shift}px`;
  el.style.setProperty('--tail', `calc(50% - ${shift}px)`);
}

export function Run({ s, cs, act, prefs, setPrefs, hold }: ScreenProps & { hold: (b: boolean) => void }) {
  const first = useRef(s);
  const run0 = first.current.quest.run;
  const [view, setView] = useState<GameState>(s);            // the state after the last node played out (track, banked)
  const [actors, setActors] = useState<Actor[]>(() => (run0 ? mercActors(first.current) : []));
  const [pops, setPops] = useState<Pop[]>([]);
  const [bolts, setBolts] = useState<Bolt[]>([]);
  const [banner, setBanner] = useState('');
  const [speech, setSpeech] = useState<{ unit: string; text: string } | null>(null);
  const [log, setLog] = useState<Line[]>(() => (run0?.log ?? []).map((t, i) => ({ key: -i - 1, text: t })));
  const [nodeNow, setNodeNow] = useState(run0?.at ?? 0);
  const [ground, setGround] = useState(0);
  const [walking, setWalking] = useState(false);
  const [ended, setEnded] = useState(!!run0?.result);
  // fight: a fight is on screen (D-0326: Retreat cuts it at `cut`, its current second: the last event's second plus the time since)
  const ctl = useRef({ retreat: false, skip: false, all: false, speed: prefs.speed as number, fight: false, at: 0, wall: 0, cut: null as number | null });
  ctl.current.speed = prefs.speed;
  const seq = useRef(1);
  const logEnd = useRef<HTMLDivElement | null>(null);
  useEffect(() => { logEnd.current?.scrollIntoView({ block: 'nearest' }); }, [log]);

  useEffect(() => {
    const tk = { dead: false };
    const sleep = (ms: number): Promise<void> => new Promise(ok => { if (ctl.current.skip || ms <= 0) return ok(); setTimeout(ok, ms / ctl.current.speed); });
    const say = (text: string, cls?: string): void => { if (text) setLog(l => [...l.slice(-60), { key: seq.current++, text, cls }]); };
    const pop = (id: string, text: string, cls = ''): void => {
      const key = seq.current++;
      setPops(p => [...p, { key, id, text, cls }]);
      setTimeout(() => setPops(p => p.filter(x => x.key !== key)), 900);
    };
    /** a ranged or magic hit: a bolt flies from the attacker to its target, timed by the speed control */
    const shoot = (from: string, to: string, tone: string): void => {
      const key = seq.current++;
      setBolts(b => [...b, { key, from, to, tone }]);
      setTimeout(() => setBolts(b => b.filter(x => x.key !== key)), BOLT_MS / ctl.current.speed + 60);
    };
    const patch = (id: string, f: (a: Actor) => Partial<Actor>): void => setActors(as => as.map(a => (a.id === id ? { ...a, ...f(a) } : a)));
    const poseAll = (side: Actor['side'], pose: Pose): void => setActors(as => as.map(a => (a.side === side && !a.down ? { ...a, pose } : a)));
    const flash = (id: string, pose: Pose, ms: number): void => { patch(id, () => ({ pose })); setTimeout(() => patch(id, a => (a.pose === pose ? { pose: 'idle' } : {})), Math.max(80, ms / ctl.current.speed)); };

    /** the ground scrolls and the new foes or prop slide in from the right; what was there leaves to the left */
    const travel = async (incoming: Actor[]): Promise<void> => {
      setActors(as => [...as.filter(a => a.side === 'merc').map(a => ({ ...a, pose: 'walk' as Pose })), ...as.filter(a => a.side !== 'merc').map(a => ({ ...a, leaving: true, x: a.x - 90 })), ...incoming.map(a => ({ ...a, x: a.x + 60 }))]);
      setWalking(true);
      await new Promise(r => requestAnimationFrame(() => r(null)));
      setGround(g => g - 320);
      setActors(as => as.map(a => (a.side !== 'merc' && !a.leaving ? { ...a, x: a.x - 60 } : a)));
      await sleep(TRAVEL_MS);
      setWalking(false);
      setActors(as => as.filter(a => !a.leaving).map(a => (a.side === 'merc' ? { ...a, pose: 'idle' } : a)));
    };

    /** Plays a node's events; returns the index of the first event not played when a mid-fight Retreat cut it (D-0326), else -1. */
    const play = async (before: GameState, after: GameState, events: GameEvent[], foes: Foe[] | null, from = 0): Promise<number> => {
      const run = before.quest.run!, idx = run.at, node = run.quest.nodes[idx];
      if (!from) setActors(as => [...mercActors(before), ...as.filter(a => a.side !== 'merc')]); // downed mercs stand again at 1 HP (D-0305)
      ctl.current.fight = !from && node?.kind === 'fight' && events.some(e => e.t === 'node');
      ctl.current.at = from; ctl.current.wall = 0; // the fight's clock starts once the foes stand
      if (node && events.some(e => e.t === 'node')) {
        setNodeNow(idx);
        if (node.kind === 'fight' && foes) {
          await travel(foes.map((f, j) => ({ id: f.id, name: f.name, side: 'foe', hp: f.hp, max: f.maxHp, pose: 'idle', down: false, x: foeX(j, foes.length), boss: f.boss, family: run.quest.family, tokens: [] })));
          setBanner(node.boss ? `${run.quest.bossName} and ${foes.length - 1} more` : foes.map(f => f.name).join(', '));
        } else if (node.kind === 'check') {
          await travel([{ id: 'prop', name: node.skill, side: 'prop', hp: 0, max: 0, pose: 'idle', down: false, x: 66, prop: checkProp(node.skill), tokens: [] }]);
        }
      }
      ctl.current.wall = performance.now();
      let last = from;
      for (const [k, e] of events.entries()) {
        if (tk.dead) return -1;
        if ('at' in e && typeof e.at === 'number') { await sleep(Math.min(700, Math.max(0, (e.at - last) * MS_PER_SIM_SECOND))); last = e.at; }
        if (ctl.current.cut !== null && ctl.current.fight) return k; // D-0326: Retreat pressed mid-fight: the rest is the engine's to redo
        if ('at' in e && typeof e.at === 'number' && ctl.current.fight) { ctl.current.at = e.at; ctl.current.wall = performance.now(); }
        if (e.t === 'fightEnd') ctl.current.fight = false;
        switch (e.t) {
          case 'speech': {
            ctl.current.wall = 0; // reading time is not simulated fight time for Retreat
            setSpeech({ unit: e.unit, text: e.line });
            say(e.text, 'ai');
            await new Promise(r => setTimeout(r, ctl.current.skip ? 0 : Math.max(1000, 1800 / ctl.current.speed)));
            setSpeech(null);
            ctl.current.wall = performance.now();
            break;
          }
          case 'hit': {
            flash(e.from, 'attack', 260);
            if (e.skill && e.type && RANGED_SKILLS.has(e.skill)) shoot(e.from, e.to, boltTone(e.skill, e.type)); // melee strikes in place
            if (e.dodged) { pop(e.to, 'dodge', 'miss'); break; }
            flash(e.to, 'hurt', 260);
            patch(e.to, () => ({ hp: e.hp }));
            pop(e.to, `−${Math.round(e.amount)}${e.crit ? '!' : ''}`, `${e.crit ? 'crit ' : ''}${e.from.startsWith('f') ? 'bad' : ''}${e.thorns ? ' thorns' : ''}`);
            sfx(e.crit ? 'crit' : 'hit', { k: 0.3, foe: !e.from.startsWith('f') });
            break;
          }
          case 'heal': patch(e.unit, () => ({ hp: e.hp, ...(e.hp > 0 ? { down: false } : {}) })); pop(e.unit, `+${e.amount}`, 'heal'); break;
          case 'token': patch(e.unit, a => ({ tokens: [...a.tokens.filter(t => t !== e.token), e.token] })); pop(e.unit, cap(tokenLabel(e.token)), 'good'); break;
          case 'down': patch(e.unit, () => ({ down: true, hp: 0, pose: 'hurt' })); say(e.text, e.side === 'merc' ? 'bad' : ''); if (e.side === 'merc') sfx('death'); break;
          case 'fightEnd': {
            const won = e.outcome === 'win';
            setBanner(won ? 'Victory' : e.outcome === 'wipe' ? 'Wiped out' : e.outcome === 'stall' ? 'Stalled: the squad pulls back' : 'Retreat');
            say(e.text, won ? 'good' : 'bad');
            if (won) { poseAll('merc', 'celebrate'); sfx('win'); } else sfx('loss');
            await sleep(900);
            poseAll('merc', 'idle');
            break;
          }
          case 'check': {
            const who = after.roster.mercs.find(m => m.id === e.unit)?.name ?? before.roster.mercs.find(m => m.id === e.unit)?.name ?? '';
            setBanner(`${SKILL_ICON[e.skill] ?? ''} ${e.skill} check · ${who} ${pct(e.chance)}`);
            await sleep(650);
            flash(e.unit, 'attack', 380);
            await sleep(380);
            if (e.passed) { patch('prop', a => (a.prop === 'chest' ? { prop: 'open' } : {})); pop('prop', 'Pass', 'good'); poseAll('merc', 'celebrate'); sfx('success'); }
            else { flash(e.unit, 'hurt', 500); pop('prop', 'Fail', 'bad'); sfx('failure'); }
            setBanner(e.passed ? 'Success' : 'Failed');
            say(e.text, e.passed ? 'good' : 'bad');
            await sleep(900);
            poseAll('merc', 'idle');
            break;
          }
          case 'drop': pop('stage', `🎁 ${e.drop.kind === 'goods' ? `${e.drop.qty} ${e.drop.good}` : 'an Unknown'}`, 'good'); say(e.text, 'good'); sfx('coins', { n: 3 }); break;
          case 'injury': pop(e.unit, '🩹', 'bad'); say(e.text, 'bad'); break;
          case 'death': say(e.text, 'bad'); break;
          case 'info': setBanner(e.text); say(e.text, 'ai'); break;
          case 'questEnd': setBanner(e.result === 'win' ? 'Quest complete' : e.result === 'retreat' ? 'The squad retreats' : e.result === 'wipe' ? 'Wiped out' : 'Quest failed'); say(e.text); break;
          default: say(e.text);
        }
      }
      ctl.current.fight = false;
      await sleep(250);
      if (!tk.dead) { setBanner(''); setView(after); if (after.quest.run) setActors(as => as.map(a => (a.side === 'merc' ? { ...a, hp: a.down ? a.hp : after.quest.run!.hp[a.id] ?? a.hp } : a))); }
      return -1;
    };

    (async () => {
      await new Promise(r => setTimeout(r, 450)); // StrictMode mounts twice: only the surviving mount steps
      if (tk.dead) return;
      let cur = first.current;
      if (cur.phase === 'run') hold(true);
      while (!tk.dead && cur.phase === 'run' && cur.quest.run && !cur.quest.run.result) {
        const list = choices(cur), c = ctl.current.retreat ? byId(list, 'retreat') : byId(list, 'go');
        if (!c) break;
        const foes = c.id === 'go' ? nextFight(cur)?.foes ?? null : null;
        // the node as the engine resolves it, played before it is kept, so a Retreat pressed mid-fight can cut it (D-0326)
        const shown = c.id === 'go' ? step(cur, c.cmd) : null;
        let r: ReturnType<typeof act>;
        if (shown) {
          const k = await play(cur, shown.state, shown.events, foes);
          if (tk.dead) return;
          const cut = ctl.current.cut, seen = ctl.current.at;
          r = act(k >= 0 && cut !== null ? { t: 'retreat', at: cut } : c.cmd);
          if (r && k >= 0) { // the same fight up to the cut (the engine is deterministic): play on from the first event not yet shown
            const from = r.events.findIndex(e => e.t === 'fightEnd' || ('at' in e && typeof e.at === 'number' && e.at > seen));
            await play(cur, r.state, r.events.slice(Math.max(0, from)), null, cut ?? 0);
          }
        } else {
          r = act(c.cmd);
          if (r) await play(cur, r.state, r.events, foes);
        }
        if (!r || r.state === cur) break;
        ctl.current.skip = ctl.current.all; // Skip quest keeps skipping every node and the pause before the reward
        cur = r.state;
      }
      if (tk.dead) return;
      setEnded(true);
      await sleep(2600);
      if (!tk.dead) hold(false);
    })();
    return () => { tk.dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const run = view.quest.run;
  if (!run) return <section className="screen"><p>No quest is running.</p><button type="button" className="btn" onClick={() => hold(false)}>Continue</button></section>;
  const q = run.quest, retreat = byId(cs, 'retreat');
  const setSpeed = (n: 1 | 2 | 4): void => setPrefs(p => ({ ...p, speed: n }));
  const banked = [`🪙 ${run.banked.gold}`, ...Object.entries(run.banked.goods).map(([g, n]) => `${n} ${g}`)]; // D-0467: each ticket's leans beside it as chips (X2 review: icons, not the text UI's words)
  const mercsShown = actors.filter(a => a.side === 'merc');
  return (
    <section className="screen run">
      <div className="shead">
        <div className="row"><h2>{q.title}</h2><span className="crumb">{cap(q.difficulty)} · Lv {q.level} <Stars n={q.star} size="xs" /> · {q.family}{q.weak ? ` · weak ${q.weak}, resists ${q.resist}` : ''}</span></div>
        <div className="prog" aria-label="The quest's line">
          {q.nodes.map((n, i) => <span key={i} className={i < (ended ? run.at : nodeNow) ? 'done' : !ended && i === nodeNow ? 'now' : ''}>{n.kind === 'fight' ? (n.boss ? '☠ Boss' : '⚔ Fight') : `${SKILL_ICON[n.skill] ?? ''} ${n.skill}`}{n.drop ? ' 🎁' : ''}</span>)}
        </div>
      </div>
      <div className={`qstage${walking ? ' walking' : ''}`} style={{ ['--dur' as string]: `${(ctl.current.skip ? 0 : TRAVEL_MS) / prefs.speed}ms` }}>
        <div className="qground" style={{ backgroundPositionX: `${ground}px` }} />
        <div className="banner">{speech ? '' : banner}</div>
        {actors.map(a => (
          <div key={a.id} className={`actor ${a.side}${a.boss ? ' boss' : ''}${a.down ? ' down' : ''} pose-${a.pose}`} style={{ left: `${a.x}%` }}>
            {speech?.unit === a.id && <div ref={fitSpeech} className="qspeech" role="status" aria-label={`${a.name} says`}><span>{speech.text}</span></div>}
            {a.side !== 'prop' && <HpBar hp={a.hp} max={a.max} foe={a.side === 'foe'} />}
            {a.side !== 'prop' && <span className="aname">{a.name.split(' ')[0]}{a.tokens.length ? ` · ${a.tokens.map(tokenLabel).join(', ')}` : ''}</span>}
            {a.side === 'merc' ? <Sprite m={a.merc} pose={a.pose} name={a.name} />
              : a.side === 'foe' ? <img className="cell" src={foeImg(a.family ?? '', a.pose, a.boss)} alt={a.name} />
                : <img src={PROPS[a.prop ?? 'stone']} alt={a.name} />}
            {pops.filter(p => p.id === a.id).map(p => <span key={p.key} className={`dmg ${p.cls}`}>{p.text}</span>)}
          </div>
        ))}
        {bolts.map(b => {
          const a = actors.find(x => x.id === b.from), t = actors.find(x => x.id === b.to);
          return a && t ? <i key={b.key} className={`bolt ${b.tone}`} style={{ ['--x0' as string]: `${a.x + 3}%`, ['--x1' as string]: `${t.x}%`, ['--fd' as string]: `${BOLT_MS / prefs.speed}ms` }} /> : null;
        })}
        {pops.filter(p => p.id === 'stage').map(p => <span key={p.key} className={`dmg center ${p.cls}`}>{p.text}</span>)}
      </div>
      <div className="row spread">
        <span className="note">Banked: {banked.join(' · ')}{run.banked.tickets.map(t => <span key={t.id}> · <TicketChips t={t} kindIcon={KIND_ICON[t.kind] ?? '❔'} /></span>)}{!ended && <NextNode s={view} />}</span>
        <div className="row">
          <span className="seg" aria-label="Speed">{([1, 2, 4] as const).map(n => <button key={n} type="button" aria-pressed={prefs.speed === n} onClick={() => setSpeed(n)}>{n}×</button>)}</span>
          <button type="button" className="btn small" disabled={ended} title="Play the whole quest at once and go to the reward" onClick={() => { ctl.current.skip = true; ctl.current.all = true; }}>Skip quest ▸▸</button>
          {ended
            ? <button type="button" className="btn go" onClick={() => hold(false)}>See the reward ▸</button>
            : <button type="button" className="btn danger" disabled={!retreat || ctl.current.retreat} title={retreat?.label} onClick={() => {
              const c = ctl.current;
              c.retreat = true;
              // D-0326: mid-fight, the fight's current second (past the last event shown, so everything shown stands); else before the next node
              if (c.fight) c.cut = Math.round(Math.max(c.at + 0.1, c.wall ? c.at + ((performance.now() - c.wall) * c.speed) / MS_PER_SIM_SECOND : 0) * 10) / 10;
              else c.skip = true;
            }}>Retreat</button>}
        </div>
      </div>
      <div className="two">
        <div className="box">
          {mercsShown.map(a => (
            <div key={a.id} className={`hprow${a.down ? ' down' : ''}`}>
              <Face m={a.merc} name={a.name} />
              <div><b>{a.name}</b><HpBar hp={a.hp} max={a.max} /></div>
              <span className="mono">{Math.round(a.hp)}/{a.max}{a.down ? ' · down' : ''}{run.injuries[a.id]?.length ? ` · 🩹${run.injuries[a.id]!.length}` : ''}</span>
            </div>
          ))}
          {run.deaths.map(id => <div key={id} className="hprow down"><span className="note">{s.roster.fallen.find(f => f.id === id)?.name ?? id} died</span></div>)}
        </div>
        <div className="box"><h3>Log</h3><div className="log">{log.map(l => <div key={l.key} className={l.cls}>{l.text}</div>)}<div ref={logEnd} /></div></div>
      </div>
    </section>
  );
}
