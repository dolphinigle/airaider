// People stand out from their room: a little lighter than they are drawn. Given a colour, their outline filled with it: the light round them.
shader_type canvas_item;

varying flat vec4 ink;

void vertex() { ink = COLOR; }

void fragment() {
	vec4 picture = texture(TEXTURE, UV);
	bool is_plain = ink.r > 0.995 && ink.g > 0.995 && ink.b > 0.995;
	vec3 lit = 1.0 - (1.0 - picture.rgb) * (1.0 - 0.24 * picture.rgb);
	COLOR = vec4(is_plain ? lit : ink.rgb, picture.a * ink.a);
}
