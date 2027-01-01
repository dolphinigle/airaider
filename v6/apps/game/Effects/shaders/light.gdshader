// The light that something gives: soft and round, laid over what is there.
shader_type canvas_item;
render_mode blend_add, unshaded;

uniform sampler2D noise : filter_linear, repeat_enable;
uniform float now;
uniform float seed;
uniform vec3 colour : source_color = vec3(1.0);
uniform float strength = 1.0;
uniform float flicker = 0.0;
uniform vec2 breath = vec2(0.0);
uniform float shown = 1.0;

void fragment() {
	float near = max(0.0, 1.0 - 2.0 * distance(UV, vec2(0.5)));
	float beat = 1.0 + flicker * (texture(noise, vec2(now * 0.43 + seed, seed)).r + 0.5 * texture(noise, vec2(now * 1.37, seed + 0.5)).r - 0.75) * 2.0;
	if (breath.x > 0.0) beat += breath.x * sin(now * TAU / breath.y + seed * 40.0);
	COLOR = vec4(colour * near * near * strength * beat * shown, 1.0);
}
