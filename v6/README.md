# Airaider v6

The production game uses a Godot 4 .NET desktop host. The [architecture decision](../docs/decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md) defines the host, simulation and content layout.

The [music guide](tools/music/README.md) covers the offline soundtrack, adding recordings and running the exported Godot playback check. The [music director](apps/game/music/music_director.tscn) is the desktop component to instance when the production hold and quest scenes are assembled.
