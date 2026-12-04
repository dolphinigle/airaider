# Add music to Airaider

The v5 browser game and v6 Godot music director read the same [catalog](../../apps/game/music/library.json). It ships with 200 base recordings, 50 for each season, and 50 quest pairs. The final [Ogg Vorbis masters](../../apps/game/music/audio) work offline.

## Ask an AI to extend the soundtrack

> Add three full-length instrumental recordings to autumn at the hold. Follow v6/tools/music/README.md. Look for played strings, reeds or keys that can sit under conversation and room sounds. Use different compositions from the shipped catalog. Verify commercial game distribution and editing rights on the artist’s site. Add the source hash, attribution and offline masters. Report the titles, lengths and checks.

> Add one exploration and battle pair for waterside/bandits. Choose two distinct pieces that share a musical setting and make combat audible. Keep the other assignments. For exploration, listen for a pulse or melodic line under footsteps. For battle, audition the opening crossfade under hits and choose an entry where the fight rhythm is already audible. Ambient recordings are welcome in the seasonal hold pools. Try two fights in the same quest and check both tracks resume. Follow v6/tools/music/README.md.

## Add and check a recording

1. Audition the recording against its intended scene. Check the artist’s original page and commercial adaptation terms. Preserve any required contributors, publisher credit, links and change notice. The supported licences are CC BY 3.0, CC BY 4.0 and CC0 1.0. Enter the publisher’s label and URL under `credits` for a new artist.
2. Download the original to `~/airaider-assets/v6/music-sources/<id>.mp3`. Record its SHA-256, original work page, direct download URL, artist, title and licence. Use a new stable lowercase ID. Add a hold row with exactly one season, or a quest pair with a stable pair ID, terrain, and two nested recordings. Choose the first battle entrance on a strong attack in a sustained passage, and set `entry_seconds` there. The next fight resumes the same playhead.
3. For a quest pair, assign at least one named site under `routes`. Named site IDs come from the [location roster](../../../docs/design/location-coverage.json). Each terrain also has a default. Keep previous assignments unless the change calls for replacing them. Print any location’s two titles with `python3 v6/tools/music/prepare.py routes waterside/bandits`, or omit the location for the full list.
4. Run `python3 v6/tools/music/prepare.py master <track-id>` for each new recording, regenerate the portable attribution file with `python3 v6/tools/music/prepare.py credits > v6/apps/game/music/CREDITS.txt`, then run `python3 v6/tools/music/prepare.py check`. Python 3 and FFmpeg with libvorbis are required. The tool can download a missing source and verifies its hash. It masters at 48 kHz stereo. Combat targets −14 LUFS with a 7 LU loudness range for wide recordings. Other music targets −19 LUFS. The check decodes each master, checks true peaks, and measures the first three seconds and the following passage at each battle entrance. The existing spring guitar quartet uses the original ZIP and its stem recipe.
5. Run `GODOT=/absolute/path/to/godot v6/tools/music/test/run.sh` with Godot 4.5.1 .NET. For a local .NET install, export `DOTNET_ROOT` and put it on `PATH`. The check imports a disposable host, exports a PCK and drives the production music director from that PCK. Check the opening, return to travel, second fight and credits in the v5 browser game. Commit the catalog and masters together. Keep the verified original in the author cache.

## Connect the Godot client

Instance [music_director.tscn](../../apps/game/music/music_director.tscn) above the changing screens. The project root is `v6/apps/game`. Include all music resources and the JSON in the export. The package test provides an export preset.

- Call `enter_hold("spring")` on arrival and supply the new lowercase season when the calendar turns. The current track finishes. Each season has its own shuffle pool and uses every piece before repeating.
- Call `enter_quest(site_id)` on departure, `set_combat(true)` as the fight appears and `set_combat(false)` when travel resumes. The two tracks crossfade over 1.1 seconds. The outgoing track pauses as its fade finishes. Each resumes its own position inside that quest. Use `enter_battle("stronghold")` for a home raid.
- Call `enter_hold(season)` on homecoming and `leave_music()` when leaving scored gameplay. Bind volume and mute to the Music bus, which starts at −6 dB. Display `credits()` in the release credits screen.
