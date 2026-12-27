// GUI shell (stage 7, D-0320, D-0322): start screen ⇄ the game. The state lives here, is saved (IndexedDB, web/store.ts, D-1103 point 1515) after every step,
// and every action is a choice from choices() sent through step() (D-0201). The quest run plays its events out before the
// screen moves on (the engine is already on the Reward by then), like v4's fight ghost.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { speak } from './voice';
import { redrawGame } from './redraw';
import { sfx, type Sfx } from './sound';
import { raidPlace, setGameMusic, setVictoryMusic } from './audio/music';
import { seasonAt } from '../engine/calendar';
import { aiRequests, atHome, questLocation, choices, newGame, prepPending, reportPending, revealPending, step } from '../engine/index';
import type { Choice, Command, GameDifficulty, GameEvent, GameState, ScreenName, StepResult } from '../engine/types';
import { createGuiAi } from '../ai/browser';
import { ResourcePanel, TopBar, StartScreen, stepToasts } from './shell';
import { ToastLayer, pushToast } from './kit';
import { asSave, isQuota, writeAuto } from './saves';
import { Board } from './screens/Board';
import { Hold, type HoldView } from './hold/Hold';
import { markWeekEnd } from './hold/life';
import { screenPath } from './screens/common';
import { Run } from './screens/Run';
import { Reward } from './screens/Reward';
import { Report } from './screens/Report';
import { Stub } from './screens/Stub';
import { Factions } from './screens/Factions';
import { WorldMap } from './screens/Map';
import { Jobs } from './screens/Jobs';
import { Building } from './screens/Building';
import { Housing } from './screens/Housing';
import { Roster } from './screens/Roster';
import { EndGroup, Tray } from './tray/Tray';
import { TrayDragProvider } from './tray/drag';
import { MercCard } from './screens/Merc';
import { Chronicle } from './screens/Chronicle';
import { CalendarScreen, Conditions, Paper } from './screens/Paper';
import { Unknowns } from './screens/Unknowns';
import { Needs, Terror } from './screens/Needs';
import { Stock } from './screens/Stock';
import { Market } from './screens/Market';
import { Research } from './screens/Research';
import { Prestige, askLadder } from './screens/Prestige';
import { Pit, Training } from './screens/Training';
import { Contracts } from './screens/Contracts';
import { Broker } from './screens/Broker';
import { WeekPlan } from './screens/WeekPlan';
import { EndWeekConfirm } from './screens/EndWeekConfirm';
import { Pens } from './screens/Pens';
import { Inventory } from './screens/Inventory';
import { Relics } from './screens/Relics';
import type { ScreenProps } from './screens/props';
import { TipLayer } from './icons';
import { PullScreen } from './pull';
import { Gallery } from './kit/Gallery';
import { UnitCardHost } from './unitcard';
import { GoodCardHost } from './goodcard';
import { ChatHost } from './chat';
import { BoxReveals } from './BoxReveal';
import { StandingUp } from './StandingUp';
import { SpeechBubble } from './ui';
import { clearRaised, noteRaised } from './raised';
import { saveKV, onSaveStoreError } from './store'; // D-1103 point 1515: the saves in IndexedDB

export const SAVE = 'airaider.v5.save';
const PREFS = 'airaider.v5.prefs';
// speed: the quest player's, 2× by default (D-1116); auto: the quest plays on its own, else a click before each fight and claim (D-1103 point 182)
export interface Prefs { seed: number; difficulty?: GameDifficulty; speed: 1 | 2 | 4; auto?: boolean; hold?: Partial<HoldView> } // hold: the hold's view switches (layer, art, foreground, labels)
const DEFAULT_PREFS: Prefs = { seed: 7, speed: 2, auto: true };
/** D-0721: leaving the report waits at most this long for the prepared week's quest cards; then the board opens with what landed, its facts
 *  frozen. D-1191: the board is one call, longer than one card's, asked at the End week click */
const PREP_WAIT_MS = 12000;

export const load = <T,>(k: string): T | null => { try { const s = localStorage.getItem(k); return s ? (JSON.parse(s) as T) : null; } catch { return null; } };
const store = (k: string, v: unknown): void => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage off: play on */ } };
/** The stored save, when this build wrote it: no save migration, another version's save starts a new game. */
export function loadSave(): GameState | null {
  try {
    const raw = saveKV.getItem(SAVE);
    return raw ? asSave(JSON.parse(raw)) : null;
  } catch { return null; }
}

