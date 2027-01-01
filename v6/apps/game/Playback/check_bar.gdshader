// The bar of a check (picture midquest-2): cold hammered iron up to the line, living fire beyond it. The roll leaves the iron glowing where it has been.
shader_type canvas_item;

uniform vec2 size = vec2(650.0, 43.0);
uniform float line = 0.3;       // where it is decided, a share of the width
uniform float roll = 0.0;       // how far the spark has come
uniform float heat = 1.0;       // 0: the fire has died
uniform float flare = 0.0;      // it blazes up: passed

vec2 thrown(vec2 p) {
	p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
	return fract(sin(p) * 43758.5453) * 2.0 - 1.0;
}

// Slopes, not heights, are thrown, so that no squares are seen. About -0.7 to 0.7.
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
	return mix(mix(dot(thrown(i), f), dot(thrown(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
			mix(dot(thrown(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(thrown(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x), u.y);
}

// Each finer layer is turned against the one before.
float clouds(vec2 p) {
	const mat2 turned = mat2(vec2(1.6, 1.2), vec2(-1.2, 1.6));
	float all = noise(p) * 0.55;
	p = turned * p;
	all += noise(p) * 0.28;
	p = turned * p;
	return all + noise(p) * 0.17;
}

void fragment() {
	vec2 p = UV * size;
	float round_ = size.y * 0.5;
	float out_ = length(vec2(max(abs(p.x - size.x * 0.5) - (size.x * 0.5 - round_), 0.0), p.y - round_)) - round_;
	// Dents of a hammer, each lit from above.
	vec2 cell = p / vec2(19.0, 15.0);
	float dent = clamp(0.5 + clouds(cell) * 1.1, 0.0, 1.0), lit = noise(cell + vec2(0.0, 0.32)) - noise(cell);
	vec3 iron = mix(vec3(0.15, 0.16, 0.21), vec3(0.40, 0.43, 0.51), dent) + lit * 0.35;
	float behind = roll * size.x - p.x;
	float glow = behind > 0.0 ? exp(-behind * 0.011) * step(0.001, roll) * heat : 0.0;
	iron = mix(iron, vec3(1.0, 0.45, 0.10) + dent * 0.35, glow * 0.85);
	// Long tongues that stream along the bar and curl, hottest at its foot.
	vec2 at = vec2(p.x * 0.016, p.y * 0.05);
	vec2 curl = vec2(clouds(at * 1.4 + vec2(-TIME * 0.9, TIME * 0.5)), clouds(at * 1.4 + vec2(5.2 - TIME * 1.1, 1.3)));
	float flame = 0.5 + 1.15 * clouds(at + curl * 1.5 + vec2(-TIME * 1.5, TIME * 0.7)) + (p.y / size.y - 0.5) * 0.28;
	vec3 fire = mix(vec3(0.80, 0.27, 0.02), vec3(1.0, 0.63, 0.10), smoothstep(0.22, 0.55, flame));
	fire = mix(fire, vec3(1.0, 0.92, 0.58), smoothstep(0.52, 0.78, flame + flare * 0.35));
	fire = mix(vec3(dot(fire, vec3(0.3, 0.5, 0.2))) * vec3(0.62, 0.50, 0.20), fire, heat);
	vec3 seen = mix(iron, fire, step(line * size.x, p.x));
	// Round like a rod.
	float across = p.y / size.y;
	seen *= 0.72 + 0.5 * smoothstep(1.0, 0.25, across);
	seen += smoothstep(0.30, 0.16, abs(across - 0.24)) * 0.10;
	COLOR = vec4(seen, smoothstep(0.8, -0.8, out_));
}
