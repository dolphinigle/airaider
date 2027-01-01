// The light a swung blade leaves: widest and brightest just behind it and thinning to nothing at its tail, a thin bright edge at the tip over a wide, soft, half
// see-through body, broken up by streaks. It dissolves from the tail (folder 4 for the designer, 1 January: "polished like other games"). UV.x: along the swing, UV.y: from the tip inward.
shader_type canvas_item;
render_mode blend_premul_alpha, unshaded;

uniform sampler2D noise : filter_linear, repeat_enable;
uniform vec3 pale : source_color = vec3(1.0);
uniform vec3 full : source_color = vec3(0.7);
uniform vec3 deep : source_color = vec3(0.3);
uniform float head = 1.0;           // how far the blade is
uniform float fades = 0.0;          // 1: gone
uniform float frays = 0.0;          // how much its body is torn
uniform float strong = 1.0;         // of a light blow it is barely seen
uniform float seed;
uniform bool is_thrust = false;      // straight: a gleam along the blade's middle, soft on both sides, no edge to be seen (D-1103 point 4345)

void fragment() {
	float along = UV.x / max(head, 0.001);
	if (along > 1.0) discard;
	if (is_thrust) {
		float beside = (UV.y * 2.0 - 1.0) / (0.25 + 0.75 * along);
		float gleam = exp(-beside * beside * 9.0) * pow(along, 2.2) * smoothstep(1.0, 0.9, along) * (1.0 - fades) * (1.0 - fades) * (0.7 + 0.5 * texture(noise, vec2(UV.x * 2.0 + seed, fades)).r);
		COLOR = vec4(mix(full, pale, gleam) * gleam, gleam * 0.45);
	} else {
		float wide = pow(along, 1.5) * smoothstep(1.0, 0.95, along);
		float depth = UV.y / max(wide, 0.001);
		if (depth > 1.0) discard;
		// Streaks run along the swing.
		float streaks = texture(noise, vec2(UV.x * 0.5 + seed, UV.y * 2.6 + seed)).r, torn = texture(noise, vec2(UV.x * 1.7 + seed, UV.y * 0.8)).r;
		float edge = exp(-pow((depth - 0.1) / 0.07, 2.0)), body = smoothstep(0.0, 0.12, depth) * pow(1.0 - depth, 1.6) * (0.35 + 0.9 * streaks) * (1.0 - frays * 0.4 * torn);
		float gone = fades * 1.5, there = smoothstep(gone - 0.45, gone, along + (torn - 0.5) * 0.35) * pow(along, 1.4) * (1.0 - fades * fades);
		vec3 colour = mix(deep, full, pow(along, 0.8)) * body * 0.75 + mix(full, pale, along) * edge * 0.95;
		// Partly a body of its own: light that is only added is not seen before a bright wall.
		COLOR = vec4(colour, clamp(body * 0.55 + edge * 0.5, 0.0, 1.0)) * there * strong;
	}
}
