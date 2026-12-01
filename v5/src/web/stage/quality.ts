// The stage's graphics settings (D-1103 point 195: Low, Medium, High, for integrated graphics; D-1115). One table; the stage reads it
// each frame, so a change applies at once.

export type Quality = 'low' | 'medium' | 'high';

export interface QualitySpec {
  /** the canvas's backing size as a share of its shown size × devicePixelRatio (capped at the room art's own 1824 px width) */
  res: number;
  /** frames a second at most (0: the display's own rate) */
  fps: number;
  /** particle counts: room and sprite emitters (particles.js rate) and the hit effects */
  particles: number;
  /** live hit-effect particles at most */
  maxParts: number;
  /** weather particles (rain streaks, flakes, sand) */
  weather: number;
  /** soft glows: blurred auras and item-glow halos (false: the cheap looks) */
  glow: boolean;
  /** shadows: 'contact' the ellipse only, 'cast' the silhouette too, 'soft' the cast shadow blurred */
  shadows: 'contact' | 'cast' | 'soft';
}

export const QUALITY: Record<Quality, QualitySpec> = {
  low: { res: 0.5, fps: 30, particles: 0.35, maxParts: 250, weather: 0.35, glow: false, shadows: 'contact' },
  medium: { res: 0.75, fps: 60, particles: 0.7, maxParts: 800, weather: 0.7, glow: true, shadows: 'cast' },
  high: { res: 1, fps: 0, particles: 1, maxParts: 2000, weather: 1, glow: true, shadows: 'soft' },
};

/** The player's graphics setting (the quest player's switch; the hold's particles read it too), Medium by default. */
export const GFX = 'airaider.v5.gfx';
export const loadGfx = (): Quality => { try { const v = localStorage.getItem(GFX); return v === 'low' || v === 'high' ? v : 'medium'; } catch { return 'medium'; } };
