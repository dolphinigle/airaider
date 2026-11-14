// Quest run (D-0305, D-0319, D-0320; ui-ai.md "The weekly path"): the autobattle played back from the engine's events. The squad
// holds the left, foes or a check's prop enter from the right while the ground scrolls (walk pose), hits play attack and hurt poses
// with damage numbers, HP bars, tokens and outs (a ranged or magic hit flies a bolt coloured by its damage type); wins and passed
// checks end in the celebrate pose. A fight plays as a Loop Hero stage (D-0556 item 8): fixed places, an HP bar and an attack bar
// per unit (from its last action to its `next` ready time), each class moving its own way (Melee and foes lunge, Ranged and Spirit
// fly a bolt, Magic a wave over every foe coloured by its damage type), one number a hit sized by importance with a reason tag
// only where a rule changed the outcome, the fight clock, and a result card (dealt, taken, healed). Fight time is real time at 1×
// on one play clock that the speed tabs scale and Pause (or the space bar) holds. Nothing waits for a click: the screen plays each node as the engine resolves it (`go`, kept
// once it has played) and Retreat is a button any time: pressed while a fight plays, it sends `retreat` with the fight's current
// second instead, which cuts that fight there (D-0326; the text UI's `retreat <second>`); between nodes it sends `retreat`. Animation comes only from the events' fields (D-0208).
// The look (ui-language.md, UI pass "run"): a full-width theatre. On top the title and stars, the path bar (NodeChips, the squad's
// token on the node it stands on, 🎁 on drop nodes), the speed Tabs, Skip, Retreat and 📜; on the stage the beats banner and, top
// right, the loot counter and the rest-of-quest Ring; below it the party bar; the log sits in a Drawer.

import { memo, useEffect, useRef, useState, type ReactNode } from 'react';
import type { FightHit, Foe, GameEvent, GameState, Merc, Run as RunT } from '../../engine/types';
import { P, checkPreview, choices, maxHp, modLabel, nextFight, restClear, step, styleOf } from '../../engine/index';
import { CLASS_IMG, KIND_ICON, PROPS, SKILL_ICON, boltTone, byId, cap, checkProp, foeImg, mercImg, pct, tokenLabel, type Act, type Pose } from '../look';
import { Face, HpBar, Sprite, Stars, preloadArt, preloadUnit } from '../ui';
import { CountUp, Drawer, Gauge, IconBtn, NodeChip, Ring, Tabs, tip, useUnitCard, type ChipState } from '../kit';
import { sfx } from '../sound';
import { ModChips, TypeChips } from './parts';
import type { ScreenProps } from './props';
import './run.css';
import { SkillIcon } from '../SkillIcon';

interface Actor {
  id: string; name: string; side: 'merc' | 'foe' | 'prop'; hp: number; max: number; pose: Act; down: boolean; x: number;
  boss?: boolean; merc?: Merc; family?: string; prop?: string; tokens: string[]; leaving?: boolean;
  // in a fight (fightStart): the class and move on the name plate, the attack bar from t0 to t1 (fight seconds); fx: the bar's
  // last jump (push back, rally forward) and glint a ward's shine, each keyed so it replays
  cls?: string | null; move?: string; t0?: number; t1?: number; fx?: { kind: 'push' | 'rally'; key: number }; glint?: number;
}
interface Pop { key: number; id: string; text: string; cls: string; tag?: string; dy: number; dx: number }
interface Bolt { key: number; from: string; to: string; tone: string } // a Ranged shot or a Spirit bolt in flight
interface Wave { key: number; tone: string }                             // a Magic cast over every foe
interface Line { key: number; text: string; cls?: string }
interface CardRow { id: string; name: string; merc?: Merc; dealt: number; taken: number; healed: number; down: boolean }
interface Card { title: string; good: boolean; at: number; rows: CardRow[]; top: number }
interface FightUi { clockAt: number; rate: number | null }

const TRAVEL_MS = 1000;
// the stage's motion at 1× (real ms; at 2× and 4× they run 1/√speed as long, so they stay readable while the fight runs faster)
const IMPACT_MS = 150; // every action lands this long after it starts: the lunge's reach, the bolt's flight, the wave's peak
const LUNGE_MS = 320, COUNTER_MS = 220, WAVE_MS = 520, POP_MS = 900;
const CARD_MS = 3000;  // the result card holds this long at 1×
const mercX = (i: number): number => 33 - i * 11;           // the front (first living) stands nearest the foes; the back one (11%) keeps a tail or a big companion on the stage
const foeX = (j: number, n: number): number => (n <= 1 ? 72 : 58 + (j * 30) / (n - 1)); // the back foe stays inside the stage

function mercActors(s: GameState): Actor[] {
  const run = s.quest.run!;
  return run.squad.filter(id => !run.deaths.includes(id)).map((id, i) => {
    const m = s.roster.mercs.find(x => x.id === id);
    return { id, name: m?.name ?? id, side: 'merc' as const, hp: run.hp[id] ?? 0, max: m ? maxHp(m) : 1, pose: 'idle' as Pose, down: false, x: mercX(i), merc: m, tokens: [] };
  });
}

/** The fight tokens as icons (sim.ts token kinds); the words in each icon's tip (tokenLabel). Display only. */
const TOKEN_GLYPH: Record<string, string> = { noHeal: '🚫✚', haste: '⏩', weak: '🥀', 'weak+': '🥀+', strength: '💪', 'strength+': '💪+', 'block+': '🛡️+' };
const tokenGlyph = (t: string): string => TOKEN_GLYPH[t] ?? '✳️';

function Tokens({ list }: { list: readonly string[] }) {
  return list.length ? <span className="r-toks">{list.map(t => <span key={t} className="r-tok" {...tip([cap(tokenLabel(t))])}>{tokenGlyph(t)}</span>)}</span> : null;
}

