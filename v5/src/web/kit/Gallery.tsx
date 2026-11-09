// The kit gallery (open the GUI with #kit): every part in every state, on the light page and on a dark surface (.on-dark), at any
// width. Sample numbers come from the SAMPLE constant below, never from P or a game: this page shows looks, not rules.

import { useState, type ReactNode } from 'react';
import type { Choice } from '../../engine/types';
import { ChoiceBtn, Face, HpBar } from '../ui';
import { tip } from './tip';
import { Chip, Cost, Delta, type CostItem } from './chips';
import { Gauge, Pips, Ring } from './meters';
import { BADGE_KINDS, Badge } from './badges';
import { IconBtn, Stepper, Tabs, Toggle } from './controls';
import './kit.css';

const cost = (kind: CostItem['kind'], icons: string[], need: number, have: number, name: string): CostItem => {
  const short = need > have;
  return { kind, icons, need, have, short, tip: [name, short ? `have ${have} · short ${Math.round((need - have) * 10) / 10}` : `have ${have} · need ${need}`] };
};

/** The gallery's sample numbers (made up for the looks; never read from P or a save). */
export const SAMPLE = {
  gold: 120, wood: 12, prestigeFree: 2, out: 17.8, outDelta: 3.5, foodDelta: -1.3, prestigeOut: 4.9, served: 3.3,
  costOk: [cost('goods', ['🪵'], 2, 12, 'Wood'), cost('gold', ['🪙'], 25, 120, 'Gold')],
  costShort: [cost('gold', ['🪙'], 250, 120, 'Gold'), cost('prestige', ['◆'], 6, 2, 'Prestige'), cost('goods', ['🪵', '🪨', '🧱'], 16.4, 30, 'Build materials'), cost('seed', ['🌾'], 3, 0, 'Grain (the seed)')],
  delta: { from: 889, to: 904 }, deltaDown: { from: 12, to: 9.5 }, deltaSame: { from: 40, to: 40 },
  morale: { value: 25, max: 40, need: 30, ghost: 28 }, moraleDown: { value: 31, max: 40, need: 30, ghost: 27 },
  prestige: { inUse: 6, free: 9, max: 20, rung: 20, projected: 17 },
  hp: { now: 34, max: 50 }, foe: { now: 12, max: 40 }, xp: { now: 7, max: 10 }, stock: { now: 8, target: 20, after: 5 },
  rings: [86, 55, 22, 100, 0],
  pips: [{ n: 2, max: 4 }, { n: 0, max: 3 }, { n: 3, max: 3 }, { n: 9, max: 12 }, { n: 3, max: 12 }],
  badges: { hurt: 2, hungry: 1, thirsty: 2, count: 3 } as Partial<Record<string, number>>,
  stepper: 20, tabs: { goods: 12, rations: 0, relics: 3 },
  face: 'Brenna Ash',
} as const;

const demo = (id: string, label: string): Choice => ({ id, label, cmd: { t: 'back' } });

function Sec({ title, children }: { title: string; children: (dark: boolean) => ReactNode }) {
  return (
    <section className="k-gal-sec">
      <h2>{title}</h2>
      <div className="k-gal-pair">
        <div className="k-gal-surf">{children(false)}</div>
        <div className="k-gal-surf on-dark">{children(true)}</div>
      </div>
    </section>
  );
}
const Row = ({ cap, children }: { cap: string; children: ReactNode }) => <div className="k-gal-row"><span className="k-gal-cap">{cap}</span><div className="k-gal-items">{children}</div></div>;

