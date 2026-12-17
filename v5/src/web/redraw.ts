// D-1215 (docs/design/unit-redraw.md section 3): the GUI's side of the unit art regenerate. One redraw at a time a merc, kept here (not in a
// screen), so leaving the card keeps it running and showing: start posts the merc's facts (src/unitart/input.ts artInput) to the proxy,
// then polls its job every 1.5 s; a finished job lands as an artDrawn command (the new art waits beside the old for Keep new / Keep old),
// a failed one as a toast, nothing stored. Edits never come here: only the two Redraw buttons call the AI (D-1216, D-1103 point 915).

import { artWriter, imageGen } from './imagegen';
import { useEffect, useState, useSyncExternalStore } from 'react';
import type { ArtSet, Choice, LookEdits, Merc, UnitLook } from '../engine/types';
import { artInput, canPose, setBaseOf } from '../unitart/input';
import { pushToast } from './kit';

export interface Redraw { step: number; of: number; label: string; error?: string }
interface Job { view: Redraw; week: number; send: (c: Choice) => void; seed: number | null }
interface JobReply extends Redraw { done: boolean; result?: { look: UnitLook; art?: ArtSet; edits?: LookEdits } }

const POLL_MS = 1500;
const jobs = new Map<string, Job>(), subs = new Set<() => void>();
/** The open game's seed (App sets it): merc ids repeat across games, so a redraw started in one game is not kept in another. */
let gameSeed: number | null = null;
export const redrawGame = (seed: number | null): void => { gameSeed = seed; };
let snap: ReadonlyMap<string, Redraw> = new Map();
const changed = (): void => { snap = new Map([...jobs].map(([id, j]) => [id, j.view])); for (const f of subs) f(); };
const fail = (id: string, name: string, text: string): void => {
  jobs.delete(id); changed();
  pushToast({ icon: '🎨', text: `${name}'s redraw failed: ${text}`, tone: 'bad', kind: `redraw-${id}` });
};

/**
 * D-1103 point 915: the redraw's two parts. 'look' draws the look and the splash with faces and keeps the current sprites (a merc on
 * shared art keeps the set's, point 927; point 1242: with no sprites of its own the new set is splash-only and the shared sprites stay
 * shown, so a first draw never draws the sprites); 'sprites' writes new poses on the current look and draws the sheet from the current splash.
 */
// 'splash': D-1103 point 1044, the splash and faces again from the kept written look (the player's edits on it), no writer;
// 'lookonly': point 1083, the writer alone (no image): its whole look lands as the unit's look edits, for 'splash' to draw;
// 'poseonly' and 'sheet': D-1103 point 1258, the same two for the poses (the pose writer alone; the sheet from the written poses)
export type RedrawPart = 'look' | 'lookonly' | 'sprites' | 'splash' | 'poseonly' | 'sheet';
/** Whether a part can run for the merc: 'sprites' needs its own kept look and art, or the shared set it shows (D-1103 point 923). */
export const canRedraw = (m: Merc, part: RedrawPart): boolean => part === 'look' || canPose(m); // 'sprites', 'splash', 'lookonly' (its look feeds 'splash'), 'poseonly' and 'sheet' keep a drawn look

/** Start redrawing a merc (no-op while its redraw runs). `send` and `week` deliver the result; an open card refreshes them (bindRedraw). */
export async function startRedraw(m: Merc, week: number, send: (c: Choice) => void, part: RedrawPart = 'look', base = '/ai'): Promise<void> {
  if (jobs.has(m.id) || !canRedraw(m, part)) return;
  const job: Job = { view: { step: 0, of: 1, label: 'Starting' }, week, send, seed: gameSeed };
  jobs.set(m.id, job); changed();
  let id: string;
  try {
    const current = m.artSet ? { art: m.artSet, ...(m.look ? { look: m.look } : {}) } : undefined, set = setBaseOf(m);
    const r = await fetch(`${base}/art/start`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ input: artInput(m), part, gen: imageGen(), writer: artWriter(), ...(current ? { current } : {}), ...(set ? { set } : {}) }) }); // point 1559: the image AI picked
    const j = await r.json() as { job?: string; error?: string };
    if (!r.ok || !j.job) return fail(m.id, m.name, j.error ?? `the art server answered ${r.status}`);
    id = j.job;
  } catch { return fail(m.id, m.name, 'the art server is not answering'); }
  const poll = async (): Promise<void> => {
    let j: JobReply;
    try {
      const r = await fetch(`${base}/art/job?id=${encodeURIComponent(id)}`);
      j = await r.json() as JobReply;
      if (!r.ok) return fail(m.id, m.name, j.error ?? `the art server answered ${r.status}`);
    } catch { return fail(m.id, m.name, 'the art server stopped answering'); }
    if (j.error) return fail(m.id, m.name, j.error);
    if (j.done && !j.result) return fail(m.id, m.name, 'no art came back');
    if (j.done && j.result) {
      if (job.seed !== gameSeed) return fail(m.id, m.name, 'another game is open now, so the new art is not kept');
      jobs.delete(m.id); changed();
      if (!j.result.art) { // point 1083: Look only: the new look's lines as the unit's look edits, the art stays (point 1258: Pose only, the poses')
        if (!j.result.edits) return fail(m.id, m.name, 'no look came back');
        job.send({ id: 'lookWritten', label: part === 'poseonly' ? 'New poses' : 'New look', cmd: { t: 'lookWritten', merc: m.id, edits: j.result.edits } });
        return;
      }
      const art: ArtSet = { ...j.result.art, week: job.week };
      job.send({ id: 'artDrawn', label: 'New art', cmd: { t: 'artDrawn', merc: m.id, look: j.result.look, art } });
      return;
    }
    job.view = { step: j.step, of: j.of, label: j.label }; changed();
    setTimeout(() => void poll(), POLL_MS);
  };
  await poll();
}
/** An open card keeps the delivery current (the week the art is drawn in, the live send). */
export function bindRedraw(id: string, week: number, send: (c: Choice) => void): void {
  const j = jobs.get(id);
  if (j) { j.week = week; j.send = send; }
}
/** The redraw running for a merc, if any (re-renders as it steps). */
export function useRedraw(id: string): Redraw | undefined {
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => snap).get(id);
}

let ready: Promise<boolean> | null = null;
/** Whether the proxy can redraw art (/ai/ping's `art`: the OpenAI key, the claude CLI and python3); null while asking. Asked once a page. */
export function useArtReady(base = '/ai'): boolean | null {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    ready ??= fetch(`${base}/ping`).then(r => r.json()).then((j: { art?: boolean }) => j.art === true, () => false);
    let live = true;
    void ready.then(v => { if (live) setOk(v); if (!v) ready = null; }); // asked again next time when off (the proxy may start later)
    return () => { live = false; };
  }, [base]);
  return ok;
}
