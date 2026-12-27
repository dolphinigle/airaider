extends Node

const DIRECTOR = preload("res://music/music_director.tscn")
var director
var errors := 0

func check(ok: bool, message: String) -> void:
    if not ok:
        push_error(message)
        errors += 1

func _ready() -> void:
    director = DIRECTOR.instantiate()
    add_child(director)
    call_deferred("run")

func run() -> void:
    var all: Dictionary = director.LIBRARY.data
    var credits: String = director.credits()
    check(FileAccess.file_exists("res://music/CREDITS.txt"), "Missing packaged soundtrack credits")
    var printed := FileAccess.get_file_as_string("res://music/CREDITS.txt")
    check(credits.contains("spring Guitar Quartet"), "Missing spring stem mix alteration notice")
    for publisher in all.credits.values():
        check(credits.contains(publisher.label) and credits.contains(publisher.url), "Missing publisher credit")
    for season in director.SEASONS:
        var heard := {}
        director.enter_hold(season)
        var first = director._active
        var id: String = director._last_hold[season]
        for track in all.hold:
            if season in track.seasons:
                if not heard.is_empty():
                    id = director._next_hold().id
                check(not heard.has(id), "Repeat within " + season)
                heard[id] = true
        for track in all.hold:
            if season in track.seasons:
                check(heard.has(track.id), "Wrong seasonal pool: " + track.id)
        if heard.size() > 1:
            check(director._next_hold().id != id, "Repeat at bag boundary")
        director.enter_hold("winter" if season != "winter" else "spring")
        check(director._active == first and first.playing, "Season change interrupted playback")
        first.seek(first.stream.get_length() - 0.08)
        await get_tree().create_timer(0.45).timeout
        check(not director._gap.is_stopped(), "No ambience interval after natural EOF")
        director.leave_music()
        check(director._gap.is_stopped(), "Ambient timer survived exit")

    var works: Array = all.hold.duplicate()
    works.append_array(all.victory)
    for pair in all.quest:
        works.append_array([pair.exploration, pair.battle])
    works.append_array(all.get("raid", {}).values())
    for track in works:
        check(ResourceLoader.exists("res://music/audio/%s.ogg" % track.id), "Unpackaged: " + track.id)
        if track.has("credit_note"):
            check(credits.contains(track.credit_note), "Missing work-specific credit: " + track.title)
        if track.has("license_url"):
            check(credits.contains(track.license_url) and printed.contains(track.license_url), "Wrong license URL: " + track.title)
        check(credits.contains(track.title) and credits.contains(track.source) and printed.contains(track.title), "Missing credit: " + track.title)

    var site: String = ""
    for key in all.routes:
        if "/" in key:
            site = key
            break
    check(not site.is_empty(), "No named sites")
    director.enter_quest(site)
    var pair: Dictionary = director._pairs[all.routes[site]]
    var explore = director._voices[pair.exploration.id]
    director.enter_quest(site)
    check(director._active == explore and explore.playing, "Wrong site exploration")
    var capture := AudioEffectCapture.new()
    capture.buffer_length = 1.5
    AudioServer.add_bus_effect(AudioServer.get_bus_index("Music"), capture)
    await get_tree().create_timer(1.3).timeout
    director.set_combat(true)
    var battle = director._voices[pair.battle.id]
    await get_tree().create_timer(0.25).timeout
    check(explore.volume_linear > 0 and battle.volume_linear > 0, "No audible overlap")
    director.set_combat(false)
    await get_tree().create_timer(1.35).timeout
    var parked: float = battle.get_playback_position()
    check(battle.stream_paused and explore.playing and not explore.stream_paused, "Quick reversal lost a cue")
    await get_tree().create_timer(0.35).timeout
    check(absf(battle.get_playback_position() - parked) < 0.05, "Inaudible battle cursor advanced")
    director.enter_battle(site)
    director.set_combat(true)
    await get_tree().create_timer(1.35).timeout
    check(battle.get_playback_position() > parked + 0.9, "Second battle restarted")
    check(explore.stream_paused and battle.playing, "Outgoing exploration still playing")
    var saved: float = explore.get_playback_position()
    director.set_combat(false)
    await get_tree().create_timer(1.35).timeout
    check(explore.get_playback_position() > saved + 0.9, "Exploration restarted")
    explore.seek(explore.stream.get_length() - 0.08)
    await get_tree().create_timer(0.45).timeout
    check(explore.playing and explore.get_playback_position() < 2.0, "Quest track did not loop")
    var terrain: String = site.get_slice("/", 0)
    director.enter_quest(terrain + "/future-site")
    check(director._pair.id == all.routes[terrain], "Future site missed its terrain fallback")
    director.leave_music()
    director.enter_battle("stronghold")
    check(director._pair.id == all.routes.stronghold and director._voices.size() == 1, "Hold raid missed its battle entrance")
    for raiders in all.get("raid", {}):
        director.enter_raid(raiders)
        check(director._active.stream.resource_path.ends_with(all.raid[raiders].id + ".ogg"), "Wrong raid music: " + raiders)
    director.enter_raid("nobody")
    check(director._pair.id == all.routes.stronghold, "A raider without music missed the stronghold's")
    await get_tree().create_timer(1.4).timeout
    check(director._active.playing and not director._active.stream_paused, "Stale fade stopped new playback")
    capture.clear_buffer()
    await get_tree().create_timer(1.0).timeout
    var frames := capture.get_buffer(capture.get_frames_available())
    var peak := 0.0
    for frame in frames:
        peak = maxf(peak, maxf(absf(frame.x), absf(frame.y)))
    check(peak > 0.001 and peak < 1.0, "Expected audible unclipped Music bus signal")
    print("Music bus capture: %d frames, peak %.4f" % [frames.size(), peak])
    director.enter_victory("quest-one", "winter")
    var fanfare = director._active
    await get_tree().create_timer(0.3).timeout
    var cursor: float = fanfare.get_playback_position()
    director.set_combat(false)
    director.enter_victory("quest-one", "winter")
    check(director._active == fanfare and fanfare.get_playback_position() >= cursor, "Reward restarted victory")
    var first_arrangement = fanfare.stream
    check(not first_arrangement.loop, "Victory must play once")
    fanfare.seek(first_arrangement.get_length() - 0.2)
    await get_tree().create_timer(1.0).timeout
    var winter = director._active
    check(director._last_hold.winter in director._voices and winter.stream != first_arrangement, "Seasonal hold did not follow victory")
    director.enter_victory("quest-one", "winter")
    director.enter_hold("winter")
    check(director._active == winter, "Reward or hold restarted the seasonal track")
    director.enter_victory("quest-two", "spring")
    check(director._active.stream != first_arrangement, "Consecutive wins repeated a variation")
    var early_fanfare = director._active
    director.enter_hold("spring")
    check(director._voices.get(director._last_hold.spring) == director._active, "Leaving rewards did not start spring music")
    await get_tree().create_timer(1.4).timeout
    check(not is_instance_valid(early_fanfare), "Leaving rewards kept the fanfare playing")
    director.leave_music()
    await get_tree().create_timer(1.4).timeout
    check(director.get_child_count() == 1, "Exit retained audio players")
    print("Music playback check: %d hold tracks, %d quest pairs, %d errors" % [
        all.hold.size(), all.quest.size(), errors])
    get_tree().quit(1 if errors else 0)