/** A foe line's names, numbered copies folded ("Raider ×2, Bandit"); the boss first with its ☠. */
function foeNames(foes: readonly Foe[]): string {
  const n = new Map<string, number>();
  for (const f of foes) { const k = f.boss ? `☠ ${f.name}` : f.name.replace(/ \d+$/, ''); n.set(k, (n.get(k) ?? 0) + 1); }
  return [...n].sort((a, b) => Number(b[0].startsWith('☠')) - Number(a[0].startsWith('☠'))).map(([k, c]) => (c > 1 ? `${k} ×${c}` : k)).join(', ');
}
/** A check's pass or fail as the path's tips and the Ring's tip say it (the engine's CheckOutcome, D-0305). */
const outcome = (o: { kind: 'grow' | 'shrink' | 'fail'; amount: number }): string => (o.kind === 'fail' ? 'ends the quest' : `${o.kind === 'grow' ? '+' : '−'}${o.amount} 🪙`);
/** An HP cost in round words: about 596 reads ~600 (display rounding only). */
const roughHp = (n: number): number => (n >= 100 ? Math.round(n / 50) * 50 : Math.round(n / 10) * 10);

/** The rest-of-quest Ring (top right of the stage): the odds of clearing the rest, every fight left (restOfRun; nextFight before
 * a fight) times the checks ahead that end the quest (restClear, the CLI's same line); at a check node the check's own
 * odds, the rest in its tip. Its tip says in plain words what comes next. */
const Odds = memo(function Odds({ s }: { s: GameState }) {
  const run = s.quest.run, n = run?.quest.nodes[run.at];
  if (!run || run.result || !n) return null;
  const nf = n.kind === 'fight' ? nextFight(s) : null;
  const { rest, check: ck, gate: gateAfter, clear } = nf ? restClear(s, nf.rest) : restClear(s); // the gates after the next node
  const lines: (string | null)[] = [];
  if (nf) {
    const e = nf.estimate;
    lines.push(`Next: ${foeNames(nf.foes)}`, `about ${Math.round(e.seconds)} s, expect to lose ~${roughHp(e.hpLost)} HP`);
  } else if (ck && n.kind === 'check') {
    lines.push(ck.unit ? `${ck.name.split(' ')[0]} tries it` : 'nobody in the squad has it', `pass ${outcome(n.pass)}, fail ${outcome(n.fail)}`);
  }
  if (clear == null && !ck) return null;
  const odds = ck ? ck.chance : clear!;
  const head = ck ? `Next: ${SKILL_ICON[ck.skill] ?? ''} ${ck.skill} check ${pct(ck.chance)}` : `Clear the rest: ${pct(clear!)}`;
  const after = ck && clear != null ? `then clear the rest: ${pct(clear)}` : null;
  const gateLine = gateAfter < 1 ? `the checks ahead that end it pass ${pct(gateAfter)}` : null;
  const risk = rest ? [rest.hurt >= 0.05 ? `someone goes down in ${pct(rest.hurt)} of runs` : null, rest.dies >= 0.01 ? `a merc dies in ${pct(rest.dies)} of runs` : null] : [];
  const from = rest?.sims?.of ? `${rest.fights.length} ${rest.fights.length === 1 ? 'fight' : 'fights'} left, from ${rest.sims.of} test runs` : null;
  return <span className="r-odds" data-testid="run-odds"><Ring size="sm" pct={odds * 100} tip={[head, ...lines, after, rest ? `win the fights ${pct(rest.win)}` : null, gateLine, from, ...risk]} /></span>;
}); // memo: it changes only when a node has played out (view), not at every hit

/** The path bar: one NodeChip per node, done / failed / here / ahead, 🎁 on a drop node, ☠ on a check whose failure ends the
 * quest, the squad's token (the front merc's face) over the node it stands on (once the quest is over, the last node played).
 * A node is failed when its check failed (run.checks) or the run ended on it lost: a fight lost, cut or stalled (fewer fights
 * won than played), or a check with no record that the run ended on (nobody left to try it). Each chip's tip: what the node is and pays. */
const PathBar = memo(function PathBar({ s, run, at, ended }: { s: GameState; run: RunT; at: number; ended: boolean }) {
  const q = run.quest, living = run.squad.filter(id => !run.deaths.includes(id));
  const preview = checkPreview(s, q, living), front = s.roster.mercs.find(m => m.id === living[0]);
  const played = ended ? run.at : at, here = ended ? Math.max(0, run.at - 1) : at;
  const fightsPlayed = q.nodes.slice(0, played).filter(n => n.kind === 'fight').length;
  const lostFight = run.fightsWon < fightsPlayed ? q.nodes.slice(0, played).map(n => n.kind).lastIndexOf('fight') : -1; // a lost fight ends the run: the last one played
  let k = 0;
  return (
    <span className="r-path" data-testid="run-path" aria-label="The quest's path">
      {q.nodes.map((n, i) => {
        const done = n.kind === 'check' ? run.checks?.find(c => c.node === i) : undefined;
        // a check fails on positive evidence only: its record says so, or the run ended on it with none (nobody left to try it, or
        // an older save's quest-ending failure); a played check with no record (a save from before run.checks) reads done
        const endedHere = i === run.at - 1 && (run.result === 'wipe' || run.result === 'failed');
        const failed = i < played && (n.kind === 'fight' ? i === lostFight : done ? !done.pass : endedHere);
        const state: ChipState = failed ? 'failed' : i < played ? 'done' : !ended && i === at ? 'current' : 'ahead';
        const drop = n.drop ? '🎁 a drop' : null;
        let chip;
        if (n.kind === 'fight') {
          chip = <NodeChip size="sm" state={state} icon={n.boss ? '☠' : '⚔'} corner={n.drop ? '🎁' : undefined} mark={failed ? '✗' : undefined}
            tip={[n.boss ? `☠ Boss: ${q.bossName}` : '⚔ Fight', failed ? 'lost' : state === 'done' ? 'won' : null, `${n.foes} foes`, `🪙 ${n.gold} when won`, drop]} />;
        } else {
          const c = preview[k]; k++;
          chip = <NodeChip size="sm" state={state} icon={<SkillIcon skill={n.skill} />} corner={n.drop ? '🎁' : undefined} mark={failed ? '✗' : state !== 'done' && c?.failsQuest ? '☠' : undefined}
            tip={[`${SKILL_ICON[n.skill] ?? ''} ${n.skill} check`, done ? (done.pass ? 'passed' : 'failed') : failed ? (run.result === 'failed' ? 'failed' : 'nobody left to try it') : state === 'done' ? 'played' : c?.unit ? `${c.name} ${pct(c.chance)}` : 'nobody in the squad has it',
              `pass ${outcome(n.pass)}`, `fail ${outcome(n.fail)}`, drop]} />;
        }
        return (
          <span key={i} className={`r-node${i === here ? ' here' : ''}${state === 'done' ? ' done' : failed ? ' failed' : ''}`}>
            {chip}
            {i === here && front && <span className="r-squad" aria-hidden="true"><Face m={front} /></span>}
          </span>
        );
      })}
    </span>
  );
});

