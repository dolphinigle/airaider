# Sound: what each sound is keyed to

How the interface, the quests and the fights choose their sounds, and where the labels and files live.

The designer leaves the choice of sounds to Claude and approved this system (D-1103 points 1986, 1990). v6 reads the same labels and files.

## Interface

Settled with the designer by ear (E-0610, D-1103 point 1981). Spending gold always plays the gold sound; the big Prestige tune plays on a major rung only; rarity music stays small below Rare.

## Quests

- **Footsteps follow the room.** Each room has one ground word (dirt, grass, gravel, sand, stone, wood, metal, cloth, mud, water, snow). Outdoors, snowfall turns the ground to snow (never over water) and rain or a storm turns dirt to mud. Each ground has several takes, and the same one never plays twice running.
- **A curio plays the action, then the thing.** Each skill's line on a curio has an action word (pick, pry, dig, read, ...); the curio has a thing word (wood, metal, paper, water, a man, a woman, ...). Talking and threatening use the merc's own recorded voice, and a person answers with one. The pass and fail sounds stay.
- **The place:** the location's background and the weather's loop, plus one quiet detail loop when the room's picture has one (a fire, running water, dripping, ...). An open-air background is muffled indoors.

## Fights

Each unit sounds like its own look, so two enemies of one type can differ:

- **Weapon word:** the swing or shot, then the landing. A spell keeps its element's sound.
- **Body word:** what the blow meets (flesh, armour, bone, stone, ...).
- **Voice word** (enemies): a cry as the fight opens, on a heavy hit and on the fall. Men and women use the recorded voices; mercs keep their own.
- A bigger unit sounds lower. A blow on everyone lands once.

## Where the words come from

- **An AI picks from closed lists, and code only maps a word to its files.** Rooms, curios, enemies and the shared merc and thrall looks were labelled once, offline: two AIs label, a third settles where they differ (E-0617).
- **A redrawn unit brings its own words** (the designer: "since unit arts can be regenerated mid-game including unit sprites so their sound effects may depend on that"). The look writer and the pose writer each answer two more fields, `attackSound` and `hitSound`. The words go live with the sprites drawn from them (`ArtSet.sound`); a redraw that keeps the sprites keeps their words. When the word is missing or off the list, or the player has rewritten the gear or clothes since, code reads the gear line instead.
- **No word is never silence:** the stage falls back to the drawn weapon's shape, the enemy kind's material and the location's terrain.

## Files

- Labels: `v5/src/web/audio/places.json` and `units.json`, written by E-0617 `label.mjs write`, read by `labels.ts`. The redraw's words: `v5/src/unitart/sound.ts`.
- Sounds: `v5/src/web/audio/sounds.json`, written by `v5/scripts/port-sounds.mjs` from E-0405, E-0610 and E-0617; the ogg files are in `/home/irvan/airaider-assets/sound/picked/`. A sound changed after it went live gets a new file name.
- New rooms, curios, enemies or shared looks: run E-0617 `label.mjs` again (it labels only what is missing), then `write`. The tests in `v5/test/audio.test.ts` fail on anything without a word or a word without a sound.
