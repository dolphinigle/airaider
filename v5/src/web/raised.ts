// FT-057 (D-1190; the designer, D-1103 point 779: "construction should be animated ... construct then celebrate with sound"): the
// buildings the player's last commands built or raised a tier, waiting for the Base grid to play their animation on their tile. The
// App notes every step it applies (state before and after, so a build from any screen, a buy-and-build or a Research tier buy all
// count); a tile takes its flag once when it shows, so a build made on Research plays the next time the grid shows that tile.
// Cosmetic only: no game state is read past the tiers or changed.

export type Raised = { kind: 'built' | 'tier'; tier: number };
type Base = { base: { buildings: Readonly<Record<string, { tier: number }>> } };

const waiting = new Map<string, Raised>();

/** Note what one step built or raised (a building new in `after`, or at a higher tier than in `before`). */
export function noteRaised(before: Base | null | undefined, after: Base): void {
  if (!before) return;
  for (const [name, b] of Object.entries(after.base.buildings)) {
    const was = before.base.buildings[name];
    if (!was) waiting.set(name, { kind: 'built', tier: b.tier });
    else if (b.tier > was.tier) waiting.set(name, { kind: waiting.get(name)?.kind === 'built' ? 'built' : 'tier', tier: b.tier }); // built and raised before the grid showed: one build
  }
}

/** The building's waiting animation, cleared as it is taken (it plays once). */
export function takeRaised(name: string): Raised | undefined {
  const r = waiting.get(name);
  waiting.delete(name);
  return r;
}

/** Forget every waiting animation (a new game or a loaded save). */
export function clearRaised(): void { waiting.clear(); }
