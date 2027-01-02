// A face on the title's card, as if it were printed there: warmer and with fewer colours, and a dark line round the head as round the flag.
shader_type canvas_item;

uniform vec3 line : source_color = vec3(0.169, 0.09, 0.071);
const float WIDE = 1.5;	// of the screen's points

void fragment() {
	vec2 point = vec2(length(vec2(dFdx(UV.x), dFdy(UV.x))), length(vec2(dFdx(UV.y), dFdy(UV.y)))) * WIDE;
	float near = 0.0;
	for (int i = 0; i < 12; i++) near = max(near, texture(TEXTURE, UV + point * vec2(cos(TAU * float(i) / 12.0), sin(TAU * float(i) / 12.0))).a);
	vec4 face = texture(TEXTURE, UV);
	float grey = (face.r + face.g + face.b) / 3.0;
	vec3 print = mix(vec3(grey), face.rgb, 0.86) * vec3(1.0, 0.965, 0.88);
	COLOR = vec4(mix(line, print, face.a), near);
}
