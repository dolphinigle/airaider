// v5 (ported from v4, D-0322). The GUI's AI hook (browser): feed it every new state; it calls the proxy once per waiting request and hands back the aiText command
// to apply to whatever the state is by then. The AI choice includes Luna API, Claude and Codex providers (D-0336), remembered per browser; with
// no choice remembered it is Luna when the proxy holds a key (else Sonnet when the proxy found the claude CLI).
//
//   const ai = createGuiAi(cmd => setState(s => step(s, cmd).state));
//   useEffect(() => ai.feed(state), [state]);       // and the choice: ai.mode / ai.setMode(mode)
// The AI log (designer 2026-10-26: AI query/response log, as v3's AI ledger): ai.running (the calls in flight), ai.logged (bumps once a
// finished call reached the proxy's file log), ai.history(n) (that log read back, newest first).
// The run call starts early (the designer, 2026-11-09: "when player ASSIGNS the unit to the quest it should call the AI then so it
// can precompute for later. and when the ai isnt done, when you click end week should wait until the ai returns"): once the plan
// is full and the player has left the Board (Confirm does both), feed starts the call departure would make (planRunRequest);
// End week waits for it (pending, wait) and take() hands its reply to the real request in the same step, so the run's speech
// and the Reward comments stand before the first node plays. The reply is cached by the request id and its whole prompt: a plan
// changed since then asks again. Text only: the reply goes through the engine's checks like any other (D-0467).

import { aiRequests, planRunRequest } from '../engine/index';
import type { AiRequest, Command, GameState } from '../engine/types';
import { aiCommand, promptFor } from './index';
import { DEFAULT_PROVIDER, emptyProviders, isProvider, type Provider } from './providers';
import { proxyAlive, proxyHistory, proxyLog, proxyTransport } from './proxy';
import type { AiCallRecord } from './types';

const PREF = 'airaider.v5.ai';
export type AiMode = 'off' | Provider;
/** a call in flight: the request, who answers, since when (ISO) */
export interface AiRunning { id: string; kind: string; provider: Provider; at: string }
type AiText = Extract<Command, { t: 'aiText' }>;
/** a reply's cache key: the request id and the whole prompt it renders (a changed plan renders another prompt) */
const keyOf = (req: AiRequest): string => { const p = promptFor(req); return `${req.id}\n${p.system}\n${p.user}`; };

export interface GuiAi {
  readonly mode: AiMode;             // what runs now: 'off', or a provider the proxy can serve
  readonly enabled: boolean;         // mode !== 'off'
  readonly available: Record<Provider, boolean>; // what the proxy can serve (Luna API: a key; Claude/Codex: their CLI)
  readonly any: boolean;             // the proxy can serve some provider
  setMode(m: AiMode): void;
  feed(state: GameState): void;      // start a call for every waiting request not already in flight
  ready: Promise<void>;              // resolves once the proxy was pinged
  readonly running: readonly AiRunning[]; // the calls in flight, oldest first
  readonly logged: number;           // finished calls this page sent to the file log (each bump: the log has a new record)
  readonly since: string;            // when this page started (ISO): "this session" in the log
  history(n?: number): Promise<AiCallRecord[] | null>; // the file log, newest first; null when the proxy is down
  pending(state: GameState): boolean; // the planned run's call is on and not back yet: End week waits for it
  wait(state: GameState, ms: number): Promise<void>; // resolves once that call is back (starting it if need be), or after ms
  take(state: GameState): AiText[]; // the early replies for the state's waiting requests, to step at once (each handed out once)
}