/** The loot counter (top right of the stage): gold banked so far, ticking as each node banks it, and 🎁 the drops; the list in the tip. */
function Loot({ banked }: { banked: RunT['banked'] }) {
  const goods = Object.entries(banked.goods), drops = goods.length + banked.tickets.length;
  const lines = ['Loot so far', `🪙 ${banked.gold} gold`, ...goods.map(([g, q]) => `${q} ${g}`), ...banked.tickets.map(t => `${KIND_ICON[t.kind] ?? '❔'} ${t.star}★ ${t.kind} Unknown`)];
  return (
    <span className="r-loot" data-testid="run-loot" role="img" {...tip(lines)}>
      <span className="r-lt"><span className="r-ic">🪙</span><CountUp n={banked.gold} /></span>
      {drops > 0 && <span className="r-lt"><span className="r-ic">🎁</span>{drops}</span>}
    </span>
  );
}

/** A log line as the drawer shows it: the node headers ("Node 1/5: …") left out and the fight seconds cut (the CLI keeps both). */
const shownLine = (t: string): string | null => (/^Node \d+\/\d+:/.test(t) ? null : t.replace(/^\d+(\.\d+)?s\s+/, ''));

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

/** A shown amount on the stage: a whole number ('' when it rounds to 0: no number shows). */
const fmt = (n: number): string => (Math.round(n) >= 1 ? String(Math.round(n)) : '');

/**
 * The share of a unit picture's height above its head (transparent rows at the top), read once per picture from its alpha, so
 * the bars sit just over the head whatever the art (new sprites drop in later). 0.1 until the picture is read.
 */
const HEADROOM = new Map<string, number>();
function useHeadroom(src: string | null): number {
  const [hd, setHd] = useState(() => (src ? HEADROOM.get(src) ?? 0.1 : 0.1));
  useEffect(() => {
    if (!src) return;
    if (HEADROOM.has(src)) { setHd(HEADROOM.get(src)!); return; }
    let live = true;
    const img = new Image();
    img.onload = () => {
      const W = 48, H = 96, cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      const g = cv.getContext('2d', { willReadFrequently: true });
      if (!g) return;
      g.drawImage(img, 0, 0, W, H);
      const px = g.getImageData(0, 0, W, H).data;
      let top = 0;
      find: for (let y = 0; y < H; y++) for (let x = Math.floor(W * 0.15); x < W * 0.85; x++) if (px[(y * W + x) * 4 + 3]! > 60) { top = y; break find; }
      const v = Math.min(0.6, top / H);
      HEADROOM.set(src, v);
      if (live) setHd(v);
    };
    img.src = src;
    return () => { live = false; };
  }, [src]);
  return hd;
}

/** A unit's bars over its own head (D-0556 item 8): the name tag on hover, the merc's plate, the HP bar and in a fight the attack bar. */
function Overhead({ a, fight, alt, children }: { a: Actor; fight: boolean; alt: boolean; children?: ReactNode }) {
  const hd = useHeadroom(a.side === 'merc' ? mercImg(a.merc, 'idle') : a.side === 'foe' ? foeImg(a.family ?? '', 'idle', a.boss) : null);
  if (a.side === 'prop') return null;
  return (
    <span className={`r-over${alt ? ' alt' : ''}`} style={{ ['--hd' as string]: hd }}>
      <span className={`aname${a.boss ? ' r-boss' : ' r-hov'}`}>{a.boss ? `☠ ${a.name}` : a.name.split(' ')[0]}</span>
      {fight && a.side === 'merc' && a.move && (
        <span className="r-plate" {...tip(plateTip(a))}>
          {a.cls && CLASS_IMG[a.cls] ? <img src={CLASS_IMG[a.cls]} alt={a.cls} /> : <span className="r-noc" aria-label="No combat skill">✊</span>}
          <span className="r-mv">{a.move}</span>
        </span>
      )}
      <HpBar hp={a.hp} max={a.max} foe={a.side === 'foe'} />
      {fight && a.t1 != null && (
        <span key={a.fx?.key ?? 0} className={`r-atk${a.fx ? ` fx-${a.fx.kind}` : ''}`} role="img" aria-label="Attack bar" style={{ ['--t0' as string]: a.t0 ?? 0, ['--t1' as string]: a.t1 }}><i /></span>
      )}
      <span className="r-pops">{children}</span>
    </span>
  );
}

/**
 * The one reason tag a hit floats (D-0556 item 8): only where a rule changed the outcome in a way the player should notice. The
 * static mods the events tag on every hit (Potent, Keen, Slayer…) stay on the name plate's tip. A type tag shows on an action's
 * first hit only (a Magic cast hits every foe). `sure`: a hit that met an Evasive foe's guard and went through (Ranged, Accurate).
 */
function reasonTag(h: FightHit, first: boolean, counter: boolean, sure: boolean): string | undefined {
  const has = (p: string): boolean => h.tags.some(t => t.startsWith(p));
  if (first && has('immune')) return 'Immune';
  if (first && has('weak to')) return 'Weak!';
  if (first && has('resists')) return 'Resists';
  if (has('evasive')) return `Evasive −${Math.round(P.fight.evasiveCut * 100)}%`;
  if (sure) return 'Never dodged';
  if (has('ward')) return 'Ward';
  if (h.tags.includes('thorns')) return 'Thorns';
  if (h.tags.includes('cleave')) return 'Cleave';
  if (counter) return 'Counter';
  if (has('tough')) return 'Tough';
  if (has('clock')) return 'Enraged';
  return undefined;
}

/** How a unit's attack moves (D-0556 item 8): Melee, no-skill mercs and every foe lunge; Ranged and Spirit fly a bolt; Magic a wave. */
const motionOf = (cls: string | null | undefined): 'lunge' | 'bolt' | 'wave' => (cls === 'Magic' ? 'wave' : cls === 'Ranged' || cls === 'Spirit' ? 'bolt' : 'lunge');

