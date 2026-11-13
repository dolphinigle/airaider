// Quest run (D-0305, D-0319, D-0320; ui-ai.md "The weekly path"): the autobattle played back from the engine's events. The squad
// holds the left, foes or a check's prop enter from the right while the ground scrolls (walk pose), hits play attack and hurt poses
// with damage numbers, HP bars, tokens and outs (a ranged or magic hit flies a bolt coloured by its damage type); wins and passed
// checks end in the celebrate pose. Nothing waits for a click: the screen plays each node as the engine resolves it (`go`, kept
// once it has played) and Retreat is a button any time: pressed while a fight plays, it sends `retreat` with the fight's current
// second instead, which cuts that fight there (D-0326; the text UI's `retreat <second>`); between nodes it sends `retreat`. Animation comes only from the events' fields (D-0208).
// The look (ui-language.md, UI pass "run"): a full-width theatre. On top the title and stars, the path bar (NodeChips, the squad's
// token on the node it stands on, 🎁 on drop nodes), the speed Tabs, Skip, Retreat and 📜; on the stage the beats banner and, top
// right, the loot counter and the rest-of-quest Ring; below it the party bar; the log sits in a Drawer.

import { memo, useEffect, useRef, useState } from 'react';
import type { Foe, GameEvent, GameState, Merc, Run as RunT } from '../../engine/types';
import { checkPreview, choices, maxHp, nextFight, restClear, step } from '../../engine/index';
import { KIND_ICON, PROPS, RANGED_CLASSES, SKILL_ICON, boltTone, byId, cap, checkProp, foeImg, pct, tokenLabel, type Pose } from '../look';
import { Face, HpBar, Sprite, Stars } from '../ui';
import { CountUp, Drawer, Gauge, IconBtn, NodeChip, Ring, Tabs, tip, useUnitCard, type ChipState } from '../kit';
import { sfx } from '../sound';
import type { ScreenProps } from './props';
import './run.css';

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
          chip = <NodeChip size="sm" state={state} icon={SKILL_ICON[n.skill] ?? '?'} corner={n.drop ? '🎁' : undefined} mark={failed ? '✗' : state !== 'done' && c?.failsQuest ? '☠' : undefined}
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

