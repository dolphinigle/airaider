// Somebody who stands still is alive: they breathe, and hair, tail and cloth sway (after E-0744).
shader_type canvas_item;

#include "res://People/breath.gdshaderinc"

uniform bool is_loose = false;      // a piece that sways, with how far and how late each point of it follows
uniform sampler2D follows : filter_linear;
uniform vec2 root;
uniform float reach = 0.0;          // degrees
uniform float swing_seconds = 4.0;
uniform float lag = 1.0;
uniform float swing_phase = 0.0;

uniform float outline = 0.0;        // the layer is no drawing but the pale line round it, so many of its points wide
uniform vec3 pale : source_color = vec3(0.984, 0.957, 0.886);

varying flat vec4 ink;

void vertex() { ink = COLOR; }

float swing(float late) {
	float f = TAU / swing_seconds, t = TIME;
	return (0.78 + 0.22 * sin(t * f * 0.31 + swing_phase * 2.0)) * (sin(t * f + swing_phase - lag * late) + 0.28 * sin(t * f * 0.53 + swing_phase * 1.7 - lag * 0.6 * late)) / 1.15;
}

void fragment() {
	vec2 q = unbent(area.xy + UV * area.zw, fract(TIME / seconds + phase));
	if (is_loose) {
		vec2 whole = q;
		for (int i = 0; i < 6; i++) {
			vec2 how = texture(follows, clamp((q - box.xy) / box.zw, 0.0, 1.0)).rg;
			float a = -radians(reach) * how.r * sqrt(how.r) * swing(how.g);
			vec2 d = whole - root;
			q = root + vec2(cos(a) * d.x - sin(a) * d.y, sin(a) * d.x + cos(a) * d.y);
		}
	}
	vec2 at = (q - box.xy) / box.zw;
	vec4 picture = texture(TEXTURE, cell.xy + clamp(at, 0.0, 1.0) * cell.zw);
	vec2 inside = step(vec2(0.0), at) * step(at, vec2(1.0));
	if (outline > 0.0) {
		float near = 0.0;
		for (int i = 0; i < 16; i++) {
			vec2 by = (q + outline * vec2(cos(TAU * float(i) / 16.0), sin(TAU * float(i) / 16.0)) - box.xy) / box.zw, in_it = step(vec2(0.0), by) * step(by, vec2(1.0));
			near = max(near, texture(TEXTURE, cell.xy + clamp(by, 0.0, 1.0) * cell.zw).a * in_it.x * in_it.y);
		}
		COLOR = vec4(pale, near * ink.a);
	} else
	// They stand out from their room: a little lighter than they are drawn, as in the fort (Fort/shaders/people.gdshader).
	COLOR = vec4(1.0 - (1.0 - picture.rgb) * (1.0 - 0.24 * picture.rgb), picture.a * inside.x * inside.y * ink.a);
}
