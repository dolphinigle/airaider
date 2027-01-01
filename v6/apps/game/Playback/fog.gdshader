// A low bank of fog: two layers of noise that roll over each other, thickest near the ground and torn at its upper edge. No picture, no faces (D-1103 point 4350).
shader_type canvas_item;
render_mode unshaded;

uniform sampler2D noise : filter_linear, repeat_enable;
uniform vec3 colour : source_color = vec3(0.72, 0.78, 0.8);
uniform float thick = 0.6;
uniform float speed = 0.01;
uniform float seed = 0.0;
uniform vec2 large = vec2(1.0, 0.3);	// how often the noise lies side by side on it

void fragment() {
	vec2 at = UV * large + vec2(seed, seed * 0.7);
	float slow = texture(noise, at + vec2(TIME * speed, sin(TIME * 0.13 + seed) * 0.02)).r;
	float fast = texture(noise, at * 2.1 - vec2(TIME * speed * 0.7, TIME * speed * 0.25)).r;
	float rolls = slow * 0.65 + fast * 0.35;
	// Its upper edge is where the noise leaves it, its lower one melts into the floor.
	float lies = smoothstep(0.0, 0.75, UV.y) * smoothstep(1.0, 0.8, UV.y);
	COLOR = vec4(colour * (0.85 + 0.3 * rolls), smoothstep(0.25, 0.75, rolls + lies * 0.35) * lies * thick);
}
