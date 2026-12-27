extends Node
## Keep one director above game scenes. enter_quest starts the site's exploration
## music. set_combat follows the fight the player sees, including its end.

const LIBRARY = preload("res://music/library.json")
const SEASONS = ["spring", "summer", "autumn", "winter"]
const MUSIC_BUS = &"Music"
const TRANSITION := 1.1

class Voice extends AudioStreamPlayer:
    var fade: Tween
    var victory := false

    func fade_to(level: float) -> void:
        if fade:
            fade.kill()
        fade = create_tween()
        fade.tween_property(self, "volume_linear", level, TRANSITION)

    func park() -> void:
        fade_to(0.0)
        fade.tween_callback(set.bind("stream_paused", true))

    func retire() -> void:
        if not playing or stream_paused:
            queue_free()
            return
        fade_to(0.0)
        fade.tween_callback(queue_free)


var _pairs := {}
var _bags := {}
var _last_hold := {}
var _season := ""
var _place := ""
var _victory_key := ""
var _last_victory := -1
var _pair := {}
var _active: Voice
var _voices := {}
var _gap := Timer.new()


func _ready() -> void:
    for pair in LIBRARY.data.quest:
        _pairs[pair.id] = pair
    if AudioServer.get_bus_index(MUSIC_BUS) < 0:
        AudioServer.add_bus()
        AudioServer.set_bus_name(AudioServer.bus_count - 1, MUSIC_BUS)
        AudioServer.set_bus_volume_db(AudioServer.bus_count - 1, -6.0)
    _gap.one_shot = true
    add_child(_gap)
    _gap.timeout.connect(_play_hold)


func enter_hold(season: String) -> void:
    if season not in SEASONS:
        push_error("Unknown music season: " + season)
        return
    if not _season.is_empty() and not (_active and _active.victory):
        _season = season
        return
    leave_music()
    _season = season
    _play_hold()


func _next_hold() -> Dictionary:
    var bag: Array = _bags.get(_season, [])
    if bag.is_empty():
        for track in LIBRARY.data.hold:
            if _season in track.seasons:
                bag.append(track)
        bag.shuffle()
        if bag.size() > 1 and bag.back().id == _last_hold.get(_season, ""):
            var first: Dictionary = bag.front()
            bag[0] = bag.back()
            bag[-1] = first
        _bags[_season] = bag
    var next: Dictionary = bag.pop_back()
    _last_hold[_season] = next.id
    return next


func _play_hold() -> void:
    if _season.is_empty():
        return
    _play(_next_hold(), false)


func enter_quest(location: String, in_combat := false) -> void:
    if _place != location or _pair.is_empty():
        leave_music()
        var routes: Dictionary = LIBRARY.data.routes
        var id: String = routes.get(location, routes.get(location.get_slice("/", 0), ""))
        if not _pairs.has(id):
            push_error("Unknown quest music location: " + location)
            return
        _place = location
        _pair = _pairs[id]
    set_combat(in_combat)


func set_combat(on: bool) -> void:
    if not _pair.is_empty():
        _play(_pair.battle if on else _pair.exploration, true)


func enter_battle(location: String) -> void:
    enter_quest(location, true)


# D-1103 point 3071: a raid on the fort plays its raiders' own recording ("bandits"); raiders with none, the stronghold's battle.
func enter_raid(raiders: String) -> void:
    var raids: Dictionary = LIBRARY.data.get("raid", {})
    if not raids.has(raiders):
        enter_battle("stronghold")
        return
    if _place != "raid/" + raiders:
        leave_music()
        _place = "raid/" + raiders
        _pair = {"exploration": raids[raiders], "battle": raids[raiders]}
    set_combat(true)


func enter_victory(quest_id: String, season: String) -> void:
    if season not in SEASONS:
        push_error("Unknown victory season: " + season)
        return
    if _victory_key == quest_id:
        _season = season
        return
    leave_music()
    _victory_key = quest_id
    _season = season
    var cues: Array = LIBRARY.data.victory
    _last_victory = randi_range(0, cues.size() - 1) if _last_victory < 0 else (_last_victory + 1) % cues.size()
    _play(cues[_last_victory], false, true)


func leave_music() -> void:
    _gap.stop()
    _season = ""
    _place = ""
    _victory_key = ""
    _pair = {}
    _active = null
    for voice in _voices.values():
        voice.retire()
    _voices.clear()


func _play(track: Dictionary, looped: bool, victory := false) -> void:
    var voice: Voice = _voices.get(track.id)
    if voice != null and voice == _active:
        return
    if voice == null:
        var path := "res://music/audio/%s.ogg" % track.id
        var stream := load(path) as AudioStreamOggVorbis
        if stream == null:
            push_error("Missing packaged music: " + path)
            return
        voice = Voice.new()
        voice.victory = victory
        stream.loop = looped
        voice.stream = stream
        voice.bus = MUSIC_BUS
        voice.volume_linear = 0.0
        add_child(voice)
        _voices[track.id] = voice
        if not looped:
            voice.finished.connect(_music_finished.bind(voice, track.id))
        voice.play(float(track.get("entry_seconds", 0.0)))
    else:
        voice.stream_paused = false
    if _active:
        _active.park()
    _active = voice
    if not victory:
        voice.fade_to(1.0)
    else:
        voice.volume_linear = 1.0


func _music_finished(voice: Voice, id: String) -> void:
    if voice == _active:
        _voices.erase(id)
        _active = null
        voice.queue_free()
        if voice.victory:
            _play_hold()
        else:
            _gap.start(randf_range(12.0, 28.0))


func credits() -> String:
    var tracks: Array = LIBRARY.data.hold.duplicate()
    tracks.append_array(LIBRARY.data.victory)
    for pair in LIBRARY.data.quest:
        tracks.append_array([pair.exploration, pair.battle])
    tracks.append_array(LIBRARY.data.get("raid", {}).values())
    var lines := PackedStringArray(["The spring Guitar Quartet recording uses a game-specific stem balance."])
    var credited := {}
    for track in tracks:
        if credited.has(track.id):
            continue
        credited[track.id] = true
        var license_url := str(track.get("license_url", ""))
        if license_url.is_empty():
            license_url = "https://creativecommons.org/licenses/by/%s/" % str(track.license).get_slice(" ", 2)
            if track.license == "CC0 1.0":
                license_url = "https://creativecommons.org/publicdomain/zero/1.0/"
        var publisher: Dictionary = LIBRARY.data.credits.get(track.artist, {})
        var credit := "" if publisher.is_empty() else "\n%s · %s" % [publisher.label, publisher.url]
        if track.has("credit_note"):
            credit += "\n" + str(track.credit_note)
        lines.append("%s — %s. %s. Level adjustment and encoding.\n%s · %s%s" % [
            track.title, track.artist, track.license, track.source, license_url, credit])
    return "\n\n".join(lines)
