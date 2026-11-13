// The kit gallery (open the GUI with #kit): every part in every state, on the light page and on a dark surface (.on-dark), at any
// width. Sample numbers come from the SAMPLE constant below, never from P or a game: this page shows looks, not rules.

import { useRef, useState, type ReactNode } from 'react';
import type { Choice, Merc } from '../../engine/types';
import { ChoiceBtn, Face, HpBar } from '../ui';
import { tip } from './tip';
import { Chip, Cost, Delta, MoraleArrow, type CostItem } from './chips';
import { Gauge, Pips, Ring } from './meters';
import { BADGE_KINDS, Badge } from './badges';
import { IconBtn, Stepper, Tabs, Toggle } from './controls';
import { Dock, Drawer, Modal, Panel, Popover, ScreenHead } from './frames';
import { ToastLayer, pushToast } from './toast';
import { PortraitCard, Slot } from './portrait';
import { NodeCard, NodeChip } from './node';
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

/** A made-up unit for the portrait looks: a name, a race and gender and one skill (the face art's key), a level. Never a real save. */
const unit = (id: string, name: string, race: string, gender: string, skill: string, star: number, level: number, thrall = false): Merc => ({
  id, name, thrall, level, xp: 0, hp: 30, attrs: {}, skills: { [skill]: { star, level, xp: 0 } }, battle: [], plainHit: '',
  traits: [{ kind: 'race', name: race }, { kind: 'gender', name: gender }], injuries: [], morale: 20, needs: {}, moraleLevel: level, wants: [], roomAsk: [], equipAsk: [],
  backstory: '', joined: 1, ticket: null, dropLevel: 1,
}) as unknown as Merc;

