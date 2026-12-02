---
id: D-1227
title: "The production AI server: Cloud Run and a small Cloud SQL, sync text and queued art, a metered credit ledger"
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-12-02
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: []                # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

FT-064 (D-1103 point 870): the shipped game sends its AI through our own server, which holds the keys and templates and does the heavy lifting. Round 1 of the AI server page settled the money side (D-0247, D-1217, points 893-897) and drafted one $8 box. The designer, verbatim (2026-12-02): "i want u to read, then propose full implementation and deployment of the FINAL GAME version of the AI server. propose the key facts such as $ cost / month, things like how much traffic it handles and how to scale if we need to, whether the requests are async or sync, and in general everything. remember, we want this to be PRODUCTION quality. just the design, we are not implementing production yet, but should be in a few weeks"

Measured for it (Claude, 2026-12-02): the designer's play log (~/airaider/1/v5/saves/ai-calls.jsonl, 1,022 Luna calls from 2026-11-03 to 11-30, about 5.3 active hours by 20-minute gaps) runs 195 text calls an hour of AI-on play at about $0.0002 a call ($0.04 an hour), p50 2.3-6.6 s and p95 up to 9.8 s by kind, at most 12 calls in 10 s, no fallbacks. Two merc redraws (D-1215) took 167-178 s and cost $0.055 at OpenAI plus about $0.01 of Haiku reads, and ship 2.4 MB of webp files. Round 1's line "about 900 text calls ($0.0015-0.003 each, E-0428)" was off by about 10x for the in-game calls, and is corrected on the page.

## Decision

Proposed in full on the AI server page's Production design tab (https://claude.ai/artifact/UFCQCiJi9Uq6Y6cNPSL7C6, docs/design/ai-server.artifact.html). The core:

