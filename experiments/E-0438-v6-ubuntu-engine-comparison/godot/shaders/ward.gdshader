// Spirit ward: additive dome ring with runes and a hit ripple.
shader_type canvas_item;
render_mode blend_add, unshaded;

uniform vec4 ring_color : source_color = vec4(0.35, 0.9, 1.0, 1.0);
uniform float intensity = 0.0;
uniform float hit = 0.0;

void fragment() {
	vec2 p = UV * 2.0 - 1.0;
	float r = length(p);
	float ring = exp(-pow((r - 0.86) / 0.05, 2.0));
	float ang = atan(p.y, p.x);
	float runes = 0.55 + 0.45 * step(0.5, fract(ang * 3.8197 + TIME * 0.6)) * step(0.4, fract(r * 9.0 - TIME * 2.0));
	float fill = smoothstep(0.88, 0.2, r) * 0.10 * (1.0 + sin(r * 30.0 - TIME * 6.0) * 0.4);
	float ripple = hit * exp(-pow((r - (1.0 - hit) * 0.86) / 0.08, 2.0));
	float v = ring * runes + fill + ripple * 1.5;
	v *= smoothstep(1.0, 0.94, r);
	COLOR = vec4(ring_color.rgb * v * intensity * 1.6, 1.0);
}
