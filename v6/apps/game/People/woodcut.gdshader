// A black drawing on white, printed faintly on paper in three inks that change along its lines (docs/design/art-on-paper.md).
shader_type canvas_item;

// Already mixed with the paper, as ink is.
uniform vec3 first : source_color;
uniform vec3 second : source_color;
uniform vec3 third : source_color;
uniform float strength = 0.27;

float chance(vec2 at) { return fract(sin(dot(at, vec2(127.1, 311.7))) * 43758.5453); }

float field(vec2 at) {
	vec2 cell = floor(at), within = smoothstep(0.0, 1.0, fract(at));
	return mix(mix(chance(cell), chance(cell + vec2(1.0, 0.0)), within.x), mix(chance(cell + vec2(0.0, 1.0)), chance(cell + vec2(1.0, 1.0)), within.x), within.y);
}

// Large regions, and smaller ones in them.
float share(vec2 at, float own) { return field(at * 9.0 + own) + 0.6 * field(at * 31.0 + own * 1.7); }

void fragment() {
	vec3 drawn = texture(TEXTURE, UV).rgb;
	float ink = clamp((0.91 - min(drawn.r, min(drawn.g, drawn.b))) / 0.745, 0.0, 1.0);
	float one = share(UV, 0.0), two = share(UV, 37.0), three = share(UV, 71.0);
	COLOR = vec4(one > two && one > three ? first : two > three ? second : third, ink * strength);
}
