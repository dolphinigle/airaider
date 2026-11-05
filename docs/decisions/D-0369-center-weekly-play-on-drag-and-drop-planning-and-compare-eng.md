---
id: D-0369
title: Center weekly play on drag-and-drop planning and compare engine-led AI-written situations
status: superseded
date: 2026-11-05
decided-by: designer
supersedes: []
superseded-by: D-0370
evidence: []
sources: []
---

## Context

Designer, verbatim:

> we want the event to be engine-led ai-written as usual. should ahve a UI for easily dragging/moving around mercs around the base for jobs, including for the quest -- this should be the KEY UI that player spend most of theirs is. start with a mock for the UI design. agree with the forecast, should be part of the UI. pls experiment with both a "request board" and "event", and another that just do event which can include request board. pls conceptualize how these request board plays into game, i.e., do they replace quests? do they provide the asme / more reward from regular jobs? most importantly though need a "sink" for the reward -- probably gold? -- this is balancer job. pls record the key balancer job i.e: making sure player has clear goal, and making sure player WANTS gold / something (same in say "probably stolen" game where gold is very valuable?). again dont do things yet propose firstr

## Decision

Weekly situations are engine-led and AI-written, following the game's existing split: engine owns mechanics and AI supplies flavor. The main desktop planning UI should make it easy to move mercs between base jobs and the quest by dragging, with forecast integrated into that primary screen. This is the main place the player spends planning time, not a minor panel beside a quest picker.

First propose the design; do not implement or create the mock yet. The subsequent first artifact should be a UI mock comparing (A) separate request board and weekly event and (B) a unified weekly event that can contain requests. Compare their gameplay role, including quest coexistence/replacement and reward value versus ordinary jobs.

Record the balancer's key jobs: keep a clear desirable goal in front of the player, and make rewards valuable because there are things the player wants to buy or obtain. Gold is a candidate central reward, not a settled mandate or proof of another game's economy. Reward sources and sinks must be considered together.

## Consequences

D-0368 is the mutable proposal and must incorporate these requirements. Mock experiments, event mechanics, pricing, prompts and game code wait for the designer's read. No new currency or particular sink is accepted here. Keep the existing ladder → fast balance → playtest work in flight, with UI/event discussion first. Opening story, broad achievements and contextual hints remain deferred as previously recorded.
