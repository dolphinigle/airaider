// The company's flag as it flies or hangs at the fort: a drawn white cloth brings its shape, hem and folds, the design dyes it; waving in the wind.
shader_type canvas_item;

#include "flag_design.gdshaderinc"

uniform sampler2D drawn : filter_linear_mipmap;
uniform bool is_hanging;

void fragment() {
	// The quad is larger than the cloth, so that it has room to wave.
	vec2 at = (UV - 0.1) / 0.8;
	float loose = is_hanging ? at.y : at.x;
	float wave = sin(loose * 7.0 - 1.2) * 0.035 * loose;
	if (is_hanging) { at.x += wave; } else { at.y += wave * 1.6; }
	float fold = cos(loose * 7.0 - 1.2) * loose;
	if (at.x < 0.0 || at.y < 0.0 || at.x > 1.0 || at.y > 1.0) {
		COLOR = vec4(0.0);
	} else {
		vec3 seen = design(at, is_hanging ? vec2(0.5, 0.42) : vec2(0.5));
		// Plain cloth keeps its colour; the wind's folds come on top of the painted ones.
		vec4 white = texture(drawn, at);
		COLOR = vec4(seen * white.rgb / 0.93 * (1.0 + 0.12 * fold), white.a);
	}
}
