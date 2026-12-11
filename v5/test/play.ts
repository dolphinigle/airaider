// D-1103 point 1423 (the designer: "can you remove playthrough tests", "dont run it every time"): a test that plays a game through (the
// auto-player over weeks) runs only with PLAYTHROUGH=1 (`PLAYTHROUGH=1 npx vitest run`), as the WP golden runs only with GOLDEN=1; the
// whole play-through files are left out in vitest.config.ts.
import { describe, it } from 'vitest';

export const PLAY = !!process.env.PLAYTHROUGH;
export const playIt = PLAY ? it : it.skip;
export const playDescribe = PLAY ? describe : describe.skip;
