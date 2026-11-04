# Actual text-UI playthrough (AI off)

Seed 179772, fresh temporary save. Actual commands:

```
npm --prefix v5 run -s cli -- new --seed 179772 --save /tmp/airaider-dialogue-cli.json
npm --prefix v5 run -s cli -- do q1 fill ok end --save /tmp/airaider-dialogue-cli.json
npm --prefix v5 run -s cli -- do goall --save /tmp/airaider-dialogue-cli.json
```

Curated output (combat hit lines omitted here):

```
Node 1/3: fight (3 foes).
43.2s The squad wins.
Node 2/3: Athletics check.
Lark Northway: “Let me try.”
Lark Northway passes the Athletics check (69%): reward +3 gold.
Lark Northway: “There we go.”
Node 3/3: boss fight (Warlord).
Lark Northway: “That's the one we're here for.”
39.6s The squad wins.
Found: Stranger (recruit) ★: a sullen brute.
Lark Northway: “I need a moment.”
Quest over: win, 8 gold banked, 1 drops.
Quest rewards banked: 8 gold, 1 Unknowns.
```

The next small presentation change prefixes CLI speech events with 💬; its underlying attributed text/log is the same. This is a real CLI game week, distinct from GUI's synthetic three-person presentation fixture.
