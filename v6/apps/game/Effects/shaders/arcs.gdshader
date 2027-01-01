// Small lightning: three jagged arcs that jump elsewhere many times a second.
shader_type canvas_item;
render_mode blend_add, unshaded;

uniform sampler2D noise : filter_linear, repeat_enable;
uniform vec3 colour : source_color = vec3(0.5, 0.6, 1.0);
uniform float now;
uniform float seed;
uniform float strength = 1.0;
uniform float shown = 1.0;

float thrown(float n) { return fract(sin(n * 91.7 + seed * 57.3) * 43758.5453); }

void fragment() {
	vec2 at = UV * 2.0 - 1.0;
	float beat = floor(now * 15.0), sum = 0.0;
	for (int i = 0; i < 3; i++) {
		float one = beat * 3.0 + float(i), a = TAU * thrown(one), far = 0.5 + 0.45 * thrown(one + 0.5);
		vec2 along = vec2(cos(a), sin(a));
		float t = dot(at, along), side = dot(at, vec2(-along.y, along.x));
		float bent = (texture(noise, vec2(t * 0.55, thrown(one + 0.2))).r - 0.5) * 0.7 + (texture(noise, vec2(t * 2.1, thrown(one + 0.7))).r - 0.5) * 0.25;
		float there = smoothstep(-0.02, 0.05, t) * smoothstep(far, far * 0.6, t) * step(0.25, thrown(one + 0.9));
		float off = abs(side - bent * smoothstep(0.0, 0.25, t));
		sum += there * (smoothstep(0.03, 0.0, off) * 1.6 + 0.018 / (off + 0.03));
	}
	COLOR = vec4((colour * sum + vec3(max(0.0, sum - 0.9))) * strength * shown * smoothstep(1.0, 0.7, length(at)), 1.0);
}
