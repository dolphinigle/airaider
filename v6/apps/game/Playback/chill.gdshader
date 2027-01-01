// The room under Dread Fog: colder, and darker towards its edges. It lies on the room alone, never on anybody.
shader_type canvas_item;
render_mode unshaded;

void fragment() {
	float edge = smoothstep(0.25, 0.85, length((UV - vec2(0.5, 0.45)) * vec2(1.0, 1.1)));
	COLOR = vec4(0.05, 0.09, 0.13, 0.16 + 0.5 * edge);
}
