// The bar of a check (picture midquest-23): dark hammered iron. Where the spark has been it glows, red up to the line, and beyond it it is molten; the flames over it are painted (CheckBand).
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

float ridge(vec2 p) { return pow(clamp(1.0 - abs(noise(p)) * 2.6, 0.0, 1.0), 1.2); }

void fragment() {
	vec2 p = UV * size;
	float round_ = size.y * 0.5;
	float out_ = length(vec2(max(abs(p.x - size.x * 0.5) - (size.x * 0.5 - round_), 0.0), p.y - round_)) - round_;
	// Dents of a hammer, each lit from above.
	vec2 cell = p / vec2(19.0, 15.0);
	float dent = clamp(0.5 + clouds(cell) * 1.1, 0.0, 1.0), lit = noise(cell + vec2(0.0, 0.32)) - noise(cell);
	vec3 iron = mix(vec3(0.07, 0.07, 0.09), vec3(0.22, 0.22, 0.26), dent) + lit * 0.25;
	float behind = roll * size.x - p.x;
	float glow = behind > 0.0 ? exp(-behind * 0.011) * step(0.001, roll) * heat : 0.0;
	iron = mix(iron, vec3(1.0, 0.38, 0.08) + dent * 0.3, glow * 0.9);
	// Long tongues that stream along the bar: ridges of two layers, bent by a slower one. The colours are measured on the picture.
	vec2 at = vec2(p.x * 0.015, p.y * 0.105);
	float bend = clouds(vec2(at.x * 1.3 - TIME * 0.8, at.y * 0.7 + TIME * 0.3));
	float broad = ridge(vec2(at.x - TIME * 1.5 + bend * 0.5, at.y + bend * 1.7)), fine = ridge(vec2(at.x * 1.9 - TIME * 2.3, at.y * 1.5 + bend * 2.4 + 4.1));
	float across = p.y / size.y, flame = min(0.62 * broad + 0.38 * fine, 1.0) * 0.95 + (across - 0.5) * 0.22 + flare * 0.12;
	vec3 fire = mix(vec3(0.84, 0.34, 0.02), vec3(0.98, 0.75, 0.065), smoothstep(0.17, 0.73, flame));
	fire = mix(fire, vec3(1.0, 0.96, 0.62), smoothstep(0.70, 1.0, flame));
	float core = (across - 0.5) / 0.28;
	fire *= 0.80 + 0.34 * exp(-core * core);
	fire = mix(vec3(dot(fire, vec3(0.3, 0.5, 0.2))) * vec3(0.62, 0.50, 0.20), fire, heat);
	// The iron is round like a rod, and a light lies along both.
	iron *= 0.72 + 0.5 * smoothstep(1.0, 0.25, across);
	vec3 seen = mix(iron, fire, step(line * size.x, p.x) * step(p.x, roll * size.x)) + smoothstep(0.30, 0.16, abs(across - 0.24)) * 0.07;
	COLOR = vec4(seen, smoothstep(0.8, -0.8, out_));
}
