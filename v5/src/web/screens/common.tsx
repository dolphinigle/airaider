// Screen chrome shared by every screen: the title row with its crumb and the Back choice.
import type { ReactNode } from 'react';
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
