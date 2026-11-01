# airaider v5

The prototype v5 build (D-0322): a turn-based RimWorld with Song of Syx balancing and autobattler combat. Design truth is `docs/design/`; v4 (`../v4`, frozen) is the model for the code. `ARCHITECTURE.md` (the build contract, after v4's) comes next.

## Scripts

```
npm install
npm run cli -- …        # text UI (src/cli/main.ts)
npm run gui            # AI proxy (3212) + Vite dev server (5175) together
npm run vite           # Vite alone (5175)
npm run ai-proxy       # local AI proxy alone (3212; AI_PROXY_PORT to change)
npm test               # vitest, one fork (4-core box)
npm run typecheck
npm run build          # → dist/
npm run port-data      # docs/{production-chains,battle-abilities,research-mock}.html → src/engine/data/*.json
```

## Ports

v5: GUI **5175**, AI proxy **3212**. v4 owns 5174 and 3211: never use them. Ad-hoc test servers use 5199.

## Layout (so far)

- `src/engine/`: pure game logic. `index.ts` (newGame / step / choices, placeholders), `rng.ts` (seeded sfc32, from v4), `data/` (ported JSON; see its README).
- `src/cli/`, `src/web/`, `server/`: placeholders for the text UI, the GUI and the AI proxy.
- `scripts/`: `gui.mjs`, `port-data.mjs`. `test/`: vitest. `saves/`: gitignored.
