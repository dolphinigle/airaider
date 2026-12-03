// Actor sprite: tint, hit flash and an alpha-outline aura (dilated alpha minus own alpha).
shader_type canvas_item;

uniform vec4 tint_color : source_color = vec4(1.0);
uniform float tint_amount = 0.0;
uniform vec4 flash_color : source_color = vec4(1.0);
uniform float flash = 0.0;
uniform vec4 aura_color : source_color = vec4(1.0, 0.25, 0.2, 1.0);
uniform float aura = 0.0;
uniform float aura_px = 10.0;
uniform int aura_taps = 12;

varying vec4 sprite_modulate;

void vertex() { sprite_modulate = COLOR; }

void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec3 rgb = c.rgb * sprite_modulate.rgb;
	float a = c.a;
	float lum = dot(rgb, vec3(0.299, 0.587, 0.114));
	rgb = mix(rgb, tint_color.rgb * (0.35 + lum * 1.3), tint_amount);
	rgb = mix(rgb, flash_color.rgb, flash * a);
	if (aura > 0.001) {
		float m = 0.0;
		for (int i = 0; i < 24; i++) {
			if (i >= aura_taps) break;
			float ang = 6.2831853 * float(i) / float(aura_taps);
			float wob = 0.8 + 0.2 * sin(TIME * 7.0 + float(i) * 1.7 + UV.y * 20.0);
			vec2 o = vec2(cos(ang), sin(ang)) * TEXTURE_PIXEL_SIZE * aura_px * wob;
			m = max(m, texture(TEXTURE, UV + o).a);
		}
		float rim = clamp(m - a, 0.0, 1.0) * aura;
		vec3 ac = aura_color.rgb * (1.3 + 0.5 * sin(TIME * 9.0 + UV.y * 40.0));
		vec3 premul = rgb * a + ac * rim;
		a = clamp(a + rim * (1.0 - a), 0.0, 1.0);
		rgb = a > 0.0 ? premul / max(a, 0.001) : rgb;
	}
	COLOR = vec4(rgb, a * sprite_modulate.a);
}
