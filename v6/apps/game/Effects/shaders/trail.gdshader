// What a swing leaves in the air: thick in the middle, a needle at both ends, and the older the thinner; white at the blade, then the light, the full and the dark colour of its
// damage (accepted: D-1103 point 3352). UV.x: along the swing, UV.y: from the tip inward.
shader_type canvas_item;
render_mode blend_premul_alpha, unshaded;

uniform sampler2D noise : filter_linear, repeat_enable;
uniform vec3 pale : source_color = vec3(1.0);
uniform vec3 full : source_color = vec3(0.7);
uniform vec3 deep : source_color = vec3(0.3);
uniform float head = 1.0;           // how far the blade is
uniform float fades = 0.0;          // 1: gone
uniform float frays = 0.0;          // how ragged its inner edge is
uniform float seed;
uniform bool is_thrust = false;      // straight: a gleam along the blade's middle, soft on both sides, no edge to be seen (D-1103 point 4345)

void fragment() {
	float along = UV.x / max(head, 0.001);
	if (along > 1.0) discard;
	if (is_thrust) {
		float beside = (UV.y * 2.0 - 1.0) / (0.25 + 0.75 * along);
		float gleam = exp(-beside * beside * 9.0) * pow(along, 2.2) * smoothstep(1.0, 0.9, along) * (1.0 - fades) * (1.0 - fades) * (0.7 + 0.5 * texture(noise, vec2(UV.x * 2.0 + seed, fades)).r);
		COLOR = vec4(mix(full, pale, gleam) * gleam, 0.0);
	} else {
		float thick = pow(max(sin(PI * along), 0.0), 0.7) * (1.0 - 0.55 * fades);
		float torn = texture(noise, vec2(UV.x * 1.6 + seed, UV.y * 0.35 - fades * 0.2)).r;
		float depth = (UV.y + (torn - 0.5) * frays) / max(thick, 0.001);
		if (depth > 1.0) discard;
		float soft = fwidth(depth) * 1.5;
		vec3 colour = mix(vec3(1.0), pale, smoothstep(0.22 - soft, 0.22 + soft, depth));
		colour = mix(colour, full, smoothstep(0.48 - soft, 0.48 + soft, depth));
		colour = mix(colour, deep, smoothstep(0.76 - soft, 0.76 + soft, depth));
		float there = mix(1.0, 0.4, smoothstep(0.55, 1.0, depth)) * (1.0 - smoothstep(1.0 - soft, 1.0, depth)) * step(fades + (1.0 - along) * fades * 0.6, 0.98 * torn + 0.4) * (1.0 - fades * fades) * smoothstep(0.0, 0.4, along);
		COLOR = vec4(colour * there, there * mix(0.45, 0.9, smoothstep(0.2, 0.8, depth)));
	}
}
