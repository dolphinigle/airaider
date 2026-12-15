// engine/save.ts: a loaded save brought up to the current build where a rename would break it. D-0449 kept saves unmigrated ("ignore
// OLD SAVES"); D-1103 point 1583 (the designer: "for the rope change do make sure it doesnt break saves that we are removing herbs one")
// adds the first rename: the Arsenal's Bandages (on herbs) became the Climbing rope (on rope).
import type { GameState } from './types';

/** Old battle item ids and the item each became (D-1103 point 1583). */
const ITEM_RENAMES: Readonly<Record<string, string>> = { bandages: 'rope' };
/** Old Arsenal node ids and the node each became: a bought upgrade stays bought. */
const NODE_RENAMES: Readonly<Record<string, string>> = { 'special:Bandages': 'special:Climbing rope' };

const renameItems = (items: Record<string, string> | undefined): void => {
  if (!items) return;
  for (const [u, id] of Object.entries(items)) if (ITEM_RENAMES[id]) items[u] = ITEM_RENAMES[id]!;
};

/** Mutates and returns `g`: every renamed node and packed item under its new id. Safe on a current save (no-op). */
export function fixSave(g: GameState): GameState {
  for (const b of Object.values(g.base?.buildings ?? {})) {
    for (const [from, to] of Object.entries(NODE_RENAMES)) {
      if (b.nodes && from in b.nodes) { b.nodes[to] = Math.max(b.nodes[to] ?? 0, b.nodes[from] ?? 0); delete b.nodes[from]; }
      const tg = b.toggles as Record<string, boolean> | undefined;
      if (tg && from in tg) { tg[to] = tg[from]!; delete tg[from]; }
    }
  }
  const q = g.quest;
  if (q) {
    renameItems(q.plan?.items);
    const run = q.run as (typeof q.run & { eased?: unknown }) | undefined;
    if (run) {
      renameItems(run.items);
      delete run.eased; // point 1407's Bandages record, gone with them
      for (const f of run.facts ?? []) for (const x of (f as { items?: { item: string }[] }).items ?? []) if (ITEM_RENAMES[x.item]) x.item = ITEM_RENAMES[x.item]!;
    }
  }
  return g;
}
