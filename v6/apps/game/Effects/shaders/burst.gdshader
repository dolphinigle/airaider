// The moment something strikes: a star with uneven points that shoots out and is gone (accepted: D-1103 point 3352), and a ring that runs away from it.
shader_type canvas_item;
render_mode blend_premul_alpha, unshaded;

uniform vec3 colour : source_color = vec3(0.7);
uniform vec3 pale : source_color = vec3(1.0);
uniform float points = 9.0;         // 0: only the ring
uniform float ring = 0.0;           // how strong it is
uniform float now;
uniform float lasts = 0.3;
uniform float seed;

float thrown(float n) { return fract(sin(n * 127.1 + seed * 31.7) * 43758.5453); }

float star(vec2 at, float size) {
	float a = (atan(at.y, at.x) / TAU + 0.5) * points, one = floor(a), off = abs(fract(a) - 0.5) * 2.0;
	float reach = mix(0.55 + 0.45 * thrown(one), 0.2, off) * size;
	return smoothstep(0.012, -0.012, length(at) - reach);
}

void fragment() {
	vec2 at = UV * 2.0 - 1.0;
	float turn = clamp(now / lasts, 0.0, 1.0), grown = 1.0 - pow(1.0 - min(turn * 3.0, 1.0), 3.0), left = 1.0 - smoothstep(0.35, 1.0, turn);
	vec4 seen = vec4(0.0);
	if (points > 0.0) {
		float outer = star(at, grown) * left, inner = star(at * 1.02, grown * 0.62) * left;
		seen = vec4(mix(colour, pale, inner) * outer, outer);
	}
	float far = 0.95 * (1.0 - pow(1.0 - turn, 3.0)), wide = 0.16 * (1.0 - turn) + 0.01;
	float rim = (1.0 - smoothstep(0.0, wide, abs(length(at) - far))) * ring * (1.0 - turn);
	COLOR = vec4(seen.rgb + pale * rim, seen.a);
}
