# Fort Misfits (v6)

**`./check.sh` builds everything and runs every check;** nothing is committed while it is red (`./check.sh quick` leaves out the deliberate faults, which only change with the build's own files). For a single command: `. tools/env.sh`, then `dotnet` and `$GODOT` are there. Never `flock … dotnet build`: the compiler's servers would keep the lock.

| Where | What |
|---|---|
| `packages/simulation/<Module>` | the rules, a project for each module, its tests beside it in `<Module>.Tests` |
| `packages/session` | one open game: commands, saving, slow answers |
| `apps/game`, `apps/cli` | the game in Godot, the same game as text |
| `content`, `tools/content` | the tables, and what brings and checks them |
| `tools/analyzers` | our own rules for code: MF1001 no decimals, MF1002 no clock, file or foreign dice, MF1003 no hash table's order (all three in the rules of the game only); MF2001 and MF2002, a long file or function, ask for an answer but stop nothing |
| `tools/check/refusals.sh` | faults put in on purpose, each of which must be refused |
| `tools/release/release.sh` | builds the game for Windows and Linux and puts it up for the designer's other PC: [v6-play.md](../docs/v6-play.md) |

How it is built: [v6-foundations.md](../docs/design/v6-foundations.md), [v6-build.md](../docs/design/v6-build.md); the tasks: [v6-work.md](../docs/design/v6-work.md). The [architecture decision](../docs/decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md) says why Godot and C#.

**The rules of the game:** [v6-rules.md](../docs/design/v6-rules.md) has every rule that differs from v5; the rest works as in v5 ([the design pages](../docs/design/README.md)). How each screen looks and works: [concept-art.md](../docs/design/concept-art.md). What is left: [v6-todo.md](../docs/v6-todo.md).

The [music guide](tools/music/README.md) covers the offline soundtrack, adding recordings and running the exported Godot playback check. The [music director](apps/game/music/music_director.tscn) is the desktop component to instance when the production hold and quest scenes are assembled.

The [sound design](../docs/design/sound.md) says what plays when in the interface, the quests and the fights. The [sound guide](tools/sound/README.md) covers its data and files in `apps/game/sound`; the player itself is still to be written.

The covers of unknown mercs, captives and relics are in `covers` (from the assets repo; its README explains the names). The reveal screen that uses them is still to be built: [how](../docs/design/concept-art.md#to-build-it-in-v6-ft-117).
