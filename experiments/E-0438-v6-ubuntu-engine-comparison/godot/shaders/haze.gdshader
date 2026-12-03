// Heat haze: displaces what is already drawn behind it (screen texture), masked to a soft blob.
shader_type canvas_item;

uniform sampler2D screen_tex : hint_screen_texture, filter_linear, repeat_disable;
uniform sampler2D noise_tex : repeat_enable, filter_linear;
uniform float strength = 0.010;
uniform float intensity = 0.0;

void fragment() {
	vec2 p = UV * 2.0 - 1.0;
	float mask = clamp(1.0 - dot(p * vec2(1.0, 0.8), p * vec2(1.0, 0.8)), 0.0, 1.0);
	mask *= mask * smoothstep(1.0, 0.2, UV.y + 0.1);
	vec2 n1 = texture(noise_tex, UV * vec2(1.2, 0.8) + vec2(0.0, TIME * 0.55)).rg - 0.5;
	vec2 n2 = texture(noise_tex, UV * vec2(2.3, 1.6) + vec2(TIME * 0.07, TIME * 0.9)).rg - 0.5;
	vec2 off = (n1 + n2 * 0.6) * strength * intensity * mask;
	COLOR = vec4(texture(screen_tex, SCREEN_UV + off).rgb, 1.0);
}
