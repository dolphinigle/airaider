extends Node
## Add one instance to the desktop shell, above scenes that change during play.
## Call enter_hold on home, enter_battle on combat, and leave_music on exit.

const LIBRARY = preload("res://music/library.json")
const SEASONS = ["spring", "summer", "autumn", "winter"]
const MUSIC_BUS = &"Music"
const TRANSITION := 0.65

var _rng := RandomNumberGenerator.new()
var _hold: Array
var _battle := {}
var _remaining: Array = []
var _season := "spring"
var _mode := ""
var _last_hold := ""
var _current_id := ""
var _current_battle := ""
var _players: Array[AudioStreamPlayer] = []
var _active := 0
var _fade: Tween
var _gap := Timer.new()


func _ready() -> void:
    _rng.randomize()
    _hold = LIBRARY.data.hold
    for track in LIBRARY.data.battle:
        _battle[track.location] = track
    if AudioServer.get_bus_index(MUSIC_BUS) < 0:
        AudioServer.add_bus()
        AudioServer.set_bus_name(AudioServer.bus_count - 1, MUSIC_BUS)
        AudioServer.set_bus_volume_db(AudioServer.bus_count - 1, -6.0)
    for i in 2:
        var player := AudioStreamPlayer.new()
        player.bus = MUSIC_BUS
        add_child(player)
        player.finished.connect(_on_finished.bind(i))
        _players.append(player)
    _gap.one_shot = true
    add_child(_gap)
    _gap.timeout.connect(_play_hold)


func enter_hold(season: String) -> void:
    if season not in SEASONS:
        push_error("Unknown music season: " + season)
        return
    _season = season
    if _mode == "hold":
        return
    _mode = "hold"
    _current_battle = ""
    _play_hold()


func _play_hold() -> void:
    if _mode != "hold":
        return
    if _remaining.is_empty():
        _remaining = _hold.duplicate()
    var weights := PackedFloat32Array()
    for track in _remaining:
        var weight := 2.0 if _season in track.seasons else 1.0
        if _last_hold == track.id and _remaining.size() > 1:
            weight = 0.0
        weights.append(weight)
    var index := _rng.rand_weighted(weights)
    # The first entrance introduces the home theme. Subsequent entrances use the bag.
    if _last_hold.is_empty():
        for i in _remaining.size():
            if _remaining[i].get("seasonal_mixes", false):
                index = i
                break
    var next: Dictionary = _remaining[index]
    var file_id := str(next.id)
    if next.get("seasonal_mixes", false):
        file_id += "-" + _season
    if _play(file_id):
        _remaining.remove_at(index)
        _last_hold = next.id


func enter_battle(location: String) -> void:
    var key := location if _battle.has(location) else location.get_slice("/", 0)
    if not _battle.has(key):
        leave_music()
        push_error("Unknown battle music location: " + location)
        return
    if _mode == "battle" and _current_battle == key:
        return
    _gap.stop()
    var track: Dictionary = _battle[key]
    if _play(track.id, float(track.entry_seconds)):
        _mode = "battle"
        _current_battle = key


func leave_music() -> void:
    _mode = ""
    _current_battle = ""
    _current_id = ""
    _gap.stop()
    if _fade:
        _fade.kill()
    _fade = create_tween().set_parallel(true)
    for player in _players:
        _fade.tween_property(player, "volume_linear", 0.0, TRANSITION)
    _fade.chain().tween_callback(_stop_all)


func _stop_all() -> void:
    for player in _players:
        player.stop()


func _play(file_id: String, start := 0.0) -> bool:
    var path := "res://music/audio/%s.ogg" % file_id
    var stream := load(path) as AudioStreamOggVorbis
    if stream == null:
        push_error("Missing packaged music: " + path)
        return false
    if _fade:
        _fade.kill()
    var outgoing := _players[_active]
    _active = 1 - _active
    var incoming := _players[_active]
    incoming.stop()
    incoming.stream = stream
    incoming.volume_linear = 0.0
    incoming.play(start)
    _current_id = file_id
    _fade = create_tween().set_parallel(true)
    _fade.tween_property(incoming, "volume_linear", 1.0, TRANSITION)
    _fade.tween_property(outgoing, "volume_linear", 0.0, TRANSITION)
    _fade.chain().tween_callback(outgoing.stop)
    return true


func _on_finished(index: int) -> void:
    if index != _active:
        return
    if _mode == "hold":
        _gap.start(_rng.randf_range(12.0, 28.0))
    elif _mode == "battle":
        var track: Dictionary = _battle[_current_battle]
        _play(track.id, float(track.entry_seconds))


func credits() -> String:
    var lines := PackedStringArray()
    for track in _hold + LIBRARY.data.battle:
        var changes := "Level adjustment and encoding."
        if track.get("seasonal_mixes", false):
            changes = "Four seasonal stem mixes, level adjustment and encoding."
        var license_url := "https://creativecommons.org/licenses/by/" + str(track.license).get_slice(" ", 2) + "/"
        if track.license == "CC0 1.0":
            license_url = "https://creativecommons.org/publicdomain/zero/1.0/"
        lines.append("%s — %s. %s %s\n%s · %s" % [
            track.title, track.artist, track.license, changes, track.source, license_url])
    return "\n\n".join(lines)
