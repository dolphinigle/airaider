using Godot;

namespace Misfits.Game.Kit;

/// <summary>What a drawn frame is printed in: the ground inside it, its lines, and the words on it.</summary>
public readonly record struct Print(Color Ground, Color Line, Color Words);

/// <summary>Every colour of the interface (docs/design/ui-language.md, E-0783). No screen has one of its own.</summary>
public static class Colours
{
    public static readonly Color
        Paper = Of(0xf1e6cc), Card = Of(0xfbf4e2), Sunk = Of(0xe0cfac), Ink = Of(0x342216), Faint = Of(0x6c5e4a),
        Good = Of(0x2f7a4f), Bad = Of(0xa3332b),
        Dark = Of(0x1b110b, .9f), OnDark = Of(0xf6eedc), Gilt = Of(0xd9b56a),
        Behind = Of(0x0d0806, .66f), Focus = Of(0xd08a1e), Shadow = Of(0x23201b, .35f),
        // Over the painted fort: the see-through shade, the words on it, and good, bad, short and out there.
        Shade = Of(0x0f0a14, .84f), Veil = Of(0x1a1216, .62f), Plate = Of(0x1a1216, .9f), GoodOnDark = Of(0x8fdc5a), BadOnDark = Of(0xff8a70), ShortOnDark = Of(0xffc23d), OutOnDark = Of(0xff6a55), Lit = Of(0xffb84d),
        // The flat tabs of a page (D-1103 point 4378).
        TabLine = Of(0x8a6a3c), TabOpen = Of(0x2f2015),
        Iron = Of(0x8b8a90), Prestige = Of(0x66247a), PrestigeSoon = Of(0xc280d6);

    // The rarities, by whole stars; what somebody is good and bad at; what is sorted by or picked; a stamp.
    private static readonly Color[] Rarities = [Of(0x8f897c), Of(0x4f9345), Of(0x3a78b8), Of(0x8a4aa6), Of(0xd9931c)];
    // The tiers of buildings and goods, from I to VI; dark, for a light numeral.
    private static readonly Color[] Tiers = [Of(0x6b4a2f), Of(0x2f6b34), Of(0x255c93), Of(0x6a3585), Of(0xa36d0c), Of(0x9c2720)];
    public static readonly Color High = Of(0x1f6a2b), Low = Of(0x7a5f38), Picked = Of(0xf0a91c), PickedCard = Of(0xffedb8), Stamp = Of(0xb3160c), Mythic = Of(0xb0202c);

    public static readonly Print
        Rest = new(Card, Ink, Ink), Under = new(Of(0xfffcf2), Of(0x7a4a1e), Ink), Pressed = new(Of(0xdecba4), Ink, Ink), Impossible = new(Paper, Of(0x9e8e74), Faint),
        DarkRest = new(Of(0x3b2719), Gilt, Card), DarkUnder = new(Of(0x553a25), Gilt, Card),
        Deed = new(Good, Of(0x163a26), Card), Loss = new(Bad, Of(0x541410), Card);

    /// <summary>A print that is pale of itself in the full ink, where it must be seen (D-1103 point 4727).</summary>
    public static readonly ShaderMaterial FullInk = new()
    {
        Shader = new() { Code = "shader_type canvas_item; void fragment() { COLOR = vec4(mix(COLOR.rgb, vec3(.204, .133, .086), .6), smoothstep(.05, .5, COLOR.a)); }" },
    };

    /// <summary>A coloured picture as an old brown photograph: what could be built.</summary>
    public static readonly ShaderMaterial Brown = new()
    {
        Shader = new() { Code = "shader_type canvas_item; void fragment() { float grey = dot(COLOR.rgb, vec3(.3, .59, .11)); COLOR.rgb = mix(vec3(.36, .23, .12), vec3(1., .95, .82), smoothstep(.02, .8, grey)); }" },
    };

    /// <summary>A woodcut on a dark ground: a pale edge around it, so that its ink is seen.</summary>
    public static readonly ShaderMaterial Edged = new()
    {
        Shader = new() { Code = "shader_type canvas_item; void fragment() { vec4 seen = texture(TEXTURE, UV); float near = 0.0; vec2 far = vec2(0.032) ; for (int way = 0; way < 12; way++) { float angle = float(way) * 0.5236; near = max(near, texture(TEXTURE, UV + vec2(cos(angle), sin(angle)) * far).a); } COLOR = vec4(mix(vec3(0.98, 0.94, 0.84), seen.rgb, seen.a), max(seen.a, near)) * COLOR.a; }" },
    };

    /// <summary>Takes the colours out of a coloured picture: what isn't built or can't be done yet.</summary>
    public static readonly ShaderMaterial Locked = new()
    {
        Shader = new() { Code = "shader_type canvas_item; void fragment() { float grey = dot(COLOR.rgb, vec3(.3, .59, .11)); COLOR.rgb = mix(vec3(grey), vec3(.9, .85, .74), .35); }" },
    };

    /// <summary>Lies over what can't be used for a while, and takes the colour and half the strength of all that is under it.</summary>
    public static readonly ShaderMaterial Faded = new()
    {
        Shader = new() { Code = "shader_type canvas_item; uniform sampler2D under : hint_screen_texture, filter_nearest; void fragment() { vec3 seen = texture(under, SCREEN_UV).rgb; float grey = dot(seen, vec3(.3, .59, .11)); COLOR = vec4(mix(vec3(grey), vec3(.95, .9, .8), .42), 1.); }" },
    };

    // The families of buildings, in their order on the shelf: lines and names on the paper of the tree.
    private static readonly Color[] Families = [Of(0x8a5a00), Of(0x3f6b26), Of(0x8a4320), Of(0x6d3c86), Of(0x2c568a), Of(0x7a2620), Of(0x3f3d42)];

    public static Color Family(int family) => Families[family];

    /// <param name="stars">From 1 to 5.</param>
    public static Color Rarity(int stars) => Rarities[stars - 1];

    /// <param name="tier">From 1 to 6.</param>
    public static Color Tier(int tier) => Tiers[tier - 1];

    /// <summary>The same thing under the pointer, or pressed.</summary>
    public static Print Lighter(this Print print) => print with { Ground = print.Ground.Lightened(.14f) };
    public static Print Darker(this Print print) => print with { Ground = print.Ground.Darkened(.2f) };

    private static Color Of(uint rgb, float alpha = 1) => new(Color.Color8((byte)(rgb >> 16), (byte)(rgb >> 8), (byte)rgb), alpha);
}
