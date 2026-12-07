// The AI log (designer 2026-10-26: AI query/response log, as v3's AI ledger): every call in saves/ai-calls.jsonl, newest first, the calls
// in flight on top; each row opens to its SYSTEM, USER and RAW answer. By default only this session's calls (since the tab opened; designer
// 2026-12-06), and Reset empties the log (the proxy keeps one old copy). Text parity: `npm run -s cli -- ailog [--full]` reads the same file.
// Ported from v4 (src/web/ai-log.tsx).
import { Fragment, useEffect, useState } from 'react';
import type { GuiAi } from '../ai/browser';
import { logTotals, prettyJson } from '../ai/log';
import type { AiCallRecord } from '../ai/types';
import { Modal } from './kit/frames';

const SIZES = [50, 200, 1000] as const;
const hms = (iso: string): string => new Date(iso).toLocaleTimeString([], { hour12: false });
const day = (iso: string): string => new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' });
const costText = (r: AiCallRecord): string => (typeof r.cost === 'number' ? `$${r.cost.toFixed(4)}` : 'sub');
const keyOf = (r: AiCallRecord): string => `${r.at}|${r.kind}|${r.id}`; // stable across refreshes, so an open row stays open

function Status({ r }: { r: AiCallRecord }) {
  if (r.status === 'ok') return <span className="al-ok">✓ ok</span>;
  if (r.status === 'partial') return <span className="al-partial" title={r.rejected?.join(', ')}>◐ partial{r.rejected?.length ? `: ${r.rejected.join(', ')}` : ''}</span>;
  return <span className="al-fail" title={r.error}>✗ fallback{r.error ? `: ${r.error}` : ''}</span>;
}

