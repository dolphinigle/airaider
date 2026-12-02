// The stage module (D-1115): see README.md beside this file.
export { Stage, type ActorSpec, type StageBeat, type StageOptions, type RoomSpec, type StageStats } from './stage';
export { StageView, type StageViewProps } from './StageView';
export { QUALITY, type Quality, type QualitySpec } from './quality';
export { ambOf, wxOf, HIT_SOUND, stepSound, type SoundCue, type SoundHook, type SoundName } from './sound';
export { curioSrc, foeSheet, foeArchSheet, foeArchKey, foeSlugOf, hasFoeSheet, mercSheet, mercSheetOf, roomSrc, FOE_MATERIAL } from './assets';
export { elementOf, type Element, type WorkMaterial } from './fx';
export type { AttackSpec, Hit, Outcome, Tier, Weight } from './beat';
export type { SheetRef, Status } from './actor';
export { lightAt, sunAt, weatherLook, W as STAGE_W, H as STAGE_H } from './room';
export { Particles } from './particle-system';
