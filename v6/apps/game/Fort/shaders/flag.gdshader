// The company's flag, put together as docs/design/flag-art.md says: cloth, pattern and emblem dye a drawn white cloth, which brings its shape, hem and folds; waving in the wind.
shader_type canvas_item;

uniform sampler2D drawn : filter_linear_mipmap;
uniform sampler2D pattern : filter_linear_mipmap;
uniform sampler2D emblem : filter_linear_mipmap;
uniform vec3 cloth;
uniform vec3 second;
uniform vec3 emblem_colour;
uniform vec3 ink = vec3(0.169, 0.090, 0.071);
// The emblem's share of the cloth; and the cloth's height for its width.
uniform vec2 emblem_box;
uniform float emblem_wide;
uniform float tall;
uniform bool is_hanging;

void fragment() {
	// The quad is larger than the cloth, so that it has room to wave.
	vec2 at = (UV - 0.1) / 0.8;
	float loose = is_hanging ? at.y : at.x;
	float wave = sin(loose * 7.0 - 1.2) * 0.035 * loose;
	if (is_hanging) { at.x += wave; } else { at.y += wave * 1.6; }
	float fold = cos(loose * 7.0 - 1.2) * loose;
	vec2 middle = is_hanging ? vec2(0.5, 0.42) : vec2(0.5);
	if (at.x < 0.0 || at.y < 0.0 || at.x > 1.0 || at.y > 1.0) {
		COLOR = vec4(0.0);
	} else {
		vec3 seen = mix(cloth, second, texture(pattern, at).a);
		// As large as fits into its box, whole.
		float high = min(emblem_box.x / emblem_wide, emblem_box.y * tall);
		vec2 on = (at - middle) * vec2(1.0, tall) / vec2(high * emblem_wide, high) + 0.5;
		if (on.x > 0.0 && on.y > 0.0 && on.x < 1.0 && on.y < 1.0) {
			vec4 sign = texture(emblem, on);
			seen = mix(seen, max(sign.rgb * emblem_colour, ink), sign.a);
		}
		// Plain cloth keeps its colour; the wind's folds come on top of the painted ones.
		vec4 white = texture(drawn, at);
		COLOR = vec4(seen * white.rgb / 0.93 * (1.0 + 0.12 * fold), white.a);
	}
}
