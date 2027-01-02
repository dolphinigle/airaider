# The AI server

What it is and why: [docs/design/v6-ai.md](../../../docs/design/v6-ai.md), parts 2 to 4. It writes texts for the game, and it alone keeps the credit. It knows the forms of the requests (`packages/contracts`) and how each text is written (`packages/generation`), and nothing of a company's state.

| File | Does |
|---|---|
| `door.ts` | routes, pass, form, limits |
| `texts.ts` | one text: hold, ask, check, charge, answer |
| `credit.ts` | the only one that writes the ledger and the balances |
| `players.ts` | who somebody is, what came with the game, passes |
| `keeper.ts` | hourly: frees what was left behind, deletes old answers, adds up the balances |
| `writer.ts`, `openai.ts` | whoever writes; the real one |

- **Tests:** `npm test` here, in `packages/contracts` and in `packages/generation`; `npx tsc -p services/ai` in `v6/`. They need Docker (a Postgres 17 that lies in memory) and never the key: a stand-in writes.
- **The running server has no stand-in** (D-1103 point 3943): every text it writes costs money. `home.sh up` starts it.
- **A new kind of text:** its form in `contracts/schemas`, `npm run types` there, its test answers in `contracts/samples`, its recipe in `generation/src`. Here nothing changes.
