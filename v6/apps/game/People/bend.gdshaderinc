// How a drawing bends towards the next one of a movement (D-1103 point 2123; the maths of experiments/E-0634). The picture is a net; every part of the body
// moves stiffly, and each knot of the net follows the parts nearest to it. What they are and where they go is set once for a pair of pictures
// (People/Bend.cs); only how far it has gone changes from frame to frame. All places are in the points of the pose's box.
const int MOST_PARTS = 8;
uniform vec4 part_lies[8];          // from end to end: neck and crown, shoulder and hand, hip and foot, a tool from its foot to its tip
uniform vec4 part_goes[8];          // where its far end goes; a tool: how far it turns, whose hand holds it, and where
uniform vec4 part_pulls[8];         // how wide it is stiff, how soft it ends, how strong it is, what it is
uniform int parts = 0;
uniform vec4 trunk;                 // the waist, and how far it goes
uniform vec2 turns;                 // of the trunk, of the head
uniform float bent = 0.0;           // how far towards the other picture; less than nothing: away from it
uniform vec3 stepping = vec3(0.0);  // in a step: how far the body dips, how high the free foot is, how far they lean
uniform float knot;                 // the size of things in the marks the maths was made with: 430 points for somebody of 185 cm

const float HEAD = 0.0, ARM = 1.0, TOOL = 2.0, LEG = 3.0, STANDS = 4.0;

vec2 turned(vec2 p, vec2 about, float a) { vec2 d = p - about; return about + vec2(cos(a) * d.x - sin(a) * d.y, sin(a) * d.x + cos(a) * d.y); }
float trunk_turn() { return clamp(turns.x * bent, -0.28, 0.28) + stepping.z; }

vec2 of_body(vec2 p, float low) {
	float up = clamp((trunk.y + 30.0 * knot - p.y) / (90.0 * knot), 0.0, 1.0), high = clamp((low - p.y) / max(low - trunk.y, 1.0), 0.0, 1.0);
	return turned(p, trunk.xy, trunk_turn() * up) + (trunk.zw * bent + vec2(0.0, stepping.x)) * high;
}

// A bone from a to b goes to a2 and b2: shifted, turned, and as long as it must be.
vec2 of_bone(vec2 p, vec2 a, vec2 b, vec2 a2, vec2 b2, float least, float most) {
	vec2 d = b - a, d2 = b2 - a2;
	float turn = atan(d.x * d2.y - d.y * d2.x, dot(d, d2)), longer = clamp(length(d2) / max(length(d), 1.0), least, most);
	vec2 q = turned(p, a, turn) + a2 - a, along = normalize(d2 + vec2(0.0001, 0.0));
	return q + along * dot(q - a2, along) * (longer - 1.0);
}

vec2 of_arm(vec2 p, int i, float low) {
	vec2 a = part_lies[i].xy, b = part_lies[i].zw;
	return of_bone(p, a, b, of_body(a, low), mix(b, part_goes[i].xy, bent), 0.72, 1.3);
}

vec2 of_part(vec2 p, int i, float low) {
	float what = part_pulls[i].w;
	vec2 a = part_lies[i].xy, b = part_lies[i].zw;
	if (what == HEAD) return turned(p, a, clamp(turns.y * bent, -0.175, 0.175) + trunk_turn() * 0.6) + of_body(a, low) - a;
	if (what == ARM) return of_arm(p, i, low);
	if (what == LEG) return of_bone(p, a, b, of_body(a, low), vec2(mix(b.x, part_goes[i].x, bent), b.y - part_goes[i].z * stepping.y), 0.2, 3.0);
	if (what == TOOL) {
		vec2 held_at = part_goes[i].zw, moved = vec2(0.0);
		int hand = int(part_goes[i].y);
		if (hand >= 0) moved = of_arm(part_lies[hand].zw, hand, low) - part_lies[hand].zw;
		return turned(p, held_at, clamp(part_goes[i].x * bent, -0.42, 0.42)) + moved;
	}
	return p;
}

float pull_of(vec2 p, int i) {
	vec2 a = part_lies[i].xy, d = part_lies[i].zw - a;
	float along = clamp(dot(p - a, d) / max(dot(d, d), 1.0), 0.0, 1.0), off = max(0.0, length(p - a - d * along) - part_pulls[i].x * knot) / (part_pulls[i].y * knot);
	float pull = part_pulls[i].z * exp(-off * off);
	if (part_pulls[i].w == ARM) pull *= clamp(along * 2.2 + 0.15, 0.0, 1.0);
	if (part_pulls[i].w == LEG) pull *= clamp((p.y - a.y) / (40.0 * knot) + 0.1, 0.0, 1.0);
	return pull;
}

vec2 bend(vec2 p, float low) {
	if (parts == 0) return p;
	vec3 sum = vec3(of_body(p, low), 1.0) * 0.1;
	for (int i = 0; i < parts; i++) {
		float pull = pull_of(p, i);
		if (pull > 0.004) sum += vec3(of_part(p, i, low), 1.0) * pull;
	}
	return sum.xy / sum.z;
}
