// A room behind the front: darker towards its frame, so that it has depth, and lit by its lamp. Where its picture is open, the land stays as bright as it is.
shader_type canvas_item;

// The room's picture has this much beyond the frame on each side.
const vec2 beyond = vec2(48.0, 27.0) / vec2(1536.0, 768.0);
const vec3 dusk = vec3(0.102, 0.047, 0.133);

varying flat float lamp;

void vertex() { lamp = COLOR.r; }

// Darkest at the frame, half as dark at three tenths of the way, gone at the end.
float edge(float away, float reach, float strength) {
	float t = max(away, 0.0) / reach;
	return strength * (t < 0.3 ? 1.0 - t / 0.6 : 0.5 * max(0.0, 1.0 - (t - 0.3) / 0.7));
}

void fragment() {
	vec4 picture = texture(TEXTURE, UV);
	vec2 at = (UV - beyond) / (1.0 - 2.0 * beyond) * vec2(1440.0, 720.0);
	float dark = 1.0 - (1.0 - edge(at.y - 30.0, 230.0, 0.66)) * (1.0 - edge(at.x - 40.0, 170.0, 0.54)) * (1.0 - edge(1400.0 - at.x, 170.0, 0.54)) * (1.0 - edge(720.0 - at.y, 120.0, 0.42));
	vec2 corner = vec2(min(at.x, 1440.0 - at.x), min(at.y, 720.0 - at.y)) - 40.0;
	dark = 1.0 - (1.0 - dark) * (1.0 - 0.42 * pow(max(0.0, 1.0 - length(corner) / 330.0), 1.6));
	vec3 seen = picture.rgb * vec3(0.871, 0.839, 0.886);
	seen *= mix(vec3(1.0), dusk, dark);
	float near = max(0.0, 1.0 - distance(at, vec2(lamp * 1440.0, 100.0)) / 400.0);
	vec3 light = vec3(1.0, 0.74, 0.40) * near * near * 0.34;
	seen = 1.0 - (1.0 - seen) * (1.0 - light);
	COLOR = vec4(seen, picture.a);
}
