shader_type canvas_item;
// The shape of a picture in one colour: drawn a little beside it on every side, it is its edge of light.
uniform vec4 ink : source_color;

void fragment() {
	COLOR = vec4(ink.rgb, texture(TEXTURE, UV).a * ink.a);
}