/** The GUI's screen per engine screen (the run is drawn apart: it plays its events out). Stub covers any screen without its own file. */
const SCREENS: Partial<Record<ScreenName, (p: ScreenProps) => JSX.Element>> = {
  board: Board, base: Hold, reward: Reward, report: Report,
  jobs: Jobs, building: Building, dorm: Housing, cells: Housing, roster: Roster, merc: MercCard, unknowns: Unknowns, needs: Needs, terror: Terror, stock: Stock, market: Market, research: Research, prestige: Prestige, training: Training, pit: Pit, contracts: Contracts, broker: Broker, weekplan: WeekPlan, pens: Pens, chronicle: Chronicle, inventory: Inventory, relics: Relics, factions: Factions, map: WorldMap, paper: Paper, conditions: Conditions, calendar: CalendarScreen,
};

/** The page's hash: `#kit` opens the kit gallery (ui-language.md section 3) in place of the game. */
function useHash(): string {
  const [h, setH] = useState(() => (typeof location === 'undefined' ? '' : location.hash));
  useEffect(() => { const on = () => setH(location.hash); window.addEventListener('hashchange', on); return () => window.removeEventListener('hashchange', on); }, []);
  return h;
}

/** D-0591: the top bar's Morale opens the Morale screen ('needs'), its Terror the Terror screen (D-1103 point 1082). The door is listed
 * on the base screen; from another plan screen the path walks back first, through listed choices only (tried on the pure step, so a
 * path that does not reach the door is not taken). */
function topPath(s: GameState, screen: 'needs' | 'terror'): Choice[] | null {
  const door = (cs: Choice[]): Choice | undefined => cs.find(c => c.cmd.t === 'open' && c.cmd.screen === screen && !c.cmd.id);
  const path: Choice[] = [];
  for (let g = s, hop = 0; hop < 3; hop++) {
    if (g.phase !== 'plan' || g.screen.name === screen) return null;
    const cs = choices(g), d = door(cs);
    if (d) return [...path, d];
    const back = cs.find(c => c.cmd.t === 'back');
    if (!back) return null;
    path.push(back);
    g = step(g, back.cmd).state;
  }
  return null;
}

/** D-0625, D-0626: how long a merc's line to an action stays up */
const BARK_MS = 2600;
/** Buying an upgrade keeps the main button and its notice's chime (the designer, point 1980: "the previuos sound effect was fine"). */
const UPGRADES: ReadonlySet<Command['t']> = new Set(['buy', 'buyAndUpgrade', 'goldLevel', 'research']);
/** A side quest delivered or something sold pays gold: the same gold sound (point 1981, the designer: "side quest give you money, so it should just play the gold sound"). */
const PAID: ReadonlySet<Command['t']> = new Set(['offer', 'brokerFill', 'sell', 'sellItem']);
/** The commands with a sound of their own, wherever they are pressed (E-0610, D-1103 point 1968): a new room hammers, sending someone away knocks. */
const CMD_SOUND: Partial<Record<Command['t'], Sfx>> = {
  build: 'build', openSlot: 'build',
  dismiss: 'decline', letGo: 'decline', pass: 'decline', hire: 'hire', keep: 'captive', starUp: 'star-up', selectQuest: 'poster', // point 1980
  endLesson: 'unassign', toPens: 'unassign', move: 'assign', decor: 'assign', stair: 'assign', // point 1972: someone taken off; a piece set down on the hold
};