export function AiLog({ ai, onClose }: { ai: GuiAi; onClose: () => void }) {
  const [recs, setRecs] = useState<AiCallRecord[] | null | undefined>(undefined); // undefined: loading; null: the proxy is down or older than the GET /ai/log route
  const [n, setN] = useState<number>(200);
  const [kind, setKind] = useState('');
  const [mine, setMine] = useState(true);
  const [ask, setAsk] = useState<'' | 'confirm' | 'failed'>(''); // Reset asks once before it empties the log
  const [cleared, setCleared] = useState(0);
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [, tick] = useState(0);
  const running = ai.running;

  useEffect(() => { // refresh on open, on a new size, and whenever a finished call reached the log
    let live = true;
    void ai.history(n).then(r => { if (live) setRecs(r); });
    return () => { live = false; };
  }, [ai, n, ai.logged, cleared]);
  useEffect(() => { // the running rows' elapsed seconds
    if (!running.length) return;
    const t = setInterval(() => tick(x => x + 1), 1000);
    return () => clearInterval(t);
  }, [running.length]);

  const all = recs ?? [];
  const kinds = [...new Set([...all.map(r => r.kind), ...running.map(r => r.kind)])].sort();
  const shown = all.filter(r => (!kind || r.kind === kind) && (!mine || r.at >= ai.since));
  const run = running.filter(r => !kind || r.kind === kind);
  const t = logTotals(shown);
  const reset = (): void => {
    if (ask !== 'confirm') { setAsk('confirm'); return; }
    void ai.resetLog().then(ok => { setAsk(ok ? '' : 'failed'); if (ok) { setOpen(new Set()); setCleared(c => c + 1); } });
  };
  const flip = (k: string): void => setOpen(s => { const x = new Set(s); if (x.has(k)) x.delete(k); else x.add(k); return x; });

  return (
    <Modal open onClose={onClose} title="AI log" icon="🧾" wide testid="ai-log">
      <div className="ailog-panel">
        <div className="al-bar">
          <label>Kind <select value={kind} onChange={e => setKind(e.target.value)}>
            <option value="">all</option>
            {kinds.map(k => <option key={k} value={k}>{k}</option>)}
          </select></label>
          <label>Calls <select value={mine ? 'mine' : 'all'} onChange={e => setMine(e.target.value === 'mine')}>
            <option value="mine">this session</option>
            <option value="all">all logged</option>
          </select></label>
          <label>Last <select value={n} onChange={e => setN(Number(e.target.value))}>
            {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
          </select></label>
          <span className="al-reset">
            {ask === 'confirm' && <span>Delete every logged call? </span>}
            {ask === 'failed' && <span className="al-fail">The AI proxy could not reset (restart npm run gui). </span>}
            <button type="button" className="btn small" data-testid="ai-log-reset" onClick={reset}>{ask === 'confirm' ? 'Yes, reset' : '🗑 Reset log'}</button>
            {ask === 'confirm' && <button type="button" className="btn small" onClick={() => setAsk('')}>Keep</button>}
          </span>
        </div>
        <div className="al-totals">
          <b>Totals</b> {t.calls} call{t.calls === 1 ? '' : 's'} · {t.tokensIn.toLocaleString()} in / {t.tokensOut.toLocaleString()} out tokens
          {' '}· API ${t.usd.toFixed(4)} <span data-testid="al-split">(🖼️ images ${t.usdImages.toFixed(4)} · ✍️ everything else ${t.usdOther.toFixed(4)})</span>
          {t.subscription ? ` · ${t.subscription} subscription calls${t.listUsd ? ` (reported list $${t.listUsd.toFixed(4)})` : ''}` : ''}
          {' '}· ✓ {t.ok} · ◐ {t.partial} · ✗ {t.fallback}
          {run.length ? ` · ${run.length} running` : ''}
        </div>
        {recs === undefined && !run.length && <p className="al-empty">Reading the log…</p>}
        {recs !== undefined && !shown.length && !run.length && (
          <p className="al-empty">No AI calls yet{kind ? ' that match' : mine ? ' this session (Calls: all logged shows older ones)' : ''}. AI proxy: {recs === null ? 'not answering the log (start or restart npm run gui)' : 'up'}.</p>
        )}
        {(shown.length > 0 || run.length > 0) && (
          <div className="al-scroll">
            <table className="al-table">
              <thead><tr><th>time</th><th>kind</th><th>id</th><th>provider · model</th><th className="num">ms</th><th className="num">in / out</th><th className="num">cost</th><th>status</th></tr></thead>
              <tbody>
                {run.map(r => (
                  <tr key={`run|${r.id}`} className="al-running">
                    <td>{hms(r.at)}</td><td>{r.kind}</td><td>{r.id}</td><td>{r.provider}</td>
                    <td className="num">{Math.round((Date.now() - Date.parse(r.at)) / 1000)} s</td><td className="num">…</td><td className="num">…</td>
                    <td><span className="ai-dots" /> running</td>
                  </tr>
                ))}
                {shown.map(r => {
                  const k = keyOf(r), on = open.has(k);
                  return (
                    <Fragment key={k}>
                      <tr className={`al-row ${on ? 'open' : ''}`} onClick={() => flip(k)} title={on ? 'Hide the prompt and answer' : 'Show the prompt and answer'}>
                        <td title={r.at}>{new Date(r.at).toDateString() === new Date().toDateString() ? '' : `${day(r.at)} `}{hms(r.at)}</td>
                        <td>{r.kind}</td>
                        <td>{r.id}</td>
                        <td>{r.provider ?? 'luna'} · <small>{r.model}</small></td>
                        <td className="num">{r.ms}</td>
                        <td className="num">{r.tokensIn} / {r.tokensOut}</td>
                        <td className="num" title={r.listUsd != null ? `list price $${r.listUsd.toFixed(4)}` : undefined}>{costText(r)}</td>
                        <td><Status r={r} /></td>
                      </tr>
                      {on && (
                        <tr className="al-detail"><td colSpan={8}>
                          <div className="al-sec">SYSTEM</div><pre>{r.prompt.system || '(empty)'}</pre>
                          <div className="al-sec">USER</div><pre>{prettyJson(r.prompt.user) || '(empty)'}</pre>
                          <div className="al-sec">RAW ANSWER</div><pre>{r.raw ? prettyJson(r.raw) : '(no answer)'}</pre>
                        </td></tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="al-hint">CLI: <code>npm run -s cli -- ailog --full</code></div>
      </div>
    </Modal>
  );
}
