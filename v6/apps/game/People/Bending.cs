using Godot;
using Misfits.Game.Fort;

namespace Misfits.Game.People;

/// <summary>Draws a picture as a net whose knots the graphics card moves (bend.gdshaderinc). A new movement is told to it once; while it goes on, only how far it is.</summary>
internal sealed class Bending(ShaderMaterial look)
{
    private const int Across = 20, Down = 28;
    private static readonly StringName Lies = "part_lies", Goes = "part_goes", Pulls = "part_pulls", Parts = "parts", Trunk = "trunk", Turns = "turns", Bent = "bent", Stepping = "stepping", Knot = "knot";
    private static ArrayMesh? _rightInFront, _leftInFront;
    private Bend? _bend;
    private Vector3 _stepping;
    private float _share;

    /// <summary>In place of a rectangle. In the second step the leg on the left is the near one, and lies over the other where they close.</summary>
    public static void Draw(CanvasItem on, Texture2D picture, Rect2 area, string pose) =>
        on.DrawMesh(pose == Mover.WalkB ? _leftInFront ??= Net(isLeftInFront: true) : _rightInFront ??= Net(isLeftInFront: false), picture, new(0, area.Size, 0, area.Position));

    /// <param name="pose">Which is seen.</param>
    public void Show(Pose pose, Seen now)
    {
        if (!ReferenceEquals(_bend, now.Bend)) Tell(pose, now.Bend);
        if (_share != now.Share) look.SetShaderParameter(Bent, _share = now.Share);
        if (_stepping == now.Stepping) return;
        _stepping = now.Stepping;
        float knot = Bend.Knot(pose);
        look.SetShaderParameter(Stepping, new Vector3(_stepping.X * knot, _stepping.Y * knot, _stepping.Z));
    }

    private void Tell(Pose pose, Bend? bend)
    {
        _bend = bend;
        look.SetShaderParameter(Parts, bend?.Parts.Count ?? 0);
        if (bend is null) return;
        look.SetShaderParameter(Knot, Bend.Knot(pose));
        look.SetShaderParameter(Trunk, bend.Trunk);
        look.SetShaderParameter(Turns, bend.Turns);
        look.SetShaderParameter(Lies, All(part => part.Lies));
        look.SetShaderParameter(Goes, All(part => part.Goes));
        look.SetShaderParameter(Pulls, All(part => PullOf(part.Kind)));

        Vector4[] All(Func<BodyPart, Vector4> of) => [.. bend.Parts.Select(of), .. new Vector4[Bend.MostParts - bend.Parts.Count]];
    }

    /// <summary>How wide a part is stiff, how softly it ends, and how strongly it pulls (E-0634, engine.js).</summary>
    private static Vector4 PullOf(PartKind kind) => kind switch
    {
        PartKind.Head => new(44, 22, 1, (float)kind),
        PartKind.Arm => new(14, 15, 1, 1),
        PartKind.Tool => new(14, 12, 1.6f, 2),
        PartKind.Leg => new(22, 18, 1, 3),
        _ => new(26, 14, 3, 4),
    };

    /// <summary>It is painted in columns, the nearest last: so a leg lies whole before or behind the other.</summary>
    private static ArrayMesh Net(bool isLeftInFront)
    {
        List<Vector3> knots = [];
        List<Vector2> places = [];
        List<int> cells = [];
        for (int down = 0; down <= Down; down++)
            for (int across = 0; across <= Across; across++)
            {
                Vector2 at = new((float)across / Across, (float)down / Down);
                knots.Add(new(at.X, at.Y, 0));
                places.Add(at);
            }
        for (int column = 0; column < Across; column++)
            for (int down = 0; down < Down; down++)
            {
                int first = down * (Across + 1) + (isLeftInFront ? Across - 1 - column : column), below = first + Across + 1;
                cells.AddRange([first, first + 1, below, first + 1, below + 1, below]);
            }
        Godot.Collections.Array all = [];
        all.Resize((int)Mesh.ArrayType.Max);
        all[(int)Mesh.ArrayType.Vertex] = knots.ToArray();
        all[(int)Mesh.ArrayType.TexUV] = places.ToArray();
        all[(int)Mesh.ArrayType.Index] = cells.ToArray();
        ArrayMesh net = new();
        net.AddSurfaceFromArrays(Mesh.PrimitiveType.Triangles, all);
        return net;
    }
}