- **Hosting on Google Cloud Run (the designer, below), about $10 a month with few players, about $100 at about 1,000 AI-on players at the busiest hour:** one Cloud Run service (1 vCPU, 2 GB; 0 copies when idle, 1 normally, at most 2), Cloud SQL Postgres starting at db-f1-micro (about $10; db-g1-small about $26 near 1,000 players), Cloud Tasks for the redraw queue, Secret Manager for the keys, finished art held on Cloudflare R2 only until the game has saved it (no download fees; Google's Cloud Storage downloads would add about $37 at that size), no staging and no load balancer: the service's own `run.app` address is the endpoint, in us-central1. Round 1's Hetzner box (about $8 flat) and GKE (about $41 flat) were compared and not chosen.
- **Capacity (Claude's estimates until a load test):** two copies carry about 1,000 players at half a redraw each an hour (the cut is most of the CPU), about 6,000 on text alone. Limits give out in this order: OpenAI's tier and per-model limits (reach Grow before launch: OpenAI's tiers since 2026-10-06 are Build, Launch and Grow at $5, $100 and $500 bought, capped at $500, $5,000 and $200,000 a month, per a secondary source), the small database, the two-copy cap (one setting, raised with the database), OpenAI outages (text fails over to Haiku).
- **Sync text, queued art:** a text call is one POST held open (60 s timeout, an idempotency key; the preload rule hides the wait and Cloud Run's 1-3 s cold start). A redraw returns a job id at once; Cloud Tasks calls the service's own job route, which runs it (Cloud Run gives CPU only inside a request) and is retried if a crash cuts it short; the game polls; the files come as one bundle on a signed R2 link. Purchases follow Steam's InitTxn, overlay, FinalizeTxn flow.
- **The ledger:** append-only rows in millionths of a dollar of provider spend; each call holds its top cost, then charges the provider's metered usage times a versioned price table (point 871) and frees the rest. The allowance pot is spent before bought tokens. The allowance is granted once when AuthenticateUserTicket and CheckAppOwnership show the SteamID owns the game permanently as itself (point 897).
- **Security:** no keys in the game; inputs only as the engine's request shapes (no free text reaches a prompt); no spend cap (the designer, below), only per-SteamID rate limits against bots and loops (Claude's starting numbers: 30 text calls a minute, 2 redraws at once); moderation on text out and a safe-for-work question in the redraw's check read; a global hourly spend ceiling.
- **Running it:** one container image (Node plus Python for the cut), built by GitHub Actions on a `server-v*` tag into Artifact Registry; a new revision deploys with no traffic and its own test address, is smoke-tested, then takes the traffic (a rollback moves it back); add-then-remove database changes; Cloud SQL daily backups and point-in-time restore; Cloud Monitoring, Sentry, Better Stack; alerts on provider errors, spend, credit runway, job wait and the Google budget; 99.5% a month (offline mode covers the rest).
- **About three weeks to build** once started, after the Steamworks app, publisher key, legal entity, terms and privacy policy, a Google Cloud billing account and OpenAI's Grow tier; the game side waits on the engine choice (FT-031).

Nothing is left open (the designer's answers below).

## The designer's answers so far (2026-12-02)

Asked to compare with Google Cloud (Cloud Run, then GKE with Cloud SQL), the designer, verbatim: "(1) why 2 app nodes? -- (2) why public ip address? cant we just use the cloud default address? same can we skip ingress? we just want an endpoint doesnt matter what the url is. (3) cloud sql postgres probably want something small first. (4) dont think staging is needed." then "(1) yea just one. if load high can spawn 2 but 1 should be enough for most. (2) what is the diff between cloud run and gke? (3) small database is fine for now."

Then, on Claude's comparison of Cloud Run and GKE, verbatim: "ok lets do cloud run then seems reasonable. pls repropose with the artifact then check if it looks ok"

Then, verbatim: "ok just put notes that i am unsure if cloud run works better than GKE for our case with async jobs, so when we actually implement they should verify this / mock the implementation first to experiment if it actually works." So the build starts with a mock of the redraw job path on Cloud Run (Cloud Tasks calling the job route, a 3-minute job on a stubbed provider, a copy stopped mid-job, two copies under load, the database connections), recorded as an experiment; Cloud Run stays only if it works, else GKE.

So: Google Cloud Run; one app server, a second only under high load; the smallest database to start (Cloud SQL db-f1-micro, about $10); no staging; no load balancer, just one fixed endpoint. With these cuts, Claude's figures: GKE about $41 a month flat (one e2-medium node, its IP, f1-micro, Cloudflare Tunnel and a domain); Hetzner about $28 with Neon or $8 with Postgres on the box.

On the open points, verbatim: "(1) yes failed or flagged costs nothing". So a call that fails, or whose answer moderation flags, charges the player nothing: its hold is released in full and we carry the provider cost (D-1217's open "is a failed call charged" is answered).


Then, verbatim: "(2) credit never expire, no refunds on extra credits but if player buy then cancel game it gets \"rfunded\" ie negaitv amt. (3) no daily spend cap whatsoever. just be transparent in game so the token is visible on top right all the time or something. (4) no we do not store generated art once client downloads them and save them locally". So:
- Credits never expire, and bought credits are never refunded. Claude's reading of the rest: a player who buys the game and then refunds it has the $2 allowance taken back as a negative ledger row (seen when Steam no longer shows the SteamID owning the game), so the balance can go below zero; buying again grants a new allowance (point 897). This adds to point 896, where a refund after a spent allowance was an accepted cost: it still is, but a rebuy no longer gets a second free allowance.
- No spend cap of any kind per player. The game shows the credit balance at the top right at all times, and each call's charge in its AI log. Per-minute rate limits stay only against bots and loops, and a global hourly ceiling on our own bill stays as an alarm.
- No generated art is kept on the server: the bundle is deleted once the game reports it saved (or after a day). A content report sends the picture from the player's save.

## Consequences

- FT-064 points at this record and the page's Production design tab; round 1's tab keeps the per-copy split. An earlier draft of this record and the page proposed two Hetzner boxes, a load balancer and Neon (about $51); replaced by the designer's cuts and Cloud Run. Claude's chat estimate of $45-60 at 1,000 players left out the database upgrade, the request fee and the art; the page's $100 counts them.
- Cash: OpenAI is prepaid while Valve pays out after each month closes, so launch-month AI (up to $2 a copy) is paid before the sales money arrives.
- The prototype proxy (`v5/server`) stays as it is; nothing is built until the designer says so.