/** The frames' sample units and numbers (made up, as SAMPLE). */
export const UNITS = {
  brenna: unit('g1', 'Brenna Ash', 'human', 'woman', 'Doctor', 3, 7),
  odo: unit('g2', 'Odo Vane', 'orc', 'man', 'Two-handed', 4.5, 12),
  sel: unit('g3', 'Sel Marrow', 'elf', 'woman', 'Holy Magic', 5, 18),
  pim: unit('g4', 'Pim Hollow', 'catfolk', 'woman', 'Cooking', 1, 2),
  kar: unit('g5', 'Kar Dunmere', 'dragonkin', 'man', 'Smithing', 2, 4, true),
  bars: { hp: { hp: 34, max: 50 }, xp: { xp: 7, need: 10 }, morale: { morale: 25, need: 30, projected: 28 }, terror: { morale: 14, need: 12, projected: 11 } },
  nodes: { art: 'img/buildings/farm-t1.jpg', artShort: 'img/buildings/library-t2.jpg' },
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
  const m = SAMPLE.morale, pr = SAMPLE.prestige, U = UNITS;
  const [drawer, setDrawer] = useState(false);
  const [modal, setModal] = useState(false);
  const [pop, setPop] = useState(false);
  const [sel, setSel] = useState(false);
  const popAt = useRef<HTMLButtonElement>(null);
  const toasts = (k: 'one' | 'three' | 'level' | 'loss') => {
    if (k === 'one') pushToast({ icon: '🪙', n: 12, text: 'Gold', kind: 'gold' });
    else if (k === 'three') for (let i = 0; i < 3; i++) pushToast({ icon: '🪙', n: 12, text: 'Gold', kind: 'gold' });
    else if (k === 'level') pushToast({ icon: '⤒', text: 'Level up!', tone: 'gold' });
    else pushToast({ icon: '🍞', n: -1, text: 'Bread' });
  };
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
          <Row cap="Morale now → after (D-0542)"><Chip size="sm" icon="🙂" tone="morale" n={<MoraleArrow now={4.2} after={5.1} />} tip={['Morale rises']} /><Chip size="sm" icon="🙂" tone="morale" n={<MoraleArrow now={6} after={4.8} />} tip={['Morale falls']} /><Chip size="sm" icon="⛓" tone="terror" n={<MoraleArrow now={3} after={3.04} />} tip={['Terror holds']} /></Row>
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

        <Sec title="Panel">{() => <>
          <Panel title="Workers" icon="🧰" right={<Chip icon="🪵" n={SAMPLE.out} tip={['Wood this week']} />}><span className="k-gal-cap">a card with its header</span></Panel>
          <Panel tone="warn" title="Short" icon="⚠"><span className="k-gal-cap">warn</span></Panel>
          <Panel tone="dark" title="Dark" icon="◆"><Gauge value={pr.free} max={pr.max} tone="prestige" size="sm" tip={['Prestige free']} /></Panel>
          <Panel><span className="k-gal-cap">no header</span></Panel>
        </>}</Sec>

        <Sec title="ScreenHead">{() => <>
          <ScreenHead title="Roster" icon="👥" crumb="Base › Roster · 9 mercs" back={demo('back', 'Back to the base')} send={send} right={<IconBtn icon="📜" tip={['Log']} onClick={() => setSent('log')} />} />
          <ScreenHead title="Market" send={send} />
        </>}</Sec>

        <section className="k-gal-sec" data-testid="gal-overlays">
          <h2>Drawer, Modal, Popover</h2>
          <div className="k-gal-items">
            <button type="button" className="btn small" data-testid="gal-open-drawer" onClick={() => setDrawer(true)}>Open drawer</button>
            <button type="button" className="btn small" data-testid="gal-open-modal" onClick={() => setModal(true)}>Open modal</button>
            <button type="button" ref={popAt} className="btn small" data-testid="gal-open-pop" onClick={() => setPop(v => !v)}>Open popover</button>
          </div>
          <Drawer open={drawer} onClose={() => setDrawer(false)} title="Brenna Ash" icon="👤" testid="gal-drawer">
            <PortraitCard m={U.brenna} size="lg" bars={U.bars} keyNumber={<Chip icon="⚔" n={41} size="lg" tip={['Power']} />} badges={[{ kind: 'level' }]} />
            <Panel title="Skills" icon="✦"><Gauge value={SAMPLE.xp.now} max={SAMPLE.xp.max} tone="xp" label={`${SAMPLE.xp.now}/${SAMPLE.xp.max}`} tip={['XP']} /></Panel>
            <ChoiceBtn c={demo('kd2', 'Let go Brenna Ash')} send={send} kind="small danger">Let go</ChoiceBtn>
          </Drawer>
          <Modal open={modal} onClose={() => setModal(false)} title="Icon key" testid="gal-modal">
            <div className="k-gal-items">{BADGE_KINDS.map(k => <Badge key={k} kind={k} n={SAMPLE.badges[k]} />)}</div>
            <button type="button" className="btn small">A second stop for Tab</button>
          </Modal>
          <Popover anchor={popAt} open={pop} onClose={() => setPop(false)} title="Assign" testid="gal-pop">
            {[U.brenna, U.odo, U.pim].map(u => <button key={u.id} type="button" className="k-gal-pick" onClick={() => { setSent(`assign ${u.name}`); setPop(false); }}>
              <PortraitCard m={u} size="xs" /><span>{u.name}</span><Chip size="sm" icon="⚒️" n={u.level * 1.5} tip={['Work']} /></button>)}
          </Popover>
        </section>

        <section className="k-gal-sec" data-testid="gal-dock">
          <h2>Dock and Toast</h2>
          <div className="k-gal-items">
            <button type="button" className="btn small" data-testid="gal-toast-one" onClick={() => toasts('one')}>+12 🪙</button>
            <button type="button" className="btn small" data-testid="gal-toast-three" onClick={() => toasts('three')}>+12 🪙 ×3 at once</button>
            <button type="button" className="btn small" data-testid="gal-toast-level" onClick={() => toasts('level')}>Level up</button>
            <button type="button" className="btn small" data-testid="gal-toast-loss" onClick={() => toasts('loss')}>−1 🍞</button>
          </div>
          <div className="k-gal-dockbox">
            <p className="k-gal-cap">The dock sticks to the bottom of what scrolls; the content above it never hides under it.</p>
            {Array.from({ length: 4 }, (_, i) => <p key={i} className="k-gal-cap">Row {i + 1}</p>)}
            <Dock testid="gal-dock-bar">
              <Chip icon="🍞" n={-1.3} short tip={['Bread short']} /><Chip icon="◆" n={889} tone="prestige" tip={['Prestige']} /><Delta from={889} to={904} />
              <span className="k-gal-grow" /><ChoiceBtn c={demo('end', 'End week')} send={send} kind="go">End week</ChoiceBtn>
            </Dock>
          </div>
        </section>

        <Sec title="PortraitCard">{() => <>
          <Row cap="xs, sm, md, lg"><PortraitCard m={U.pim} size="xs" badges={[{ kind: 'idle' }]} bars={{ hp: U.bars.hp }} />
            <PortraitCard m={U.brenna} size="sm" badges={[{ kind: 'level' }, { kind: 'hurt', n: 1 }]} bars={{ hp: U.bars.hp, morale: U.bars.morale }} keyNumber={<Chip size="sm" icon="⚔" n={41} tip={['Power']} />} />
            <PortraitCard m={U.odo} size="md" badges={[{ kind: 'hungry', n: 2 }, { kind: 'hurt', n: 2 }, { kind: 'warn' }]} bars={{ hp: U.bars.hp, xp: U.bars.xp, morale: U.bars.morale }} keyNumber={<Chip icon="⚔" n={88} tip={['Power']} />} stars />
            <PortraitCard m={U.sel} size="lg" bars={{ hp: U.bars.hp, xp: U.bars.xp, morale: U.bars.morale }} keyNumber={<Chip size="lg" icon="⚔" n={140} tip={['Power']} />} stars /></Row>
          <Row cap="away, selected, thrall, toggle"><PortraitCard m={U.odo} dim badges={[{ kind: 'away' }]} />
            <PortraitCard m={U.brenna} selected={sel} onClick={() => setSel(v => !v)} />
            <PortraitCard m={U.kar} badges={[{ kind: 'thrall' }]} bars={{ terror: U.bars.terror }} />
            <PortraitCard m={U.pim} name="Pim" c={demo('open-pim', 'Open Pim Hollow')} send={send} /></Row>
        </>}</Sec>

        <Sec title="Slot">{() => <>
          <Row cap="empty, filled, locked, ghost"><Slot state="empty" label="Empty slot" onClick={() => setSent('slot')} />
            <Slot state="filled" unit="g1" label="Brenna Ash"><PortraitCard m={U.brenna} name={false} /></Slot>
            <Slot state="locked" tip={['Locked', 'Research Job slots']} />
            <Slot state="ghost" icon="🔧" tip={['Wants a Tool relic']} /></Row>
          <Row cap="drag: lit, over, dim, held"><Slot state="empty" lit label="A legal drop" drop={{ building: 'Farm', job: 0 }} onClick={() => setSent('drop')} />
            <Slot state="empty" lit over label="Under the pointer" drop={{ building: 'Farm', job: 0 }} />
            <Slot state="filled" dim unit="g3" drop={{ building: 'Library', job: 0, unit: 'g3' }} label="Refused"><PortraitCard m={U.sel} name={false} /></Slot>
            <Slot state="filled" held unit="g2" drop="bench" label="Picked up"><PortraitCard m={U.odo} name={false} /></Slot></Row>
          <Row cap="xs, md"><Slot state="empty" size="xs" label="Empty" onClick={() => setSent('slot')} /><Slot state="ghost" size="md" icon="🛏" tip={['A room']} /></Row>
        </>}</Sec>

        <Sec title="NodeCard">{() => <>
          <Row cap="ready, short, locked, owned, current">
            <NodeCard art={U.nodes.art} title="Farm" effect={<Chip size="sm" icon="🌾" n={12} delta={3} tip={['Grain this week']} />} cost={SAMPLE.costOk} state="ready" c={demo('build-farm', 'Build the Farm')} send={send} />
            <NodeCard art={U.nodes.artShort} title="Library" effect={<Chip size="sm" icon="◆" n={4.9} tone="prestige" tip={['Prestige']} />} cost={SAMPLE.costShort.slice(0, 2)} state="short" send={send} why="Not enough gold" />
            <NodeCard icon="📚" title="Scribes" effect={<Chip size="sm" icon="◆" n={2} tone="prestige" tip={['Prestige']} />} cost={SAMPLE.costOk} state="locked" why="Needs the Library" size="sm" />
            <NodeCard icon="🍲" title="Mess Hall" effect={<Chip size="sm" icon="🍲" n={3.3} text="served" tone="ok" tip={['Meals served']} />} state="owned" size="sm" />
            <NodeCard icon="🎓" title="Drills" effect={<Chip size="sm" icon="✦" n={1.5} tone="xp" tip={['XP a week']} />} state="current" badge={{ kind: 'new' }} size="sm" onClick={() => setSent('drills')} />
          </Row>
        </>}</Sec>

        <Sec title="NodeChip">{() => <>
          <Row cap="done, current, ahead, locked"><NodeChip icon="⚔" state="done" tip={['Fight', 'won']} /><NodeChip icon="🌿" state="current" tip={['Check', 'here']} />
            <NodeChip icon="⚔" state="ahead" corner="🎁" tip={['Fight', 'drops an Unknown']} /><NodeChip icon="☠" state="locked" tip={['Boss']} /></Row>
          <Row cap="odds, small"><NodeChip icon="⚔" pct={86} tip={['Fight', '86%']} /><NodeChip icon="🌿" pct={55} tip={['Check', '55%']} /><NodeChip icon="☠" pct={22} corner="🎁" tip={['Boss', '22%']} />
            <NodeChip icon="⚔" size="sm" state="done" tip={['Fight']} /><NodeChip icon="🌿" size="sm" tip={['Check']} /></Row>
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
      <ToastLayer />
    </div>
  );
}
