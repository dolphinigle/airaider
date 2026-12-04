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
    check(all.hold.size() >= 20, "At least 20 distinct hold works")
    for season in director.SEASONS:
        director._last_hold = ""
        director._remaining.clear()
        director.leave_music()
        director.enter_hold(season)
        check(director._current_id == "guitar-quartet-" + season, "Missing seasonal entrance")
        var heard := {}
        for i in all.hold.size():
            if i:
                director._play_hold()
            check(not heard.has(director._last_hold), "Repeated a hold track within a cycle")
            check(director._players[director._active].playing, "Silent hold stream")
            heard[director._last_hold] = true
        var previous: String = director._last_hold
        director._play_hold()
        check(director._last_hold != previous, "Repeated at cycle boundary")
        var active: int = director._active
        director.enter_hold(season)
        check(active == director._active, "Room switch restarted music")
    director._on_finished(director._active)
    check(not director._gap.is_stopped(), "Missing ambience interval")
    var names := {}
    for track in all.battle:
        director.enter_battle(track.location)
        check(director._current_id == track.id, "Wrong battle recording: " + str(track.location))
        check(director._players[director._active].playing, "Silent battle stream")
        check(director._gap.is_stopped(), "A queued hold cue survived combat")
        var player: int = director._active
        director.enter_battle(track.location)
        check(player == director._active, "Repeated fight event restarted music")
        check(not names.has(track.id), "A battle cue is shared")
        names[track.id] = true
        director._on_finished(player)
        check(director._current_id == track.id and player != director._active, "Long fight lost its cue")
    director.enter_battle("waterside/bandits")
    var key := "waterside/bandits" if director._battle.has("waterside/bandits") else "waterside"
    check(director._current_id == director._battle[key].id, "Named site routing failed")
    var capture := AudioEffectCapture.new()
    capture.buffer_length = 1.5
    AudioServer.add_bus_effect(AudioServer.get_bus_index("Music"), capture)
    director.enter_hold("autumn")
    director.leave_music()
    director.enter_battle(all.battle[0].location)
    await get_tree().create_timer(0.85).timeout
    check(director._players[director._active].playing, "Stale fade stopped the new track")
    check(not director._players[1 - director._active].playing, "Old music continued after fade")
    # Sample the track at steady gain after the crossfade and command queue have drained.
    capture.clear_buffer()
    await get_tree().create_timer(1.0).timeout
    var frames := capture.get_buffer(capture.get_frames_available())
    var peak := 0.0
    for frame in frames:
        peak = maxf(peak, maxf(absf(frame.x), absf(frame.y)))
    check(peak > 0.001 and peak < 1.0, "Expected audible unclipped Music bus signal")
    print("Music bus capture: %d frames, peak %.4f" % [frames.size(), peak])
    director.leave_music()
    await get_tree().create_timer(0.85).timeout
    check(not director._players[0].playing and not director._players[1].playing, "Exit left audio playing")
    for track in all.hold + all.battle:
        check(director.credits().contains(track.title), "Missing credit: " + str(track.title))
    print("Music playback check: %d hold tracks, %d battle tracks, %d errors" % [
        all.hold.size(), all.battle.size(), errors])
    get_tree().quit(1 if errors else 0)
