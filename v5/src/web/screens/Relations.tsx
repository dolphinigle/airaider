// D-1123: a unit card's Relations, plain chips (the layout goes to playtest): for each tie, family or felt opinion the engine's blurb, the
// opinion, the chemistry with its reason and the last interaction; the family elsewhere (the pens, gone, off-screen); the count of distant
// colleagues. Reads engine helpers only; the CLI prints the same rows (cli/screens/relations.ts).

import { relationsView } from '../../engine/index';
import type { GameState } from '../../engine/types';
import './chronicle.css';

const sg = (n: number): string => (n > 0 ? `+${n}` : `${n}`);

export function Relations({ s, id }: { s: GameState; id: string }) {
  const v = relationsView(s, id);
  return (
    <div className="chr-mem" data-testid="merc-relations">
      <h3 className="chr-h">Relations <span className="note small">({v.orientation})</span></h3>
      {v.rows.length ? (
        <ul className="chr-list">{v.rows.map(r => (
          <li key={r.id} className="chr-row chr-rel" data-testid="relation">
            <span className="chr-text">{r.blurb}</span>
            {r.opinion != null && <span className="chip" title="Opinion: shared both ways, −100 to +100">opinion {sg(r.opinion)}</span>}
            {r.chem != null && <span className="chip" title="Chemistry: the odds an interaction goes well">chemistry {sg(r.chem)}{r.why ? ` · ${r.why}` : ''}</span>}
            {r.last && <span className="note small">last: {r.last}</span>}
          </li>
        ))}</ul>
      ) : <p className="note">No ties yet.</p>}
      {v.distant > 0 && <p className="note small">{v.distant} distant colleague{v.distant === 1 ? '' : 's'} (no tie, opinion near 0)</p>}
    </div>
  );
}

