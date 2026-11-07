// The Smithy's forge (D-0427; design/forge.md). Plain screen until its mock layout: the engine's forge lines (the picks, who lends
// the skill, the threshold, the Craftsmanship costs, the odds and why it cannot forge, the same text as the CLI) above the listed
// choices. A draft that cannot be forged shows a disabled Forge button with its reason (E-0039: a choice never just vanishes).

import { forgeLines, forgePreview, normDraft } from '../../engine/index';
import { ChoiceBtn, ChoiceList } from '../ui';
import { ScreenHead } from './common';
import type { ScreenProps } from './props';

export function Forge({ s, cs, send }: ScreenProps) {
  const d = normDraft(s, s.roster.draft), p = d && forgePreview(s, d), go = cs.find(c => c.id === 'fgo');
  return (
    <section className="screen" data-screen="forge">
      <ScreenHead title="Forge" crumb="Base ›" cs={cs} send={send} />
      <div className="forgelines">{forgeLines(s).map((l, i) => <p key={i} className={i ? 'note' : undefined}>{l.trim()}</p>)}</div>
      {p && <div className="row"><ChoiceBtn c={go} send={send} kind="go" why={p.why ? `Cannot forge: ${p.why}` : undefined} /></div>}
      <ChoiceList cs={cs} send={send} skip={['back', 'fgo']} />
    </section>
  );
}
