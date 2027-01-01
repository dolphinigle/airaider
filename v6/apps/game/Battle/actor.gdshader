// Somebody in a fight: they breathe, go white for a moment when they are struck (their dark lines less, so that they stay a drawing), and can take on a colour.
shader_type canvas_item;

#include "res://People/breath.gdshaderinc"
#include "res://People/bend.gdshaderinc"

uniform float white = 0.0;
uniform vec4 tint = vec4(0.0);      // a colour over them, and how strong
uniform float breathes = 1.0;

varying flat vec4 ink;

void vertex() {
	ink = COLOR;
	VERTEX = (bend(area.xy + UV * area.zw, ground) - area.xy) / area.zw;
}

void fragment() {
	vec2 q = area.xy + UV * area.zw;
	q = mix(q, unbent(q, fract(TIME / seconds + phase)), breathes);
	vec2 at = (q - box.xy) / box.zw, inside = step(vec2(0.0), at) * step(at, vec2(1.0));
	vec4 picture = texture(TEXTURE, cell.xy + clamp(at, 0.0, 1.0) * cell.zw);
	vec3 seen = 1.0 - (1.0 - picture.rgb) * (1.0 - 0.24 * picture.rgb);
	seen = mix(mix(seen, seen * 0.45 + tint.rgb * 0.75, tint.a), vec3(1.0), white * (0.35 + 0.65 * smoothstep(0.05, 0.5, max(seen.r, max(seen.g, seen.b)))));
	COLOR = vec4(seen, picture.a * inside.x * inside.y * ink.a);
}
