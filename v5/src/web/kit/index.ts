// The kit of parts every GUI screen is built from (docs/design/ui-language.md section 3). Pure presentation: each part takes
// engine-made values and listed choices, never computes a rule. The parts are exported here as each UI stage adds them.
import './kit.css';
export { tip, TIP_ATTR, type TipAttrs, type TipLines } from './tip';
export { Chip, Cost, CountUp, Delta, num, signed, useCountUp, type ChipProps, type CostItem, type Size, type Tone } from './chips';
export { Gauge, Pips, Ring, ringTone, type GaugeProps, type GaugeSegment, type GaugeTarget } from './meters';
export { BADGES, BADGE_KINDS, Badge, type BadgeDef, type BadgeKind } from './badges';
export { IconBtn, Stepper, Tabs, Toggle, type BtnKind, type TabItem } from './controls';
