---
id: D-0761
title: Merc voices: two options, a pre-made voice per archetype and gender picked by the AI, or the API voicing only hired mercs
status: accepted
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0291, E-0292]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer asked to voice the repeatable merc lines, the barks (D-0625, D-0626: two each when given a job, sent on a quest, given a relic). They want all of one merc's lines made in one call and cut by us, so the voice stays consistent. E-0291 found that OpenAI `gpt-realtime-2.1-mini` does this: 18 of 18 lines read word for word, about $0.0055 a merc for six lines (12 s), plus about $0.0014 for the word-timing cut. It has 10 voices (alloy, ash, ballad, coral, echo, sage, shimmer, verse, marin, cedar), and an instruction line sets the tone. The direction must fix the volume: "quiet" made it whisper lines away. The designer (2026-11-16, verbatim): "ok gpt realtime 2.1 mini is great, lets do that", then "if gpt is best im ok with it, we can direct the voices to sound a certain way". A survey of other services and open models is running (E-0292).

## Decision

The designer (2026-11-16, verbatim): **"ok pls record two options: one, we record a voice for each archetype/gender combination and ask ai to pick. second: we just call the API but ONLY for hired mercs."** And: "throughout a game you only hire maybe 100 mercs/thralsl at most right (thrall voices are generated when they are promoted)".

**Option 1: a pre-made voice per archetype and gender, picked by the AI.**
- One voice set for each archetype and gender pair in the engine's list (`v5/src/engine/data/archetypes.json`: 134 archetypes; 117 for either gender, 9 women only, 8 men only, so **251 pairs**). Each set is one of the 10 voices plus a direction line written for that archetype ("tsundere woman: sharp, quick, embarrassed under the snap; normal volume").
- Each set voices that archetype's own short lines (below); the text on screen stays the merc's own (atmosphere, not lip-sync).
- The AI picks: the recruit call (or a promotion, for a thrall) picks the set from the merc's dealt archetypes. The Persona already takes one or two of them (D-0619, `Merc.archetypes`), so the first is a natural pick.
- Cost (E-0291 set test: a set of six lines and five sounds cost $0.009 to $0.012, plus about $0.0025 for the cut): about $0.013 a set, **251 sets about $3.40, about $4 to $4.50 with redraws**, made once, then free at play time. One take cut by us is cheaper than one call per clip ($0.013 against $0.019 for the same set: every call adds its own thinking tokens and sometimes spoken chatter). Works offline. Every merc of an archetype and gender sounds the same, whatever their race. A race split (x 6) would be 1,506 sets, about $15.

**Option 2: the API voices a merc's own lines, only when hired.**
- On hire, and on a thrall's promotion, one call voices that merc's own six barks (the recruit call's lines, D-0626), cut by word timings, and stores the clips with the save. Recruits never hired, and captives, stay text only.
- The recruit call adds one short field: the voice (one of the 10, by the merc's gender and nature) and a direction line of about 10 words.
- Cost: about **$0.007 a hire**. Auto-played full games (2 seeds x 240 weeks, main 2026-11-16) hired 38 and 28 mercs and ended with 16 thralls each, so well under the designer's ceiling of 100: under **$0.70 a player per game**. Needs the online proxy. The offline version has no voice, or uses option 1 as its fallback.

**The designer's pick (2026-11-16, verbatim): "for now lets do option A, but first tell me what dialogues are you planning to do?"** Option 1 is built first. **The lines per set, the designer (2026-11-16, verbatim): "card line can't, because it ver likely have to vary based on what they are etc. same for most. we can do: go quest, take job, \"thanks\", then grunts yea that we play whenever they talk alone (eg when you open the card) (this is similar with Fire Emblem way of \"voicing\" characters on some of their games). yea for option A its ok what they speak is different than whats written, its just for ambience/atmosphere."**
- Then (verbatim): "actually the few worldess sound, it should be one sound per face so four in ttoal (base, happy, angry, surprised)" and "(and a \"hurt\" one too that we can play when they get damaged, and one grunt for attacking?)".
- **Each set: take a job (2 lines), go on a quest (2), thanks (2), and six wordless sounds: base, happy, angry, surprised (one per face of the splash), hurt (played when the merc takes damage) and attack (a grunt on its attack).** 12 clips, written for the archetype and gender.
- The job, quest and thanks lines play when those happen; a sound plays whenever the merc speaks on its own (the card opened, a remark, a report line).
- The voice is atmosphere: the clip need not match the text on screen. The merc's written lines stay as they are.
- **No sentences (the designer, 2026-11-16, verbatim): "ok im convinced, we dont want sentences for this i think. we just want grunts or one-three words. eg for going on quest just say like \"sure\", \"on it\", \"roger\", or \"ugh\", etc depending on the character. same as assigned to task, thanks, etc."** Every job, quest and thanks clip is a grunt or one to three words, picked for the character; the six sounds stay.

**They combine.** Option 1 covers offline play and any line without its own clip; option 2 gives hired mercs their own voiced lines online.

## Consequences

- Either way: a voice and direction field per merc, an audio cache in the save or on disk, and an AI-voice disclosure for players (OpenAI's usage policy; Steam's AI disclosure).
- Option 1's voice need not match the text (the designer's ruling above). Option 2 would voice every merc's own words.
- Option 1 chosen for now. **The service: OpenAI `gpt-realtime-2.1-mini`.** E-0292 found three services that rank higher on a blind leaderboard and design voices; the designer, after hearing one voice directed as many characters (E-0291), verbatim: "ok lets keep using openai for now then." With 10 stock voices the base voice sets the gender (direction moved pace, energy and some pitch, never gender), so each set's voice is picked from its gender's voices and its direction does the rest.