export function createGuiAi(apply: (cmd: Extract<Command, { t: 'aiText' }>) => void, o: { base?: string; onChange?: () => void } = {}): GuiAi {
  const base = o.base ?? '/ai', inFlight = new Map<string, AiRunning>(), since = new Date().toISOString();
  let logged = 0;
  let available: Record<Provider, boolean> = emptyProviders(), pref: AiMode | null = null, last: GameState | null = null;
  const early = new Map<string, Promise<AiText>>(), back = new Map<string, AiText>(); // the planned run's call by keyOf: in flight, back
  try {
    const v = localStorage.getItem(PREF);
    pref = v === 'off' ? 'off' : isProvider(v) ? v : null;
  } catch { /* no storage */ }
  const transport = proxyTransport(base), post = proxyLog(base);
  const onCall = (rec: AiCallRecord): void => { void post(rec).then(() => { logged++; o.onChange?.(); }); };
  /** start the planned run's call unless it is asked already; a new plan's call drops the old plan's reply. True when it started. */
  const ask = (req: AiRequest): boolean => {
    const k = keyOf(req), provider = api.mode;
    if (early.has(k) || back.has(k) || provider === 'off') return false;
    for (const x of [...early.keys(), ...back.keys()]) { early.delete(x); back.delete(x); }
    const id = `plan:${req.id}`; // listed among the calls in flight, apart from the real request's id
    inFlight.set(id, { id, kind: req.kind, provider, at: new Date().toISOString() });
    const call = aiCommand(req, { transport, onCall, provider }).then(cmd => { if (early.get(k) === call) back.set(k, cmd); return cmd; })
      .finally(() => { inFlight.delete(id); o.onChange?.(); });
    early.set(k, call);
    return true;
  };
  const fallbackPick = (): AiMode => (available[DEFAULT_PROVIDER] ? DEFAULT_PROVIDER : available.sonnet ? 'sonnet' : available.haiku ? 'haiku' : available.luna ? 'luna' : 'off');
  const api: GuiAi = {
    get mode() { const m = pref ?? fallbackPick(); return m !== 'off' && available[m] ? m : 'off'; },
    get enabled() { return api.mode !== 'off'; },
    get available() { return available; },
    get any() { return Object.values(available).some(Boolean); },
    setMode(m) { pref = m; try { localStorage.setItem(PREF, m); } catch { /* ignore */ } o.onChange?.(); if (m !== 'off' && last) api.feed(last); },
    feed(state) {
      last = state;
      const provider = api.mode;
      if (provider === 'off') return;
      const opts = { transport, onCall, provider };
      let started = false;
      for (const req of aiRequests(state)) {
        if (inFlight.has(req.id)) continue;
        started = true;
        inFlight.set(req.id, { id: req.id, kind: req.kind, provider, at: new Date().toISOString() });
        const k = req.kind === 'run' ? keyOf(req) : '', pre = k ? early.get(k) : undefined; // the planned run's call, already asked
        if (pre) early.delete(k);
        void (pre ?? aiCommand(req, opts)).then(cmd => { back.delete(k); apply(cmd); }).finally(() => { inFlight.delete(req.id); o.onChange?.(); });
      }
      if (state.screen.name !== 'board') { const p = planRunRequest(state); if (p) started = ask(p) || started; }
      if (started) o.onChange?.();
    },
    pending(state) {
      const p = api.mode !== 'off' ? planRunRequest(state) : null;
      return !!p && !back.has(keyOf(p));
    },
    wait(state, ms) {
      const p = api.mode !== 'off' ? planRunRequest(state) : null, k = p ? keyOf(p) : '';
      if (!p || back.has(k)) return Promise.resolve();
      if (ask(p)) o.onChange?.();
      return Promise.race([early.get(k)!.then(() => undefined), new Promise<void>(ok => setTimeout(ok, ms))]);
    },
    take(state) {
      const out: AiText[] = [];
      for (const req of aiRequests(state)) {
        if (req.kind !== 'run' || inFlight.has(req.id)) continue;
        const k = keyOf(req), cmd = back.get(k);
        if (cmd) { back.delete(k); early.delete(k); out.push(cmd); }
      }
      return out;
    },
    ready: proxyAlive(base).then(a => { available = a; o.onChange?.(); if (last) api.feed(last); }),
    get running() { return [...inFlight.values()]; },
    get logged() { return logged; },
    since,
    history: (n = 200) => proxyHistory(base, n),
  };
  return api;
}
