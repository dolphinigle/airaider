// What lies behind it on the stage, in three colours from dark to light: a fall, a killing blow, a boss who appears. Whoever it is about stands before it.
shader_type canvas_item;

uniform sampler2D seen : hint_screen_texture, filter_linear;
uniform vec4 dark : source_color = vec4(0.0, 0.0, 0.0, 1.0);
uniform vec4 middle : source_color = vec4(0.5, 0.0, 0.0, 1.0);
uniform vec4 light : source_color = vec4(1.0);
uniform vec4 edge : source_color = vec4(0.0);      // how strong along the sides of the picture: its alpha
uniform float strength = 0.0;
uniform vec3 steps = vec3(0.0, 0.34, 0.8);      // up to where it is dark, from where the middle colour is whole, and the light one

void fragment() {
	vec3 there = texture(seen, SCREEN_UV).rgb;
	float bright = dot(there, vec3(0.3, 0.59, 0.11));
	vec3 drawn = mix(mix(dark.rgb, middle.rgb, smoothstep(steps.x, steps.y, bright)), light.rgb, smoothstep(steps.y, steps.z, bright));
	vec2 out_ = abs(UV - 0.5) * 2.0;
	float side = smoothstep(0.72, 1.05, max(out_.x, out_.y * 0.94));
	COLOR = vec4(mix(mix(there, drawn, strength), edge.rgb, side * edge.a * strength), 1.0);
}
