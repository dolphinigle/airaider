// v5 (ported from v4, D-0322). The GUI's AI hook (browser): feed it every new state; it calls the proxy once per group of waiting requests
// (D-1191: the run's two requests, a board's cards; every other request alone) and hands back one aiText command per request, to apply
// to whatever the state is by then. The AI choice includes Luna API, Claude and Codex providers (D-0336), remembered per browser; with
// no choice remembered it is Luna when the proxy holds a key (else Sonnet when the proxy found the claude CLI).
//
//   const ai = createGuiAi(cmd => setGame(g => (g ? step(g, cmd).state : g)));
//   useEffect(() => ai.feed(state), [state]);       // and the choice: ai.mode / ai.setMode(mode)
// The AI log (designer 2026-10-26: AI query/response log, as v3's AI ledger): ai.running (the calls in flight), ai.logged (bumps once a
// finished call reached the proxy's file log), ai.history(n) (that log read back, newest first).
// D-1191 (FT-058): the run's lines are one call at departure, so nothing is asked at plan time and End week waits for nothing; the
// run's first node waits for that call (Run.tsx), the board for its call (App.tsx, prepPending).

import { aiRequests } from '../engine/index';
import type { Command, GameState } from '../engine/types';
import { aiCommands, callGroups } from './index';
import { DEFAULT_PROVIDER, emptyProviders, isGrokProvider, isProvider, type Provider } from './providers';
import { proxyAlive, proxyHistory, proxyLog, proxyResetLog, proxyTransport } from './proxy';
import type { AiCallRecord } from './types';

const PREF = 'airaider.v5.ai';
const GROK = 'airaider.v5.chatGrok'; // D-1103 point 1546: the talk on Grok, per browser, off until switched on; point 1554: 'api' (the old 'on') or 'sub'
/** the talk's Grok: off, the xAI API (paid per line) or the grok CLI on the subscription */
export type ChatGrokPick = 'off' | 'api' | 'sub';
const SESSION = 'airaider.v5.aiSession'; // sessionStorage: this tab's session start
export type AiMode = 'off' | Provider;
/** a call in flight: the requests it answers (their ids), who answers, since when (ISO) */
export interface AiRunning { id: string; kind: string; provider: Provider; at: string }

export interface GuiAi {
  readonly mode: AiMode;             // what runs now: 'off', or a provider the proxy can serve
  readonly enabled: boolean;         // mode !== 'off'
  readonly available: Record<Provider, boolean>; // what the proxy can serve (Luna API: a key; Claude/Codex: their CLI)
  readonly any: boolean;             // the proxy can serve some provider
  setMode(m: AiMode): void;
  readonly chatGrok: ChatGrokPick;   // point 1546: the talk asks Grok (switched on in the talk, and the proxy can serve that one); 1554: API or subscription
  readonly grokOk: { api: boolean; sub: boolean }; // the proxy holds the xAI key / finds the grok CLI
  setChatGrok(p: ChatGrokPick): void;
  feed(state: GameState): void;      // start a call for every waiting group whose requests are not already in flight
  ready: Promise<void>;              // resolves once the proxy was pinged
  readonly running: readonly AiRunning[]; // the calls in flight, oldest first
  readonly logged: number;           // finished calls this page sent to the file log (each bump: the log has a new record)
  readonly since: string;            // when this session started (ISO): the first page load in this browser tab, kept over reloads
  history(n?: number): Promise<AiCallRecord[] | null>; // the file log, newest first; null when the proxy is down
  resetLog(): Promise<boolean>;      // empty the file log (the proxy keeps one old copy); false when the proxy cannot
}

/** the session's start (designer 2026-12-06: "by default only show the ai log from the latest session"): the first page load in this
 *  browser tab, kept in sessionStorage so a reload (Vite's, after a pull) stays in the same session; a new tab or window starts a new one */
