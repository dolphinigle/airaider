// D-1121: memories and the chronicle, plain (the layout goes to playtest). `Memories`: a unit card's list (memoryRows: newest first,
// the Common ones folded by season), each row its season, its sentence and its rarity chip. `Chronicle`: the company's whole list by
// season, Rare and up (chronicleView), then the memorial of everyone gone. Reads engine helpers only; the CLI prints the same rows.

import { P, RARITY, chronicleView, memoryRows, personName, starText, type MemoryRow } from '../../engine/index';
import type { GameState } from '../../engine/types';
import { useState } from 'react';
import { ScreenHead } from './common';
import { Modal } from '../kit';
import { RarityChip } from './Inventory';
import type { ScreenProps } from './props';
import './chronicle.css';

function Row({ r, when = true }: { r: MemoryRow; when?: boolean }) {
  return (
    <li className="chr-row" data-testid="memory">
      {when && <span className="chr-when">{r.when}</span>}
      <span className="chr-text">{r.text}</span>
      <RarityChip word={r.word} color={r.color} />
    </li>
  );
}

/** A merc's or thrall's Memories: on its card a button, the list in a popup, newest first (D-1103 point 941, the designer: "memories
 *  just put as a menu button that when clicked shows it in a modal, not shown by default" and "memories should be sorted in reverse so
 *  latest at top"). */
export function Memories({ s, id }: { s: GameState; id: string }) {
  const [open, setOpen] = useState(false);
  const rows = memoryRows(s, id), name = personName(s, id);
  return (
    <div className="chr-mem chr-membtn" data-testid="memories">
      <button type="button" className="btn small" data-testid="memories-open" onClick={() => setOpen(true)} disabled={!rows.length}>📜 Memories ({rows.length})</button>
      <Modal open={open} onClose={() => setOpen(false)} title={`${name}'s memories`} icon="📜" testid="memories-pop">
        <ul className="chr-list">{rows.map((r, i) => <Row key={i} r={r} />)}</ul>
      </Modal>
    </div>
  );
}

export function Chronicle({ s, cs, send }: ScreenProps) {
  const v = chronicleView(s);
  return (
    <section className="screen chr" data-testid="chronicle">
      <ScreenHead title="Chronicle" icon="📜" cs={cs} send={send} right={<span className="note">{RARITY[P.memories.chronicleFrom]} and up: {v.shown} of {v.total} entries (a unit's card holds all of its own)</span>} />
      {v.seasons.length ? v.seasons.map(x => (
        <div key={x.when} className="chr-season">
          <h3 className="chr-h">{x.when}</h3>
          <ul className="chr-list">{x.rows.map((r, i) => <Row key={i} r={r} when={false} />)}</ul>
        </div>
      )) : <p className="note">Nothing worth the chronicle yet.</p>}
      <h3 className="chr-h">Memorial ({v.memorial.length})</h3>
      {v.memorial.length ? (
        <ul className="chr-list" data-testid="memorial">
          {v.memorial.map(c => <li key={`${c.id}:${c.week}`} className="chr-row"><span className="chr-when">{c.when}</span><span className="chr-text"><b>{c.name}</b> {starText(c.star)}, {c.race} {c.was}: {c.how} ({c.weeks} week{c.weeks === 1 ? '' : 's'} with the company)</span></li>)}
        </ul>
      ) : <p className="note">Nobody has gone.</p>}
    </section>
  );
}
