// The quest player (D-1116; presentation-plan.md "The build" item 3, D-1103 points 175-292): the watched quest, full screen on the stage
// (D-1115), like Darkest Dungeon, on the quest screen only in v5 (points 288-289). The engine plays each node (`go`); the translator
// (web/quest/beats.ts) turns its events into the stage's beats and this screen's overlays, from the engine's facts only (D-0208).
// The stage draws the place, the walk, the units, the effects, the HP bars with their status pills, the speech bubbles and the hit numbers
// with their stamped WEAK and CRIT badges. This screen lays over it, on stage.screenPos and the stage's cues:
//   - the path bar with its stops and the reward check's prize (struck out when lost), the bag ("Gained so far"), the squad strip with the
//     live meter and each merc's kills;
//   - the check panel (checker face, skill, level against the quest's, the odds bar, the stake before the roll, the needle on check-roll);
//   - the boss's full-screen intro, the big moments' cut-ins, rule words and heals over the units, kills flying to the killer, loot popping
//     from its source and flying into the bag (the bag bumps, a chime by rarity);
//   - a battle item taking effect: its icon and name popped big over its carrier (D-1119); each merc's packed item on its card in the strip;
//   - speed tabs (2× by default, remembered), Pause (or the space bar), Skip (plays none, jumps to the result), Auto or a click before
//     fights and claims (point 182), Low/Medium/High graphics (point 195), the log (the text UI's lines);
//   - a click on a foe pauses and opens its card (RunFoe.tsx; the designer 2026-12-04): its stats and splash; closing it plays on;
//   - a click anywhere else on the stage outside a fight ends the beat playing now (D-1103 point 1210, quest/skip.ts): a line closes, a
//     walk, a check or the loot jumps to its end; one beat a click, none within SKIP_GUARD_MS of the last skip or of a beat starting.
// No result card after each fight (point 186): the full stats show once, on the reward screen.

import { seasonAt } from '../../engine/calendar';
import { raidPlace, setVictoryMusic } from '../audio/music';
import { Fragment, memo, useEffect, useRef, useState, type CSSProperties, type MouseEvent as ClickEvent } from 'react';
import type { Foe, GameState, Merc, Run as RunT } from '../../engine/types';
import { BATTLE_ITEM, itemGlyph, typeLabel } from '../../engine/data';
import { aiRequests, atHome, questLocation, checkPreview, checkStakeText, choices, downCostText, dropWords, nextFight, placeText, restClear } from '../../engine/index';
import { SKILL_ICON, byId, cap, mercImg, pct, squadUnit, markFull } from '../look';
import { GoodOr } from '../GoodIcon';
import { Face } from '../ui';
import { CountUp, Drawer, Gauge, IconBtn, NodeChip, Ring, Tabs, tip, useUnitCard, type ChipState } from '../kit';
import { curioSound } from '../audio/labels';
import { preloadAs, preloadVoices, speak, speakAs, type VoiceKey } from '../voice';
import { ModChips, TypeChips } from './parts';
import { FoeCard, type FoeLive } from './RunFoe';
import type { ScreenProps } from './props';
import { SkillIcon } from '../SkillIcon';
import { StageView, foeSheet, type Quality, type Stage, type StageBeat } from '../stage';
import { chimeOf, newMemo, nodeCurio, nodeHour, nodeRoom, planNode, questAssets, type BossView, type CheckView, type LootFrom, type LootPiece, type QItem, type UiStep, pieceHtml } from '../quest/beats';
import { NowPlaying } from '../sound';
import { stageSound } from '../quest/sound';
import { GFX, loadGfx } from '../stage/quality';
import { NO_SKIP, maySkip } from '../quest/skip';
import './run.css';

const BOSS_MS = 3200, CUTIN_MS = 720, END_MS = 2600;
/** D-1156: how long the run waits, at most, for its departure call (D-1191: all its lines, before and after each node) before it plays a node; the call took 4-9 s
 *  (the designer's log, 2026-11-28) and a quest's first node is often its check, whose reaction was the stock line every time */
const AFTER_WAIT_MS = 20000; // D-1191: one longer call (E-0421: Haiku 12.5 s mean, 17 s at most); the End week wait it replaces was 20 s

interface Bag { gold: number; pieces: LootPiece[]; lost: LootPiece[] }
interface Hp { hp: number; max: number; down: boolean }

/** The rest-of-quest Ring: the odds of clearing the rest (restClear, the CLI's line); at a check node the check's own odds. */
const Odds = memo(function Odds({ s }: { s: GameState }) {
  const run = s.quest.run, n = run?.quest.nodes[run.at];
  if (!run || run.result || !n) return null;
  const nf = n.kind === 'fight' ? nextFight(s) : null;
  const { rest, check: ck, clear } = nf ? restClear(s, nf.rest) : restClear(s);
  if (clear == null && !ck) return null;
  const odds = ck ? ck.chance : clear!;
  const head = ck ? `Next: ${ck.place}, ${ck.skill} check ${pct(ck.chance)}` : `Clear the rest: ${pct(clear!)}`;
  const risk = rest ? [rest.hurt >= 0.05 ? `someone goes down in ${pct(rest.hurt)} of runs` : null, downCostText(run.quest)] : [];
  return <span className="qp-odds" data-testid="run-odds"><Ring size="sm" pct={odds * 100} tip={[head, ck ? ck.stake : null, rest ? `win the fights ${pct(rest.win)}` : null, ...risk]} /></span>;
});

