// The company's flag as it flies or hangs at the fort: a drawn white cloth brings its shape, hem and folds, the design dyes it; waving in the wind.
shader_type canvas_item;

#include "flag_design.gdshaderinc"

uniform sampler2D drawn : filter_linear_mipmap;
uniform bool is_hanging;
// Each flag's own, so that no two wave in step.
uniform float phase;

void fragment() {
	// The quad is larger than the cloth, so that it has room to wave.
	vec2 at = (UV - 0.1) / 0.8;
	float loose = is_hanging ? at.y : at.x;
	// The wind runs along the cloth, as on the large flag; a hanging one only stirs in it.
	float runs = loose * 7.0 - TIME * (is_hanging ? 1.3 : 2.083) + phase;
	float wave = sin(runs) * (is_hanging ? 0.022 : 0.035) * loose;
	if (is_hanging) { at.x += wave; } else { at.y += wave * 1.6; }
	float fold = cos(runs) * loose;
	if (at.x < 0.0 || at.y < 0.0 || at.x > 1.0 || at.y > 1.0) {
		COLOR = vec4(0.0);
	} else {
		vec3 seen = design(at, is_hanging ? vec2(0.5, 0.42) : vec2(0.5));
		// Plain cloth keeps its colour; the wind's folds come on top of the painted ones.
		vec4 white = texture(drawn, at);
		COLOR = vec4(seen * white.rgb / 0.93 * (1.0 + 0.12 * fold), white.a);
	}
}