export function Run({ s, cs, act, prefs, setPrefs, hold }: ScreenProps & { hold: (b: boolean) => void }) {
  const card = useUnitCard(); // D-0545: a merc on the stage opens its card popup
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
  const [loot, setLoot] = useState<RunT['banked']>(() => run0?.banked ?? { gold: 0, goods: {}, tickets: [] }); // ticks at each bank beat
  const [logOpen, setLogOpen] = useState(false);
  // fight: a fight is on screen (D-0326: Retreat cuts it at `cut`, its current second: the last event's second plus the time since)
  const ctl = useRef({ retreat: false, skip: false, all: false, speed: prefs.speed as number, fight: false, at: 0, wall: 0, cut: null as number | null });
  ctl.current.speed = prefs.speed;
  const seq = useRef(1);
  const logEnd = useRef<HTMLDivElement | null>(null);
  useEffect(() => { logEnd.current?.scrollIntoView({ block: 'nearest' }); }, [log, logOpen]);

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
          if (node.boss) setBanner(`Boss: ${run.quest.bossName}`); // the banner shows beats only; the foes' names are on hover
        } else if (node.kind === 'check') {
          await travel([{ id: 'prop', name: node.skill, side: 'prop', hp: 0, max: 0, pose: 'idle', down: false, x: 66, prop: checkProp(node.skill), tokens: [] }]);
        }
      }
      ctl.current.wall = performance.now();
      const bank = (): void => { const b = after.quest.run?.banked; if (b) setLoot(b); }; // the loot counter ticks at the node's bank beat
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
          case 'act': { // D-0561 item 14: one action, its hits and its help (the Loop Hero stage replaces this playback)
            flash(e.unit, 'attack', 260);
            const flies = !!e.cls && RANGED_CLASSES.has(e.cls); // melee strikes in place
            for (const h of e.hits) {
              const thorn = h.tags.includes('thorns');
              if (flies && !thorn) shoot(e.unit, h.to, boltTone(e.cls ?? '', e.type ?? null));
              if (h.dodged) { pop(h.to, 'dodge', 'miss'); continue; }
              flash(h.to, 'hurt', 260);
              patch(h.to, () => ({ hp: h.hp }));
              pop(h.to, `−${Math.round(h.amount)}${h.crit ? '!' : ''}`, `${h.crit ? 'crit ' : ''}${e.side === 'foe' || thorn ? 'bad' : ''}${thorn ? ' thorns' : ''}`);
            }
            for (const x of e.help) {
              if (x.kind === 'heal') { patch(x.to, () => ({ hp: x.hp })); pop(x.to, `+${Math.round(x.amount)}`, 'heal'); }
              else if (x.kind === 'ward') pop(x.to, `🛡️ ${Math.round(x.amount)}`, 'good');
            }
            if (e.hits.length) sfx(e.hits.some(h => h.crit) ? 'crit' : 'hit', { k: 0.3, foe: e.side !== 'foe' });
            break;
          }
          case 'heal': patch(e.unit, () => ({ hp: e.hp, ...(e.hp > 0 ? { down: false } : {}) })); pop(e.unit, `+${e.amount}`, 'heal'); break;
          case 'clock': setBanner('The foes enrage'); say(e.text, 'bad'); break;
          case 'down': patch(e.unit, () => ({ down: true, hp: 0, pose: 'hurt' })); say(e.text, e.side === 'merc' ? 'bad' : ''); if (e.side === 'merc') sfx('death'); break;
          case 'fightEnd': {
            const won = e.outcome === 'win';
            setBanner(won ? 'Victory' : e.outcome === 'wipe' ? 'Wiped out' : e.outcome === 'stall' ? 'Too long: the squad pulls back' : 'Retreat');
            say(e.text, won ? 'good' : 'bad');
            if (won) { poseAll('merc', 'celebrate'); sfx('win'); bank(); } else sfx('loss');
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
      ctl.current.fight = false;
      await sleep(250);
      if (!tk.dead) { setBanner(''); setView(after); bank(); if (after.quest.run) setActors(as => as.map(a => (a.side === 'merc' ? { ...a, hp: a.down ? a.hp : after.quest.run!.hp[a.id] ?? a.hp } : a))); }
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
  const speeds = ([1, 2, 4] as const).map(n => ({ key: String(n), label: `${n}×`, tip: [`Speed ${n}×`] }));
  const mercsShown = actors.filter(a => a.side === 'merc');
  const lines = log.flatMap(l => { const t = shownLine(l.text); return t == null ? [] : [{ ...l, text: t }]; });
  const about = [q.title, `${cap(q.difficulty)} · level ${q.level} · ${q.family}`, q.weak ? `weak to ${q.weak}, resists ${q.resist}` : null];
  return (
    <section className="screen run">
      <div className="r-top" data-testid="run-top">
        <span className="r-title" {...tip(about)}><h2>{q.title}</h2><Stars n={q.star} size="xs" /></span>
        <PathBar s={view} run={run} at={nodeNow} ended={ended} />
        <span className="r-ctl">
          <span data-testid="run-speed"><Tabs items={speeds} value={String(prefs.speed)} onChange={k => setPrefs(p => ({ ...p, speed: Number(k) as 1 | 2 | 4 }))} /></span>
          <button type="button" className="btn small" disabled={ended} {...tip(['Skip', 'Play the whole quest at once and go to the reward'], { named: true })} onClick={() => { ctl.current.skip = true; ctl.current.all = true; }}>Skip ▸▸</button>
          {ended
            ? <button type="button" className="btn go" onClick={() => hold(false)}>See the reward ▸</button>
            : <button type="button" className="btn danger small" disabled={!retreat || ctl.current.retreat} {...tip([retreat?.label ?? 'Retreat'], { named: true })} onClick={() => {
              const c = ctl.current;
              c.retreat = true;
              // D-0326: mid-fight, the fight's current second (past the last event shown, so everything shown stands); else before the next node
              if (c.fight) c.cut = Math.round(Math.max(c.at + 0.1, c.wall ? c.at + ((performance.now() - c.wall) * c.speed) / MS_PER_SIM_SECOND : 0) * 10) / 10;
              else c.skip = true;
            }}>Retreat</button>}
          <span data-testid="run-log-btn"><IconBtn icon="📜" tip={['Log', 'What happened so far']} onClick={() => setLogOpen(true)} /></span>
        </span>
      </div>
      <div className={`qstage${walking ? ' walking' : ''}`} style={{ ['--dur' as string]: `${(ctl.current.skip ? 0 : TRAVEL_MS) / prefs.speed}ms` }}>
        <div className="qground" style={{ backgroundPositionX: `${ground}px` }} />
        <div className="banner">{speech ? '' : banner}</div>
        <div className="r-hud">{!ended && <Odds s={view} />}<Loot banked={loot} /></div>
        {actors.map(a => (
          <div key={a.id} className={`actor ${a.side}${a.boss ? ' boss' : ''}${a.down ? ' down' : ''} pose-${a.pose}`} style={{ left: `${a.x}%`, cursor: a.side === 'merc' ? 'pointer' : undefined }} data-card={a.side === 'merc' ? a.id : undefined} onClick={a.side === 'merc' ? () => card.openUnit(a.id) : undefined}>
            {speech?.unit === a.id && <div ref={fitSpeech} className="qspeech" role="status" aria-label={`${a.name} says`}><span>{speech.text}</span></div>}
            {a.side !== 'prop' && <span className={`aname${a.boss ? ' r-boss' : ' r-hov'}`}>{a.boss ? `☠ ${a.name}` : a.name.split(' ')[0]}</span>}
            {a.side !== 'prop' && <Tokens list={a.tokens} />}
            {a.side !== 'prop' && <HpBar hp={a.hp} max={a.max} foe={a.side === 'foe'} />}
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
