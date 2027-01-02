// A cut-out stands out from the room as the people do: round it runs a dark line, taken from its own edge (the designer on film 4).
shader_type canvas_item;

uniform vec2 reach = vec2(0.01);      // how wide the line is, in shares of the picture
uniform vec4 ink : source_color = vec4(0.07, 0.045, 0.06, 1.0);
varying float shown;

void vertex() {
	shown = COLOR.a;
}

// Beside the picture there is nothing.
float within(vec2 at) {
	vec2 is_in = step(vec2(0.0), at) * step(at, vec2(1.0));
	return is_in.x * is_in.y;
}

void fragment() {
	vec4 own = texture(TEXTURE, UV);
	own.a *= within(UV);
	float near = own.a;
	for (int step_of = 0; step_of < 16; step_of++) {
		float turn = float(step_of) * TAU / 16.0;
		vec2 far = UV + vec2(cos(turn), sin(turn)) * reach, half_way = (UV + far) * 0.5;
		near = max(near, max(texture(TEXTURE, far).a * within(far), texture(TEXTURE, half_way).a * within(half_way)));
	}
	float line = smoothstep(0.35, 0.75, near) * ink.a, all_of_it = own.a + line * (1.0 - own.a);
	COLOR = vec4(mix(ink.rgb, own.rgb, all_of_it > 0.0 ? own.a / all_of_it : 0.0), all_of_it * shown);
}
