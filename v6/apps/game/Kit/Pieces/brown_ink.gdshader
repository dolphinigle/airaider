// A group of pictures printed in one brown ink on the paper's own colour; "colours" brings theirs back.
shader_type canvas_item;
render_mode unshaded;

uniform sampler2D screen_texture : hint_screen_texture, repeat_disable, filter_nearest;
uniform float colours : hint_range(0.0, 1.0) = 0.0;
uniform vec3 ink : source_color = vec3(0.20, 0.13, 0.07);
uniform vec3 paper : source_color = vec3(0.96, 0.92, 0.82);

void fragment() {
	vec4 group = textureLod(screen_texture, SCREEN_UV, 0.0);
	if (group.a > 0.0001) group.rgb /= group.a;
	float light = smoothstep(0.02, 0.92, dot(group.rgb, vec3(0.299, 0.587, 0.114)));
	COLOR = vec4(mix(mix(ink, paper, light), group.rgb, colours), group.a) * COLOR;
}
