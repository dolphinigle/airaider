# Find every moment of the game that needs a sound

Game: a fantasy colony simulator (Godot, v6), repo /mnt/work/airaider/5. The designer wants ONE full list of everything that requires a sound effect, "including what was planned and what was not". You go through your sources from first line to last and write down every moment at which a player would expect to hear something. Change no file except your output. Do not start other agents. Use exact paths, no disk-wide search. Never print anything from a .env file.

1. Read docs/design/sound.md in full first: it is everything PLANNED. The files that exist: names in v6/apps/game/sound/sounds.json.
2. Then your sources (given in your task), every line. A long file: in parts.
3. One row for each distinct moment or thing, in the player's words:
   - `where`: the screen or place ("Quest board", "Inn: hiring", "Fort: rooms in snow")
   - `moment`: what the player does or sees, plain and short ("The paper unfurls", "A dice roll stops")
   - `sound`: what one would hear, in free words of your own, short ("heavy paper unrolling"). For the things sound.md covers, still say what one would hear.
   - `status`: `planned` (sound.md gives this moment a sound, or its wiring rule for all buttons and panels certainly covers it AND that is good enough), `general` (only the general click, open or notice would play, though the moment is a special one that deserves its own), `missing` (nothing covers it), `silent` (should stay silent on purpose; only when somebody might wonder; say why in note)
   - `now`: the name of the sound that plays today by sound.md, or ""
   - `loop`: true if it runs on, else false
   - `source`: file and line, or point number
   - `note`: only when needed, few words
4. Group what is truly the same: one row for "any button", not one a button. But never hide a special moment in a group: an animation of its own, a stamp, a reward, a reveal, a warning, a moving thing, a drag of a special thing, a result good or bad: each its own row.
5. Music and spoken voices are not sound effects: leave them out, but where a moment has only a voice or only music today, and an effect should be there too, give it a row.
6. Do not invent features. Only what the sources say is in the game. Things dropped or replaced later in the same file do not count; the later ruling wins.
7. When finished, go through your sources once more only for what you passed over (animations, things that move, states that change, week-end steps), then look at your rows: is each understandable for somebody who hasn't read the source? No jargon, no code names in `where`, `moment`, `sound`.

Output: a JSON list of such rows at the path given in your task. Final answer: under 150 words: counts by status and the ten most important missing ones.
