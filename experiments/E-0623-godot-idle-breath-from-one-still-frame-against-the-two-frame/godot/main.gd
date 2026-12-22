extends Node2D
# Renders the demo's clips (run.sh). Arguments after "--": scene=unit unit=0 | scene=line k=1.0 step=300 speed=1.5 move=1.7
const UNITS := "/home/irvan/airaider/4/v5/public/img/units/"
const FPS := 60.0
const SWAP := 520.0 # ms, v5/src/web/look.ts PLAYS.idle
var tick := 0
var live: Array[Dictionary] = []

func arg(name: String, other: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with(name + "="): return a.substr(name.length() + 1)
	return other

func picture(path: String) -> ImageTexture:
	var im := Image.load_from_file(path)
	im.convert(Image.FORMAT_RGBA8); im.premultiply_alpha(); im.generate_mipmaps()
	return ImageTexture.create_from_image(im)

func v(a: Array) -> Vector2: return Vector2(a[0], a[1])
func seg(s: Dictionary) -> Vector4: return Vector4(s.a[0], s.a[1], s.b[0], s.b[1])

func stand(u: Dictionary, mode: int, at: Vector2, k: float) -> void: # at: where the ground point (canvas centre line) lands
	var base: String = UNITS + u.key
	var fx: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(base + ".fx.json")).frames.idle
	var a := picture(base + "-idle.webp"); var b := picture(base + "-idle-b.webp")
	var size := Vector2(a.get_width(), a.get_height()); var pt: Dictionary = fx.points
	var mid: float = (fx.box[0] + fx.box[2]) / 2.0; var low := 496.0
	var g := Gradient.new(); g.offsets = PackedFloat32Array([0.0, 0.6, 1.0]); g.colors = PackedColorArray([Color(0, 0, 0, 0.5), Color(0, 0, 0, 0.3), Color(0, 0, 0, 0)])
	var gt := GradientTexture2D.new(); gt.gradient = g; gt.width = 256; gt.height = 256; gt.fill = GradientTexture2D.FILL_RADIAL; gt.fill_from = Vector2(0.5, 0.5); gt.fill_to = Vector2(1.0, 0.5)
	var sh := Sprite2D.new(); sh.texture = gt; sh.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	var w: float = (fx.box[2] - fx.box[0]) * 0.92 * k; sh.scale = Vector2(w / 256.0, w * 0.17 / 256.0); sh.position = at; add_child(sh)
	var s := Sprite2D.new(); s.texture = a; s.centered = false; s.scale = Vector2(k, k)
	s.position = (at - Vector2(mid, low) * k).round()
	var m := ShaderMaterial.new(); m.shader = load("res://breath.gdshader")
	m.set_shader_parameter("tex", a); m.set_shader_parameter("size", size); m.set_shader_parameter("mode", mode); m.set_shader_parameter("sharp", k > 0.75)
	m.set_shader_parameter("ground", Vector2(v(pt.ground).x, low)); m.set_shader_parameter("neck", v(pt.neck)); m.set_shader_parameter("chest", v(pt.chest)); m.set_shader_parameter("belt", v(pt.belt))
	for n in ["lift", "wide", "sway", "tilt", "body"]: m.set_shader_parameter(n, float(u[n]) * (1.0 if n == "body" else float(arg("move", "1"))))
	m.set_shader_parameter("pins", u.planted.size()); m.set_shader_parameter("helds", u.held.size()); m.set_shader_parameter("looses", u.loose.size())
	m.set_shader_parameter("pin", u.planted.map(seg)); m.set_shader_parameter("pin_r", u.planted.map(func(x): return float(x.r)))
	m.set_shader_parameter("pin_fall", u.planted.map(func(x): return float(x.fall))); m.set_shader_parameter("feet", v(u.feet))
	m.set_shader_parameter("held", u.held.map(seg)); m.set_shader_parameter("held_r", u.held.map(func(x): return float(x.r))); m.set_shader_parameter("grip", u.held.map(func(x): return v(x.grip)))
	m.set_shader_parameter("loose", u.loose.map(func(x): return Vector4(x.box[0], x.box[1], x.box[2], x.box[3]))); m.set_shader_parameter("loose_a", u.loose.map(func(x): return float(x.amp) * float(arg("move", "1"))))
	s.material = m; add_child(s)
	live.append({m = m, a = a, b = b, u = u, mode = mode})

func _ready() -> void:
	var units: Array = JSON.parse_string(FileAccess.get_file_as_string(ProjectSettings.globalize_path("res://").path_join("../units.json")))
	if arg("scene", "unit") == "unit":
		var u: Dictionary = units[int(arg("unit", "0"))]
		for i in 3: stand(u, i, Vector2(220 + 440 * i, 506), 1.0)
	else:
		var k := float(arg("k", "1")); var step := float(arg("step", "330")) * k; var y := float(arg("y", "506"))
		var order := [3, 0, 1, 2, 4]
		for i in 5: stand(units[order[i]], 2, Vector2((float(arg("left", "210")) * k) + step * i, y), k)
	show_tick()

func show_tick() -> void:
	for l in live:
		if l.mode == 0: l.m.set_shader_parameter("tex", l.a if int(floor(tick * 1000.0 / FPS / SWAP + 1e-6)) % 2 == 0 else l.b)
		else: l.m.set_shader_parameter("turn", fposmod(tick * float(arg("speed", "1")) / float(l.u.period) + float(l.u.phase), 1.0))

func _process(_d: float) -> void:
	tick += 1; show_tick()
