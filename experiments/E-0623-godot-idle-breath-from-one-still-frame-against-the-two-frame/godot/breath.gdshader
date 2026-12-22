// One still idle frame, brought to life. Everything is in the sprite's own pixels (640 x 512 canvas, x right, y down).
// The picture is warped by a displacement field D(p); each output pixel p reads the still at q, where q + D(q) = p.
shader_type canvas_item;
render_mode blend_premul_alpha, unshaded;
uniform sampler2D tex : filter_linear_mipmap, repeat_disable;
uniform vec2 size = vec2(640.0, 512.0);
uniform int mode = 0;           // 0 still, 1 simple stretch (B), 2 breathing (C)
uniform bool sharp = true;      // true: Catmull-Rom at about 1:1; false: mipmaps, for a sprite drawn much smaller
uniform float turn = 0.0;       // the breath's clock, 0..1
uniform vec2 ground; uniform vec2 neck; uniform vec2 chest; uniform vec2 belt; // the sprite's .fx.json points
uniform vec2 stretch = vec2(-0.006, 0.018); // B: x and y at the top of the breath
uniform float lift = 7.0;       // C: how far neck, shoulders and head rise
uniform float wide = 3.0;       // C: how far each side of the chest moves out
uniform float body = 65.0;      // C: half the chest's width
uniform float sway = 2.2;       // C: sideways drift of the upper body
uniform float tilt = 0.6;       // C: the head's nod, degrees, turned whole about the neck
uniform vec4 pin[3]; uniform float pin_r[3]; uniform float pin_fall[3]; uniform int pins = 0;                          // weapons standing on the ground: still
uniform vec4 held[2]; uniform float held_r[2]; uniform vec2 grip[2]; uniform int helds = 0;  // things in the hand: move whole with it
uniform vec2 feet; // left and right end of the boots
uniform vec4 loose[3]; uniform float loose_a[3]; uniform int looses = 0;                     // hair, cape, tail: boxes hung from their top

float breath(float t) { float a = TAU * t; a += 0.3 * (1.0 - cos(a)); return 0.5 - 0.5 * cos(a); } // in a little faster than out
float capsule(vec2 p, vec4 s) { vec2 d = s.zw - s.xy; return length(p - s.xy - d * clamp(dot(p - s.xy, d) / dot(d, d), 0.0, 1.0)); }

vec2 body_move(vec2 p) {
	float lock = mix(belt.y, ground.y, 0.45); // knees: everything below stays
	float up = smoothstep(lock, neck.y, p.y);
	float b = breath(turn), late = sin(TAU * (turn - 0.30)), later = sin(TAU * (turn - 0.42));
	vec2 d = vec2(0.0, -lift * b * up);
	float ribs = smoothstep(lock, chest.y, p.y) * (1.0 - smoothstep(chest.y, neck.y - 10.0, p.y));
	d.x += wide * b * ribs * tanh((p.x - chest.x) / body);
	d.x += sway * late * up;
	float head = 1.0 - smoothstep(neck.y - 18.0, neck.y + 14.0, p.y), a = radians(tilt) * later; // the whole head turns as one piece
	vec2 r = p - neck;
	d += head * vec2(-r.y * a, r.x * a);
	return d;
}
vec2 move(vec2 p) {
	vec2 d = body_move(p);
	float lock = mix(belt.y, ground.y, 0.45), beside = 1.0 - smoothstep(feet.x - 28.0, feet.x, p.x) * (1.0 - smoothstep(feet.y, feet.y + 28.0, p.x));
	float clear = mix(1.0, beside, smoothstep(lock - 25.0, lock, p.y)); // from the knees down, cloth moves only where there is no boot
	for (int i = 0; i < looses; i++) {
		vec4 k = loose[i];
		float down = clamp((p.y - k.y) / (k.w - k.y), 0.0, 1.0);
		float inside = smoothstep(k.x - 30.0, k.x, p.x) * (1.0 - smoothstep(k.z, k.z + 30.0, p.x)) * (1.0 - smoothstep(k.w, ground.y - 4.0, p.y));
		d.x += loose_a[i] * clear * inside * down * sqrt(down) * sin(TAU * (turn - 0.40 - 0.25 * down));
	}
	for (int i = 0; i < helds; i++) d = mix(body_move(grip[i]), d, smoothstep(held_r[i], held_r[i] + 12.0, capsule(p, held[i])));
	for (int i = 0; i < pins; i++) d *= smoothstep(pin_r[i], pin_r[i] + pin_fall[i], capsule(p, pin[i]));
	return d;
}
vec4 cubic(vec2 q) { // Catmull-Rom: a part-pixel shift keeps the ink line crisp, a whole-pixel one is exact
	vec2 s = q - 0.5, f = fract(s); ivec2 o = ivec2(floor(s));
	vec2 w[4]; w[0] = f * (-0.5 + f * (1.0 - 0.5 * f)); w[1] = 1.0 + f * f * (-2.5 + 1.5 * f); w[2] = f * (0.5 + f * (2.0 - 1.5 * f)); w[3] = f * f * (-0.5 + 0.5 * f);
	vec4 c = vec4(0.0); ivec2 top = ivec2(size) - 1;
	for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) c += w[x].x * w[y].y * texelFetch(tex, clamp(o + ivec2(x - 1, y - 1), ivec2(0), top), 0);
	c.a = clamp(c.a, 0.0, 1.0); c.rgb = clamp(c.rgb, vec3(0.0), vec3(c.a)); return c;
}
void fragment() {
	vec2 p = UV * size, q = p;
	if (mode == 1) q = ground + (p - ground) / (1.0 + stretch * breath(turn));
	if (mode == 2) for (int i = 0; i < 4; i++) q = p - move(q);
	COLOR = sharp ? cubic(q) : texture(tex, q / size, -0.5);
}
