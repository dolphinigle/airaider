# Voice survey: shared context (E-0292, 2026-11-16)

**The game:** airaider, a turn-based mercenary squad game (RimWorld-like base, autobattler fights) for Steam Early Access on desktop. Characters are anime-style, attractive adult mercs (humans, elves, orcs, catgirls, wolfkin, dragonkin), men and women. English text.

**What we want voiced:** each merc's short repeatable lines ("barks", 2 to 8 words): two each for being given a job, sent on a quest, given a relic (six per merc), maybe plus a greeting. Example: "Fine. I'll get started." / "Me? Okay. I'll come." The designer wants ALL of one merc's lines generated in ONE request and cut by us afterwards, so the voice sounds consistent.

**Two uses:**
1. Offline / prototype: a pre-made set of files (stock lines in 4 tones x 9 lines, in several voices; maybe hundreds of mercs).
2. Online version: when a player hires a merc, the merc's own AI-written lines are voiced on demand through our server proxy. Latency doesn't matter (seconds are fine).

**What matters:** a commercial license for a sold game; per-merc voice consistency; enough distinct voices or a way to make new ones from a text description ("gruff orc", "shy catgirl"), since there are hundreds of mercs; tone and emotion direction; anime-appropriate voices are a plus; price; English quality; verbatim reading (no skipped or paraphrased lines); the provider's stability (shutdowns, deprecations).

**Baseline already measured (E-0291):** OpenAI gpt-realtime-2.1-mini: ~$0.0055 per merc for six lines (~12 s audio), 18 of 18 lines read verbatim, 10 voices (alloy, ash, ballad, coral, echo, sage, shimmer, verse, marin, cedar), tone set by an instruction line; custom voices only in GPT-Live or by sales-gated cloning; OpenAI requires an AI disclosure to users.

**Rules for your report:** prefer each provider's own pricing, docs and terms pages; give the URL for every fact and the date of the page if shown; say plainly when you could not confirm something; never fill gaps from memory. Compute a per-merc cost for ~120 characters / ~12 s of audio for each option, so options compare with the baseline. Write your report as Markdown to the file named in your task, then reply with a short summary (your top 3 picks and why).
