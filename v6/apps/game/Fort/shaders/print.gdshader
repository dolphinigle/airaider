// A piece as it is drawn; or, when it is given a colour, its outline filled with that colour: for shadows and for the light round people.
shader_type canvas_item;

varying flat vec4 ink;

void vertex() { ink = COLOR; }

void fragment() {
	vec4 picture = texture(TEXTURE, UV);
	bool is_plain = ink.r > 0.995 && ink.g > 0.995 && ink.b > 0.995;
	COLOR = vec4(is_plain ? picture.rgb : ink.rgb, picture.a * ink.a);
}
