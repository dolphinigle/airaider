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
        Shade = Of(0x0f0a14, .84f), Plate = Of(0x1a1216, .9f), GoodOnDark = Of(0x8fdc5a), BadOnDark = Of(0xff8a70), ShortOnDark = Of(0xffc23d), OutOnDark = Of(0xff6a55), Lit = Of(0xffb84d),
        Iron = Of(0x8b8a90), Prestige = Of(0x66247a), PrestigeSoon = Of(0xc280d6);

    public static readonly Print
        Rest = new(Card, Ink, Ink), Under = new(Of(0xfffcf2), Of(0x7a4a1e), Ink), Pressed = new(Of(0xdecba4), Ink, Ink), Impossible = new(Paper, Of(0x9e8e74), Faint),
        Deed = new(Good, Of(0x163a26), Card), Loss = new(Bad, Of(0x541410), Card);

    /// <summary>Takes the colours out of a coloured picture: what isn't built or can't be done yet.</summary>
    public static readonly ShaderMaterial Locked = new()
    {
        Shader = new() { Code = "shader_type canvas_item; void fragment() { float grey = dot(COLOR.rgb, vec3(.3, .59, .11)); COLOR.rgb = mix(vec3(grey), vec3(.9, .85, .74), .35); }" },
    };

    /// <summary>The same thing under the pointer, or pressed.</summary>
    public static Print Lighter(this Print print) => print with { Ground = print.Ground.Lightened(.14f) };
    public static Print Darker(this Print print) => print with { Ground = print.Ground.Darkened(.2f) };

    private static Color Of(uint rgb, float alpha = 1) => new(Color.Color8((byte)(rgb >> 16), (byte)(rgb >> 8), (byte)rgb), alpha);
}
