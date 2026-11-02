// E-0041: the fixed sheet template (D-0319's prompt, E-0037 gen2.mjs GRIDW), shared by gen.mjs and the review page.
// Designer, 2026-11-02: keep D-0319's style line ("the previous style instruction is better, revert to it"); the sprites match the splash's quality;
// every hurt pose tears the clothes (SFW), and only that pose (designer: "the damaged clothes is only for the damaged art"); the work pose needn't be mid-action; sprites face right where they have a choice; "kemono (furry)" only for furry units.
export const STYLE = `Style: modern anime cel-shaded illustration with smooth clean digital coloring. Crisp, sharp, clean lineart with controlled line weight. Flat color blocks with hard-edged cel shadows, glossy highlights and a strong rim light on the splash. Vivid saturated colors.`;
export const sheet = ({ who, furry, splash, idle, attack, hurt, cheer, work }) => `Use: one character's art sheet for a Japanese anime mobile gacha game${furry ? ' with kemono (furry) heroes' : ''}: a splash portrait plus six in-battle sprites for a side-view auto-battler.
Subject: ${who}. The same character, identical design, drawn seven times.
Layout: the left third of the image holds the splash; the right two thirds hold the six sprites in a grid of 3 columns and 2 rows, one sprite centered in each cell, with wide empty gaps between cells.
Splash (left third, filling its full height): ${splash}, with bright light streaks and sparks.
Top row, left to right: 1 idle, full body in three-quarter view facing right, ${idle}; 2 walk, mid-stride walking to the right, one leg forward; 3 attack to the right, ${attack}.
Bottom row, left to right: 4 hurt by a blow from the right, ${hurt}, clothes torn and scuffed in this pose only (tasteful, safe for work); 5 celebrate, ${cheer}; 6 at their trade, ${work}.
All six sprites face right, toward the enemy side, unless the pose says otherwise, and share one scale, each standing on its cell's bottom edge, the tallest about 85% of the cell height, every sprite whole inside its own cell.
In every pose except hurt, the clothes are whole and undamaged. Draw every sprite at the same quality, detail and finish as the splash: the same character art at a smaller size, never a simplified or downgraded version.
${STYLE}
Background: plain flat solid magenta (#FF00FF); the image holds only the seven figures, their tools and the splash's effects.`;
