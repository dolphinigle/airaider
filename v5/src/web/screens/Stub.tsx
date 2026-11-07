// Routed placeholder for the screens opened from the base (stage 7, part 2 builds them from docs/ui-mock.html): Job board, Building
// card, Dormitory, Captive Quarters, Roster, Merc card, Unknowns, Needs, Stock, Market, Research. Until then each shows its title and
// every listed choice as a button, so the whole game stays playable in the GUI (text parity, D-0201).
//
// To build one: write screens/<Name>.tsx taking ScreenProps and add it to SCREENS in App.tsx under its ScreenName.

import type { ScreenName } from '../../engine/types';
import { pensLines } from '../../engine/index';
import { ChoiceList } from '../ui';
import { ScreenHead } from './common';
import type { ScreenProps } from './props';

export const STUB_TITLE: Record<ScreenName, string> = {
  board: 'Quest board', base: 'Base', run: 'Quest run', reward: 'Reward', report: 'Base report',
  jobs: 'Job board', building: 'Building card', dorm: 'Dormitory', cells: 'Captive Quarters', roster: 'Roster', merc: 'Merc card',
  unknowns: 'Unknowns', needs: 'Needs', stock: 'Stock', market: 'Market', research: 'Research', prestige: 'Prestige sources', training: 'Training Ground', contracts: 'Contracts Office', weekplan: 'Week plan', forge: 'Forge', pens: 'Pens',
};

export function Stub({ s, cs, send }: ScreenProps) {
  const sc = s.screen, title = STUB_TITLE[sc.name] ?? sc.name;
  const who = sc.name === 'merc' ? [...s.roster.mercs, ...s.roster.thralls].find(m => m.id === sc.id)?.name : sc.id;
  return (
    <section className="screen" data-stub={sc.name}>
      <ScreenHead title={who ? `${title}: ${who}` : title} crumb="Base ›" cs={cs} send={send} />
      <div className="stubnote">This screen is a placeholder: its layout from the UI mock comes next. Its actions work below.</div>
      {sc.name === 'pens' && <div className="box">{pensLines(s).map((l, i) => <p key={i} className="note">{l}</p>)}</div>}
      <ChoiceList cs={cs} send={send} skip={['back']} />
    </section>
  );
}
