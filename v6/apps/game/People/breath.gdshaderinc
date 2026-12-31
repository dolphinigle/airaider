// How somebody who stands still moves: they breathe, and what is in their hands moves whole with the hand. The drawing itself is bent: each point asks
// where it was before. Breathing after experiments/E-0623, at 1.7 times its movement (D-1103 point 2058). All places are in the points of the pose's box.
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

// Where a point of the picture was before the breath moved it there.
vec2 unbent(vec2 p, float turn) {
	vec2 q = p;
	for (int i = 0; i < 4; i++) q = p - move(q, turn);
	return q;
}
