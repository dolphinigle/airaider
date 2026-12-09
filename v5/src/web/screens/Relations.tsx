// D-1123: a unit card's Relations, plain chips (the layout goes to playtest): for each tie, family or felt opinion the engine's blurb, the
// opinion, the chemistry with its reason and the last interaction; the family elsewhere (the pens, gone, off-screen); the count of distant
// colleagues. Reads engine helpers only; the CLI prints the same rows (cli/screens/relations.ts).

import { relationsView } from '../../engine/index';
import type { GameState } from '../../engine/types';
import type { CSSProperties } from 'react';
import './chronicle.css';

const sg = (n: number): string => (n > 0 ? `+${n}` : `${n}`);
const LOVE = new Set(['lover', 'fiancé', 'fiancée', 'wife', 'husband', 'spouse']);
/** D-1103 point 941, the designer: "pls put oclors on relations eg green for friends etc": a row's colour by its tie (love pink, family
 *  blue, friend green, rival red, an ex amber), else by the opinion's side (on good terms green, on bad terms red); display only. */
type Row = ReturnType<typeof relationsView>['rows'][number];
export const relTone = (r: Row): string => (LOVE.has(r.status) ? 'love' : r.status === 'ex' ? 'ex' : /friend/.test(r.status) ? 'friend'
  : /rival|nemesis/.test(r.status) ? 'foe' : r.family ? 'kin' : r.opinion != null && r.opinion > 0 ? 'friend' : r.opinion != null && r.opinion < 0 ? 'foe' : '');

/** D-1103 point 1300 (the designer: "the relations should not color all positive as equal green and negative equal red. pls follow rimworld
 *  where its clearly color coded by intensity OR make the relationship bold (eg good friend in bold)"): both. The opinion's size (0..1 of
 *  100) sets how strong the row's colour and the opinion chip are; a strong tie (a good or best friend, a nemesis, love, opinion 40 or more
 *  either way) is bold. */
const STRONG = /good friend|best friend|nemesis/i;
export const relIntensity = (r: Row): number => Math.max(0.15, Math.min(1, Math.abs(r.opinion ?? 0) / 100));
export const relStrong = (r: Row): boolean => LOVE.has(r.status) || STRONG.test(r.status) || Math.abs(r.opinion ?? 0) >= 40;

/** D-1103 point 1331 (the designer: "families should be indicated clearly too in the relationship panel of mercs"): family rows come
 *  first under their own "Family" heading, each with a blue kin badge ahead of its blurb naming who the other is ("👪 Father" by "daughter of Bran Holt"), whatever its tone (a brother can
 *  be a rival); the rest under "Others". */
const cap = (w: string): string => w.charAt(0).toUpperCase() + w.slice(1);
function RelRow({ r }: { r: Row }) {
  return (
    <li className={`chr-row chr-rel${relTone(r) ? ` tone-${relTone(r)}` : ''}${relStrong(r) ? ' strong' : ''}${r.family ? ' kin' : ''}`} style={{ '--int': relIntensity(r) } as CSSProperties} data-testid="relation" data-tone={relTone(r) || undefined} data-family={r.family || undefined}>
      <span className="chr-text">{r.family && <span className="chip kin-badge" data-testid="relation-kin" title={`Family: your ${r.kin ?? 'kin'}`}>👪 {cap(r.kin ?? 'kin')}</span>}{r.blurb}</span>
      {r.opinion != null && <span className={`chip op${r.opinion > 0 ? ' up' : r.opinion < 0 ? ' down' : ''}`} title="Opinion: shared both ways, −100 to +100">opinion {sg(r.opinion)}</span>}
      {r.chem != null && <span className="chip" title="Chemistry: the odds an interaction goes well">chemistry {sg(r.chem)}{r.why ? ` · ${r.why}` : ''}</span>}
      {r.last && <span className="note small">last: {r.last}</span>}
    </li>
  );
}

export function Relations({ s, id }: { s: GameState; id: string }) {
  const v = relationsView(s, id), fam = v.rows.filter(r => r.family), rest = v.rows.filter(r => !r.family);
  return (
    <div className="chr-mem" data-testid="merc-relations">
      <h3 className="chr-h">Relations <span className="note small">({v.orientation})</span></h3>
      {fam.length > 0 && <>
        <h4 className="chr-sub kin" data-testid="relations-family">👪 Family</h4>
        <ul className="chr-list">{fam.map(r => <RelRow key={r.id} r={r} />)}</ul>
      </>}
      {fam.length > 0 && rest.length > 0 && <h4 className="chr-sub">Others</h4>}
      {rest.length > 0 && <ul className="chr-list">{rest.map(r => <RelRow key={r.id} r={r} />)}</ul>}
      {!v.rows.length && <p className="note">No ties yet.</p>}
      {v.distant > 0 && <p className="note small">{v.distant} distant colleague{v.distant === 1 ? '' : 's'} (no tie, opinion near 0)</p>}
    </div>
  );
}
