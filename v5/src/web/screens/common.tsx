// Screen chrome shared by every screen: the title row (the kit's ScreenHead: ← Back, the title, the right slot; a `crumb` shows
// nothing, ui-language.md section 3), the Library guide and the week's event banner.
import type { ScreenProps } from './props';
import { eventBanner } from '../../engine/index';
import { ChoiceBtn } from '../ui';
export { ScreenHead } from '../kit/frames';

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

/** D-0406: the week's events at the start of the week: tag, title, flavour, the plain-number effect lines and the answer line. */
export function EventBannerBox({ s }: { s: ScreenProps['s'] }) {
  const banner = eventBanner(s);
  if (!banner.length) return null;
  return (
    <div className="evbanner">
      {banner.map(b => (
        <div key={b.id} className={`box evt ${b.tag === 'GOOD' ? 'good' : 'bad'}`}>
          <div className="row"><span className={`evtag ${b.tag === 'GOOD' ? 'good' : 'bad'}`}>{b.tag === 'GOOD' ? 'Good news' : 'Bad news'}</span><h3>{b.title}</h3></div>
          <p className="note">{b.flavor}</p>
          {b.effects.map((x, i) => <p key={i}>{x}</p>)}
          {b.answer.map((x, i) => <p key={i} className="note">{x}</p>)}
        </div>
      ))}
    </div>
  );
}
