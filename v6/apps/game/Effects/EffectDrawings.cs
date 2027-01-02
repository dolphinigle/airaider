using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Effects;

/// <summary>Makes the drawing of each part of an effect: a shape with one of the few shaders. What moves is the graphics card's work.</summary>
internal static class EffectDrawings
{
    /// <summary>The bits of a burst all come in this time.</summary>
    public const float BurstWithin = .05f;
    // A place of this size has as many bits as its kind says; a larger one more, as far as it stays one thing.
    private const float UsualPlace = 45, MostTimes = 4, LeastTimes = .4f;
    public static readonly StringName Now = "now", Ends = "ends", Shown = "shown";

    private static readonly Shader BitsShader = Load("bits"), PaintedShader = Load("painted"), LightShader = Load("light"), RaysShader = Load("rays"), ArcsShader = Load("arcs");
    private static readonly Dictionary<int, ArrayMesh> Quads = [];
    private static readonly Gradient White = new() { Colors = [Colors.White, Colors.White] };
    private static readonly GradientTexture2D Plain = new() { Width = 1, Height = 1, Gradient = White };

    public static Node2D Of(Part part, Effect what, Color colour, float seed) => part switch
    {
        Bits bits => OfBits(bits, what, colour, seed),
        Painted painted => OfPainting(painted, what, colour, seed),
        Shine shine => OfLight(shine, what, colour, seed),
        Rays rays => Flat(RaysShader, what.Place, colour, seed, ("strength", rays.Strength * StrengthOf(what))),
        Arcs arcs => Flat(ArcsShader, Square(what.Place), colour, seed, ("strength", arcs.Strength * StrengthOf(what))),
        _ => throw new ArgumentException($"Nobody draws {part}."),
    };

    /// <summary>Of twice the force: twice as many, and each about half as large again and half as fast again.</summary>
    private const float Larger = .6f, Faster = .55f;

    /// <summary>How many bits it has at the same time.</summary>
    public static int CountOf(Bits bits, Effect what)
    {
        Vector2 size = what.Place.Size / what.Centimetre;
        float times = bits.IsBurst ? 1 : Math.Clamp((bits.From is null ? Math.Max(size.X, size.Y * .5f) : (size.X + size.Y) / 2) / UsualPlace, LeastTimes, MostTimes);
        float strong = what.Strength switch { Strength.Faint => .6f, Strength.Bright => 1.5f, _ => 1 };
        return Math.Max(1, EffectLimits.Of(Mathf.RoundToInt(bits.Many * (bits.IsBurst ? what.Force : bits.Life.Y) * times * strong)));
    }

    private static Node2D OfBits(Bits bits, Effect what, Color colour, float seed)
    {
        // Everything in centimetres; the drawing is as large as one is here.
        Vector2 size = what.Place.Size / what.Centimetre, start = ((what.Start ?? what.Place.GetCenter()) - what.Place.GetCenter()) / what.Centimetre;
        Rect2 from = bits.From is { } part ? new(size * (part.Position - new Vector2(.5f, .5f)), size * part.Size) : new(start - size * .22f, size * .44f);
        float large = bits.IsBurst ? MathF.Pow(what.Force, Larger) : 1, fast = bits.IsBurst ? MathF.Pow(what.Force, Faster) : 1;
        ShaderMaterial look = new() { Shader = BitsShader };
        foreach ((string name, Variant value) in new (string, Variant)[]
        {
            ("shapes", Shapes.Picture), ("cells", new Vector2(Shapes.Across, Shapes.Down)), ("which", new Vector2((int)bits.Shape, bits.Shapes)), ("bits", CountOf(bits, what)),
            ("bursts", bits.IsBurst ? BurstWithin : -1), ("is_long_there", what.IsLongThere), ("seed", seed), ("place", new Vector4(from.GetCenter().X, from.GetCenter().Y, from.Size.X / 2, from.Size.Y / 2)),
            ("life", bits.Life), ("speed", bits.Speed * fast), ("way", Mathf.DegToRad(what.Way ?? bits.Way)), ("cone", Mathf.DegToRad(bits.Cone)), ("pull", bits.Pull), ("weight", bits.Weight), ("drag", bits.Drag),
            ("sway", bits.Sway), ("ground", bits.Lands ? size.Y / 2 : 1e6f), ("size", bits.Size * large), ("grow", bits.Grow * large), ("shrink", bits.Shrink), ("stretch", bits.Stretch), ("spin", bits.Spin),
            ("is_upright", bits.IsUpright), ("young", colour), ("old", bits.Old ?? colour), ("strength", bits.Strength), ("light", bits.Light), ("halo", bits.Halo), ("hot", bits.Hot), ("eaten", bits.Eaten), ("comes", bits.Comes),
        }) look.SetShaderParameter(name, value);
        // How far the farthest may go: the engine leaves out what it believes to be out of sight.
        float farthest = bits.Life.Y * (Math.Abs(bits.Speed.Y) * fast + bits.Grow * large) + bits.Weight * bits.Life.Y * bits.Life.Y / 2 + bits.Sway + bits.Size.Y * large * 2;
        MeshInstance2D drawing = new() { Mesh = QuadsFor(CountOf(bits, what)), Material = look, Texture = Plain, Position = what.Place.GetCenter(), Scale = new(what.Centimetre, what.Centimetre) };
        RenderingServer.CanvasItemSetCustomRect(drawing.GetCanvasItem(), true, from.Grow(farthest));
        return drawing;
    }

