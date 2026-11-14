// The kit of parts every GUI screen is built from (docs/design/ui-language.md section 3). Pure presentation: each part takes
// engine-made values and listed choices, never computes a rule. The parts are exported here as each UI stage adds them.
import './kit.css';
export { tip, TIP_ATTR, type TipAttrs, type TipLines } from './tip';
export { Chip, Cost, CountUp, Delta, MoraleArrow, num, signed, useCountUp, type ChipProps, type CostItem, type Size, type Tone } from './chips';
export { Gauge, Pips, Ring, ringTone, type GaugeProps, type GaugeSegment, type GaugeTarget } from './meters';
export { BADGES, BADGE_KINDS, Badge, type BadgeDef, type BadgeKind } from './badges';
export { IconBtn, Stepper, Tabs, Toggle, type BtnKind, type TabItem } from './controls';
export { Dock, Drawer, Modal, Panel, Popover, ScreenHead, portal, useNarrow, useOverlay, type PanelTone } from './frames';
export { Toast, ToastLayer, clearToasts, pushToast, useToasts, TOAST_MERGE_MS, TOAST_MS, type ToastInput, type ToastItem } from './toast';
export { CARD_HINT, PortraitCard, Slot, UnitCardContext, useUnitCard, type UnitCardApi, type BadgeSpec, type PortraitBars, type PortraitSize, type SlotDrop, type SlotState } from './portrait';
export { NodeCard, NodeChip, type ChipState, type NodeState } from './node';
