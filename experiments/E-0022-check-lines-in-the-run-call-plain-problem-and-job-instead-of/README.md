---
id: E-0022
title: "Check lines in the run call: plain problem and job instead of riddles"
date: 2026-10-25
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does asking for "what is in the way, then Someone has to and the job" (with a shape sample from a skill the quest doesn't check) make check lines readable at one read?
verdict: Yes. 11 of 11 new check lines name the obstacle and the job plainly; before, lines were ornate images with the job left to guess. Mild repeat of "blocks" (6 of 11).
decisions: []
commit:
---

## Question

The designer, 2026-10-25: "the ai writer for the skill checks are kinda bad too, writing in riddles, fix that?" The run prompt asked for "what stands in the way" only, and told the model to weave the quest's two keyword atoms into the whole run, so check lines came out as ornate images with no job stated.

## Setup

`v4/src/ai/prompts/run.ts`, `gpt-6-luna`. Changes (principle: a challenge says the problem and the job, so a player gets it in one read):
- One shape sample line (line, pass, fail) from a skill the quest doesn't check (Athletics, Thievery or Lore), so the model can't copy it.
- `line: what is in the way, then "Someone has to" and the job, an <Skill> job.` `pass: {m} does the job.` A challenge line is two short sentences; other fields one short sentence.
- The atoms go into the start or a fight line only.
- The Marathon's healing point gets no AI line yet (D-0249).

Context-free verifier (a fresh Opus agent, rendered prompt only): parsed the challenge, wrote a plain one ("A burning ore cart blocks the tunnel. Someone has to shove it down the side shaft."). Its other notes are outside this change (the render's mixed sample foes).

Real outputs: 4 AI campaigns (CLI seeds 31–34, `auto --weeks 2–3 --ai`), 11 run calls.

## Result

Before (from `saves/ai-calls.jsonl`, same day):
- "🍯 A honey-slick altar sits behind a rope of tiny bells that rings at the lightest touch."
- "🔍 Salt crusts the ruts and hides a dead carter's strongbox among the tracks."
- "🕯️ A cultist clerk reads names from a ledger by the kiln door, and every pair of eyes in the room follows his finger."

After:
- "🪵 A fallen beam blocks the bridge. Someone has to heave it aside." / "{m} shoves the beam clear and gives the squad a clean opening." / "{m} loses footing under the beam and takes a hard blow."
- "🔒 A locked strongbox blocks the flooded hall. Someone has to pick its lock." / "{m} picks the lock; coin glints inside."
- "🗣️ A famine-thin crowd blocks the foundry gate. Someone has to persuade them to clear a path."
- "🎭 Bandits block the bell tower steps. Someone has to fool them with a market cry." / "{m} belts out a cry so convincing the bandits chase an empty cart."
- "🪨 A cracked tunnel sags over the only way through. Someone has to shore it up before the next push."

Every line states the obstacle and what someone must do; pass lines say the merc did the job and fit the shown reward. "Blocks" opens 6 of 11 lines.

## Verdict

The riddle class is fixed by asking for the job explicitly in a fixed two-beat shape. Watch "blocks" repetition; if it grows, vary through the sample, not a ban.
