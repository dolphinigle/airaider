// A soft round light, laid over what is there as light is.
shader_type canvas_item;
render_mode blend_add;

void fragment() {
	float near = max(0.0, 1.0 - 2.0 * distance(UV, vec2(0.5)));
	COLOR = vec4(mix(vec3(0.86, 0.47, 0.16), vec3(1.0, 0.74, 0.38), near), COLOR.a * near * near);
}
