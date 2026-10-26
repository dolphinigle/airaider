// The GUI's AI hook (browser): feed it every new state; it calls the proxy once per waiting request and hands back the aiText command
// to apply to whatever the state is by then. The AI choice is off / Luna / Sonnet (D-0211) / Haiku (D-0275), remembered per browser; with
// no choice remembered it is Luna when the proxy holds a key (else Sonnet when the proxy found the claude CLI).
//
//   const ai = createGuiAi(cmd => setState(s => step(s, cmd).state));
//   useEffect(() => ai.feed(state), [state]);       // and the choice: ai.mode / ai.setMode('off' | 'luna' | 'sonnet' | 'haiku')
// The AI log (designer 2026-10-26: AI query/response log, as v3's AI ledger): ai.running (the calls in flight), ai.logged (bumps once a
// finished call reached the proxy's file log), ai.history(n) (that log read back, newest first).

import { aiRequests } from '../engine/index';
import type { Command, GameState } from '../engine/types';
import { aiCommand } from './index';
import { DEFAULT_PROVIDER, isProvider, type Provider } from './providers';
import { proxyAlive, proxyHistory, proxyLog, proxyTransport } from './proxy';
import type { AiCallRecord, RecruitSkills } from './types';

const PREF = 'airaider.v4.ai';
export type AiMode = 'off' | Provider;
/** a call in flight: the request, who answers, since when (ISO) */
export interface AiRunning { id: string; kind: string; provider: Provider; at: string }

export interface GuiAi {
  readonly mode: AiMode;             // what runs now: 'off', or a provider the proxy can serve
  readonly enabled: boolean;         // mode !== 'off'
  readonly available: Record<Provider, boolean>; // what the proxy can serve (luna: a key; sonnet, haiku: the claude CLI)
  readonly any: boolean;             // the proxy can serve some provider
  setMode(m: AiMode): void;
  feed(state: GameState): void;      // start a call for every waiting request not already in flight
  ready: Promise<void>;              // resolves once the proxy was pinged
  readonly running: readonly AiRunning[]; // the calls in flight, oldest first
  readonly logged: number;           // finished calls this page sent to the file log (each bump: the log has a new record)
  readonly since: string;            // when this page started (ISO): "this session" in the log
  history(n?: number): Promise<AiCallRecord[] | null>; // the file log, newest first; null when the proxy is down
}

export function createGuiAi(apply: (cmd: Extract<Command, { t: 'aiText' }>) => void, o: { base?: string; recruitSkills?: RecruitSkills; onChange?: () => void } = {}): GuiAi {
  const base = o.base ?? '/ai', inFlight = new Map<string, AiRunning>(), since = new Date().toISOString();
  let logged = 0;
  let available: Record<Provider, boolean> = { luna: false, sonnet: false, haiku: false }, pref: AiMode | null = null, last: GameState | null = null;
  try {
    const v = localStorage.getItem(PREF);
    pref = v === 'off' ? 'off' : v === 'on' ? 'luna' : isProvider(v) ? v : null; // 'on' was step 4's toggle
  } catch { /* no storage */ }
  const transport = proxyTransport(base), post = proxyLog(base);
  const onCall = (rec: AiCallRecord): void => { void post(rec).then(() => { logged++; o.onChange?.(); }); };
  const fallbackPick = (): AiMode => (available[DEFAULT_PROVIDER] ? DEFAULT_PROVIDER : available.sonnet ? 'sonnet' : available.haiku ? 'haiku' : available.luna ? 'luna' : 'off');
  const api: GuiAi = {
    get mode() { const m = pref ?? fallbackPick(); return m !== 'off' && available[m] ? m : 'off'; },
    get enabled() { return api.mode !== 'off'; },
    get available() { return available; },
    get any() { return available.luna || available.sonnet || available.haiku; },
    setMode(m) { pref = m; try { localStorage.setItem(PREF, m); } catch { /* ignore */ } o.onChange?.(); if (m !== 'off' && last) api.feed(last); },
    feed(state) {
      last = state;
      const provider = api.mode;
      if (provider === 'off') return;
      const opts = { transport, onCall, provider, ...(o.recruitSkills ? { recruitSkills: o.recruitSkills } : {}) };
      let started = false;
      for (const req of aiRequests(state)) {
        if (inFlight.has(req.id)) continue;
        started = true;
        inFlight.set(req.id, { id: req.id, kind: req.kind, provider, at: new Date().toISOString() });
        void aiCommand(req, opts).then(cmd => apply(cmd)).finally(() => { inFlight.delete(req.id); o.onChange?.(); });
      }
      if (started) o.onChange?.();
    },
    ready: proxyAlive(base).then(a => { available = a; o.onChange?.(); if (last) api.feed(last); }),
    get running() { return [...inFlight.values()]; },
    get logged() { return logged; },
    since,
    history: (n = 200) => proxyHistory(base, n),
  };
  return api;
}
