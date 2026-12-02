---
id: D-1227
title: The production AI server: two boxes, managed Postgres, sync text and async art, a metered credit ledger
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

- **Hosting, about $51 a month:** two Hetzner CX23 app boxes behind an LB11, Neon Postgres (0.25-2 compute units, never asleep), one staging box, Cloudflare in front, R2 for art and backups, the free tiers of Sentry, Better Stack and Grafana Cloud. About $99 if only CPX22 can be ordered. It replaces round 1's single $8 box: that one had no second box, kept the database on the same disk and could not grow without a move.
- **Capacity (Claude's estimates until a load test):** the launch setup serves about 1,000 players with AI on at once (about 55 text calls a second). Each further box (about $7) adds about 200 text calls a second or 1.5 cores of redraw work. Limits give out in this order: OpenAI's tier and per-model limits (reach Grow before launch: OpenAI's tiers since 2026-10-06 are Build, Launch and Grow at $5, $100 and $500 bought, capped at $500, $5,000 and $200,000 a month, per a secondary source), OpenAI outages (text fails over to Haiku), redraw CPU, then the database.
- **Sync text, async art:** a text call is one POST held open (60 s timeout, an idempotency key; the preload rule hides the wait). A redraw is a durable job in Postgres, followed by SSE or polling, with its files on signed R2 links. Purchases follow Steam's InitTxn, overlay, FinalizeTxn flow.
- **The ledger:** append-only rows in millionths of a dollar of provider spend; each call holds its top cost, then charges the provider's metered usage times a versioned price table (point 871) and frees the rest. The allowance pot is spent before bought tokens. The allowance is granted once when AuthenticateUserTicket and CheckAppOwnership show the SteamID owns the game permanently as itself (point 897).
- **Security:** no keys in the game; inputs only as the engine's request shapes (no free text reaches a prompt); per-SteamID limits (Claude's starting numbers: 30 text calls a minute, 600 an hour, 2 redraws at once, 30 a day, a hidden $3 a day of spend); moderation on text out and a safe-for-work question in the redraw's check read; a global hourly spend ceiling.
- **Running it:** one container image (Node plus Python for the cut) in two roles, built by CI on a `server-v*` tag, staging first, Kamal rolling deploys, OpenTofu for the boxes and DNS, add-then-remove database changes, Neon point-in-time restore plus nightly dumps to R2, alerts on provider errors, spend, credit runway and job wait; 99.5% a month (offline mode covers the rest).
- **About four weeks to build** once started, after the Steamworks app, publisher key, legal entity, terms and privacy policy and OpenAI's Grow tier; the game side waits on the engine choice (FT-031).

Open for the designer: (1) the $51 setup or round 1's $8 box; (2) a failed or flagged call costs nothing (Claude: yes); (3) credits never expire, refunds only through Steam (Claude's proposal); (4) only a hidden daily spend guard, no visible cap (Claude's proposal); (5) keep generated art 30 days for content reports (Claude: yes).

## The designer's answers so far (2026-12-02)

Asked to compare with Google Cloud (Cloud Run, then GKE with Cloud SQL), the designer, verbatim: "(1) why 2 app nodes? -- (2) why public ip address? cant we just use the cloud default address? same can we skip ingress? we just want an endpoint doesnt matter what the url is. (3) cloud sql postgres probably want something small first. (4) dont think staging is needed." then "(1) yea just one. if load high can spawn 2 but 1 should be enough for most. (2) what is the diff between cloud run and gke? (3) small database is fine for now."

So far: one app server, a second only under high load; the smallest database to start (Cloud SQL db-f1-micro on Google, about $10); no staging; no load balancer, just one fixed endpoint. The provider (Hetzner, Cloud Run or GKE) is still open. With these cuts, Claude's figures: GKE about $41 a month flat (one e2-medium node, its IP, f1-micro, Cloudflare Tunnel and a domain); Hetzner about $28 with Neon or $8 with Postgres on the box.

## Consequences

- FT-064 points at this record and the page's Production design tab; round 1's tab keeps the per-copy split.
- Cash: OpenAI is prepaid while Valve pays out after each month closes, so launch-month AI (up to $2 a copy) is paid before the sales money arrives.
- The prototype proxy (`v5/server`) stays as it is; nothing is built until the designer says so.
