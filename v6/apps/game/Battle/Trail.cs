using Godot;
using Misfits.Game.Effects;

namespace Misfits.Game.Battle;

/// <summary>What a weapon leaves in the air behind it. It is there as long as the blow is, and frees itself.</summary>
internal sealed partial class Trail : MeshInstance2D
{
    private const int Pieces = 40;
    /// <summary>The light on plain steel: cool, down to a blue grey.</summary>
    private static readonly Color Steel = new("#a9c0d6"), Shade = new("#3c5066");
    private static readonly Shader Shader_ = GD.Load<Shader>("res://Effects/shaders/trail.gdshader");
    private static readonly GradientTexture2D Plain = new() { Width = 1, Height = 1, Gradient = new() { Colors = [Colors.White, Colors.White] } };
    private readonly ShaderMaterial _look = new() { Shader = Shader_ };

    /// <param name="edge">Along the way, from 0 to 1: the outer edge and the inner one.</param>
    private Trail(Func<float, (Vector2 Outer, Vector2 Inner)> edge, Element element, float frays, float strong = 1, bool isThrust = false)
    {
        Vector2[] corners = new Vector2[(Pieces + 1) * 2], shares = new Vector2[corners.Length];
        for (int at = 0; at <= Pieces; at++)
        {
            float share = (float)at / Pieces;
            (corners[at * 2], corners[at * 2 + 1]) = edge(share);
            (shares[at * 2], shares[at * 2 + 1]) = (new(share, 0), new(share, 1));
        }
        Godot.Collections.Array whole = [];
        whole.Resize((int)Mesh.ArrayType.Max);
        (whole[(int)Mesh.ArrayType.Vertex], whole[(int)Mesh.ArrayType.TexUV]) = (corners, shares);
        ArrayMesh mesh = new();
        mesh.AddSurfaceFromArrays(Mesh.PrimitiveType.TriangleStrip, whole);
        bool isSteel = element.Name == "physical";
        (Mesh, Texture, Material) = (mesh, Plain, _look);
        foreach ((string name, Variant value) in new (string, Variant)[] { ("noise", Shapes.Noise), ("pale", element.Pale), ("full", isSteel ? Steel : element.Full), ("deep", isSteel ? Shade : element.Deep), ("frays", frays), ("strong", strong), ("seed", GD.Randf()), ("is_thrust", isThrust) }) _look.SetShaderParameter(name, value);
    }

    /// <param name="onStage">From the points of the wind-up to the stage.</param>
    /// <param name="thick">In units of the stage.</param>
    /// <param name="strong">How bright, 0 to 1.</param>
    public static Trail Of(Swing swing, Func<Vector2, Vector2> onStage, float thick, float strong, Element element) => new(share =>
    {
        Held held = swing.At(share);
        Vector2 tip = onStage(held.Tip), grip = onStage(held.Grip), inward = (grip - tip).Normalized();
        return (tip - inward * thick * .12f, tip + inward * Math.Min(thick, tip.DistanceTo(grip) * .92f));
    }, element, element.Frays, strong);

    /// <summary>A thrust goes straight: a soft gleam to where the point is.</summary>
    public static Trail Straight(Vector2 from, Vector2 to, float thick, Element element)
    {
        Vector2 side = (to - from).Normalized().Orthogonal() * thick / 2;
        return new(share => (from.Lerp(to, share) - side, from.Lerp(to, share) + side), element, element.Frays * .5f, isThrust: true);
    }

    public float Head { set => _look.SetShaderParameter("head", value); }
    public float Fades { set => _look.SetShaderParameter("fades", value); }
}
