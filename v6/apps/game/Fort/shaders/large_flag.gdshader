// The company's flag large, on a woodcut cloth whose folds are drawn: in every column the design runs from the cloth's upper to its lower edge, so that it bends with them.
shader_type canvas_item;

#include "flag_design.gdshaderinc"

const int STEPS = 56;
uniform sampler2D drawn : filter_linear_mipmap;
// Upper and lower edge of the cloth, from the pole to its end, in shares of the picture's height.
uniform vec2 edges[56];
// In shares of the cloth's width: the quad, and where in it the cloth's upper corner at the pole is.
uniform vec2 quad;
uniform vec2 corner;
// The picture's height for its width; how the cloth is turned, how it rises towards its end, and how high it waves.
uniform float high;
uniform float turned;
uniform float rises;
uniform float waves;

void fragment() {
	vec2 from = UV * quad - corner;
	float c = cos(turned), s = sin(turned);
	vec2 on = vec2(from.x * c + from.y * s, from.y * c - from.x * s);
	float lifted = -on.x * rises + sin(on.x * 6.5 - TIME * 2.083) * waves * on.x;
	vec2 at = vec2(on.x, (on.y - lifted) / high);
	if (at.x < 0.0 || at.y < 0.0 || at.x > 1.0 || at.y > 1.0) {
		COLOR = vec4(0.0);
	} else {
		float step_at = at.x * float(STEPS - 1);
		int first = min(int(step_at), STEPS - 2);
		vec2 edge = mix(edges[first], edges[first + 1], step_at - float(first));
		vec4 white = texture(drawn, at);
		vec3 seen = design(vec2(at.x, clamp((at.y - edge.x) / (edge.y - edge.x), 0.0, 1.0)), vec2(0.5));
		COLOR = vec4(seen * white.rgb, white.a);
	}
}