export function Gallery() {
  const [sent, setSent] = useState('');
  const send = (c: Choice) => setSent(c.label);
  const [bump, setBump] = useState(0); // the count-up and gauge-transition demo: +15 a press
  const [tab, setTab] = useState('goods');
  const [on, setOn] = useState(true);
  const [step, setStep] = useState<number>(SAMPLE.stepper);
  const m = SAMPLE.morale, pr = SAMPLE.prestige;
  return (
    <div className="k-gal" data-testid="kit-gallery">
      <header className="k-gal-head">
        <h1>Kit</h1>
        <button type="button" className="btn small" onClick={() => setBump(b => b + 15)}>Bump +15</button>
        <span className="k-gal-cap" data-testid="gal-sent">{sent && `sent: ${sent}`}</span>
      </header>
      <div className="k-gal-grid">
        <Sec title="Chip">{() => <>
          <Row cap="resource"><Chip icon="🪙" n={SAMPLE.gold} tip={['Gold', 'the treasury']} /><Chip icon="🪵" n={SAMPLE.wood} tip={['Wood']} /><Chip icon="◆" n={SAMPLE.prestigeFree} tone="prestige" tip={['Prestige free']} /></Row>
          <Row cap="delta"><Chip icon="🪵" n={SAMPLE.out} delta={SAMPLE.outDelta} tip={['Wood this week']} /><Chip icon="🍞" n={4} delta={SAMPLE.foodDelta} tip={['Bread']} /></Row>
          <Row cap="tones"><Chip icon="🙂" n={31} tone="morale" tip={['Morale']} /><Chip icon="⛓" n={14} tone="terror" tip={['Terror']} /><Chip icon="✔" n={3} tone="ok" tip={['Served']} /><Chip icon="⚠" n={1} tone="warn" tip={['Warn']} /></Row>
          <Row cap="short"><Chip icon="🪵" n={2} short tip={['Wood', 'have 2 · short 4']} /><Chip icon="🍲" n={SAMPLE.served} text="served" tone="ok" tip={['Meals served']} /></Row>
          <Row cap="sizes"><Chip size="sm" icon="🪙" n={SAMPLE.gold} tip={['Gold']} /><Chip size="md" icon="🪙" n={SAMPLE.gold} tip={['Gold']} /><Chip size="lg" icon="◆" n={SAMPLE.prestigeOut} tone="prestige" tip={['Prestige this week']} /></Row>
          <Row cap="click"><Chip icon="📦" n={7} onClick={() => setSent('chip')} tip={['Goods', 'open the goods']} /></Row>
        </>}</Sec>

        <Sec title="Cost">{() => <>
          <Row cap="paid"><Cost items={SAMPLE.costOk} /></Row>
          <Row cap="short"><Cost items={SAMPLE.costShort} /></Row>
          <Row cap="small"><Cost size="sm" items={SAMPLE.costOk} /></Row>
        </>}</Sec>

        <Sec title="Delta">{() => <>
          <Row cap="up"><Delta from={SAMPLE.delta.from} to={SAMPLE.delta.to + bump} unit="◆" /></Row>
          <Row cap="down"><Delta from={SAMPLE.deltaDown.from} to={SAMPLE.deltaDown.to} unit="🍞" /></Row>
          <Row cap="same"><Delta from={SAMPLE.deltaSame.from} to={SAMPLE.deltaSame.to} /></Row>
        </>}</Sec>

        <Sec title="Gauge">{() => <>
          <Row cap="empty"><Gauge value={0} max={10} tone="xp" label="0/10" tip={['XP', '0 of 10']} /></Row>
          <Row cap="filled"><Gauge value={SAMPLE.xp.now + (bump ? 2 : 0)} max={SAMPLE.xp.max} tone="xp" label={`${Math.min(10, SAMPLE.xp.now + (bump ? 2 : 0))}/${SAMPLE.xp.max}`} tip={['XP']} /></Row>
          <Row cap="target + ghost"><Gauge value={m.value} max={m.max} target={m.need} ghost={m.ghost} tone="morale" label={`🙂 ${m.value} → ${m.ghost}`} tip={['Morale', `now ${m.value}, after this week ${m.ghost}`, `the next level needs ${m.need}`]} /></Row>
          <Row cap="ghost lower"><Gauge value={SAMPLE.moraleDown.value} max={SAMPLE.moraleDown.max} target={SAMPLE.moraleDown.need} ghost={SAMPLE.moraleDown.ghost} tone="morale" label={`${SAMPLE.moraleDown.value} → ${SAMPLE.moraleDown.ghost}`} tip={['Morale falls']} /></Row>
          <Row cap="segments + flag"><Gauge value={pr.inUse + pr.free} max={pr.max} segments={[{ n: pr.inUse, hatch: true }, { n: pr.free }]} ghost={pr.projected} target={{ at: pr.rung, icon: '🎁' }} tone="prestige" size="lg" label={`◆ ${pr.free}`} tip={['Prestige', `in use ${pr.inUse}, free ${pr.free}`, `projected ${pr.projected}`]} /></Row>
          <Row cap="hp, foe, sizes"><Gauge value={SAMPLE.hp.now} max={SAMPLE.hp.max} tone="hp" size="sm" tip={['HP']} /><Gauge value={SAMPLE.foe.now} max={SAMPLE.foe.max} tone="hpFoe" size="sm" tip={['Foe HP']} /></Row>
          <Row cap="stock vs target"><Gauge value={SAMPLE.stock.now} max={SAMPLE.stock.target} ghost={SAMPLE.stock.after} target={SAMPLE.stock.target} tone="gold" label={`🍞 ${SAMPLE.stock.now}`} tip={['Bread', `after this week ${SAMPLE.stock.after}`]} /></Row>
        </>}</Sec>

        <Sec title="Ring">{() => <>
          <Row cap="auto bands">{SAMPLE.rings.map(p => <Ring key={p} pct={p} tip={['Win chance', `${p}%`]} />)}</Row>
          <Row cap="sizes"><Ring pct={SAMPLE.rings[0]} size="sm" /><Ring pct={SAMPLE.rings[1]} size="md" label="check" /><Ring pct={SAMPLE.rings[0]} size="lg" label="win" /></Row>
        </>}</Sec>

        <Sec title="Pips">{() => <>
          <Row cap="counts">{SAMPLE.pips.map((p, i) => <Pips key={i} n={p.n} max={p.max} tone={i === 2 ? 'ok' : 'plain'} />)}</Row>
          <Row cap="icon, tone"><Pips n={2} max={3} icon="🛏" /><Pips n={2} max={3} tone="bad" tip={['Leave danger', '2 of 3 short weeks']} /><Pips n={2} max={4} tone="gold" tip={['Step 2 of 4']} /></Row>
        </>}</Sec>

        <Sec title="Badge">{() => <>
          <Row cap="kinds">{BADGE_KINDS.map(k => <Badge key={k} kind={k} n={SAMPLE.badges[k]} />)}</Row>
          <Row cap="on a face"><span className="k-gal-host"><Face name={SAMPLE.face} big /><span className="k-corner"><Badge kind="level" /><Badge kind="hurt" n={1} /></span></span>
            <span className="k-gal-host"><Face name="Odo Vane" away big /><span className="k-corner"><Badge kind="away" /></span></span></Row>
        </>}</Sec>

        <Sec title="IconBtn">{dark => <>
          <Row cap="kinds"><IconBtn icon="⚙" tip={['Settings']} onClick={() => setSent('settings')} kind={dark ? 'on-dark' : 'plain'} />
            <IconBtn icon="📜" tip={['Log']} badge={SAMPLE.badges.count} onClick={() => setSent('log')} />
            <IconBtn icon="▸" tip={['Send']} kind="go" c={demo('k1', 'Send the squad')} send={send} />
            <IconBtn icon="×" tip={['Let go']} kind="danger" c={demo('k2', 'Let go')} send={send} /></Row>
          <Row cap="sizes, off"><IconBtn icon="⋯" size="sm" tip={['Menu']} onClick={() => setSent('menu')} /><IconBtn icon="🔨" size="lg" tip={['Build']} onClick={() => setSent('build')} />
            <IconBtn icon="🔨" tip={['Build']} why="Not enough wood" send={send} /></Row>
        </>}</Sec>

        <Sec title="Stepper and Toggle">{() => <>
          <Row cap="stepper"><Stepper value={step} unit="🍞" send={c => setStep(v => v + (c.id === 'k+' ? 5 : -5))} minusC={step > 0 ? demo('k-', 'Lower the target') : undefined} plusC={demo('k+', 'Raise the target')} onEdit={setStep} /></Row>
          <Row cap="ends off"><Stepper value={0} send={send} plusC={demo('k+', 'Raise')} why="At the floor" /><Stepper value="max" send={send} why="No more" /></Row>
          <Row cap="toggle"><Toggle on={on} icon="🍞" tip={['Bread', on ? 'made' : 'not made']} c={demo('kt', 'Toggle bread')} send={() => setOn(v => !v)} />
            <Toggle on={!on} icon="🧀" tip={['Cheese']} c={demo('kt2', 'Toggle cheese')} send={() => setOn(v => !v)} /><Toggle on={false} icon="🍷" tip={['Wine']} why="No Winery" send={send} /></Row>
        </>}</Sec>

        <Sec title="Tabs">{() => <>
          <Row cap="icon + label"><Tabs value={tab} onChange={setTab} items={[{ key: 'goods', icon: '📦', label: 'Goods', count: SAMPLE.tabs.goods }, { key: 'rations', icon: '🍞', label: 'Rations', count: SAMPLE.tabs.rations }, { key: 'relics', icon: '🏺', label: 'Relics', count: SAMPLE.tabs.relics }]} /></Row>
          <Row cap="labels only"><Tabs value={tab} onChange={setTab} items={[{ key: 'goods', label: 'Goods' }, { key: 'rations', label: 'Rations' }, { key: 'relics', label: 'Relics' }]} /></Row>
        </>}</Sec>

        <Sec title="Shared (ui.tsx)">{() => <>
          <Row cap="face"><span data-testid="gal-face"><Face name={SAMPLE.face} big /></span><Face name="Odo Vane" away big /></Row>
          <Row cap="hp bar"><span className="k-gal-hp"><HpBar hp={SAMPLE.hp.now} max={SAMPLE.hp.max} /></span><span className="k-gal-hp"><HpBar hp={SAMPLE.foe.now} max={SAMPLE.foe.max} foe /></span></Row>
          <Row cap="choice"><ChoiceBtn c={demo('kb', 'Build the Farm: 🪵 2, 🪙 25')} send={send} kind="small">Build</ChoiceBtn>
            <span data-testid="gal-choice-off"><ChoiceBtn c={undefined} send={send} kind="small" why="Not enough wood: have 2, short 4">Build</ChoiceBtn></span>
            <ChoiceBtn c={demo('kg', 'Send the squad')} send={send} kind="small go">Send ▸</ChoiceBtn><ChoiceBtn c={demo('kd', 'Let go Odo Vane')} send={send} kind="small danger">Let go</ChoiceBtn></Row>
          <Row cap="tip"><span className="k-gal-tipdemo" tabIndex={0} {...tip(['Prestige ◆ free', 'held 15 − in use 6', 'Free Prestige keeps buildings at full speed.'])}>hover me</span></Row>
        </>}</Sec>
      </div>
    </div>
  );
}
