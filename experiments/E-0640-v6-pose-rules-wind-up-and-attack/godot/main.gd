extends Node2D
# E-0640 round 15: the approved walk motion (E-0634 page/engine.js and acts.js) in Godot itself. Two opposite steps: the legs close, the pictures swap, the legs open.
# Arguments after "--": dir=<pictures and marks.json> scene=pair units=<a,b,..> (left: the bare swap, right: the motion; one unit after another, CYCLE frames each) | scene=line units=<..> k=0.55
const STEP := 26        # frames of one step at 60 a second (0.43 s)
const CYCLE := 52
const SPAN := 60       # frames given to each unit of scene=pair: one cycle and a margin to cut in
const GROUND := 505.0
const CELL := 16
var frames := {}        # "unit-a" -> the picture as a mesh
var units: PackedStringArray
var tick := -5          # Movie Maker's first frames are dropped

func arg(n: String, other: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with(n + "="): return a.substr(n.length() + 1)
	return other
func v(a) -> Vector2: return Vector2(a[0], a[1])
func norm(a: float) -> float: return wrapf(a, -PI, PI)
func turn_about(c: Vector2, a: float, to: Vector2) -> Transform2D: # turn by a about c, c lands on to
	var t := Transform2D(a, Vector2.ZERO); t.origin = to - t.basis_xform(c); return t
func bone(h: Vector2, e: Vector2, h2: Vector2, e2: Vector2) -> Transform2D: # takes h-e to h2-e2: turn, shift, stretch along it
	var t := turn_about(h, norm((e2 - h2).angle() - (e - h).angle()), h2); var u := (e2 - h2).normalized(); var l := (e2 - h2).length() / maxf((e - h).length(), 1.0) - 1.0
	var s := Transform2D(Vector2(1 + l * u.x * u.x, l * u.x * u.y), Vector2(l * u.x * u.y, 1 + l * u.y * u.y), Vector2.ZERO); s.origin = h2 - s.basis_xform(h2)
	return s * t

func load_frame(dir: String, unit: String, side: String, m: Dictionary) -> Dictionary:
	var im := Image.load_from_file(dir + unit + "-" + side + ".png"); im.convert(Image.FORMAT_RGBA8)
	var w := im.get_width(); var h := im.get_height(); var nx := ceili(w / float(CELL)); var ny := ceili(h / float(CELL)); var pts := PackedVector2Array(); var uv := PackedVector2Array()
	for j in ny + 1: for i in nx + 1:
		var p := Vector2(minf(w, i * CELL), minf(h, j * CELL)); pts.append(p); uv.append(p / Vector2(w, h))
	var full := {}
	for j in ny: for i in nx:
		if not im.get_region(Rect2i(i * CELL, j * CELL, mini(CELL, w - i * CELL), mini(CELL, h - j * CELL))).is_invisible(): full[Vector2i(i, j)] = true
	var cells: Array[Vector2i] = []
	for i in nx: for j in ny: # in columns: the leg further right is painted last, on top
		var near := false
		for a in 3: for b in 3: near = near or full.has(Vector2i(i + a - 1, j + b - 1))
		if near: cells.append(Vector2i(i, j))
	if side == "b": cells.reverse()  # walk B: the near leg is the left one, painted last
	var idx := PackedInt32Array()
	for c in cells:
		var a := c.y * (nx + 1) + c.x; idx.append_array([a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1])
	im.premultiply_alpha(); im.generate_mipmaps()
	var f := {pts = pts, uv = uv, idx = idx, tex = ImageTexture.create_from_image(im), m = m, side = side}; weigh(f); return f

func weigh(f: Dictionary) -> void: # the pull of every body part at every mesh point
	var m: Dictionary = f.m; var parts := []
	if m.neck and m.crown: parts.append({n = "head", a = v(m.neck), b = v(m.crown), c = 44.0, s = 22.0, k = 1.0})
	for q in [["nearShoulder", "nearHand", "armN", 16.0, 16.0], ["farShoulder", "farHand", "armF", 12.0, 14.0]]:
		if m[q[0]] and m[q[1]]: parts.append({n = q[2], a = v(m[q[0]]), b = v(m[q[1]]), c = q[3], s = q[4], k = 1.0})
	for i in m.tools.size(): parts.append({n = "tool%d" % i, a = v(m.tools[i].grip), b = v(m.tools[i].tip), c = 14.0, s = 12.0, k = 1.6})
	for i in m.loose.size(): parts.append({n = "loose%d" % i, a = v(m.loose[i].root), b = v(m.loose[i].end), c = 10.0, s = 16.0, k = 0.8})
	parts.append({n = "legN", a = v(m.belly) + Vector2(6, 12), b = v(m.nearFoot), c = 24.0, s = 18.0, k = 1.0}); parts.append({n = "legF", a = v(m.belly) + Vector2(-2, 12), b = v(m.farFoot), c = 20.0, s = 18.0, k = 1.0})
	for p in parts:
		var w := PackedFloat32Array(); var d: Vector2 = p.b - p.a
		for x in f.pts:
			var t := clampf((x - p.a).dot(d) / maxf(d.length_squared(), 1.0), 0, 1); var g: float = p.k * exp(-pow(maxf(0, (x - p.a - d * t).length() - p.c) / p.s, 2))
			if p.n.begins_with("arm"): g *= clampf(t * 2.2 + 0.15, 0, 1)
			if p.n.begins_with("leg"): g *= clampf((x.y - p.a.y) / 40.0 + 0.1, 0, 1)
			w.append(g)
		p.w = w
	f.parts = parts

func step_pose(f: Dictionary, share: float, p: float) -> PackedVector2Array: # share: 1 legs as drawn, 0 together; p: 0..1 through the step
	var m: Dictionary = f.m; var first := p < 0.5; var lead := "near" if f.side == "a" else "far"; var trail := "far" if f.side == "a" else "near"; var air := trail if first else lead
	var up := 26.0 * sin(PI * p); var bob := -10.0 * sin(PI * p) + 5.0 * exp(-pow((p - 0.1) / 0.09, 2)); var lean := 0.02; var belly := v(m.belly); var mx: float = (m.nearFoot[0] + m.farFoot[0]) / 2.0; var T := {}
	var body := func(q: Vector2) -> Vector2: return belly + (q - belly).rotated(lean * clampf((belly.y + 30 - q.y) / 90.0, 0, 1)) + Vector2(0, bob * clampf((GROUND - q.y) / 120.0, 0, 1))
	T.head = turn_about(v(m.neck), lean + 0.02 * sin(TAU * p - 0.8), body.call(v(m.neck)))
	for s in ["near", "far"]:
		var leg: Dictionary = f.parts.filter(func(z): return z.n == ("legN" if s == "near" else "legF"))[0]; var e := v(m[s + "Foot"])
		T[leg.n] = bone(leg.a, e, body.call(leg.a), Vector2(mx + (e.x - mx) * share, e.y - (up if air == s else 0.0)))
		if not (m[s + "Shoulder"] and m[s + "Hand"]): continue
		var S := v(m[s + "Shoulder"]); var H := v(m[s + "Hand"]); var held: Array = range(m.tools.size()).filter(func(i): return v(m.tools[i].grip).distance_to(H) < 45)
		var arm := turn_about(S, norm(PI / 2 - (H - S).angle()) * (1 - share) * (0.22 if held else 0.5), body.call(S)); T["armN" if s == "near" else "armF"] = arm
		for i in held: var g := v(m.tools[i].grip); T["tool%d" % i] = turn_about(g, 0.03 * sin(TAU * p), arm * g)
	var swing := 0.11 * sin(TAU * p - 1.3); var out := PackedVector2Array(); out.resize(f.pts.size())
	for k in f.pts.size():
		var q: Vector2 = f.pts[k]; var b: Vector2 = body.call(q); var sum := b * 0.1; var n := 0.1
		for part in f.parts:
			var w: float = part.w[k]
			if w < 0.004: continue
			if part.n.begins_with("loose"): # hair, tail, cloth: hung from the root, late
				var high: bool = part.a.y < m.neck[1] + 12; var root: Vector2 = T.head * part.a if high else body.call(part.a); var base: Vector2 = T.head * q if high else b
				sum += (root + (base - root).rotated(swing * clampf(q.distance_to(part.a) / part.a.distance_to(part.b), 0, 1.2))) * w; n += w
			elif T.has(part.n): sum += (T[part.n] * q) * w; n += w
		out[k] = sum / n
	return out

func mid(m: Dictionary) -> float: return (m.head[0] + m.neck[0] + m.belly[0]) / 3.0
func stride(m: Dictionary) -> float: return absf(m.nearFoot[0] - m.farFoot[0])
func show_mesh(f: Dictionary, pts: PackedVector2Array, at: Transform2D) -> void:
	RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), f.idx, at * pts, PackedColorArray([Color.WHITE]), f.uv, PackedInt32Array(), PackedFloat32Array(), f.tex.get_rid())