    private static Node2D OfPainting(Painted painted, Effect what, Color colour, float seed)
    {
        OnPainting on = what.On!;
        Rect2 cell = new((what.Place.Position - on.Lies.Position) / on.Lies.Size, what.Place.Size / on.Lies.Size);
        Node2D flat = Flat(PaintedShader, what.Place, colour, seed, ("strength", StrengthOf(what)), ("cell", new Vector4(cell.Position.X, cell.Position.Y, cell.Size.X, cell.Size.Y)), ("wide", what.Place.Size / what.Centimetre),
            ("waver", painted.Waver), ("rises", painted.Rises), ("grain", painted.Grain), ("all_of_it", painted.IsAll ? 1f : 0), ("flicker", what.Glows == Glows.Flickers ? painted.Flicker : 0),
            ("breath", what.Glows == Glows.Breathes ? new Vector2(.45f, 2.6f + seed * 4.6f) : Vector2.Zero));
        ((Flat)flat).On = on.Picture;
        return flat;
    }

    private static Node2D OfLight(Shine shine, Effect what, Color colour, float seed)
    {
        Vector2 middle = what.Place.GetCenter(), half = what.Place.Size * shine.Wide / 2;
        return Flat(LightShader, new(middle - half, half * 2), colour, seed, ("strength", shine.Strength * StrengthOf(what)), ("flicker", what.Glows == Glows.Flickers ? shine.Flicker : 0),
            ("breath", what.Glows == Glows.Breathes ? new Vector2(.35f, 2.6f + seed * 4.6f) : Vector2.Zero));
    }

    private static Rect2 Square(Rect2 place) => new Rect2(place.GetCenter(), Vector2.Zero).Grow(Math.Max(place.Size.X, place.Size.Y) / 2);

    private static float StrengthOf(Effect what) => what.Strength switch { Strength.Faint => .6f, Strength.Bright => 1.35f, _ => 1 };

    private static Flat Flat(Shader shader, Rect2 place, Color colour, float seed, params (string Name, Variant Value)[] more)
    {
        ShaderMaterial look = new() { Shader = shader };
        look.SetShaderParameter("noise", Shapes.Noise);
        look.SetShaderParameter("seed", seed);
        look.SetShaderParameter("colour", colour);
        foreach ((string name, Variant value) in more) look.SetShaderParameter(name, value);
        return new() { Place = place, Material = look };
    }

    /// <summary>So many squares in one drawing. The shader puts each where its bit is.</summary>
    private static ArrayMesh QuadsFor(int bits)
    {
        int many = (int)System.Numerics.BitOperations.RoundUpToPowerOf2((uint)bits);
        if (many != bits && bits > 8) many = (bits + 7) / 8 * 8;
        if (Quads.TryGetValue(many, out ArrayMesh? made)) return made;
        Vector2[] corners = new Vector2[many * 4], shares = new Vector2[many * 4];
        int[] order = new int[many * 6];
        for (int bit = 0; bit < many; bit++)
        {
            for (int corner = 0; corner < 4; corner++)
            {
                Vector2 share = new(corner is 1 or 2 ? 1 : 0, corner is 2 or 3 ? 1 : 0);
                (shares[bit * 4 + corner], corners[bit * 4 + corner]) = (share, share * 2 - Vector2.One);
            }
            new[] { 0, 1, 2, 0, 2, 3 }.Select(corner => bit * 4 + corner).ToArray().CopyTo(order, bit * 6);
        }
        Godot.Collections.Array whole = [];
        whole.Resize((int)Mesh.ArrayType.Max);
        (whole[(int)Mesh.ArrayType.Vertex], whole[(int)Mesh.ArrayType.TexUV], whole[(int)Mesh.ArrayType.Index]) = (corners, shares, order);
        ArrayMesh mesh = new();
        mesh.AddSurfaceFromArrays(Mesh.PrimitiveType.Triangles, whole);
        return Quads[many] = mesh;
    }

    private static Shader Load(string name) => GD.Load<Shader>($"res://Effects/shaders/{name}.gdshader");
}

/// <summary>A flat piece with its own shader, over a painting or over nothing.</summary>
internal sealed partial class Flat : Node2D
{
    public required Rect2 Place { get; init; }
    public Picture? On { get; set; }

    public override void _EnterTree()
    {
        if (On is not null) On.Changed += QueueRedraw;
    }

    public override void _ExitTree()
    {
        if (On is not null) On.Changed -= QueueRedraw;
    }

    public override void _Draw()
    {
        if (On is null) DrawRect(Place, Colors.White);
        else if (On.Texture is { } open) DrawTextureRect(open, Place, false);
    }
}
