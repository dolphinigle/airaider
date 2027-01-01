// Many small bits of one kind (sparks, embers, smoke), all in one drawing. Nobody keeps where a bit is: it is worked out from its number and the time. So
// an effect can stand still, run at double speed or begin in the middle, and costs the processor nothing. Lengths are in centimetres of the people beside it.
shader_type canvas_item;
render_mode blend_premul_alpha, unshaded;

uniform sampler2D shapes : filter_linear_mipmap, repeat_disable; // red: the body, green: how hot, blue: what is eaten first, alpha: the light round it
uniform vec2 cells = vec2(8.0, 2.0);
uniform vec2 which;                 // the first shape, and how many there are to choose from
uniform int bits = 16;
uniform float now;                  // seconds since it began
uniform float ends = -1.0;          // none comes after this; below 0: it goes on
uniform float bursts = -1.0;        // all come within so many seconds, once; below 0: they keep coming
uniform bool is_long_there = false; // it began long before it was seen
uniform float seed;
uniform vec4 place;                 // the middle, and half of how wide and high they begin
uniform vec2 life = vec2(1.0);
uniform vec2 speed;
uniform float way = -1.5708;        // to where, and how far to both sides of it
uniform float cone = 0.3;
uniform float pull = 0.0;           // 1: they end in the middle
uniform float weight = 0.0;
uniform float drag = 0.0;
uniform float sway = 0.0;
uniform float ground = 1e6;         // where they fall down on
uniform vec2 size = vec2(1.0);
uniform float grow = 0.0;           // a second
uniform float shrink = 0.0;         // 1: to nothing
uniform float stretch = 0.0;        // along their way, by their speed
uniform float spin = 0.0;
uniform bool is_upright = false;
uniform vec4 young : source_color = vec4(1.0);
uniform vec4 old : source_color = vec4(1.0);
uniform float strength = 1.0;
uniform float light = 0.0;          // 1: it only adds light
uniform float halo = 0.0;
uniform float hot = 0.0;            // how white its heart is
uniform float eaten = 0.0;          // 1: it frays away as it grows old
uniform float comes = 0.12;         // which share of its life it takes to come

varying flat vec4 ink;
varying flat float age_share;

vec4 thrown(float a, float b) {
	vec4 p = fract(vec4(a, b, a + b, a - b) * vec4(0.1031, 0.1030, 0.0973, 0.1099) + seed * 0.317);
	p += dot(p, p.wzxy + 33.33);
	return fract((p.xxyz + p.yzzw) * p.zywx);
}

void vertex() {
	float number = float(VERTEX_ID / 4), turn = 0.0, born, age;
	if (bursts >= 0.0) {
		born = thrown(number, 71.0).x * bursts;
		age = now - born;
	} else {
		float late = (number + thrown(number, 71.0).x) / float(bits) * life.y;
		turn = floor((now + late) / life.y);
		born = turn * life.y - late;
		age = now - born;
	}
	vec4 one = thrown(number, turn + 3.0), two = thrown(number + 511.0, turn + 7.0);
	float lives = mix(life.x, life.y, one.x), u = age / lives;
	bool is_there = age >= 0.0 && u < 1.0 && (is_long_there || born >= 0.0) && (ends < 0.0 || born <= ends);

	vec2 begin = place.xy + (two.xy * 2.0 - 1.0) * place.zw;
	float a = way + (one.y * 2.0 - 1.0) * cone, v = mix(speed.x, speed.y, one.z);
	vec2 first = vec2(cos(a), sin(a)) * v;
	float gone = drag > 0.0 ? (1.0 - exp(-drag * age)) / drag : age;
	vec2 at = begin + first * gone + vec2(sin(age * 2.6 + two.z * TAU) * sway * min(1.0, age * 2.0), 0.5 * weight * age * age);
	vec2 runs = first * exp(-drag * age) + vec2(0.0, weight * age);
	if (weight > 0.0 && at.y > ground && begin.y < ground) {
		float falls = (-first.y + sqrt(first.y * first.y + 2.0 * weight * (ground - begin.y))) / weight, since = age - falls, up = 0.32 * (first.y + weight * falls);
		at = vec2(begin.x + first.x * (falls + 0.45 * since), ground - max(0.0, up * since - 0.5 * weight * since * since));
		runs = vec2(0.0);
	}
	at = mix(at, place.xy, pull * u * u);

	float wide = (mix(size.x, size.y, two.w) + grow * age) * (1.0 - shrink * u) * (is_there ? 1.0 : 0.0);
	float fast = length(runs);
	vec2 along = is_upright ? vec2(1.0, 0.0) : stretch > 0.0 && fast > 0.001 ? runs / fast : vec2(cos(two.z * TAU + spin * (one.w * 2.0 - 1.0) * age), sin(two.z * TAU + spin * (one.w * 2.0 - 1.0) * age));
	vec2 quad = VERTEX * wide * 2.0 * vec2(1.0 + stretch * fast / max(wide, 0.1), 1.0);
	VERTEX = at + along * quad.x + vec2(-along.y, along.x) * quad.y;

	float cell = which.x + floor(one.w * which.y * 0.999);
	UV = (vec2(mod(cell, cells.x), floor(cell / cells.x)) + UV) / cells;
	ink = mix(young, old, u);
	ink.a *= strength * min(1.0, u / comes) * (eaten > 0.0 ? min(1.0, (1.0 - u) * 6.0) : 1.0 - smoothstep(0.5, 1.0, u));
	age_share = u;
}

void fragment() {
	vec4 shape = texture(shapes, UV);
	float body = shape.r * mix(1.0, smoothstep(age_share - 0.25, age_share + 0.1, shape.b), eaten) * ink.a;
	vec3 colour = mix(ink.rgb, vec3(1.0), shape.g * hot * (1.0 - age_share));
	COLOR = vec4(colour * body + ink.rgb * shape.a * halo * ink.a, body * (1.0 - light));
}