/** The path bar: one stop a node (done, failed, here, ahead), the squad's face over the stop it stands on, the reward check's prize over its stop (struck out once lost), the hoard at the end. */
const PathBar = memo(function PathBar({ s, run, at, ended, lost }: { s: GameState; run: RunT; at: number; ended: boolean; lost: boolean }) {
  const q = run.quest, preview = checkPreview(s, q, run.squad), front = squadUnit(s, run.squad[0]);
  const played = ended ? run.at : at, here = ended ? Math.max(0, run.at - 1) : at;
  const fightsPlayed = q.nodes.slice(0, played).filter(n => n.kind === 'fight').length;
  const lostFight = run.fightsWon < fightsPlayed ? q.nodes.slice(0, played).map(n => n.kind).lastIndexOf('fight') : -1;
  let k = 0;
  const total = q.nodes.length, room = Math.min(total, here + 1);
  // D-1103 point 1441 (the designer: "the progress bar (rooms) at top should be better ui. lots of space there"): a journey track
  // across the free space: the room count, then each room a larger stop with its name under it, joined by a line gold where cleared
  return (
    <span className="qp-path" data-testid="run-path" aria-label="The quest's path">
      <span className="qp-count" data-testid="run-room" {...tip(['Rooms', `room ${room} of ${total}`])}><small>Room</small><b>{room}<i>/{total}</i></b></span>
      {q.nodes.map((n, i) => {
        const done = n.kind === 'check' ? run.checks?.find(c => c.node === i) : undefined;
        const endedHere = i === run.at - 1 && (run.result === 'wipe' || run.result === 'failed');
        const failed = i < played && (n.kind === 'fight' ? i === lostFight : done ? !done.pass : endedHere);
        const state: ChipState = failed ? 'failed' : i < played ? 'done' : !ended && i === at ? 'current' : 'ahead';
        let chip, prize: string | null = null;
        const name = n.kind === 'fight' ? (n.boss ? 'Boss' : 'Fight') : n.kind === 'treasure' ? 'Hoard' : n.skill; // a check by its skill (the place is long; it stays in the tip)
        if (n.kind === 'fight') chip = <NodeChip size="md" state={state} icon={n.boss ? '☠' : '⚔'} mark={failed ? '✗' : undefined} tip={[n.boss ? `☠ Boss: ${q.bossName}` : '⚔ Fight', `${n.foes} foes`, n.gold ? `🪙 ${n.gold} when won` : null]} />;
        else if (n.kind === 'treasure') chip = <NodeChip size="md" state={state} icon="💰" tip={['💰 The hoard', `🪙 ${n.gold}`, ...n.drops.map(d => `🎁 ${dropWords(d)}`)]} />;
        else {
          const c = preview[k]; k++;
          if (n.prize) prize = n.prize.kind === 'gold' ? `🪙 ${n.prize.amount}` : `🎁 ${dropWords(n.prize.drop)}`;
          chip = <NodeChip size="md" state={state} icon={<SkillIcon skill={n.skill} />} corner={n.prize ? '🎁' : undefined} mark={failed ? '✗' : state !== 'done' && c?.failsQuest ? '☠' : undefined}
            tip={[`${SKILL_ICON[n.skill] ?? ''} ${n.place}: ${n.skill} check`, c?.unit ? `${c.name} ${pct(c.chance)}` : 'nobody in the squad has it', checkStakeText(n)]} />;
        }
        return (
          <Fragment key={i}>
            {i > 0 && <span className={`qp-link${i <= here && !(ended && i > played) ? ' done' : ''}${i === here && !ended ? ' now' : ''}`} aria-hidden="true" />}
            <span className={`qp-stop s-${state}${i === here ? ' here' : ''}`}>
              {prize && <span className={`qp-prize${lost && n.kind === 'check' && n.prize ? ' lost' : ''}`} data-testid="run-prize">{prize}</span>}
              {chip}
              {i === here && front && <span className="qp-squad" aria-hidden="true"><Face m={front} /></span>}
              <span className="qp-sname">{name}</span>
            </span>
          </Fragment>
        );
      })}
    </span>
  );
});

function Piece({ p, lost }: { p: LootPiece; lost?: boolean }) {
  return <span className={`r-ld qp-piece rc-${p.rc}${lost ? ' lost' : ''}`} data-testid={lost ? 'run-loot-lost' : 'run-loot-item'}><span className="qp-pi" aria-hidden="true"><GoodOr good={p.good} icon={p.icon} /></span>{p.label}</span>;
}

/** The check panel (point 13, E-0394): the checker's face, skill, level against the quest's, the odds bar, the stake; the needle sweeps on the roll. */
function CheckPanel({ v, roll, merc }: { v: CheckView; roll: 'wait' | 'go' | 'done'; merc?: Merc }) {
  const mood = roll === 'done' ? (v.pass ? 'happy' : 'shocked') : 'serious';
  return (
    <div className="qp-check on-dark" role="status" data-testid="run-check">
      <span className="qp-cface"><img src={mercImg(merc, `face-${mood}` as never) ?? ''} alt={v.name} onError={e => { (e.currentTarget as HTMLImageElement).src = mercImg(merc, 'face') ?? ''; }} /></span>
      <div className="qp-cwho">
        <b>{v.name.split(' ')[0]} tries the {v.place}</b>
        <span className="qp-cskill"><SkillIcon skill={v.skill} />{v.skill} {v.level} against a Lv {v.vs} quest</span>
        {v.map && <span className="qp-cmap" data-testid="run-check-map"><span aria-hidden="true">{v.map.icon}</span>{v.map.name} +{v.map.pct}% level</span>}
      </div>
      <div className="qp-meter" style={{ ['--land' as string]: `${(v.land * 100).toFixed(1)}%` }}>
        <i className="qp-pass" style={{ width: `${v.chance * 100}%` }} />
        <span className="qp-pct">{pct(v.chance)} to pass</span>
        <span className={`qp-needle${roll !== 'wait' ? ' go' : ''}`} />
        {roll === 'done' && <span className={`qp-res ${v.pass ? 'ok' : 'no'}`} data-testid="run-check-result">{v.pass ? 'Passed' : 'Failed'}</span>}
      </div>
      <div className="qp-stake"><span>At stake</span>{v.prize ? <Piece p={v.prize} /> : <span>{v.stake}</span>}</div>
    </div>
  );
}