function sessionStart(): string {
  const now = new Date().toISOString();
  try {
    const v = sessionStorage.getItem(SESSION);
    if (v) return v;
    sessionStorage.setItem(SESSION, now);
  } catch { /* no storage */ }
  return now;
}

export function createGuiAi(apply: (cmd: Extract<Command, { t: 'aiText' }>) => void, o: { base?: string; onChange?: () => void } = {}): GuiAi {
  const base = o.base ?? '/ai', inFlight = new Map<string, AiRunning>(), busy = new Set<string>(), since = sessionStart();
  let logged = 0;
  let available: Record<Provider, boolean> = emptyProviders(), pref: AiMode | null = null, last: GameState | null = null, grokPref: ChatGrokPick = 'off';
  try { const g = localStorage.getItem(GROK); grokPref = g === 'on' || g === 'api' ? 'api' : g === 'sub' ? 'sub' : 'off'; } catch { /* no storage */ }
  try {
    const v = localStorage.getItem(PREF);
    pref = v === 'off' ? 'off' : isProvider(v) && !isGrokProvider(v) ? v : null;
  } catch { /* no storage */ }
  const transport = proxyTransport(base), post = proxyLog(base);
  const onCall = (rec: AiCallRecord): void => { void post(rec).then(() => { logged++; o.onChange?.(); }); };
  const fallbackPick = (): AiMode => (available[DEFAULT_PROVIDER] ? DEFAULT_PROVIDER : available.sonnet ? 'sonnet' : available.haiku ? 'haiku' : available.luna ? 'luna' : 'off');
  const api: GuiAi = {
    get mode() { const m = pref ?? fallbackPick(); return m !== 'off' && available[m] ? m : 'off'; },
    get enabled() { return api.mode !== 'off'; },
    get chatGrok() { return grokPref === 'api' && available.grok ? 'api' : grokPref === 'sub' && available['grok-sub'] ? 'sub' : 'off'; },
    get grokOk() { return { api: available.grok, sub: available['grok-sub'] }; },
    setChatGrok(p) { grokPref = p; try { localStorage.setItem(GROK, p); } catch { /* ignore */ } o.onChange?.(); if (last) api.feed(last); },
    get available() { return available; },
    get any() { return Object.values(available).some(Boolean); },
    setMode(m) { pref = m; try { localStorage.setItem(PREF, m); } catch { /* ignore */ } o.onChange?.(); if (m !== 'off' && last) api.feed(last); },
    feed(state) {
      last = state;
      const mode = api.mode, grok = api.chatGrok;
      if (mode === 'off' && grok === 'off') return;
      // point 1546: a talk's reply goes to Grok when the talk's toggle is on; nothing else ever does (and with the AI off, only the talk runs)
      const groups = callGroups(aiRequests(state).filter(r => !busy.has(r.id) && (mode !== 'off' || r.kind === 'chat')));
      for (const g of groups) {
        const provider: Provider = grok !== 'off' && g[0]!.kind === 'chat' ? (grok === 'sub' ? 'grok-sub' : 'grok') : mode as Provider;
        const opts = { transport, onCall, provider };
        const id = g.map(r => r.id).join(' + ');
        for (const r of g) busy.add(r.id);
        inFlight.set(id, { id, kind: g[0]!.kind, provider, at: new Date().toISOString() });
        void aiCommands(g, opts).then(cmds => { for (const c of cmds) apply(c); })
          .finally(() => { inFlight.delete(id); for (const r of g) busy.delete(r.id); o.onChange?.(); });
      }
      if (groups.length) o.onChange?.();
    },
    ready: proxyAlive(base).then(a => { available = a; o.onChange?.(); if (last) api.feed(last); }),
    get running() { return [...inFlight.values()]; },
    get logged() { return logged; },
    since,
    history: (n = 200) => proxyHistory(base, n),
    resetLog: () => proxyResetLog(base),
  };
  return api;
}