func walker(u: String, bare: bool, t: int, foot: Vector2, k: float) -> void: # foot: where the middle of the figure meets the ground
	var n := t / STEP % 2; var p := (t % STEP) / float(STEP); var A: Dictionary = frames[u + "-a"]; var B: Dictionary = frames[u + "-b"]
	var f: Dictionary = [A, B][n] if bare else (A if (p < 0.5) != (n == 1) else B); var at := Transform2D(0, Vector2(k, k), 0, foot - Vector2(mid(f.m), GROUND) * k)
	show_mesh(f, f.pts if bare else step_pose(f, 1 - 1.5 * p if p < 0.5 else 1 - 1.5 * (1 - p), p), at)
func room(x0: float, w: float, h: float, speed: float, t: int) -> void: # a wall and a plank floor sliding by; whole planks a cycle, so the clip loops
	var y := h - 44; var way := speed * CYCLE; var plank := way / maxf(1, roundf(way / 90.0)); var s := speed * t
	draw_rect(Rect2(x0, y, w, 44), Color("7b5a3c")); draw_rect(Rect2(x0, y, w, 4), Color("5f432b"))
	var x := x0 - fposmod(s, plank)
	while x < x0 + w: 
		if x >= x0: draw_rect(Rect2(x, y, 4, 44), Color("5f432b"))
		x += plank
