// Slanting light that falls in: bands that slowly come and go.
shader_type canvas_item;
render_mode blend_add, unshaded;

uniform sampler2D noise : filter_linear, repeat_enable;
uniform float now;
uniform float seed;
uniform vec3 colour : source_color = vec3(1.0);
uniform float strength = 1.0;
uniform float slant = 0.35;
uniform float shown = 1.0;

void fragment() {
	float across = UV.x + (UV.y - 0.5) * slant * -1.0;
	float band = texture(noise, vec2(across * 0.42 + seed, now * 0.012 + seed)).r * texture(noise, vec2(across * 1.1 - now * 0.006, seed + 0.3)).r;
	vec2 edge = smoothstep(vec2(0.0), vec2(0.25, 0.12), UV) * smoothstep(vec2(0.0), vec2(0.25, 0.5), 1.0 - UV);
	COLOR = vec4(colour * smoothstep(0.12, 0.5, band) * edge.x * edge.y * strength * 0.34 * shown, 1.0);
}
