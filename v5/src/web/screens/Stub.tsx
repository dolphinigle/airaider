// Routed placeholder for the screens opened from the base (stage 7, part 2 builds them from docs/ui-mock.html): Job board, Building
// card, Dormitory, Prison, Roster, Merc card, Unknowns, Needs, Stock, Market, Research. Until then each shows its title and
// every listed choice as a button, so the whole game stays playable in the GUI (text parity, D-0201).
//
// To build one: write screens/<Name>.tsx taking ScreenProps and add it to SCREENS in App.tsx under its ScreenName.

import type { ScreenName } from '../../engine/types';
import { ChoiceList } from '../ui';
import { ScreenHead } from './common';
import type { ScreenProps } from './props';

export const STUB_TITLE: Record<ScreenName, string> = {
  board: 'Quest board', base: 'Base', run: 'Quest run', reward: 'Reward', report: 'Base report',
  jobs: 'Job board', building: 'Building card', dorm: 'Dormitory', cells: 'Prison', roster: 'Roster', merc: 'Merc card',
  unknowns: 'Unknowns', needs: 'Morale', terror: 'Terror', stock: 'Stock', market: 'Market', research: 'Upgrades', prestige: 'Prestige sources', training: 'Training Ground', pit: 'Training Pit', contracts: 'Contracts Office', broker: "Broker's Hall", weekplan: 'Week plan', pens: 'Pens', inventory: 'Inventory', relics: 'Relics', chronicle: 'Chronicle', factions: 'Factions', map: 'World map',
  paper: "The week's paper", conditions: 'Conditions', calendar: 'Calendar',
};

export function Stub({ s, cs, send }: ScreenProps) {
  const sc = s.screen, title = STUB_TITLE[sc.name] ?? sc.name;
  const who = sc.name === 'merc' ? [...s.roster.mercs, ...s.roster.thralls].find(m => m.id === sc.id)?.name : sc.id;
  return (
    <section className="screen" data-stub={sc.name}>
      <ScreenHead title={who ? `${title}: ${who}` : title} crumb="Base ›" cs={cs} send={send} />
      <div className="stubnote">This screen is a placeholder: its layout from the UI mock comes next. Its actions work below.</div>
      <ChoiceList cs={cs} send={send} skip={['back']} />
    </section>
  );
}