export function App() {
  const hash = useHash();
  const [prefs, setPrefs] = useState<Prefs>(() => ({ ...DEFAULT_PREFS, ...(load<Prefs>(PREFS) ?? {}) }));
  const [game, setGame] = useState<GameState | null>(null);
  const gameRef = useRef<GameState | null>(null);
  const [runHold, setRunHold] = useState(false); // the run screen stays while its last events play (the engine has moved to the Reward)
  const [lastReport, setLastReport] = useState(false); // D-1103 point 1296: last week's report open over the screen
  useEffect(() => setLastReport(false), [game?.week, game?.phase]); // a new week or phase closes it
  // D-0625, D-0626: a merc's line as the player gives it a job, a quest or a relic; gone after a few seconds or on the next action
  const [barkPop, setBarkPop] = useState<{ unit: string; line: string; n: number } | null>(null);
  useEffect(() => { if (!barkPop) return; const t = setTimeout(() => setBarkPop(null), BARK_MS); return () => clearTimeout(t); }, [barkPop]);
  const [pull, setPull] = useState<GameEvent[] | null>(null); // X2 (E-0127): a step's reveal events: the result screen or the careful reveal, over every screen
  useEffect(() => store(PREFS, prefs), [prefs]);
  // the autosave (FT-060: the save slots are extra); a failed write says so once, until a write works again
  const autoFailed = useRef(false), lastWeek = useRef<{ seed: number; week: number } | null>(null);
  useEffect(() => onSaveStoreError(e => { if (!autoFailed.current) pushToast({ icon: '⚠️', tone: 'bad', sound: 'deny', text: `Autosave failed: ${e instanceof Error ? e.message : String(e)}. Export the save.` }); autoFailed.current = true; }), []);
  useEffect(() => {
    const was = gameRef.current;
    gameRef.current = game;
    if (!game) { lastWeek.current = null; return; }
    // D-1103 point 1288: a week's start (the same game's week went up) writes an autosave slot; loading a save or a new game does not
    const prev = lastWeek.current ?? (was ? { seed: was.seed, week: was.week } : null);
    if (prev && prev.seed === game.seed && game.week === prev.week + 1) { const err = writeAuto(saveKV, game); if (err) pushToast({ icon: '⚠️', tone: 'bad', sound: 'deny', text: `Week autosave failed: ${err}` }); }
    lastWeek.current = { seed: game.seed, week: game.week };
    try { saveKV.setItem(SAVE, JSON.stringify(game)); autoFailed.current = false; } catch (e) {
      if (!autoFailed.current) pushToast({ icon: '⚠️', tone: 'bad', sound: 'deny', text: isQuota(e) ? 'Autosave failed: storage is full. Delete a save slot (⚙ Settings) or export the save.' : 'Autosave failed: this browser keeps no storage.' });
      autoFailed.current = true;
    }
  }, [game]);

  // the AI hook (src/ai/browser.ts, v4's): each waiting request goes to the proxy (3212, through Vite); the reply is applied to the state as it is then
  const [, setAiTick] = useState(0);
  const ai = useMemo(() => createGuiAi(cmd => setGame(g => (g ? step(g, cmd).state : g)), { onChange: () => setAiTick(x => x + 1) }), []);
  useEffect(() => { if (game) ai.feed(game); }, [game, ai]);
  const aiBusy = ai.enabled && game ? aiRequests(game).length : 0;

  // the toasts (ui-language.md "Toast"): icon and signed-number toasts from the events' typed fields and the state before and after
  const toast = useCallback((events: GameEvent[], before?: GameState | null, after?: GameState | null) => stepToasts(events, before, after), []);

  /** apply one command to the latest state; returns the step's result (the run screen animates from it) */
  const act = useCallback((cmd: Command): StepResult | null => {
    const g = gameRef.current;
    if (!g) return null;
    const r = step(g, cmd);
    gameRef.current = r.state;
    noteRaised(g, r.state); // FT-057 (D-1190): a build or tier waits for its room's animation on the hold
    setGame(r.state);
    const said = r.events.filter(e => e.t === 'bark').at(-1);
    setBarkPop(said?.t === 'bark' && said.line ? { unit: said.unit, line: said.line, n: Date.now() } : null);
    if (said?.t === 'bark') speak([...r.state.roster.mercs, ...r.state.roster.thralls].find(x => x.id === said.unit), said.on === 'gift' ? 'thanks' : said.on, true); // D-0785; a thrall too (D-1103 point 1385)
    const own = cmd.t === 'lesson' && cmd.convert ? (cmd.convert === 'thrall' ? 'thrall' : 'win-over') : cmd.t === 'open' && cmd.screen === 'paper' ? 'paper' : CMD_SOUND[cmd.t]; // a conversion starts at the press; the report sounds its end (news.ts)
    if (own && !r.events.some(e => e.t === 'error')) sfx(own);
    if (r.state.gold > g.gold && PAID.has(cmd.t)) sfx('spend');
    if (r.state.gold < g.gold && cmd.t !== 'endWeek' && cmd.t !== 'continue' && !UPGRADES.has(cmd.t)) sfx('spend'); // point 1980: gold spent sounds, wherever it is pressed (the week's wages are not a press), over a sound of the press's own
    if (r.events.some(e => e.t === 'reveal')) setPull(r.events); // the engine has revealed it all; the screen only presents it
    return r;
  }, []);
  const sendNow = useCallback((c: Choice) => {
    const before = gameRef.current; const r = act(c.cmd);
    if (r && c.cmd.t === 'endWeek') sfx('week-end'); // D-1118: the week's end (its toasts then stay quiet a moment)
    if (r) toast(r.events, before, r.state);
  }, [act, toast]);
  // D-1191: End week waits for nothing (the run's one AI call is asked at departure; the run's first node waits for it, Run.tsx)
  const [aiWait, setAiWait] = useState(false);
  const waiting = useRef(false);
  // D-0721: leaving the report waits for the prepared quests' AI calls, at most PREP_WAIT_MS (the End week spinner's pattern), so the
  // board opens with its twists, checks and odds as they stay; with the AI off, or every card back, nothing waits
  const continueNow = useCallback((c: Choice) => {
    const g = gameRef.current;
    if (!g || !ai.enabled || !prepPending(g)) { sendNow(c); return; }
    if (waiting.current) return;
    waiting.current = true; setAiWait(true);
    const until = Date.now() + PREP_WAIT_MS;
    const tick = setInterval(() => { // the replies land through setGame; gameRef follows each render
      const now = gameRef.current;
      if (now && now.phase === 'report' && prepPending(now) && Date.now() < until) return;
      clearInterval(tick); waiting.current = false; setAiWait(false);
      const again = now?.phase === 'report' ? choices(now).find(x => x.cmd.t === 'continue') : undefined; // still on the report
      if (again) sendNow(again);
    }, 150);
  }, [ai, sendNow]);
  // D-1103 point 1376 (the designer, of tickets waiting for their card: "is fine"; the preload rule, D-0720): Meet waits for the hidden
  // recruit's card and abilities calls, at most PREP_WAIT_MS, then opens; with the AI off, or both back, nothing waits
  const revealNow = useCallback((c: Choice) => {
    const g = gameRef.current, t = String((c.cmd as { ticket?: string }).ticket ?? '');
    if (!g || !ai.enabled || ai.mode === 'off' || !revealPending(g, t)) { sendNow(c); return; }
    if (waiting.current) return;
    waiting.current = true; setAiWait(true);
    const until = Date.now() + PREP_WAIT_MS;
    const tick = setInterval(() => {
      const now = gameRef.current;
      if (now && revealPending(now, t) && Date.now() < until) return;
      clearInterval(tick); waiting.current = false; setAiWait(false);
      const again = now ? choices(now).find(x => x.cmd.t === 'reveal' && (x.cmd as { ticket?: string }).ticket === t) : undefined; // the ticket still there
      if (again) sendNow(again);
    }, 150);
  }, [ai, sendNow]);
  // D-0628: End week asks first; the popup's Confirm ends it as above, Back closes it
  const [asking, setAsking] = useState<Choice | null>(null);
  const send = useCallback((c: Choice) => {
    if (c.cmd.t === 'endWeek') setAsking(c);
    else if (c.cmd.t === 'continue' && gameRef.current?.phase === 'report') continueNow(c);
    else if (c.cmd.t === 'reveal') revealNow(c);
    else sendNow(c);
  }, [sendNow, continueNow, revealNow]);
  const closeAsk = useCallback(() => setAsking(null), []);
  // D-1200's beats now play after the quest (D-1103 point 919): End week marks the state it leaves and the week turns at once; the
  // hold shows the beats when the player is back on it
  const confirmEnd = useCallback(() => {
    const a = asking; setAsking(null);
    if (!a) return;
    if (gameRef.current) markWeekEnd(gameRef.current);
    sendNow(a);
  }, [asking, sendNow]);

  const closePull = useCallback(() => setPull(null), []);
  // D-0547: the week the event card was put away for (the shell's own state, not the save: a reload shows it again)
  const [introDone, setIntroDone] = useState('');
  const introKey = game ? `${game.seed}:${game.week}` : '';
  // D-1126 (point 468): the week's paper opens once a week, by itself; point 1558 (the designer: "so no more separate event notif popup"):
  // the headlines' popup is gone, the paper carries them
  const closeIntro = useCallback(() => {
    setIntroDone(introKey);
    const g = gameRef.current, door = g && g.phase === 'plan' ? choices(g).find(c => c.cmd.t === 'open' && c.cmd.screen === 'paper') : undefined;
    if (door) sendNow(door);
  }, [introKey, sendNow]);
  const begin = (seed: number, difficulty: GameDifficulty = 'hard', company = ''): void => { clearRaised(); setRunHold(false); setGame(newGame({ seed, difficulty, company })); setPrefs(p => ({ ...p, seed, difficulty })); }; // FT-036 (D-1103 point 971)
  const resume = (g: GameState): void => { clearRaised(); setRunHold(false); setGame(g); };

  const quietRef = useRef(false);
  useEffect(() => { if (quietRef.current) closeIntro(); });
  // a new screen opens at its top (the page keeps its scroll otherwise: a row clicked low on the Roster opened the card mid-page)
  const screenKey = game ? `${game.phase === 'run' || runHold ? 'run' : game.screen.name}:${game.screen.id ?? ''}` : '';
  useEffect(() => { window.scrollTo(0, 0); }, [screenKey]);
  useEffect(() => redrawGame(game?.seed ?? null), [game?.seed]); // D-1215: a redraw lands only in the game it started in
  // while the run plays back, the top bar shows the week as it stood at departure: the engine resolves the week with the last
  // node, so the live state's gold, Morale and level cap would show the outcome before the fight on screen has played
  const runBar = useRef<GameState | null>(null);

  const showRun = !!game && (game.phase === 'run' || runHold);
  if (!showRun) runBar.current = null;
  else if (!runBar.current) runBar.current = game;
  const openingRun = hash === '#kit' ? null : runBar.current?.quest.run;
  const quest = openingRun?.quest;
  const questPlace = quest ? (atHome(quest) ? raidPlace(quest.foeType) : questLocation(quest).dir) : null;
  const homeSeason = game && hash !== '#kit' && !showRun ? seasonAt(game, game.week).name.toLowerCase() : null;
  const won = !showRun && hash !== '#kit' && game?.screen.name === 'reward' && game.quest.run?.result === 'win' ? game.quest.run.quest : null;
  const win = won?.id ?? null, winPlace = won ? (atHome(won) ? raidPlace(won.foeType) : questLocation(won).dir) : null;
  useEffect(() => {
    if (win && homeSeason) setVictoryMusic(win, homeSeason, winPlace);
    else setGameMusic(homeSeason, questPlace);
  }, [homeSeason, questPlace, win, winPlace]);
  useEffect(() => () => setGameMusic(null, null), []);

  if (hash === '#kit') return <div className="app"><Gallery /><TipLayer /></div>;
  if (!game) return <><StartScreen prefs={prefs} setPrefs={setPrefs} onBegin={begin} onResume={resume} ai={ai} /><TipLayer /></>;

  const cs = choices(game);
  const prestige = cs.find(c => c.cmd.t === 'open' && c.cmd.screen === 'prestige');
  // the Morale button: offered where a door or a way back is listed; the path itself is found on the press (it steps copies)
  const toScreen = (screen: 'needs' | 'terror'): boolean => game.phase === 'plan' && game.screen.name !== screen && cs.some(c => c.cmd.t === 'back' || (c.cmd.t === 'open' && c.cmd.screen === screen));
  const toNeeds = toScreen('needs'), toTerror = toScreen('terror');
  const props: ScreenProps = { s: game, cs, send, act, toast, prefs, setPrefs, ...(game.report && game.phase === 'plan' ? { onLast: () => setLastReport(true) } : {}), aiOn: ai.mode !== 'off', aiWait, prepping: ai.enabled && ai.mode !== 'off' ? prepPending(game) > 0 : null, reportWriting: ai.enabled && ai.mode !== 'off' ? reportPending(game) > 0 : null };
  const trayOn = !showRun && game.phase === 'plan', endC = cs.find(c => c.id === 'end');
  const lastOn = lastReport && trayOn && !!game.report; // D-1103 point 1296: last week's report, read only, over the screen
  const weekOpen = !showRun && !pull && game.phase === 'plan';
  quietRef.current = weekOpen && introDone !== introKey; // point 1558: every week the paper opens by itself (no headline popup)
  const View = SCREENS[game.screen.name];
  return (
    <UnitCardHost s={showRun ? runBar.current ?? game : game} act={act} send={send}>
    <GoodCardHost s={game}>{/* D-1103 point 1419: a good's card */}
    <ChatHost s={game} act={act} aiOn={ai.mode !== 'off'} grok={{ pick: ai.chatGrok, ...ai.grokOk, set: p => ai.setChatGrok(p) }}>{/* D-1103 point 1446: the talk with a unit */}
    <TrayDragProvider s={game} act={act} toast={toast}>
    <div className="app">
      <TopBar week={trayOn && endC ? <EndGroup s={game} end={endC} send={send} wait={aiWait} onLast={game.report ? () => setLastReport(x => !x) : undefined} /> : undefined} onLast={game.report && game.phase === 'plan' ? () => setLastReport(true) : undefined} s={showRun ? runBar.current ?? game : game} ai={ai} aiBusy={aiBusy} onTitle={() => setGame(null)} onLoad={resume} lower={cs.filter(c => c.cmd.t === 'difficulty')} send={send} onPrestige={!showRun && prestige ? () => send(prestige) : undefined}
        onManpower={!showRun && (prestige || game.screen.name === 'prestige') ? () => { askLadder(); if (prestige) send(prestige); } : undefined}
        onPens={!showRun && game.phase === 'plan' && game.screen.name !== 'pens' ? () => act({ t: 'open', screen: 'pens' }) : undefined}
        onMorale={!showRun && toNeeds ? () => { for (const c of topPath(gameRef.current ?? game, 'needs') ?? []) act(c.cmd); } : undefined}
        onTerror={!showRun && toTerror ? () => { for (const c of topPath(gameRef.current ?? game, 'terror') ?? []) act(c.cmd); } : undefined} />
      <main className={`stagewrap${showRun ? '' : ' withres'}${trayOn && !lastOn ? ' withtray' : ''}${!showRun && !lastOn && (game.screen.name === 'base' || game.screen.name === 'jobs') ? ' wide' : ''}`}>
        {/* D-0451, D-0452 (E-0123): the resource rail; hidden while the run plays, so the battle takes the full width */}
        {!showRun && <ResourcePanel s={game} cs={cs} act={act} send={send} />}
        <div className="stagecol">
          {showRun
            ? <Run key={`run-${game.week}`} {...props} hold={setRunHold} />
            : lastOn ? <Report key="last-report" {...props} cs={[]} send={() => {}} onClose={() => setLastReport(false)} />
            : View ? <View key={`${game.screen.name}:${game.screen.id ?? ""}`} {...props} /> : <Stub {...props} />}
        </div>
        {/* D-0700: the merc panel on the right, mirroring the stock panel (every planning screen; not the run, the reward, the report) */}
        {trayOn && !lastOn && <Tray s={game} cs={cs} />}{/* D-1103 point 1312: last week's report is laid out as in the report phase (no tray) */}
      </main>
      <ToastLayer />
      {barkPop && (() => { const m = [...game.roster.mercs, ...game.roster.thralls].find(x => x.id === barkPop.unit); /* D-1103 point 1388: a thrall says its line too */ return m ? <div className="barkpop" key={barkPop.n}><SpeechBubble m={m} line={barkPop.line} testid="bark" voice={null} /></div> : null; })()}
      {pull && <PullScreen s={game} events={pull} onClose={closePull} />}
      {!showRun && !pull && <BoxReveals s={game} />}{/* D-1099: each lootbox opened this week, revealed once */}
      {!showRun && !pull && <StandingUp s={game} />}{/* D-1103 point 1185: a new standing's celebration, once */}

      {asking && weekOpen && <EndWeekConfirm s={game} cs={cs} send={send} act={act} onConfirm={confirmEnd} onClose={closeAsk} />}
      <TipLayer />
    </div>
    </TrayDragProvider>
    </ChatHost>
    </GoodCardHost>
    </UnitCardHost>
  );
}
