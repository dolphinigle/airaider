// The bar of a check (picture midquest-2): cold hammered iron up to the line, living fire beyond it. The roll leaves the iron glowing where it has been.
shader_type canvas_item;

uniform vec2 size = vec2(650.0, 43.0);
uniform float line = 0.3;       // where it is decided, a share of the width
uniform float roll = 0.0;       // how far the spark has come
uniform float heat = 1.0;       // 0: the fire has died
uniform float flare = 0.0;      // it blazes up: passed

float thrown(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(thrown(i), thrown(i + vec2(1.0, 0.0)), f.x), mix(thrown(i + vec2(0.0, 1.0)), thrown(i + vec2(1.0, 1.0)), f.x), f.y);
}

float clouds(vec2 p) { return noise(p) * 0.5 + noise(p * 2.1 + 7.3) * 0.3 + noise(p * 4.3 + 1.7) * 0.2; }

void fragment() {
	vec2 p = UV * size;
	float round_ = size.y * 0.5;
	float out_ = length(vec2(max(abs(p.x - size.x * 0.5) - (size.x * 0.5 - round_), 0.0), p.y - round_)) - round_;
	// Dents of a hammer, each lit from above.
	vec2 cell = p / vec2(17.0, 14.0);
	float dent = noise(cell) * 0.65 + noise(cell * 2.7) * 0.35, lit = noise(cell + vec2(0.0, 0.32)) - noise(cell);
	vec3 iron = mix(vec3(0.15, 0.16, 0.21), vec3(0.40, 0.43, 0.51), dent) + lit * 0.35;
	float behind = roll * size.x - p.x;
	float glow = behind > 0.0 ? exp(-behind * 0.011) * step(0.001, roll) * heat : 0.0;
	iron = mix(iron, vec3(1.0, 0.45, 0.10) + dent * 0.35, glow * 0.85);
	float flame = clouds(vec2(p.x * 0.021 - TIME * 1.9, p.y * 0.075 + TIME * 0.5));
	vec3 fire = mix(vec3(0.80, 0.27, 0.02), vec3(1.0, 0.63, 0.10), smoothstep(0.2, 0.55, flame));
	fire = mix(fire, vec3(1.0, 0.92, 0.58), smoothstep(0.52, 0.78, flame + flare * 0.35));
	fire = mix(vec3(dot(fire, vec3(0.3, 0.5, 0.2))) * vec3(0.62, 0.50, 0.20), fire, heat);
	vec3 seen = mix(iron, fire, step(line * size.x, p.x));
	// Round like a rod.
	float across = p.y / size.y;
	seen *= 0.72 + 0.5 * smoothstep(1.0, 0.25, across);
	seen += smoothstep(0.30, 0.16, abs(across - 0.24)) * 0.10;
	COLOR = vec4(seen, smoothstep(0.8, -0.8, out_));
}
