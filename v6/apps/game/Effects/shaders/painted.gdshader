// A piece of a painting that moves by itself: its flames waver, its lamps flicker, the air over a hearth trembles. The piece is drawn once more over itself,
// a little beside where it was. Only what is painted bright, or all of it, by a soft edge; the wall beside a lamp stays as it is (point 3811).
shader_type canvas_item;
render_mode blend_premul_alpha, unshaded;

uniform sampler2D noise : filter_linear, repeat_enable;
uniform vec4 cell;                  // the piece of the painting, in shares of it: from, size
uniform vec2 wide = vec2(100.0);    // in centimetres
uniform float now;
uniform float seed;
uniform vec3 colour : source_color = vec3(1.0);
uniform float strength = 1.0;
uniform float all_of_it = 0.0;      // 1: not only what is bright
uniform float waver = 0.0;          // centimetres
uniform float rises = 60.0;         // centimetres a second
uniform float grain = 40.0;         // how wide one of its waves is
uniform float flicker = 0.0;
uniform vec2 breath = vec2(0.0);    // how far from dim to bright, and seconds
uniform float shown = 1.0;

float at_noise(vec2 at) { return texture(noise, at + seed).r; }

void fragment() {
	vec2 q = UV * wide;
	float foot = 1.0 - UV.y;
	vec2 up = vec2(q.x, q.y + now * rises) / (grain * 4.0);
	vec2 bend = (vec2(at_noise(up), at_noise(up * 1.3 + 0.37)) - 0.5) * 2.0 * waver * mix(1.0, 0.35 + 1.3 * foot, 1.0 - all_of_it);
	vec2 from = clamp(UV + bend / wide, 0.0, 1.0);
	vec3 here = texture(TEXTURE, cell.xy + UV * cell.zw).rgb, there = texture(TEXTURE, cell.xy + from * cell.zw).rgb;
	vec3 own = colour / max(max(colour.r, colour.g), max(colour.b, 0.01));
	float bright = max(dot(here, own), dot(there, own)) / dot(own, vec3(1.0));
	vec2 edge = smoothstep(vec2(0.0), vec2(0.18), UV) * smoothstep(vec2(0.0), vec2(0.18), 1.0 - UV);
	float lit = mix(smoothstep(0.42, 0.72, bright), 1.0, all_of_it) * edge.x * edge.y * shown;

	float beat = 0.0;
	if (flicker > 0.0) beat = (at_noise(vec2(now * 0.43, seed)) + 0.5 * at_noise(vec2(now * 1.37, seed + 0.5)) - 0.75) * 2.0 * flicker;
	if (breath.x > 0.0) beat += breath.x * (sin(now * TAU / breath.y + seed * 40.0) + 0.25 * sin(now * TAU / (breath.y * 1.9) + seed * 17.0));
	beat *= strength;
	COLOR = vec4(there * lit * (1.0 + min(beat, 0.0)) + colour * there * lit * max(beat, 0.0), lit);
}
