// Bloom bright pass + 2x2 downsample (scene texture -> half resolution).
shader_type canvas_item;

uniform float threshold = 0.78;
uniform float knee = 0.18;

void fragment() {
	vec2 h = TEXTURE_PIXEL_SIZE * 0.5;
	vec3 c = texture(TEXTURE, UV + vec2(-h.x, -h.y)).rgb + texture(TEXTURE, UV + vec2(h.x, -h.y)).rgb
		+ texture(TEXTURE, UV + vec2(-h.x, h.y)).rgb + texture(TEXTURE, UV + vec2(h.x, h.y)).rgb;
	c *= 0.25;
	float l = max(c.r, max(c.g, c.b));
	float w = smoothstep(threshold - knee, threshold + knee, l);
	COLOR = vec4(c * w, 1.0);
}
