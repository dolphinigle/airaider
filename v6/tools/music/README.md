# Add music to v6

The shipped library is [library.json](../../apps/game/music/library.json). All final Ogg Vorbis masters live beside it in [audio](../../apps/game/music/audio). A clean checkout has everything the player needs offline. The authoring machine needs Python 3 and FFmpeg with libvorbis to add or verify masters.

## Ask an AI to add a piece

> Add three free, full-length instrumental pieces to the v6 base rotation. Follow v6/tools/music/README.md. Listen for played strings, layered parts and enough space for a working hold. Keep the current recordings. Check each artist’s commercial adaptation license, record the source and credit, master the new files, and run the audio audit and exported Godot playback check. Tell me the titles, run times and what you verified.

For combat, specify the location ID and the kind of fight. Use one dedicated composition for each location in the routing table. Use a terrain slug such as `waterside` for the terrain or a named site ID such as `waterside/bandits` for an override. A named site with its own entry takes precedence over its terrain. IDs come from [the location roster](../../../docs/design/location-coverage.json). Replacing a cue means replacing the row for that location. Preserve the other locations and run the coverage check.

## Add a recording

1. Audition the full recording against the intended scene. Check the artist’s own terms for commercial game distribution, editing and attribution. The catalog understands CC0 1.0 and CC BY 3.0 or 4.0. Another license needs its actual terms reflected in the credits and tool. Preserve the published credit, including a publisher or other contributor when requested.
2. Download the original to the author cache, `~/airaider-assets/v6/music-sources/<id>.mp3`. Use the checkout-independent stable ID for the file name. Compute `sha256sum` on that source. Add a row to the appropriate array in the catalog, using a neighbouring row as the template. Set a public source page, a direct download URL and the original byte hash. Use a new composition. An alternate mix of an existing piece stays with its original composition. Add preferred seasons to a base track, or the exact location key and a musical entry time in seconds to a battle track.
3. From the repo root run `python3 v6/tools/music/prepare.py master <id>`. The tool verifies the source digest and downloads a missing source. The four seasonal files of the home theme come from the source ZIP and the named stem recipe in the script. To replace that recording, audition the full four mixes and update the recipe with the source.
4. Run `python3 v6/tools/music/prepare.py check`. It checks full-file decode, integrated loudness, true peak, minimum duration, entry times, distinct works and routing coverage. Run `GODOT=/absolute/path/to/godot v6/tools/music/test/run.sh` with Godot 4.5.1 .NET or the production client's compatible successor. With a local .NET installation, export `DOTNET_ROOT` and put its directory on `PATH`. The check imports a disposable host, exports a PCK, and drives the production player from the PCK.
5. Listen to the entry and ending against gameplay, including the transition back home. Review the generated credits via `credits()`. Commit the catalog and new final Ogg files together. Original downloads belong in the author cache. If an upstream file changes, inspect the new recording and license before replacing the source hash.

## Connect the desktop client

Instance [music_director.tscn](../../apps/game/music/music_director.tscn) once above the changing screens in the v6 Godot desktop host. The Godot project root is `v6/apps/game`. Export all music resources and include the catalog JSON. Audio paths are resolved by ID at runtime, so an export restricted to scene dependencies must explicitly include the Ogg resources. The package check demonstrates the export settings.

- Call `enter_hold("spring")` on a hold entrance, and pass the new lowercase season when the calendar changes. Panel and room switches preserve playback. One pass through the shuffle pool plays each composition once. Seasonal preferences influence order. The quartet counts as one composition with four season-specific recordings.
- Call `enter_battle(location)` on a fight entrance and `enter_hold(season)` on homecoming. The bus follows presentation events independently of the simulation. A long fight repeats its own cue. `leave_music()` fades out when leaving a music scene.
- Bind the music slider and mute setting to the Godot bus named `Music`. A newly created bus starts at −6 dB. Return `credits()` in the release credits screen, including the source and license URLs.

Playtest the installed client at the shipping effects, voice and music settings. The headless package check covers the audio resources, API and transitions. It cannot judge a busy room or a particular mix of hit sounds by ear.
