// Crash reporting (designer 2026-10-25: "if you cant see it you should add logging"): every uncaught error, and every render crash caught
// by the boundary, is posted with its stack, the screen and the saves to the local proxy (POST /ai/crash → saves/crashes.jsonl), so Claude
// can read and replay it. A render crash shows an error screen instead of a black page, with the details to copy if the post failed.
import { Component, type ErrorInfo, type ReactNode } from 'react';

const SAVES = ['airaider.v4.campaign', 'airaider.v4.save', 'airaider.v4.prefs'];
const read = (k: string): unknown => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } };

export interface CrashReport { kind: string; message: string; stack: string; componentStack?: string; url: string; ua: string; saves: Record<string, unknown> }

export function crashReport(kind: string, err: unknown, componentStack?: string): CrashReport {
  const e = err instanceof Error ? err : new Error(String(err));
  return {
    kind, message: e.message, stack: e.stack ?? '', ...(componentStack ? { componentStack } : {}),
    url: location.href, ua: navigator.userAgent, saves: Object.fromEntries(SAVES.map(k => [k, read(k)])),
  };
}

let sent = 0;
/** post a report to the proxy; true when it landed (at most 20 a page load, so a crash loop can't flood the log) */
export async function sendCrash(r: CrashReport): Promise<boolean> {
  if (++sent > 20) return false;
  try { const res = await fetch('/ai/crash', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(r) }); return res.ok; } catch { return false; }
}

/** uncaught errors and rejected promises outside React's render */
export function installCrashLog(): void {
  window.addEventListener('error', e => { void sendCrash(crashReport('error', e.error ?? e.message)); });
  window.addEventListener('unhandledrejection', e => { void sendCrash(crashReport('rejection', e.reason)); });
}

interface State { report: CrashReport | null; logged: boolean | null }

/** a render crash: an error screen with what broke, whether it reached the log, and a way back */
export class CrashBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { report: null, logged: null };
  static getDerivedStateFromError(): Partial<State> { return {}; }
  componentDidCatch(err: Error, info: ErrorInfo): void {
    const report = crashReport('render', err, info.componentStack ?? undefined);
    this.setState({ report, logged: null });
    void sendCrash(report).then(ok => this.setState({ logged: ok }));
  }
  render(): ReactNode {
    const r = this.state.report;
    if (!r) return this.props.children;
    const details = `${r.message}\n\n${r.stack}\n${r.componentStack ?? ''}`;
    return (
      <div className="crash">
        <h2>Something broke</h2>
        <p className="crash-msg">{r.message}</p>
        <p className="crash-log">{this.state.logged == null ? 'Sending it to the developer log…' : this.state.logged ? 'Logged for Claude, with your save. Nothing is lost.' : 'Could not reach the log (is npm run gui running?). Copy the details below and paste them to Claude.'}</p>
        <div className="crash-acts">
          <button className="btn-main" onClick={() => this.setState({ report: null, logged: null })}>Try again</button>
          <button className="btn-alt" onClick={() => { location.reload(); }}>Reload</button>
          <button className="btn-alt" onClick={() => { void navigator.clipboard?.writeText(details).catch(() => {}); }}>Copy details</button>
        </div>
        <pre className="crash-stack">{details}</pre>
      </div>
    );
  }
}