func puff(at: Vector2, u: float) -> void:
	if u <= 0 or u >= 1: return
	var a := 0.75 * (1 - u); var c := Color(0.94 * a, 0.886 * a, 0.784 * a, a) # premultiplied, as the pictures
	for q in [[-1.0, 9.0], [-0.35, 12.0], [0.5, 8.0]]: draw_circle(at + Vector2(q[0] * 21 * (0.4 + u), -5 - 10 * u), q[1] * 0.8 * (0.5 + u), c, true, -1, true)

func _ready() -> void:
	var dir := arg("dir", ""); var marks: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(dir + "marks.json")); units = arg("units", "").split(",")
	for u in units: frames[u + "-a"] = load_frame(dir, u, "a", marks[u]["walk"]); frames[u + "-b"] = load_frame(dir, u, "b", marks[u]["walk-b"])
	var mat := CanvasItemMaterial.new(); mat.blend_mode = CanvasItemMaterial.BLEND_MODE_PREMULT_ALPHA; material = mat; texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
func _process(_d: float) -> void: tick += 1; queue_redraw()
func _draw() -> void:
	var t := maxi(tick, 0)
	if arg("scene", "pair") == "line":
		var k := float(arg("k", "0.55")); var row := 6
		for i in units.size(): walker(units[i], false, (t + i * 9) % CYCLE, Vector2(105 + 200 * (i % row), 235 + 240 * (i / row)), k)
		return
	var u := units[mini(t / SPAN, units.size() - 1)]; t = (t % SPAN) % CYCLE; var A: Dictionary = frames[u + "-a"]; var L := stride(A.m); var speed := L * 0.9 / STEP; var h := 470.0
	for i in 2:
		var x := 420.0 * i; room(x, 420, h, speed, t); walker(u, i == 0, t, Vector2(x + 210, h - 30), 1.0)
		if i == 1: puff(Vector2(x + 210 + maxf(A.m.nearFoot[0], A.m.farFoot[0]) - mid(A.m) - speed * (t % STEP), h - 34), (t % STEP) / float(STEP) * 1.6)