/** The name plate's tip: who, the class, the move and the mods on its one attack. */
function plateTip(a: Actor): string[] {
  const b = a.merc?.battle[0];
  return [a.name, a.cls ? `${a.cls}: ${a.move ?? ''}` : `No combat skill: ${a.move ?? 'a plain hit'}`, b?.mods.length ? `Mods: ${b.mods.map(modLabel).join(', ')}` : null, (b && a.merc && styleOf(a.merc)?.skin) || null].filter((x): x is string => !!x);
}

/** The result card at a fight's end (D-0556 item 8): the outcome, then one row per merc with small bars for damage dealt, taken
 * and healed (heals and wards given), each sized against the fight's largest number. */
function ResultCard({ r }: { r: Card }) {
  const bar = (n: number, tone: string, label: string) => (
    <span className={`r-rs ${tone}`} {...tip([label, String(n)])}><span className="r-rb"><i style={{ width: `${Math.round((100 * n) / r.top)}%` }} /></span><b>{n}</b></span>
  );
  return (
    <div className={`r-card${r.good ? ' good' : ' bad'}`} role="status" data-testid="run-result">
      <div className="r-rh"><b>{r.title}</b><span>{Math.round(r.at)} s</span></div>
      <div className="r-rt">
        <span /><span>⚔ Dealt</span><span>🩸 Taken</span><span>✚ Healed</span>
        {r.rows.map(x => (
          <span key={x.id} className={`r-rr${x.down ? ' down' : ''}`}>
            <span className="r-rn"><Face m={x.merc} name={x.name} /><span>{x.name.split(' ')[0]}</span>{x.down && <small>down</small>}</span>
            {bar(x.dealt, 'dealt', 'Damage dealt')}{bar(x.taken, 'taken', 'Damage taken')}{bar(x.healed, 'healed', 'Healed or warded for others')}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Run({ s, cs, act, prefs, setPrefs, hold }: ScreenProps & { hold: (b: boolean) => void }) {
  const card = useUnitCard(); // D-0545: a merc on the stage opens its card popup
  const first = useRef(s);
  const run0 = first.current.quest.run;
  const [view, setView] = useState<GameState>(s);            // the state after the last node played out (track, banked)
  const [actors, setActors] = useState<Actor[]>(() => (run0 ? mercActors(first.current) : []));
  useEffect(() => { for (const id of run0?.squad ?? []) preloadUnit(first.current.roster.mercs.find(x => x.id === id)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { preloadArt(actors.filter(a => a.side === 'foe').flatMap(a => (['idle', 'walk', 'attack', 'hurt'] as Pose[]).map(p => foeImg(a.family ?? '', p, a.boss)))); }, [actors.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const [pops, setPops] = useState<Pop[]>([]);
  const [bolts, setBolts] = useState<Bolt[]>([]);
  const [waves, setWaves] = useState<Wave[]>([]);
  const [fight, setFight] = useState<FightUi | null>(null);  // a fight is on the stage: its clock
  const [result, setResult] = useState<Card | null>(null);   // the result card at a fight's end
  const [paused, setPaused] = useState(false);
  const [banner, setBanner] = useState('');
  const [speech, setSpeech] = useState<{ unit: string; text: string; moment?: 'before' | 'after' } | null>(null);
  const [log, setLog] = useState<Line[]>(() => (run0?.log ?? []).map((t, i) => ({ key: -i - 1, text: t })));
  const [nodeNow, setNodeNow] = useState(run0?.at ?? 0);
  const [ground, setGround] = useState(0);
  const [walking, setWalking] = useState(false);
  const [ended, setEnded] = useState(!!run0?.result);
  const [loot, setLoot] = useState<RunT['banked']>(() => run0?.banked ?? { gold: 0, goods: {}, tickets: [] }); // ticks at each bank beat
  const [logOpen, setLogOpen] = useState(false);
  // The play clock: `ms` of play time, advanced each frame by the real time × the speed unless paused; every wait and timer of the
  // playback runs on it. fight: a fight is on screen (D-0326: Retreat cuts it at its current second, `at` the last event shown);
  // f0: the play time at the fight's second 0, so the fight's second now is (ms − f0) / 1000.
  const ctl = useRef({
    retreat: false, skip: false, all: false, speed: prefs.speed as number, paused: false, fight: false, at: 0, cut: null as number | null,
    ms: 0, f0: 0, frame: 0, waits: [] as { at: number; ok: () => void }[], timers: [] as { at: number; fn: () => void }[],
    max: {} as Record<string, number>, foes: [] as string[], out: new Set<string>(), shield: new Set<string>(), renew: 0, popN: {} as Record<string, number>,
  });
  ctl.current.speed = prefs.speed;
  ctl.current.paused = paused;
  const seq = useRef(1);
  const stageEl = useRef<HTMLDivElement | null>(null);
  const clockEl = useRef<HTMLSpanElement | null>(null);
  const logEnd = useRef<HTMLDivElement | null>(null);
  const simNow = (): number => Math.max(0, (ctl.current.ms - ctl.current.f0) / 1000);
  useEffect(() => { logEnd.current?.scrollIntoView({ block: 'nearest' }); }, [log, logOpen]);
  useEffect(() => { // the space bar pauses and resumes
    const key = (e: KeyboardEvent): void => {
      if (e.code !== 'Space' || e.repeat || (e.target as HTMLElement | null)?.closest('input, textarea, select, [contenteditable]')) return;
      e.preventDefault();
      setPaused(p => !p);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  useEffect(() => {
    const tk = { dead: false }, c = ctl.current;
    const due = (x: { at: number }): boolean => c.skip || x.at <= c.ms;
    const frame = (now: number): void => {
      if (tk.dead) return;
      const dt = c.frame ? Math.min(100, now - c.frame) : 0;
      c.frame = now;
      if (!c.paused) c.ms += dt * c.speed;
      if (c.timers.some(due)) { const go = c.timers.filter(due); c.timers = c.timers.filter(x => !due(x)); for (const x of go) x.fn(); }
      if (c.waits.some(due)) { const go = c.waits.filter(due); c.waits = c.waits.filter(x => !due(x)); for (const x of go) x.ok(); }
      if (c.fight) { // the attack bars and the fight clock read the fight's second from one CSS variable
        const t = simNow();
        stageEl.current?.style.setProperty('--now', t.toFixed(2));
        if (clockEl.current) clockEl.current.textContent = `${Math.floor(t)} s`;
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    /** wait `ms` of play time (1× ms): scaled by the speed, held while paused, at once under Skip */
    const sleep = (ms: number): Promise<void> => new Promise(ok => { if (c.skip || ms <= 0) return ok(); c.waits.push({ at: c.ms + ms, ok }); });
    const after = (ms: number, fn: () => void): void => { if (c.skip || ms <= 0) fn(); else c.timers.push({ at: c.ms + ms, fn }); };
    /** a motion's real length `ms` at 1× as play time: motions run 1/√speed as long, the play clock runs speed× */
    const anim = (ms: number): number => ms * Math.sqrt(c.speed);
    const say = (text: string, cls?: string): void => { if (text) setLog(l => [...l.slice(-60), { key: seq.current++, text, cls }]); };
    const pop = (id: string, text: string, cls = '', tag?: string): void => {
      if (c.skip) return;
      const key = seq.current++, n = (c.popN[id] = (c.popN[id] ?? 0) + 1);
      setPops(p => [...p, { key, id, text, cls, tag, dy: ((n - 1) % 3) * 22, dx: n % 2 ? -18 : 18 }]); // staggered left and right and down the body, so quick hits do not stack
      after(anim(POP_MS), () => setPops(p => p.filter(x => x.key !== key)));
    };
    const shoot = (from: string, to: string, tone: string): void => {
      if (c.skip) return;
      const key = seq.current++;
      setBolts(b => [...b, { key, from, to, tone }]);
      after(anim(IMPACT_MS + 40), () => setBolts(b => b.filter(x => x.key !== key)));
    };
    const wave = (from: string, tone: string): void => {
      if (c.skip) return;
      const key = seq.current++;
      setWaves(w => [...w, { key, tone }]);
      after(anim(WAVE_MS), () => setWaves(w => w.filter(x => x.key !== key)));
      art(from)?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: WAVE_MS / Math.sqrt(c.speed) });
    };
    const art = (id: string): HTMLElement | null => stageEl.current?.querySelector<HTMLElement>(`[data-unit="${CSS.escape(id)}"] .art > .body`) ?? null; // the picture moves, its bars stay
    /** a lunge to the target and back (a counter: a quick one) */
    const lunge = (from: string, to: string, ms: number): void => {
      if (c.skip) return;
      const a = art(from), b = art(to), st = stageEl.current;
      if (!a || !b || !st) return;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const dx = (rb.left + rb.width / 2 - (ra.left + ra.width / 2)) * 0.55;
      a.animate([{ translate: '0 0' }, { translate: `${dx}px 0`, offset: 0.45 }, { translate: '0 0' }], { duration: ms / Math.sqrt(c.speed), easing: 'ease-in-out' });
    };
    const patch = (id: string, f: (a: Actor) => Partial<Actor>): void => setActors(as => as.map(a => (a.id === id ? { ...a, ...f(a) } : a)));
    const poseAll = (side: Actor['side'], pose: Pose): void => setActors(as => as.map(a => (a.side === side && !a.down ? { ...a, pose } : a)));
    const flash = (id: string, pose: Pose, ms: number): void => { patch(id, () => ({ pose })); after(Math.max(80, ms), () => patch(id, a => (a.pose === pose ? { pose: 'idle' } : {}))); };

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

    /** One hit landing: the HP, the hurt flash and its number, sized by importance (a crit bigger, cleave, thorns and slivers smaller). */
    const land = (h: FightHit, onMerc: boolean, tag: string | undefined): void => {
      if (h.dodged) { pop(h.to, 'Dodge', 'miss'); return; }
      patch(h.to, () => ({ hp: h.hp }));
      if (!fmt(h.amount)) { if (tag) pop(h.to, '', 'sm', tag); return; } // under 1: no number (a tag still shows)
      flash(h.to, 'hurt', 260);
      const share = h.amount / (c.max[h.to] || 1), minor = h.tags.includes('thorns') || h.tags.includes('cleave') || h.tags.includes('Cleaving');
      const size = h.crit ? 'crit' : minor || share < 0.04 ? 'sm' : h.down || share >= 0.25 ? 'lg' : '';
      pop(h.to, fmt(h.amount), `${size}${onMerc ? ' bad' : ''}`, tag);
    };

    /** Plays a node's events; returns the index of the first event not played when a mid-fight Retreat cut it (D-0326), else -1. */
    const play = async (before: GameState, after_: GameState, events: GameEvent[], foes: Foe[] | null, from = 0): Promise<number> => {
      const run = before.quest.run!, idx = run.at, node = run.quest.nodes[idx];
      if (!from) setActors(as => [...mercActors(before), ...as.filter(a => a.side !== 'merc')]); // downed mercs stand again at 1 HP (D-0305)
      c.fight = !from && node?.kind === 'fight' && events.some(e => e.t === 'node');
      c.at = from;
      if (node && events.some(e => e.t === 'node')) {
        setNodeNow(idx);
        if (node.kind === 'fight' && foes) {
          await travel(foes.map((f, j) => ({ id: f.id, name: f.name, side: 'foe', hp: f.hp, max: f.maxHp, pose: 'idle', down: false, x: foeX(j, foes.length), boss: f.boss, family: run.quest.family, tokens: [] })));
          if (node.boss) setBanner(`Boss: ${run.quest.bossName}`); // the banner shows beats only; the foes' names are on hover
        } else if (node.kind === 'check') {
          await travel([{ id: 'prop', name: node.skill, side: 'prop', hp: 0, max: 0, pose: 'idle', down: false, x: 66, prop: checkProp(node.skill), tokens: [] }]);
        }
      }
      c.f0 = c.ms - from * 1000; // the fight's clock starts once the foes stand
      const bank = (): void => { const b = after_.quest.run?.banked; if (b) setLoot(b); }; // the loot counter ticks at the node's bank beat
      const evasive = run.quest.mods.includes('Evasive'), every = P.fight.evasiveEvery;
      for (const [k, e] of events.entries()) {
        if (tk.dead) return -1;
        if ('at' in e && typeof e.at === 'number') await sleep(c.f0 + e.at * 1000 - c.ms); // fight time is real time at 1×
        if (c.cut !== null && c.fight) return k; // D-0326: Retreat pressed mid-fight: the rest is the engine's to redo
        if ('at' in e && typeof e.at === 'number' && c.fight) c.at = e.at;
        if (e.t === 'fightEnd') c.fight = false;
        switch (e.t) {
          case 'speech': {
            const t0 = c.ms; // reading time is not fight time (the fight's clock and Retreat skip it)
            setSpeech({ unit: e.unit, text: e.line, moment: e.moment });
            // D-0565/D-0566: before an encounter (the final fight and bosses included) the speaker holds the serious pose; after it, victory
            patch(e.unit, a => (a.down ? {} : { pose: e.moment === 'before' ? 'serious' : 'celebrate' }));
            say(e.text, 'ai');
            await sleep(Math.max(1000 * c.speed, 1800));
            setSpeech(null);
            patch(e.unit, a => (a.pose === 'serious' || a.pose === 'celebrate' ? { pose: 'idle' } : {}));
            c.f0 += c.ms - t0;
            break;
          }
          case 'fightStart': { // D-0561 item 14: every unit in its place with its timer, and the clock
            const units = new Map(e.units.map(u => [u.id, u]));
            c.max = Object.fromEntries(e.units.map(u => [u.id, u.maxHp]));
            c.foes = e.units.filter(u => u.side === 'foe').map(u => u.id);
            c.out = new Set(e.units.filter(u => u.hp <= 0).map(u => u.id));
            c.shield = new Set(evasive ? c.foes.filter(id => !c.out.has(id)) : []);
            c.renew = 0; c.popN = {};
            setActors(as => as.map(a => { const u = units.get(a.id); return u ? { ...a, hp: u.hp, max: u.maxHp, cls: u.cls ?? null, move: u.moveName, t0: 0, t1: Math.max(0.1, u.first), fx: undefined, glint: undefined } : a; }));
            setFight({ clockAt: e.clockAt, rate: null });
            break;
          }
          case 'act': { // D-0561 item 14: one action, its hits and its help
            const counter = e.kind === 'counter', foeAct = e.side === 'foe';
            if (!counter) patch(e.unit, () => ({ t0: e.at, t1: Math.max(e.at + 0.1, e.next) })); // the attack bar restarts
            // Evasive's guard (the engine's rule, read back): up on every foe at the start and every few seconds; a plain hit spends
            // it (tagged), a sure hit (Ranged, Accurate) goes through and leaves it up, a splash never meets it
            if (evasive && !foeAct) {
              const m = Math.floor((e.at + 1e-6) / every);
              if (m > c.renew) { c.renew = m; c.shield = new Set(c.foes.filter(id => !c.out.has(id))); }
            }
            const main = e.hits.find(h => !h.tags.includes('thorns'));
            const motion = counter ? 'lunge' : foeAct ? 'lunge' : motionOf(e.cls);
            flash(e.unit, 'attack', 260);
            if (main) {
              if (motion === 'lunge') lunge(e.unit, main.to, counter ? COUNTER_MS : LUNGE_MS);
              else if (motion === 'wave') wave(e.unit, boltTone(e.cls ?? '', e.type ?? null));
              else shoot(e.unit, main.to, boltTone(e.cls ?? '', e.type ?? null));
            }
            const shown = e.hits.map((h, i) => {
              const onFoe = !foeAct && !h.tags.includes('thorns'), splash = h.tags.includes('Cleaving');
              let sure = false;
              if (onFoe && c.shield.has(h.to) && !splash && !h.dodged) {
                if (h.tags.some(t => t.startsWith('evasive'))) c.shield.delete(h.to);
                else sure = true;
              }
              return { h, tag: reasonTag(h, i === 0, counter, sure), onMerc: foeAct || h.tags.includes('thorns') };
            });
            after(anim(IMPACT_MS), () => {
              for (const x of shown) land(x.h, x.onMerc, x.tag);
              for (const x of e.help) {
                if (x.kind === 'heal') { patch(x.to, () => ({ hp: x.hp })); if (fmt(x.amount)) pop(x.to, `+${fmt(x.amount)}`, 'heal'); }
                else if (x.kind === 'ward') { patch(x.to, () => ({ glint: seq.current++ })); if (fmt(x.amount)) pop(x.to, `🛡 ${fmt(x.amount)}`, 'ward'); }
              }
              if (e.hits.length) sfx(e.hits.some(h => h.crit) ? 'crit' : 'hit', { k: 0.3, foe: !foeAct });
            });
            for (const x of e.help) if (x.kind === 'push' || x.kind === 'rally') patch(x.to, a => ({ t1: Math.max((a.t0 ?? 0) + 0.1, x.next), fx: { kind: x.kind, key: seq.current++ } })); // the bar jumps
            break;
          }
          case 'heal': after(anim(IMPACT_MS), () => { patch(e.unit, () => ({ hp: e.hp, ...(e.hp > 0 ? { down: false } : {}) })); if (fmt(e.amount)) pop(e.unit, `+${fmt(e.amount)}`, 'heal'); }); break;
          case 'clock': setFight(f => (f ? { ...f, rate: e.rate } : f)); say(e.text, 'bad'); break;
          case 'down': after(anim(IMPACT_MS), () => { patch(e.unit, () => ({ down: true, hp: 0, pose: 'hurt' })); if (e.side === 'merc') sfx('death'); }); c.out.add(e.unit); c.shield.delete(e.unit); say(e.text, e.side === 'merc' ? 'bad' : ''); break;
          case 'fightEnd': {
            const won = e.outcome === 'win';
            setBanner('');
            say(e.text, won ? 'good' : 'bad');
            if (won) { sfx('win'); bank(); } else sfx('loss');
            await sleep(anim(IMPACT_MS + 300)); // the last hit lands first
            if (won) poseAll('merc', 'celebrate');
            const names = new Map(mercActors(before).map(a => [a.id, a]));
            const rows = e.stats.map(x => ({ ...x, name: names.get(x.id)?.name ?? x.id, merc: names.get(x.id)?.merc, down: c.out.has(x.id) }));
            setFight(null);
            setResult({ title: won ? 'Victory' : e.outcome === 'wipe' ? 'Wiped out' : e.outcome === 'stall' ? 'Too long: the squad pulls back' : 'Retreat', good: won, at: e.at, rows, top: Math.max(1, ...e.stats.flatMap(x => [x.dealt, x.taken, x.healed])) });
            await sleep(CARD_MS);
            setResult(null);
            poseAll('merc', 'idle');
            break;
          }
          case 'check': {
            const who = after_.roster.mercs.find(m => m.id === e.unit)?.name ?? before.roster.mercs.find(m => m.id === e.unit)?.name ?? '';
            setBanner(`${SKILL_ICON[e.skill] ?? ''} ${e.skill} check · ${who} ${pct(e.chance)}`);
            await sleep(650);
            flash(e.unit, 'attack', 380);
            await sleep(380);
            if (e.passed) { patch('prop', a => (a.prop === 'chest' ? { prop: 'open' } : {})); pop('prop', 'Pass', 'good'); poseAll('merc', 'celebrate'); sfx('success'); }
            else { flash(e.unit, 'hurt', 500); pop('prop', 'Fail', 'bad'); sfx('failure'); }
            setBanner(e.passed ? 'Success' : 'Failed');
            bank();
            say(e.text, e.passed ? 'good' : 'bad');
            await sleep(900);
            poseAll('merc', 'idle');
            break;
          }
          case 'drop': bank(); pop('stage', `🎁 ${e.drop.kind === 'goods' ? `${e.drop.qty} ${e.drop.good}` : 'an Unknown'}`, 'good'); say(e.text, 'good'); sfx('coins', { n: 3 }); break;
          case 'injury': pop(e.unit, '🩹', 'bad'); say(e.text, 'bad'); break;
          case 'death': say(e.text, 'bad'); break;
          case 'info': say(e.text, 'ai'); break; // the AI's narration (D-0309) goes to the log; the banner shows beats only
          case 'questEnd': setBanner(e.result === 'win' ? 'Quest complete' : e.result === 'retreat' ? 'The squad retreats' : e.result === 'wipe' ? 'Wiped out' : 'Quest failed'); say(e.text); break;
          default: say(e.text);
        }
      }
      if (c.fight) setFight(null); // a fight cut mid-way keeps none of its stage
      c.fight = false;
      await sleep(250);
      if (!tk.dead) { setBanner(''); setView(after_); bank(); if (after_.quest.run) setActors(as => as.map(a => (a.side === 'merc' ? { ...a, hp: a.down ? a.hp : after_.quest.run!.hp[a.id] ?? a.hp } : a))); }
      return -1;
    };

    (async () => {
      await new Promise(r => setTimeout(r, 450)); // StrictMode mounts twice: only the surviving mount steps
      if (tk.dead) return;
      let cur = first.current;
      if (cur.phase === 'run') hold(true);
      while (!tk.dead && cur.phase === 'run' && cur.quest.run && !cur.quest.run.result) {
        const list = choices(cur), ch = c.retreat ? byId(list, 'retreat') : byId(list, 'go');
        if (!ch) break;
        const foes = ch.id === 'go' ? nextFight(cur)?.foes ?? null : null;
        // the node as the engine resolves it, played before it is kept, so a Retreat pressed mid-fight can cut it (D-0326)
        const shown = ch.id === 'go' ? step(cur, ch.cmd) : null;
        let r: ReturnType<typeof act>;
        if (shown) {
          const k = await play(cur, shown.state, shown.events, foes);
          if (tk.dead) return;
          const cut = c.cut, seen = c.at;
          r = act(k >= 0 && cut !== null ? { t: 'retreat', at: cut } : ch.cmd);
          if (r && k >= 0) { // the same fight up to the cut (the engine is deterministic): play on from the first event not yet shown
            const from = r.events.findIndex(e => e.t === 'fightEnd' || ('at' in e && typeof e.at === 'number' && e.at > seen));
            await play(cur, r.state, r.events.slice(Math.max(0, from)), null, cut ?? 0);
          }
        } else {
          r = act(ch.cmd);
          if (r) await play(cur, r.state, r.events, foes);
        }
        if (!r || r.state === cur) break;
        c.skip = c.all; // Skip quest keeps skipping every node and the pause before the reward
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
  const speeds = ([1, 2, 4] as const).map(n => ({ key: String(n), label: `${n}×`, tip: [`Speed ${n}×`] }));
  const mercsShown = actors.filter(a => a.side === 'merc');
  const foesShown = actors.filter(a => a.side === 'foe' && !a.leaving), foeCount = foesShown.length;
  const popsOf = (id: string): ReactNode => pops.filter(p => p.id === id).map(p => ( // a unit's numbers sit on its head, under its bars
    <span key={p.key} className={`dmg ${p.cls}`} style={{ ['--dy' as string]: `${p.dy}px`, ['--dx' as string]: `${p.dx}px` }}>
      {p.text}{p.tag && <small className="r-tag">{p.tag}</small>}
    </span>
  ));
  const foeIdx = (id: string): number => foesShown.findIndex(f => f.id === id); // four or more foes: every other one's bars sit higher
  const lines = log.flatMap(l => { const t = shownLine(l.text); return t == null ? [] : [{ ...l, text: t }]; });
  const about = [q.title, `${cap(q.difficulty)} · level ${q.level} · ${q.family}`, q.weak ? `weak to ${q.weak}, resists ${q.resist}` : null];
  return (
    <section className="screen run">
      <div className="r-top" data-testid="run-top">
        <span className="r-title" {...tip(about)}><h2>{q.title}</h2><Stars n={q.star} size="xs" /></span>
        <PathBar s={view} run={run} at={nodeNow} ended={ended} />
        <span className="r-ctl">
          <span data-testid="run-speed"><Tabs items={speeds} value={String(prefs.speed)} onChange={k => setPrefs(p => ({ ...p, speed: Number(k) as 1 | 2 | 4 }))} /></span>
          <button type="button" className="btn small" data-testid="run-pause" aria-pressed={paused} disabled={ended} {...tip([paused ? 'Resume' : 'Pause', 'or press the space bar'], { named: true })} onClick={e => { setPaused(p => !p); e.currentTarget.blur(); }}>{paused ? '▶ Resume' : '⏸ Pause'}</button>
          <button type="button" className="btn small" disabled={ended} {...tip(['Skip', 'Play the whole quest at once and go to the reward'], { named: true })} onClick={() => { ctl.current.skip = true; ctl.current.all = true; }}>Skip ▸▸</button>
          {ended
            ? <button type="button" className="btn go" onClick={() => hold(false)}>See the reward ▸</button>
            : <button type="button" className="btn danger small" disabled={!retreat || ctl.current.retreat} {...tip([retreat?.label ?? 'Retreat'], { named: true })} onClick={() => {
              const c = ctl.current;
              c.retreat = true;
              // D-0326: mid-fight, the fight's current second (past the last event shown, so everything shown stands); else before the next node
              if (c.fight) c.cut = Math.round(Math.max(c.at + 0.1, simNow()) * 10) / 10;
              else c.skip = true;
            }}>Retreat</button>}
          <span data-testid="run-log-btn"><IconBtn icon="📜" tip={['Log', 'What happened so far']} onClick={() => setLogOpen(true)} /></span>
        </span>
      </div>
      <div ref={stageEl} className={`qstage${walking ? ' walking' : ''}${paused ? ' paused' : ''}${fight ? ' fighting' : ''}`} data-testid="run-stage"
        style={{ ['--dur' as string]: `${(ctl.current.skip ? 0 : TRAVEL_MS) / prefs.speed}ms`, ['--spd' as string]: Math.sqrt(prefs.speed) }}>
        <div className="qground" style={{ backgroundPositionX: `${ground}px` }} />
        {(q.weak || q.resist || q.mods.length > 0) && <div className="r-traits" data-testid="run-traits"><TypeChips q={q} /><ModChips q={q} /></div>}
        {fight && (
          <div className={`r-clock${fight.rate != null ? ' hot' : ''}`} data-testid="run-clock" style={{ ['--clock' as string]: fight.clockAt }}
            {...tip(['The clock', `past ${fight.clockAt} s the foes enrage: their hits grow ${Math.round((fight.rate ?? P.fight.clockRate) * 100)}% a second`])}>
            <span className="r-cbar"><i /></span>
            <span className="r-clab">{fight.rate != null ? <b>Enraged: foes hit harder each second</b> : <><span ref={clockEl}>0 s</span><span className="r-cend">⏱ {fight.clockAt} s</span></>}</span>
          </div>
        )}
        <div className="banner">{speech ? '' : banner}</div>
        {paused && !result && <div className="r-paused" aria-live="polite">Paused</div>}
        <div className="r-hud">{!ended && <Odds s={view} />}<Loot banked={loot} /></div>
        {actors.map(a => (
          <div key={a.id} data-unit={a.id} className={`actor ${a.side}${a.boss ? ' boss' : ''}${a.down ? ' down' : ''}${a.cls ? ` k-${a.cls.toLowerCase()}` : ''} pose-${a.pose}`} style={{ left: `${a.x}%`, cursor: a.side === 'merc' ? 'pointer' : undefined }} data-card={a.side === 'merc' ? a.id : undefined} onClick={a.side === 'merc' ? () => card.openUnit(a.id) : undefined}>
            {speech?.unit === a.id && <div ref={fitSpeech} className="qspeech" role="status" aria-label={`${a.name} says`}><Face m={a.merc} name={a.name} mood={speech.moment === 'before' ? 'serious' : 'happy'} /><span>{speech.text}</span></div>}
            {a.side !== 'prop' && <Tokens list={a.tokens} />}
            <span className="art">
              <span className="body">
                {a.side === 'merc' ? <Sprite m={a.merc} pose={a.pose} name={a.name} />
                  : a.side === 'foe' ? <img className="cell" src={foeImg(a.family ?? '', a.pose as Pose, a.boss)} alt={a.name} />
                    : <img src={PROPS[a.prop ?? 'stone']} alt={a.name} />}
                {a.glint != null && <span key={a.glint} className="r-glint" aria-hidden="true" />}
              </span>
              <Overhead a={a} fight={!!fight} alt={a.side === 'foe' && foeCount >= 4 && foeIdx(a.id) % 2 === 1}>{a.side !== 'prop' && popsOf(a.id)}</Overhead>
            </span>
            {a.side === 'prop' && popsOf(a.id)}
          </div>
        ))}
        {waves.map(w => <i key={w.key} className={`r-wave ${w.tone}`} aria-hidden="true" />)}
        {bolts.map(b => {
          const a = actors.find(x => x.id === b.from), t = actors.find(x => x.id === b.to);
          return a && t ? <i key={b.key} className={`bolt ${b.tone}`} style={{ ['--x0' as string]: `${a.x + 3}%`, ['--x1' as string]: `${t.x}%`, ['--fd' as string]: `${IMPACT_MS / Math.sqrt(prefs.speed)}ms` }} /> : null;
        })}
        {pops.filter(p => p.id === 'stage').map(p => <span key={p.key} className={`dmg center ${p.cls}`}>{p.text}</span>)}
        {result && <ResultCard r={result} />}
      </div>
      <div className="r-party" data-testid="run-party">
        {mercsShown.map(a => {
          const inj = run.injuries[a.id]?.length ?? 0;
          return (
            <div key={a.id} className={`r-pm${a.down ? ' down' : ''}`} data-testid="run-party-merc">
              <Face m={a.merc} name={a.name} />
              <span className="r-pn">{a.name.split(' ')[0]}</span>
              <Gauge size="md" tone="hp" value={a.hp} max={a.max} label={Math.round(a.hp)} tip={['HP', `${Math.round(a.hp)} of ${a.max}`, a.down && 'down: back at 1 HP in the next fight']} />
              <span className="r-pi">
                <Tokens list={a.tokens} />
                {inj > 0 && <span className="r-inj" {...tip(['Injuries this quest', ...(run.injuries[a.id] ?? [])])}>🩹{inj}</span>}
              </span>
            </div>
          );
        })}
        {run.deaths.map(id => {
          const f = s.roster.fallen.find(x => x.id === id);
          return <div key={id} className="r-pm dead" data-testid="run-party-merc"><Face name={f?.name ?? id} title={`${f?.name ?? id} died`} /><span className="r-pn">{(f?.name ?? id).split(' ')[0]}</span><span className="r-dead" {...tip(['Died'])}>☠</span></div>;
        })}
      </div>
      <Drawer open={logOpen} onClose={() => setLogOpen(false)} title="Log" icon="📜" testid="run-log">
        <div className="r-log">{lines.map(l => <div key={l.key} className={l.cls}>{l.text}</div>)}<div ref={logEnd} /></div>
      </Drawer>
    </section>
  );
}
