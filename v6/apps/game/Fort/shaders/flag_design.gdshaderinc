// What is printed on the company's cloth (docs/design/flag-art.md): the cloth's own colour, the pattern in the second, and the emblem as large as fits into its box.
uniform sampler2D pattern : filter_linear_mipmap;
uniform sampler2D emblem : filter_linear_mipmap;
uniform vec3 cloth;
uniform vec3 second;
uniform vec3 emblem_colour;
uniform vec3 ink = vec3(0.169, 0.090, 0.071);
// The emblem's share of the cloth, and how wide it is for its height.
uniform vec2 emblem_box;
uniform float emblem_wide;
// The cloth's height for its width.
uniform float tall;

vec3 design(vec2 at, vec2 middle) {
	vec3 seen = mix(cloth, second, texture(pattern, at).a);
	float high = min(emblem_box.x / emblem_wide, emblem_box.y * tall);
	vec2 on = (at - middle) * vec2(1.0, tall) / vec2(high * emblem_wide, high) + 0.5;
	if (on.x > 0.0 && on.y > 0.0 && on.x < 1.0 && on.y < 1.0) {
		vec4 sign = texture(emblem, on);
		seen = mix(seen, max(sign.rgb * emblem_colour, ink), sign.a);
	}
	return seen;
}
