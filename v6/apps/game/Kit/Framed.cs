using Godot;

namespace Misfits.Game.Kit;

/// <summary>
/// The frames of everything small, drawn by hand (D-1103 points 4337, 4340): no rim, plate or disc is made of lines by code. Each is printed in two colours, its ground and its lines, and
/// keeps the thickness of its lines however large the box is.
/// </summary>
internal static class Framed
{
    // How high the whole piece would be at the thickness its lines are printed in.
    private const float PlateLines = 42, CardLines = 50;

    /// <summary>The dark plate of what lies over the painted fort.</summary>
    public static void Plate(CanvasItem on, Rect2 box, Color ground, Color rim) => On("plate", on, box, ground, rim, PlateLines);

    /// <summary>Something that is there: a good, a row, a place.</summary>
    public static void Card(CanvasItem on, Rect2 box, Color ground, Color rim) => On("card", on, box, ground, rim, CardLines);

    /// <summary>The same with a stitched edge: it isn't there yet, or it is free.</summary>
    public static void Stitched(CanvasItem on, Rect2 box, Color ground, Color rim) => On("card-stitched", on, box, ground, rim, CardLines);

    /// <summary>The short plate with a nail at each end, for a word or a mark.</summary>
    public static void Nailed(CanvasItem on, Rect2 box, Color ground, Color rim) => Drawn.Of("plate-nailed").Print(on, box, new(ground, rim, default));

    public static void Disc(CanvasItem on, Vector2 middle, float half, Color ground, Color rim) => Round("disc", on, middle, half, ground, rim);

    /// <summary>With a toothed edge: how many wait there.</summary>
    public static void Count(CanvasItem on, Vector2 middle, float half, Color ground, Color rim) => Round("disc-toothed", on, middle, half, ground, rim);

    /// <summary>The plate under all that lies in a container, which keeps its content away from the rim. Called again, the ground is another one.</summary>
    public static void PlateUnder(PanelContainer box, Color ground, Color rim, float sides, float ends) => Under(box, new("plate", new(ground, rim, default), PlateLines, new(sides, ends)));

    public static void CardUnder(PanelContainer box, Color ground, Color rim, float all) => Under(box, new("card", new(ground, rim, default), CardLines, new(all, all)));

    private static void Under(PanelContainer box, DrawnGround ground)
    {
        foreach (DrawnGround old in box.GetChildren().OfType<DrawnGround>()) old.QueueFree();
        Vector2 edge = ground.Edge;
        box.AddThemeStyleboxOverride("panel", new StyleBoxEmpty { ContentMarginLeft = edge.X, ContentMarginRight = edge.X, ContentMarginTop = edge.Y, ContentMarginBottom = edge.Y });
        box.AddChild(ground);
        box.MoveChild(ground, 0);
    }

    private static void On(string piece, CanvasItem on, Rect2 box, Color ground, Color rim, float lines) => Drawn.Of(piece).Print(on, box, new(ground, rim, default), Math.Min(lines, Math.Min(box.Size.Y, box.Size.X)));

    private static void Round(string piece, CanvasItem on, Vector2 middle, float half, Color ground, Color rim) => Drawn.Of(piece).Print(on, new(middle - new Vector2(half, half), 2 * half, 2 * half), new(ground, rim, default));
}

/// <summary>A drawn piece behind what lies in a container. It is given the place of the content, and reaches round it. (A style of our own would be a resource that the engine and C# both clean up.)</summary>
internal sealed partial class DrawnGround : Control
{
    private readonly string _piece;
    private readonly Print _print;
    private readonly float _lines;

    public DrawnGround(string piece, Print print, float lines, Vector2 edge) => (_piece, _print, _lines, Edge, MouseFilter) = (piece, print, lines, edge, MouseFilterEnum.Ignore);

    public Vector2 Edge { get; }

    public override void _Draw()
    {
        Rect2 box = new(-Edge, Size + 2 * Edge);
        Drawn.Of(_piece).Print(this, box, _print, Math.Min(_lines, Math.Min(box.Size.X, box.Size.Y)));
    }
}
