// Somebody who stands still is alive: they breathe, and hair, tail and cloth sway. The drawing itself is bent: each point asks where it was before.
// Breathing after experiments/E-0623, at 1.7 times its movement (D-1103 point 2058); swaying after E-0744. All places are in the points of the pose's box.
shader_type canvas_item;

uniform vec4 cell;                  // where the picture lies on its sheet, in shares of it: from, size
uniform vec4 box;                   // where it belongs in the pose: from, size
uniform vec4 area;                  // what is painted: the box and a little around it
uniform vec2 neck;
uniform vec2 chest;
uniform vec2 waist;
uniform float ground;
uniform float unit;                 // how high somebody of 185 cm would be
uniform float seconds = 3.6;        // one breath
uniform float phase = 0.0;
uniform vec4 held[2];               // what is in the hands, from end to end; it moves whole with the hand, or not at all if it stands on the ground
uniform vec3 grip[2];               // the hand; 1: it stands on the ground
uniform int helds = 0;
uniform bool is_loose = false;      // a piece that sways, with how far and how late each point of it follows
uniform sampler2D follows : filter_linear;
uniform vec2 root;
uniform float reach = 0.0;          // degrees
uniform float swing_seconds = 4.0;
uniform float lag = 1.0;
uniform float swing_phase = 0.0;

varying flat vec4 ink;

void vertex() { ink = COLOR; }

float breath(float t) { float a = TAU * t; a += 0.3 * (1.0 - cos(a)); return 0.5 - 0.5 * cos(a); } // in a little faster than out
float from_line(vec2 p, vec4 s) { vec2 d = s.zw - s.xy; return length(p - s.xy - d * clamp(dot(p - s.xy, d) / max(dot(d, d), 0.001), 0.0, 1.0)); }

vec2 body_move(vec2 p, float turn) {
	float knees = mix(waist.y, ground, 0.45); // everything below stays
	float up = smoothstep(knees, neck.y, p.y), b = breath(turn), late = sin(TAU * (turn - 0.30)), later = sin(TAU * (turn - 0.42));
	vec2 d = vec2(0.006 * unit * late * up, -0.028 * unit * b * up);
	float ribs = smoothstep(knees, chest.y, p.y) * (1.0 - smoothstep(chest.y, neck.y - 0.023 * unit, p.y));
	d.x += 0.012 * unit * b * ribs * tanh((p.x - chest.x) / (0.15 * unit));
	float head = 1.0 - smoothstep(neck.y - 0.042 * unit, neck.y + 0.033 * unit, p.y), nod = radians(0.85) * later; // the head turns as one piece
	return d + head * nod * vec2(neck.y - p.y, p.x - neck.x);
}

vec2 move(vec2 p, float turn) {
	vec2 d = body_move(p, turn);
	for (int i = 0; i < helds; i++) {
		vec2 whole = grip[i].z > 0.5 ? vec2(0.0) : body_move(grip[i].xy, turn);
		d = mix(whole, d, smoothstep(0.03 * unit, (grip[i].z > 0.5 ? 0.13 : 0.06) * unit, from_line(p, held[i])));
	}
	return d;
}

float swing(float late) {
	float f = TAU / swing_seconds, t = TIME;
	return (0.78 + 0.22 * sin(t * f * 0.31 + swing_phase * 2.0)) * (sin(t * f + swing_phase - lag * late) + 0.28 * sin(t * f * 0.53 + swing_phase * 1.7 - lag * 0.6 * late)) / 1.15;
}

void fragment() {
	vec2 p = area.xy + UV * area.zw, q = p;
	float turn = fract(TIME / seconds + phase);
	for (int i = 0; i < 4; i++) q = p - move(q, turn);
	if (is_loose) {
		vec2 whole = q;
		for (int i = 0; i < 6; i++) {
			vec2 how = texture(follows, clamp((q - box.xy) / box.zw, 0.0, 1.0)).rg;
			float a = -radians(reach) * how.r * sqrt(how.r) * swing(how.g);
			vec2 d = whole - root;
			q = root + vec2(cos(a) * d.x - sin(a) * d.y, sin(a) * d.x + cos(a) * d.y);
		}
	}
	vec2 at = (q - box.xy) / box.zw;
	vec4 picture = texture(TEXTURE, cell.xy + clamp(at, 0.0, 1.0) * cell.zw);
	vec2 inside = step(vec2(0.0), at) * step(at, vec2(1.0));
	// They stand out from their room: a little lighter than they are drawn, as in the fort (Fort/shaders/people.gdshader).
	COLOR = vec4(1.0 - (1.0 - picture.rgb) * (1.0 - 0.24 * picture.rgb), picture.a * inside.x * inside.y * ink.a);
}
