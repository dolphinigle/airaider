# Airaider v6

The production game uses a Godot 4 .NET desktop host. The [architecture decision](../docs/decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md) defines the host, simulation and content layout.

The [music guide](tools/music/README.md) covers the offline soundtrack, adding recordings and running the exported Godot playback check. The [music director](apps/game/music/music_director.tscn) is the desktop component to instance when the production hold and quest scenes are assembled.

The [sound design](../docs/design/sound.md) says what plays when in the interface, the quests and the fights. The [sound guide](tools/sound/README.md) covers its data and files in `apps/game/sound`; the player itself is still to be written.

The covers of unknown mercs, captives and relics are in `covers` (from the assets repo; its README explains the names). The reveal screen that uses them is still to be built: [how](../docs/design/concept-art.md#to-build-it-in-v6-ft-117).
