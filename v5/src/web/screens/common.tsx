// Screen chrome shared by every screen: the title row with its crumb and the Back choice.
import type { ReactNode } from 'react';
import type { ScreenProps } from './props';
import type { Choice } from '../../engine/types';
import { byId } from '../look';
import { ChoiceBtn, type Send } from '../ui';

export function ScreenHead({ title, crumb, cs, send, right }: { title: ReactNode; crumb?: ReactNode; cs: Choice[]; send: Send; right?: ReactNode }) {
  const back = byId(cs, 'back');
  return (
    <div className="shead">
      <div className="row">{back && <ChoiceBtn c={back} send={send} kind="small">← {back.label.replace(/^Back to the /, '')}</ChoiceBtn>}<h2>{title}</h2>{crumb && <span className="crumb">{crumb}</span>}</div>
      {right && <div className="row">{right}</div>}
    </div>
  );
}

/** D-0349: show the next step until the Library is built. */
export function LibraryGuide({ s, cs, send }: Pick<ScreenProps, 's' | 'cs' | 'send'>) {
  if (s.base.buildings.Library) return null;
  const build = cs.find(c => c.cmd.t === 'build' && c.cmd.building === 'Library');
  const base = cs.find(c => c.cmd.t === 'open' && c.cmd.screen === 'base');
  return <div className="box"><div className="row spread">
    <span><b>Build the Library next.</b> It opens Prestige and research for more rooms.</span>
    {build ? <ChoiceBtn c={build} send={send} kind="go">Build Library</ChoiceBtn> : base ? <ChoiceBtn c={base} send={send}>Go to base</ChoiceBtn> : null}
  </div></div>;
}
