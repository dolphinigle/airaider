shader_type canvas_item;
// A face cut to rounded corners by itself. Godot's clip_children can't do it here: inside a CanvasGroup (the newspaper as it unfolds) it leaves a white box.

uniform vec2 size;
uniform float round_by;
uniform bool is_grey = false;
varying vec2 place;

void vertex() { place = VERTEX; }

void fragment() {
	vec2 from_corner = abs(place - size * .5) - size * .5 + round_by;
	float outside = length(max(from_corner, 0.)) + min(max(from_corner.x, from_corner.y), 0.) - round_by;
	COLOR.a *= clamp(.5 - outside / max(fwidth(outside), .0001), 0., 1.);
	// As Colours.Locked.
	if (is_grey) COLOR.rgb = mix(vec3(dot(COLOR.rgb, vec3(.3, .59, .11))), vec3(.9, .85, .74), .35);
}
