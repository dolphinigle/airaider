// The GUI's AI hook (browser): feed it every new state; it calls the proxy once per waiting request and hands back the aiText command
// to apply to whatever the state is by then. AI mode defaults on when the proxy answers; the toggle is remembered per browser.
//
//   const ai = createGuiAi(cmd => setState(s => step(s, cmd).state));
//   useEffect(() => ai.feed(state), [state]);       // and a toggle: ai.enabled / ai.setEnabled(v)

import { aiRequests } from '../engine/index';
import type { Command, GameState } from '../engine/types';
import { aiCommand } from './index';
import { proxyAlive, proxyLog, proxyTransport } from './proxy';
import type { RecruitSkills } from './types';

const PREF = 'airaider.v4.ai';

export interface GuiAi {
  readonly enabled: boolean;         // AI mode on (proxy up and not switched off)
  readonly available: boolean;       // the proxy answered with a key
  setEnabled(on: boolean): void;
  feed(state: GameState): void;      // start a call for every waiting request not already in flight
  ready: Promise<void>;              // resolves once the proxy was pinged
}

export function createGuiAi(apply: (cmd: Extract<Command, { t: 'aiText' }>) => void, o: { base?: string; recruitSkills?: RecruitSkills; onChange?: () => void } = {}): GuiAi {
  const base = o.base ?? '/ai', inFlight = new Set<string>();
  let available = false, pref: boolean | null = null, last: GameState | null = null;
  try { const v = localStorage.getItem(PREF); pref = v == null ? null : v === 'on'; } catch { /* no storage */ }
  const opts = { transport: proxyTransport(base), onCall: proxyLog(base), ...(o.recruitSkills ? { recruitSkills: o.recruitSkills } : {}) };
  const api: GuiAi = {
    get enabled() { return available && pref !== false; },
    get available() { return available; },
    setEnabled(on) { pref = on; try { localStorage.setItem(PREF, on ? 'on' : 'off'); } catch { /* ignore */ } o.onChange?.(); if (on && last) api.feed(last); },
    feed(state) {
      last = state;
      if (!api.enabled) return;
      for (const req of aiRequests(state)) {
        if (inFlight.has(req.id)) continue;
        inFlight.add(req.id);
        void aiCommand(req, opts).then(cmd => apply(cmd)).finally(() => inFlight.delete(req.id));
      }
    },
    ready: proxyAlive(base).then(ok => { available = ok; o.onChange?.(); if (last) api.feed(last); }),
  };
  return api;
}
