# Airaider v6

## The code

**`./check.sh`** builds everything and runs every check; green means it may be committed. `./check.sh --all` also tries the wrong uses the build must refuse (after a change to the build or the analyzer). `. ./env.sh` gives your own shell the same `dotnet` and `$GODOT`.

| Folder | What | More |
|---|---|---|
| `packages/simulation/<Module>` | the rules, one project a module, its tests in `Tests/` beside it | [foundations](../docs/design/v6-foundations.md) |
| `packages/session` | one open game | the same, section 6 |
| `apps/game`, `apps/cli` | the game; the game as text | |
| `tools/analyzer` | what the compiler refuses besides its own errors: names in `packages/simulation/forbidden.txt`, too long files | |
| `tests` | the one program all tests run in; `refused/` holds the wrong uses | |

**A new module:** a folder with one project file that names what it uses, a line in `Misfits.slnx`. Everything else comes from `Directory.Build.props`. What is built goes to `.build/`.

## The rest

The production game uses a Godot 4 .NET desktop host. The [architecture decision](../docs/decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md) defines the host, simulation and content layout.

**The rules of the game:** [v6-rules.md](../docs/design/v6-rules.md) has every rule that differs from v5; the rest works as in v5 ([the design pages](../docs/design/README.md)). How each screen looks and works: [concept-art.md](../docs/design/concept-art.md). What is left: [v6-todo.md](../docs/v6-todo.md).

The [music guide](tools/music/README.md) covers the offline soundtrack, adding recordings and running the exported Godot playback check. The [music director](apps/game/music/music_director.tscn) is the desktop component to instance when the production hold and quest scenes are assembled.

The [sound design](../docs/design/sound.md) says what plays when in the interface, the quests and the fights. The [sound guide](tools/sound/README.md) covers its data and files in `apps/game/sound`; the player itself is still to be written.

The covers of unknown mercs, captives and relics are in `covers` (from the assets repo; its README explains the names). The reveal screen that uses them is still to be built: [how](../docs/design/concept-art.md#to-build-it-in-v6-ft-117).
