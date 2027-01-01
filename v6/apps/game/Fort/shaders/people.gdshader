// Somebody in the fort: they breathe, their shadow falls on the wall behind them, and a warm light round them makes them stand out from their room. All in
// one drawing, so that shadow and light breathe with them. How strong each is: as many soft copies laid over each other as there are taps here.
shader_type canvas_item;

#include "res://People/breath.gdshaderinc"
#include "res://People/bend.gdshaderinc"

uniform float fort;                 // how many points of the drawing a unit of the fort has
uniform float side = 1.0;           // -1: the drawing is mirrored, so that the shadow still falls to the same side

const vec3 DARK = vec3(0.086, 0.039, 0.118), WARM = vec3(1.0, 0.769, 0.439), BRIGHT = vec3(1.0, 0.941, 0.8);

varying flat vec4 ink;

void vertex() {
	ink = COLOR;
	VERTEX = (bend(area.xy + UV * area.zw, ground) - area.xy) / area.zw;
}

float within(vec2 at) {
	vec2 inside = step(vec2(0.0), at) * step(at, vec2(1.0));
	return inside.x * inside.y;
}

vec2 on_sheet(vec2 at) { return cell.xy + clamp(at, 0.0, 1.0) * cell.zw; }

// Written out and no function: Godot can't hand TEXTURE to one without an error.
#define AROUND(result, q, wide, times, strength) { \
	float each = 1.0 - pow(1.0 - strength, 1.0 / float(times)), left = 1.0; \
	for (int i = 0; i < times; i++) { \
		float a = TAU * float(i) / float(times); \
		vec2 there = (q + vec2(cos(a), sin(a)) * wide - box.xy) / box.zw; \
		left *= 1.0 - each * textureLod(TEXTURE, on_sheet(there), 0.0).a * within(there); \
	} \
	result = 1.0 - left; \
}

void fragment() {
	vec2 q = unbent(area.xy + UV * area.zw, fract(TIME / seconds + phase));
	vec2 at = (q - box.xy) / box.zw;
	vec4 picture = textureLod(TEXTURE, on_sheet(at), 0.0);
	picture.a *= within(at);
	vec4 seen = vec4(1.0 - (1.0 - picture.rgb) * (1.0 - 0.24 * picture.rgb), picture.a);
	if (picture.a < 0.99) {
		float shadow, warm, bright;
		vec2 behind = q - vec2(46.0 * side, -6.0) * fort;
		AROUND(shadow, behind, 14.0 * fort, 6, 0.5)
		AROUND(warm, q, 11.0 * fort, 10, 0.34)
		AROUND(bright, q, 4.0 * fort, 8, 0.8)
		// From back to front: each laid over what is there, colours multiplied by how much is covered.
		vec4 sum = vec4(DARK * shadow, shadow);
		sum = vec4(WARM * warm, warm) + sum * (1.0 - warm);
		sum = vec4(BRIGHT * bright, bright) + sum * (1.0 - bright);
		sum = vec4(seen.rgb * seen.a, seen.a) + sum * (1.0 - seen.a);
		seen = vec4(sum.rgb / max(sum.a, 0.001), sum.a);
	}
	COLOR = vec4(seen.rgb, seen.a * ink.a);
}
