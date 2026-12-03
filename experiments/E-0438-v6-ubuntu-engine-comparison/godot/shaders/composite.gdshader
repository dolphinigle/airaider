// Final composite: scene + additive bloom (two blur levels), screen flash, light vignette.
shader_type canvas_item;

uniform sampler2D bloom_a : filter_linear, repeat_disable;
uniform sampler2D bloom_b : filter_linear, repeat_disable;
uniform float bloom_strength = 1.0;
uniform vec4 flash_color : source_color = vec4(1.0);
uniform float flash = 0.0;

void fragment() {
	vec3 scene = texture(TEXTURE, UV).rgb;
	vec3 bloom = texture(bloom_a, UV).rgb * 0.9 + texture(bloom_b, UV).rgb * 0.8;
	vec3 c = scene + bloom * bloom_strength;
	c += flash_color.rgb * flash;
	vec2 v = UV - 0.5;
	c *= 1.0 - dot(v, v) * 0.45;
	COLOR = vec4(c, 1.0);
}
