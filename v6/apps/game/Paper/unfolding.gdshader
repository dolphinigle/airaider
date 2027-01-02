shader_type canvas_item;
// A sheet folded across its middle: for every point of the screen, which point of the open sheet is seen there.
render_mode unshaded;

uniform sampler2D sheet : hint_screen_texture, repeat_disable, filter_linear;
// In pixels of the screen: the middle of the fold as the sheet lies open, and half of the sheet.
uniform vec2 fold;
uniform vec2 half_size = vec2(1.0);
uniform vec2 off;
uniform float scale = 1.0;
uniform float leans;
// The lower half about the fold: -PI lies behind the upper one, 0 is open.
uniform float turned;
uniform float shade;
uniform float crease;
uniform float seen = 1.0;
const float EYE = 3.9; // So far is the eye, in halves of the height.

void fragment() {
	vec2 at = (SCREEN_UV / SCREEN_PIXEL_SIZE - fold - off * half_size * 2.0) / scale;
	float c = cos(leans), s = sin(leans);
	at = vec2(c * at.x + s * at.y, c * at.y - s * at.x) / half_size;
	float dark = 0.0;
	if (at.y > 0.0) {
		float away = EYE * cos(turned) + at.y * sin(turned);
		// Beyond a right angle it is hidden behind the upper half.
		float down = cos(turned) > 0.001 && away > 0.0 ? at.y * EYE / away : 2.0;
		at = vec2(at.x * (EYE - down * sin(turned)) / EYE, down);
		dark = shade;
	}
	vec4 ink = vec4(0.0);
	if (abs(at.x) <= 1.0 && abs(at.y) <= 1.0) {
		ink = textureLod(sheet, (fold + at * half_size) * SCREEN_PIXEL_SIZE, 0.0);
		if (ink.a > 0.0001) ink.rgb /= ink.a;
		ink.rgb = mix(ink.rgb, vec3(0.10, 0.06, 0.02), dark);
		ink.rgb = mix(ink.rgb, vec3(0.23, 0.13, 0.03), crease * 0.22 * smoothstep(0.03, 0.0, abs(at.y)));
	}
	COLOR = vec4(ink.rgb, ink.a * seen);
}
