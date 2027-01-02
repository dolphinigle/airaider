// The banner in the middle of the building tree: a drawn white cloth, dyed in the company's two colours with its emblem on it (docs/design/flag-art.md).
shader_type canvas_item;

uniform sampler2D drawn : filter_linear_mipmap;
uniform sampler2D pattern : filter_linear_mipmap;
uniform sampler2D emblem : filter_linear_mipmap;
uniform vec3 cloth;
uniform vec3 second;
uniform vec3 emblem_colour;
uniform vec3 ink = vec3(0.169, 0.090, 0.071);
// The emblem's share of the banner, where its middle is, and how wide the emblem and the banner are for their height.
uniform vec2 emblem_box;
uniform vec2 middle = vec2(0.5, 0.47);
uniform float emblem_wide;
uniform float wide;

void fragment() {
	vec4 white = texture(drawn, UV);
	vec3 dye = mix(cloth, second, texture(pattern, UV).a);
	// As large as fits into its box, whole.
	float high = min(emblem_box.x * wide / emblem_wide, emblem_box.y);
	vec2 on = (UV - middle) * vec2(wide, 1.0) / vec2(high * emblem_wide, high) + 0.5;
	if (on.x > 0.0 && on.y > 0.0 && on.x < 1.0 && on.y < 1.0) {
		vec4 sign = texture(emblem, on);
		dye = mix(dye, max(sign.rgb * emblem_colour, ink), sign.a);
	}
	// Its golden cords and fringe keep their colour: only what is white or grey takes the dye.
	float strong = max(white.r, max(white.g, white.b)) - min(white.r, min(white.g, white.b));
	COLOR = vec4(mix(dye * min(white.rgb / 0.93, vec3(1.06)), white.rgb, smoothstep(0.16, 0.34, strong)), white.a);
}
