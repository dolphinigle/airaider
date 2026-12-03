// Separable 9-tap gaussian used by the bloom chain.
shader_type canvas_item;

uniform vec2 dir = vec2(1.0, 0.0);
uniform float spread = 1.5;

void fragment() {
	vec2 d = dir * TEXTURE_PIXEL_SIZE * spread;
	vec3 c = texture(TEXTURE, UV).rgb * 0.227027;
	c += (texture(TEXTURE, UV + d * 1.0).rgb + texture(TEXTURE, UV - d * 1.0).rgb) * 0.1945946;
	c += (texture(TEXTURE, UV + d * 2.0).rgb + texture(TEXTURE, UV - d * 2.0).rgb) * 0.1216216;
	c += (texture(TEXTURE, UV + d * 3.0).rgb + texture(TEXTURE, UV - d * 3.0).rgb) * 0.054054;
	c += (texture(TEXTURE, UV + d * 4.0).rgb + texture(TEXTURE, UV - d * 4.0).rgb) * 0.016216;
	COLOR = vec4(c, 1.0);
}