/** The boss's full-screen intro (point 184): its picture, name, ability and every mod with its effect in small. */
function BossIntro({ b, onClose }: { b: BossView; onClose: () => void }) {
  return (
    <div className="qp-boss" role="dialog" aria-label={`Boss: ${b.name}`} data-testid="run-boss" onClick={onClose}>
      <img className="qp-bimg" src={b.img} alt="" />
      <div className="qp-btext">
        <span className="qp-bkind">Boss · {b.type}</span>
        <h2>{b.name}</h2>
        <p className="qp-bab"><b>{b.ability}</b>{b.rule ? `: ${b.rule}` : ''}</p>
        {b.mods.length > 0 && <ul>{b.mods.map(m => <li key={m.name}><b>{m.name}</b>{m.text ? <small>{m.text}</small> : null}</li>)}</ul>}
      </div>
    </div>
  );
}

export function Run({ s, act, prefs, setPrefs, hold, reportWriting, aiOn }: ScreenProps & { hold: (b: boolean) => void }) {
  const card = useUnitCard();
  const first = useRef(s);
  const live = useRef(s); // the state as the AI replies land (act steps the same live state)
  live.current = s;
  const run0 = first.current.quest.run;
  const squad = run0?.squad ?? [];
  const [view, setView] = useState<GameState>(s);
  const [nodeNow, setNodeNow] = useState(run0?.at ?? 0);
  const [ended, setEnded] = useState(!!run0?.result);
  const [paused, setPaused] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [log, setLog] = useState<{ key: number; text: string; cls?: string }[]>(() => (run0?.log ?? []).map((t, i) => ({ key: -i - 1, text: t })));
  const [hp, setHp] = useState<Record<string, Hp>>({});
  const [meter, setMeter] = useState<Record<string, number>>({});
  const [kills, setKills] = useState<Record<string, number>>({});
  const [bag, setBag] = useState<Bag>(() => ({ gold: run0?.banked.gold ?? 0, pieces: [], lost: [] }));
  const [check, setCheck] = useState<CheckView | null>(null);
  const [roll, setRoll] = useState<'wait' | 'go' | 'done'>('wait');
  const [boss, setBoss] = useState<BossView | null>(null);
  const [cut, setCut] = useState<{ actor: string; move: string; el: string; key: number } | null>(null);
  const [gate, setGate] = useState<string | null>(null);
  const [banner, setBanner] = useState('');
  const [fighting, setFighting] = useState(false);
  const [used, setUsed] = useState<Record<string, boolean>>({}); // D-1119: a once-a-quest item used up as it shows
  const [quality, setQuality] = useState<Quality>(loadGfx);
  const [foeId, setFoeId] = useState<string | null>(null); // the foe whose card is open (the run holds under it)
  const foesRef = useRef(new Map<string, Foe>()); // every foe dealt so far, by id (the stage's actor ids)
  const foeOpen = useRef(false); foeOpen.current = !!foeId;
  const auto = prefs.auto ?? true;
  const stageRef = useRef<Stage | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null), fxRef = useRef<HTMLDivElement | null>(null), bagRef = useRef<HTMLDivElement | null>(null), goldRef = useRef<HTMLSpanElement | null>(null);
  const words = useRef<Record<string, string>>({});
  const seq = useRef(1);
  const carded = !!card.openId || !!foeId; // a unit's or a foe's card holds the run
  // the play clock: every wait of the overlays runs on it (scaled by the speed, held while paused, at once under Skip)
  const ctl = useRef({ ms: 0, frame: 0, speed: prefs.speed as number, paused: false, all: false, auto, waits: [] as { at: number; ok: () => void }[], gate: null as (() => void) | null, boss: null as (() => void) | null,
    // D-1103 point 1210: a click's skip of one overlay beat (rush: its waits end at once), the fight flag, when an overlay beat started and the last skip
    rush: false, fighting: false, beatAt: 0, skipAt: 0 });
  const c0 = ctl.current;
  c0.speed = prefs.speed; c0.paused = paused || carded || !!gate; c0.auto = auto;
  useEffect(() => { const st = stageRef.current; if (st) { st.speed = prefs.speed; st.paused = paused || carded; } }, [prefs.speed, paused, carded]);
  useEffect(() => { // overlay animations hold with the pause
    for (const a of fxRef.current?.getAnimations({ subtree: true }) ?? []) { if (paused || carded) a.pause(); else a.play(); }
  }, [paused, carded]);
  useEffect(() => { try { localStorage.setItem(GFX, quality); } catch { /* storage off */ } }, [quality]);
  useEffect(() => {
    preloadVoices(squad.map(id => squadUnit(first.current, id)));
    const dir = questLocation(q).dir; // the people its checks talk to
    q.nodes.forEach((n, i) => { if (n.kind !== 'check') return; const c = nodeCurio(q, i), { thing } = curioSound(dir, c, n.skill); if (thing === 'man' || thing === 'woman') preloadAs(c, thing, ['happy', 'angry']); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { // the space bar pauses; Enter answers the click before a fight or a claim
    const key = (e: KeyboardEvent): void => {
      if (e.repeat || foeOpen.current || (e.target as HTMLElement | null)?.closest('input, textarea, select, [contenteditable]')) return;
      if (e.code === 'Space') { e.preventDefault(); setPaused(p => !p); }
      else if (e.code === 'Enter' && ctl.current.gate) { e.preventDefault(); ctl.current.gate(); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  useEffect(() => { // the strip's HP reads the stage's own bars (four times a second)
    const t = setInterval(() => {
      const st = stageRef.current; if (!st) return;
      setHp(old => {
        let changed = false; const next: Record<string, Hp> = { ...old };
        for (const id of squad) { const a = st.actors.get(id); if (!a?.bars) continue; const h = { hp: Math.round(a.bars.hp), max: a.bars.max, down: a.dead }; const o = old[id]; if (!o || o.hp !== h.hp || o.max !== h.max || o.down !== h.down) { next[id] = h; changed = true; } }
        return changed ? next : old;
      });
    }, 250);
    return () => clearInterval(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** a point on the canvas (CSS px from its top left) in the viewport */
  const onPage = (p: { x: number; y: number } | null): { x: number; y: number } | null => {
    const cv = stageRef.current?.cv.getBoundingClientRect(); return p && cv ? { x: cv.left + p.x, y: cv.top + p.y } : null;
  };
  const real = (ms: number): number => ms / Math.max(1, ctl.current.speed);
  /** a number or a word over a unit (fixed, in the overlay layer) */
  const popAt = (id: string, text: string, tone: string): void => {
    const p = onPage(stageRef.current?.screenPos(id, 'head') ?? null), fx = fxRef.current;
    if (!p || !fx || ctl.current.all) return;
    const el = document.createElement('span');
    el.className = `qp-pop ${tone}`; el.textContent = text; el.style.left = `${p.x + (Math.random() * 30 - 15)}px`; el.style.top = `${p.y - 30}px`;
    fx.appendChild(el);
    const a = el.animate([{ transform: 'translate(-50%, 0) scale(1.5)', opacity: 0 }, { transform: 'translate(-50%, -8px) scale(1)', opacity: 1, offset: 0.12 }, { transform: 'translate(-50%, -44px) scale(1)', opacity: 1, offset: 0.75 }, { transform: 'translate(-50%, -56px) scale(1)', opacity: 0 }], { duration: real(1100), easing: 'ease-out' });
    a.onfinish = () => el.remove();
  };
  /** something flies from one page point to an element's box (a kill to its killer, a piece to the bag) */
  const fly = (html: string, cls: string, from: { x: number; y: number }, to: Element | null, ms: number, size = 40): Promise<void> => new Promise(ok => {
    const fx = fxRef.current, r = to?.getBoundingClientRect();
    if (!fx || !r) { ok(); return; }
    const el = document.createElement('span'); el.className = `qp-fly ${cls}`; el.innerHTML = html;
    Object.assign(el.style, { left: `${from.x - size / 2}px`, top: `${from.y - size / 2}px`, width: `${size}px`, height: `${size}px` });
    fx.appendChild(el);
    const dx = r.left + r.width / 2 - from.x, dy = r.top + r.height / 2 - from.y;
    const a = el.animate([{ transform: 'translate(0, 0) scale(1)', opacity: 1 }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 60}px) scale(.9)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) scale(.45)`, opacity: 0.2 }], { duration: ctl.current.rush ? 0 : real(ms), easing: 'cubic-bezier(.5,0,.6,1)' });
    a.onfinish = () => { el.remove(); ok(); };
  });
  /** D-1119: a battle item taking effect: its icon and name, big over its carrier, and what it did (the item pop, bigger than a number) */
  const itemAt = (id: string, icon: string, name: string, note: string): void => {
    const p = onPage(stageRef.current?.screenPos(id, 'head') ?? null), fx = fxRef.current;
    if (!p || !fx || ctl.current.all) return;
    const el = document.createElement('span');
    el.className = 'qp-ipop'; el.dataset.testid = 'run-item-pop';
    el.innerHTML = '<span class="qp-iic"></span><span class="qp-itx"><b></b><small></small></span>';
    el.querySelector('.qp-iic')!.textContent = icon; el.querySelector('b')!.textContent = name; el.querySelector('small')!.textContent = note;
    el.style.left = `${p.x}px`; el.style.top = `${p.y - 140}px`; // above the HP bar and its status pills
    fx.appendChild(el);
    const a = el.animate([{ transform: 'translate(-50%, 10px) scale(.4)', opacity: 0 }, { transform: 'translate(-50%, 0) scale(1.12)', opacity: 1, offset: 0.12 }, { transform: 'translate(-50%, -6px) scale(1)', opacity: 1, offset: 0.2 },
      { transform: 'translate(-50%, -26px) scale(1)', opacity: 1, offset: 0.82 }, { transform: 'translate(-50%, -36px) scale(.96)', opacity: 0 }], { duration: real(2600), easing: 'ease-out' });
    a.onfinish = () => el.remove();
  };
  const credit = (target: string, killer: string): void => { // a kill flies to its killer's card (point 165's credit)
    const p = onPage(stageRef.current?.screenPos(target, 'chest') ?? null), to = rootRef.current?.querySelector(`[data-merc="${CSS.escape(killer)}"] .qp-kills`) ?? null;
    if (!p) return;
    void fly('💀', 'kill', p, to, 650, 34).then(() => setKills(k => ({ ...k, [killer]: (k[killer] ?? 0) + 1 })));
  };
  const squadSet = new Set(squad);
  const onCue = (name: string, d: { target?: string; actor?: string; key?: string; index?: number; dmg?: number; kill?: boolean; outcome?: string; voice?: string; seed?: string; sex?: string; cut?: boolean }): void => {
    if (ctl.current.all) return;
    if (name === 'hit' && d.target && d.actor) {
      if (squadSet.has(d.actor) && !squadSet.has(d.target) && d.dmg) setMeter(m => ({ ...m, [d.actor!]: (m[d.actor!] ?? 0) + d.dmg! }));
      const w = d.key != null ? words.current[d.key] : undefined;
      if (d.index === 0 && w) popAt(d.target, w, 'word');
      if (d.index === 0 && squadSet.has(d.target) && d.outcome !== 'miss' && d.outcome !== 'immune' && Math.random() < 0.5) speak(squadUnit(first.current, d.target), 'hurt', true);
      else if (d.index === 0 && squadSet.has(d.actor) && Math.random() < 0.3) speak(squadUnit(first.current, d.actor), 'attack');
    } else if (name === 'kill' && d.target && d.actor && squadSet.has(d.actor) && !squadSet.has(d.target)) credit(d.target, d.actor);
    else if (name === 'say' && d.actor && squadSet.has(d.actor)) speak(squadUnit(first.current, d.actor), (d.voice ?? 'base') as VoiceKey, true); // point 954: a line's grunt
    else if (name === 'check-speak' && d.actor) speak(squadUnit(first.current, d.actor), (d.voice ?? 'base') as VoiceKey, true);
    else if (name === 'person-speak') speakAs(d.seed ?? '', d.sex ?? 'man', (d.voice ?? 'base') as VoiceKey, !!d.cut); // a curio's person, an enemy
    else if (name === 'check-roll') setRoll('go');
    else if (name === 'check-result') setRoll('done');
  };

  useEffect(() => {
    const tk = { dead: false }, c = ctl.current;
    const frame = (now: number): void => {
      if (tk.dead) return;
      const dt = c.frame ? Math.min(100, now - c.frame) : 0; c.frame = now;
      if (!c.paused) c.ms += dt * c.speed;
      if (c.waits.length) { const due = c.waits.filter(w => c.all || w.at <= c.ms); if (due.length) { c.waits = c.waits.filter(w => !due.includes(w)); for (const w of due) w.ok(); } }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    const sleep = (ms: number): Promise<void> => new Promise(ok => { if (c.all || c.rush || ms <= 0) return ok(); c.waits.push({ at: c.ms + ms, ok }); });
    const say = (text: string, cls?: string): void => { if (text) setLog(l => [...l.slice(-120), { key: seq.current++, text, ...(cls ? { cls } : {}) }]); };

    /** loot pops from its source by kind (point 177), holds to be read, then flies into the bag, which bumps; a chime by rarity */
    const lootShow = async (from: LootFrom, pieces: LootPiece[]): Promise<void> => {
      const st = stageRef.current, fx = fxRef.current; if (!st || !fx || !pieces.length) return;
      const pts = from.kind === 'curio' ? [onPage(st.curioPos(from.curio))] : from.ids.map(id => onPage(st.screenPos(id, 'chest')));
      const src = pts.filter((p): p is { x: number; y: number } => !!p);
      const cv = st.cv.getBoundingClientRect(), o = src[0] ?? { x: cv.left + cv.width * 0.7, y: cv.top + cv.height * 0.6 };
      const row = document.createElement('div'); row.className = 'qp-lootshow'; row.style.left = `${o.x}px`; row.style.top = `${Math.max(cv.top + 80, o.y - 150)}px`;
      fx.appendChild(row);
      const els = pieces.map((p, k) => {
        const el = document.createElement('span'); el.className = `qp-li rc-${p.rc}`;
        el.innerHTML = `<span class="qp-lglow"></span><span class="qp-lic">${pieceHtml(p)}</span><span class="qp-lnm"></span>`;
        el.querySelector('.qp-lnm')!.textContent = p.label;
        row.appendChild(el);
        const s0 = src[k % Math.max(1, src.length)] ?? o, r = el.getBoundingClientRect();
        el.animate([{ transform: `translate(${s0.x - (r.left + r.width / 2)}px, ${s0.y - (r.top + r.height / 2)}px) scale(.2)`, opacity: 0 }, { transform: 'translate(0, 0) scale(1.15)', opacity: 1, offset: 0.7 }, { transform: 'translate(0, 0) scale(1)', opacity: 1 }],
          { duration: real(520), delay: real(k * 160), easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'backwards' });
        return el;
      });
      if (pieces.some(p => p.gold != null)) stageSound({ name: 'coins-few', kind: 'once' });
      await sleep(520 + pieces.length * 160 + 1100);
      await Promise.all(els.map(async (el, k) => {
        await sleep(k * 150);
        const p = pieces[k]!, r = el.querySelector('.qp-lic')!.getBoundingClientRect();
        el.style.opacity = '0';
        await fly(pieceHtml(p), `rc-${p.rc}`, { x: r.left + r.width / 2, y: r.top + r.height / 2 }, p.gold != null ? goldRef.current : bagRef.current, 700, 44);
        stageSound({ name: chimeOf(p), kind: 'once' });
        setBag(b => ({ ...b, gold: b.gold + (p.gold ?? 0), pieces: p.gold != null ? b.pieces : [...b.pieces, p] }));
        bagRef.current?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05)', boxShadow: '0 0 0 3px var(--gold-l)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 400, easing: 'ease' }); // the bag bumps
      }));
      row.remove();
    };
    const waitClick = (label: string): Promise<void> => new Promise(ok => {
      if (c.all || c.auto) return ok();
      setGate(label);
      c.gate = () => { c.gate = null; setGate(null); ok(); };
    });
    const runUi = async (u: UiStep): Promise<void> => {
      c.rush = false; c.beatAt = performance.now();
      try { await uiStep(u); } finally { c.rush = false; }
    };
    const uiStep = async (u: UiStep): Promise<void> => {
      switch (u.t) {
        case 'at':
          setNodeNow(u.node);
          break;
        case 'log': say(u.text, u.cls); break;
        case 'check': if (u.view) { setRoll('wait'); setCheck(u.view); } else { await sleep(700); setCheck(null); } break;
        case 'boss': {
          stageSound({ name: 'cutin', kind: 'once' });
          setBoss(u.view);
          await Promise.race([sleep(BOSS_MS), new Promise<void>(ok => { c.boss = ok; })]);
          c.boss = null; setBoss(null);
          break;
        }
        case 'gate': await waitClick(u.label); break;
        case 'loot': await lootShow(u.from, u.pieces); break;
        case 'lose': setBag(b => ({ ...b, lost: [...b.lost, u.piece] })); break;
        case 'pop': popAt(u.actor, u.text, u.tone); break;
        case 'item': {
          itemAt(u.actor, u.icon, u.name, u.note);
          const own = first.current.quest.run?.items?.[u.actor], eff = own ? BATTLE_ITEM[own]?.effect : undefined;
          if (eff === 'draught' || eff === 'salts') setUsed(x => ({ ...x, [u.actor]: true }));
          await sleep(350); // a beat to read it before the fight goes on
          break;
        }
        case 'cutin': { const key = seq.current++; setCut({ actor: u.actor, move: u.move, el: u.el, key }); stageSound({ name: 'cutin', kind: 'once' }); await sleep(CUTIN_MS); setCut(x => (x?.key === key ? null : x)); break; }
        case 'sound': stageSound({ name: u.name, kind: 'once', ...(u.volume != null ? { volume: u.volume } : {}), ...(u.rate != null ? { rate: u.rate } : {}) }); break;
        case 'cry': speakAs(u.seed, u.sex, u.voice ?? 'attack'); break;
        case 'fight': c.fighting = u.on; setFighting(u.on); break;
        case 'victory': if (run0) setVictoryMusic(run0.quest.id, seasonAt(live.current, live.current.week).name.toLowerCase(), atHome(run0.quest) ? raidPlace(run0.quest.foeType) : questLocation(run0.quest).dir); break;
        case 'end': setBanner(u.result === 'win' ? 'Quest complete' : u.result === 'retreat' ? 'The squad pulls back' : u.result === 'wipe' ? 'Wiped out' : 'Quest failed'); break;
      }
    };
    const playItems = async (st: Stage, items: QItem[]): Promise<void> => {
      let batch: StageBeat[] = [];
      const flush = async (): Promise<void> => { if (batch.length) { const b = batch; batch = []; await st.play(b); } };
      for (const it of items) {
        if (tk.dead || c.all) return;
        if ('stage' in it) { batch.push(it.stage); continue; }
        await flush();
        if (tk.dead || c.all) return;
        await runUi(it.ui);
      }
      await flush();
    };

    (async () => {
      await new Promise(r => setTimeout(r, 450)); // StrictMode mounts twice: only the surviving mount steps
      if (tk.dead) return;
      let cur = first.current;
      if (cur.phase === 'run') hold(true);
      const st = stageRef.current, r0 = cur.quest.run;
      if (st && r0 && !r0.result) {
        const a = questAssets(cur), q = r0.quest;
        st.setPlace({ location: a.location, hour: nodeHour(q, r0.at), weather: q.place?.weather ?? 'clear', rooms: a.hold }); // D-1103 point 887: a raid at home, in the hold's rooms
        st.speed = c.speed;
        const sheets = [...a.mercs, foeSheet(a.foe)];
        await Promise.race([st.preload({ rooms: [nodeRoom(q, r0.at)], curios: a.curios, sheets }).catch(() => undefined), new Promise(r => setTimeout(r, 8000))]);
        void st.preload({ rooms: a.rooms }).catch(() => undefined);
      }
      const memo = newMemo(), afterId = `runAfter:${cur.quest.run?.quest.id ?? ''}`, until = Date.now() + AFTER_WAIT_MS;
      while (!tk.dead && cur.phase === 'run' && cur.quest.run && !cur.quest.run.result) {
        const ch = byId(choices(cur), 'go');
        if (!ch) break;
        // D-1156: a node's lines are fixed as it plays, so it waits (capped) while the departure call that writes them is still out
        while (aiOn && !c.all && !tk.dead && Date.now() < until && aiRequests(live.current).some(r => r.id === afterId)) await new Promise(ok => setTimeout(ok, 150));
        if (tk.dead) return;
        const foes = nextFight(cur)?.foes ?? null;
        for (const f of foes ?? []) foesRef.current.set(f.id, f);
        const r = act(ch.cmd);
        if (!r || r.state === cur) break;
        if (st && !c.all) {
          const plan = planNode({ before: cur, after: r.state, events: r.events, foes, memo });
          Object.assign(words.current, plan.words);
          await playItems(st, plan.items);
        }
        if (c.all) for (const e of r.events) if ('text' in e && !/^Node \d+\/\d+:/.test(e.text)) say(e.text);
        if (tk.dead) return;
        setView(r.state);
        cur = r.state;
      }
      if (tk.dead) return;
      const done = cur.quest.run;
      if (done?.result === 'win') setVictoryMusic(done.quest.id, seasonAt(cur, cur.week).name.toLowerCase());
      if (done) setBag(b => ({ ...b, gold: Math.max(b.gold, done.banked.gold) }));
      setCheck(null); setBoss(null); setCut(null); setGate(null);
      setEnded(true);
      await sleep(END_MS);
      if (!tk.dead) hold(false);
    })();
    return () => { tk.dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const run = view.quest.run;
  if (!run) return <section className="screen"><p>No quest is running.</p><button type="button" className="btn" onClick={() => hold(false)}>Continue</button></section>;
  const q = run.quest;
  const speeds = ([1, 2, 4] as const).map(n => ({ key: String(n), label: `${n}×`, tip: [`Speed ${n}×`] }));
  const gfx = (['low', 'medium', 'high'] as const).map(k => ({ key: k, label: cap(k), tip: ['Graphics', k === 'low' ? 'for integrated graphics' : k === 'high' ? 'full resolution, every particle' : 'the default'] }));
  const mercs = squad.map(id => squadUnit(view, id) ?? squadUnit(first.current, id)).filter((m): m is Merc => !!m);
  const top = Math.max(1, ...Object.values(meter));
  const about = [q.title, `${cap(q.difficulty)} · level ${q.level} · ${q.foeType}`, q.place ? placeText(q) : null, q.weak ? `weak to ${typeLabel(q.weak)}, resists ${typeLabel(q.resist)}` : null];
  const cutMerc = cut ? mercs.find(m => m.id === cut.actor) : undefined;
  /** D-1103 point 1210: a click on the stage outside a fight ends the beat playing now (the stage's, else the overlay's: the check panel's
   *  close, the loot flying to the bag), one beat a click, behind the guard (quest/skip.ts). In Click mode the same click answers the
   *  click before a fight or a claim, as its button and Enter do. The boss's intro closes on its own click. */
  const skipOne = (e: ClickEvent): void => {
    const c = ctl.current, st = stageRef.current, t = e.target as Element | null, now = performance.now();
    if (!st || !t || !rootRef.current?.contains(t) || t.closest(NO_SKIP)) return;
    const held = paused || carded || ended || c.all || !!c.boss;
    if (!maySkip({ now, beatAt: Math.max(c.beatAt, st.beatAt), skipAt: c.skipAt, fighting: c.fighting, held })) return;
    if (c.gate) { c.skipAt = now; c.gate(); return; }
    if (st.skipOne()) { c.skipAt = now; return; }
    if (st.busy || !c.waits.length) return; // the stage between two beats, or nothing timed playing
    c.rush = true; c.skipAt = now;
    for (const w of c.waits.splice(0)) w.ok();
    for (const a of fxRef.current?.getAnimations({ subtree: true }) ?? []) if (((a.effect as KeyframeEffect | null)?.target as Element | null)?.classList.contains('qp-fly')) a.finish();
  };
  const skip = (): void => { const c = ctl.current; c.all = true; setFighting(false); stageRef.current?.skip(); c.gate?.(); c.boss?.(); for (const w of c.waits.splice(0)) w.ok(); setCheck(null); setBoss(null); setCut(null); };
  const style = { ['--spd' as string]: prefs.speed } as CSSProperties;
  /** the foe on the stage under a page point (its figure's box from its head and ground points), or null */
  const foeAt = (x: number, y: number): string | null => {
    const st = stageRef.current; if (!st) return null;
    const r = st.cv.getBoundingClientRect(), px = x - r.left, py = y - r.top;
    let best: string | null = null, bd = Infinity;
    for (const [id, a] of st.actors) {
      if (a.side !== 'foe' || a.alpha < 0.2 || !foesRef.current.has(id)) continue;
      const h = st.screenPos(id, 'head'), g = st.screenPos(id, 'ground'); if (!h || !g) continue;
      const tall = Math.max(40, g.y - h.y), half = Math.max(28, tall * 0.35), cx = (h.x + g.x) / 2;
      if (py < h.y - tall * 0.25 || py > g.y + 12 || Math.abs(px - cx) > half) continue;
      if (Math.abs(px - cx) < bd) { bd = Math.abs(px - cx); best = id; }
    }
    return best;
  };
  const foeLive = (id: string): FoeLive | null => {
    const a = stageRef.current?.actors.get(id); if (!a?.bars) return null;
    const status = [a.st.stun && 'Stunned', a.st.weak && 'Weakened', a.st.mark && 'Marked', a.st.dot && 'Taking damage over time', (a.bars.shield ?? 0) >= 1 && `Shield ${Math.round(a.bars.shield!)}`].filter((x): x is string => !!x);
    return { hp: Math.max(0, a.bars.hp), max: a.bars.max, down: a.dead, status };
  };
  const shownFoe = foeId ? foesRef.current.get(foeId) ?? null : null;
  return (
    <section ref={rootRef} className={`qp${paused || carded ? ' paused' : ''}${fighting ? ' fighting' : ''}`} data-testid="run-stage" style={style}
      onClick={e => { const st = stageRef.current, id = st && e.target === st.cv ? foeAt(e.clientX, e.clientY) : null; if (id) setFoeId(id); else skipOne(e); }}
      onMouseMove={e => { const st = stageRef.current; if (st && e.target === st.cv) st.cv.style.cursor = foeAt(e.clientX, e.clientY) ? 'pointer' : ''; }}>
      <StageView className="qp-canvas" quality={quality} onReady={st => { stageRef.current = st; st.speed = ctl.current.speed; (window as unknown as { __stage?: Stage }).__stage = st; /* scripts read it, as on the dev page */ }} onSound={stageSound} onCue={onCue} style={{ width: '100%', height: '100%', aspectRatio: 'auto' }} />
      <div className="qp-top on-dark" data-testid="run-top">
        <div className="qp-title">
          <h2 {...tip(about)}>{q.title}</h2>
          <small {...tip(about)}>{q.place ? placeText(q) : q.foeType}</small>
          <NowPlaying location="quest" />
        </div>
        <PathBar s={view} run={run} at={nodeNow} ended={ended} lost={bag.lost.length > 0} />
        <span className="qp-ctl">
          {(q.weak || q.resist || q.mods.length > 0) && <span className="qp-traits" data-testid="run-traits"><TypeChips q={q} /><ModChips q={q} /></span>}
          {!ended && <Odds s={view} />}
          <span data-testid="run-speed"><Tabs items={speeds} value={String(prefs.speed)} onChange={k => setPrefs(p => ({ ...p, speed: Number(k) as 1 | 2 | 4 }))} /></span>
          <button type="button" className={`btn small${auto ? ' on' : ''}`} data-testid="run-auto" aria-pressed={auto} {...tip([auto ? 'Auto: on' : 'Auto: off', auto ? 'The quest plays on its own' : 'A click on the screen before each fight and each claim'], { named: true })} onClick={e => { setPrefs(p => ({ ...p, auto: !auto })); e.currentTarget.blur(); }}>{auto ? '⟳ Auto' : '☝ Click'}</button>
          <button type="button" className="btn small" data-testid="run-pause" aria-pressed={paused} disabled={ended} {...tip([paused ? 'Resume' : 'Pause', 'or press the space bar'], { named: true })} onClick={e => { setPaused(p => !p); e.currentTarget.blur(); }}>{paused ? '▶ Resume' : '⏸ Pause'}</button>
          {/* D-1101 point 2: Skip waits on the end-of-week report's AI call; with the AI off it never waits */}
          <button type="button" className="btn small" data-testid="run-skip" data-prep={reportWriting == null ? 'off' : reportWriting ? 'writing' : 'ready'} disabled={ended || !!reportWriting}
            {...tip(['Skip', 'Play none of it and go to the result', reportWriting ? '✍ The week\'s report is still being written: Skip opens once it is done' : null], { named: true })} onClick={skip}>Skip ▸▸</button>
          {ended && <button type="button" className="btn go" data-testid="run-end" onClick={() => hold(false)}>See the reward ▸</button>}
          <span className="qp-gfx" data-testid="run-gfx"><Tabs items={gfx} value={quality} onChange={k => setQuality(k as Quality)} /></span>
          <span data-testid="run-log-btn"><IconBtn icon="📜" tip={['Log', 'What happened so far']} onClick={() => setLogOpen(true)} /></span>
        </span>
      </div>

      <div className="qp-bottom on-dark">
        <div className="qp-strip" data-testid="run-party">
          {mercs.map(m => {
            const h = hp[m.id], inj = run.injuries[m.id]?.length ?? 0, dealt = meter[m.id] ?? 0;
            const it = run.items?.[m.id], def = it ? BATTLE_ITEM[it] : undefined, spent = !!(run.spent?.[m.id] || used[m.id]);
            return (
              <button type="button" key={m.id} className={`qp-merc${h?.down ? ' down' : ''}`} data-merc={m.id} data-testid="run-party-merc" onClick={() => card.openUnit(m.id)} {...tip([m.name, 'Open the card'])}>
                <Face m={m} name={m.name} />
                <span className="qp-mname">{m.name.split(' ')[0]}{inj > 0 && <span className="qp-inj" {...tip(['Injuries this quest', ...(run.injuries[m.id] ?? [])])}>🩹{inj}</span>}</span>
                <Gauge size="sm" tone="hp" value={h?.hp ?? run.hp[m.id] ?? 0} max={h?.max ?? 1} label={Math.round(h?.hp ?? run.hp[m.id] ?? 0)} onDark tip={['HP', h ? `${h.hp} of ${h.max}` : '']} />
                <span className="qp-dealt" data-testid="run-meter" {...tip(['Damage dealt this quest', String(Math.round(dealt))])}><i style={{ width: `${(100 * dealt) / top}%` }} /><b>{Math.round(dealt)}</b></span>
                <span className="qp-kills" {...tip(['Kills this quest'])}>💀 {kills[m.id] ?? 0}</span>
                {def && <span className={`qp-mitem${spent ? ' used' : ''}`} data-testid="run-merc-item" {...tip([def.name, def.text])}><span aria-hidden="true">{itemGlyph(def.id)}</span>{def.name}{spent ? ' · used' : ''}</span>}
              </button>
            );
          })}
        </div>
        <div ref={bagRef} className="qp-bag" data-testid="run-loot" role="status" aria-label="Gained so far">
          <span className="qp-bhead">Gained so far</span>
          <span ref={goldRef} className="qp-gold" data-testid="run-loot-gold"><span aria-hidden="true">🪙</span><CountUp n={bag.gold} /></span>
          {(bag.pieces.length > 0 || bag.lost.length > 0) && <span className="qp-pieces">{bag.pieces.map((p, i) => <Piece key={i} p={p} />)}{bag.lost.map((p, i) => <Piece key={`l${i}`} p={p} lost />)}</span>}
        </div>
      </div>

      {check && <CheckPanel v={check} roll={roll} merc={mercs.find(m => m.id === check.unit)} />}
      {cut && (
        <div key={cut.key} className="qp-cutin" aria-hidden="true" style={{ ['--cd' as string]: `${CUTIN_MS / prefs.speed}ms` }}>
          <img onLoad={markFull} src={mercImg(cutMerc, 'splash') ?? mercImg(cutMerc, 'face') ?? ''} alt="" />
          <span className="qp-ct"><small>{cutMerc?.name ?? ''}</small><b>{cut.move}</b></span>
        </div>
      )}
      {boss && <BossIntro b={boss} onClose={() => ctl.current.boss?.()} />}
      {gate && <button type="button" className="btn go qp-gate" data-testid="run-gate" autoFocus onClick={() => ctl.current.gate?.()}>{gate}</button>}
      {banner && <div className="qp-banner" role="status">{banner}</div>}
      {(paused || carded) && <div className="qp-paused" aria-live="polite">Paused</div>}
      <div ref={fxRef} className="qp-fx" aria-hidden="true" />
      {shownFoe && <FoeCard q={q} f={shownFoe} live={foeLive(shownFoe.id)} onClose={() => setFoeId(null)} />}
      <Drawer open={logOpen} onClose={() => setLogOpen(false)} title="Log" icon="📜" testid="run-log">
        <div className="r-log">{log.map(l => <div key={l.key} className={l.cls}>{l.text.replace(/^\d+(\.\d+)?s\s+/, '')}</div>)}</div>
      </Drawer>
    </section>
  );
}
