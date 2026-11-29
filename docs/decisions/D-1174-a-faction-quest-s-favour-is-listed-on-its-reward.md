---
id: D-1174
title: A faction quest's favour is listed on its reward
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-29
decided-by: claude        # D-1103 point 688 (the designer's report)
supersedes: []
amends: [D-1124]
superseded-by:
evidence: []
sources: []
---

**A faction quest's free favour now shows wherever its reward shows.** It is a 🤝 chip per faction, green, or red for a conflict's other side:
- on the board card's reward row and in the squad panel, beside the gold and the drops;
- on the reward screen once the win pays it;
- in the text UI's reward screen, as a "Favour:" line.

It is paid as before, on a win only (D-1124); a threat card pays none.

The designer did a faction quest and saw no favour on the reward. The engine paid it, but it showed only as a week-report line and in small type at the card's foot.

Where: `web/screens/Board.tsx` (`FavourChips`), `web/screens/Reward.tsx`, `cli/screens/quest.ts` (the reward line); test `faction-deals.test.ts`.
