using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Fort;

/// <summary>
/// What there is to draw of a fort, from back to front. All the reckoning is here and touches nothing of the running game, so it can be done beside it; the
/// layers themselves are made by <see cref="FortPicture"/>.
/// </summary>
internal sealed class FortDrawing
{
    private static readonly Color Dark = new(.086f, .039f, .118f), Edge = new(.118f, .039f, .118f), Roofs = new(.094f, .039f, .125f), Earth = new(.07f, .035f, .05f);
    private readonly List<Func<PictureLoader, CanvasItem>> _layers = [];

    public FortDrawing(FortView view, Tables tables)
    {
        (View, Layout) = (view, new(view, tables));
        IReadOnlyList<FortRoom> rooms = Layout.Rooms;
        Lay("print", Of(Band.Yard));
        Lay("print", Layout.Items.Where(IsInTheEarth).SelectMany(CellarShadow));
        Lay("room", rooms.Select(room => new Stroke(room.Picture.Key, FortLayout.PictureOf(room.Frame), false, new(room.Lamp, 1, 1), room.Frame)));
        Lay("print", rooms.SelectMany(FrameShadow));
        _layers.Add(_ => new FootShadows(rooms.SelectMany(room => room.People)));
        Lay("people", rooms.SelectMany(room => room.Decoration is { } thing ? Shown(new(thing)) : []).Concat(rooms.SelectMany(room => room.People).SelectMany(Person)));
        Lay("print", rooms.Where(room => room.Picture.Front is not null).Select(room => new Stroke(room.Picture.Front!, FortLayout.PictureOf(room.Frame), false, Colors.White, room.Frame)));
        Lay("print", Layout.Items.Where(item => item.Band == Band.Front).SelectMany(item => new[] { new Stroke(item) }.Concat(Shades(item))));
        _layers.Add(_ => new Lights(Layout.Windows, .4f));
        foreach (FlagPlace place in Layout.Flags) _layers.Add(pictures => new FlagCloth(pictures, view.Flag, place));
        Lay("print", Of(Band.Stairs).SelectMany(stair => stair.Outline(Dark with { A = .5f }, new(24, 18), 10, 8).Append(stair)));
        Lay("print", Of(Band.Walks));
        _layers.Add(_ => new FootShadows(Layout.Walkers));
        Lay("people", Layout.Walkers.SelectMany(Person));
        Lay("print", Of(Band.Rails).Concat(Of(Band.Ends)).Concat(Of(Band.Lamps)));
        _layers.Add(_ => new Lights(Layout.Lamps, .7f));
    }

    public FortView View { get; }
    public FortLayout Layout { get; }
    public IReadOnlyList<Func<PictureLoader, CanvasItem>> Layers => _layers;

    private void Lay(string look, IEnumerable<Stroke> strokes)
    {
        IReadOnlyList<Stroke> all = [.. strokes];
        _layers.Add(pictures => new Pass(pictures, all, new ShaderMaterial { Shader = GD.Load<Shader>($"res://Fort/shaders/{look}.gdshader") }));
    }

    // The walls and floors below the ground.
    private static bool IsInTheEarth(FortItem item) =>
        item.Band == Band.Front && item.Seen.Position.Y > -1 || item.Band == Band.Walks && item.Box.Position.Y > FortLayout.Storey / 2;

    private IEnumerable<Stroke> Of(Band band) => Layout.Items.Where(item => item.Band == band).Select(item => new Stroke(item));

    /// <summary>The soft shadow of walls, roofs and walkways on the room behind them.</summary>
    private IEnumerable<Stroke> FrameShadow(FortRoom room)
    {
        foreach (FortItem item in Layout.Items)
        {
            Vector2? falls = item.Band switch { Band.Front => new(26, 34), Band.Stairs => new(44, 40), Band.Walks => new(0, 46), _ => null };
            if (falls is not { } by || !item.Seen.Grow(80).Intersects(room.Frame)) continue;
            Stroke stroke = new(item);
            Rect2 seen = new Rect2(stroke.Seen.Position + by, stroke.Seen.Size).Grow(14).Intersection(room.Frame);
            if (!seen.HasArea()) continue;
            foreach (Stroke shadow in (stroke with { Cut = null }).Outline(Dark with { A = item.Band == Band.Stairs ? .3f : .45f }, by, 12, 8)) yield return shadow with { Cut = seen };
        }
    }

    /// <summary>The shade of the ceiling on a wall, and of a taller part on the roof that leans on it.</summary>
    private static IEnumerable<Stroke> Shades(FortItem item)
    {
        Stroke stroke = new(item);
        if (item.Key.Contains("/slope-") || item.Key.Contains("/vale-"))
        {
            const float Far = 300;
            if (item.Cut is { } cut && cut.Position.X > item.Box.Position.X) foreach (Stroke shade in stroke.Shade(Roofs with { A = .62f }, cut.Position.X, new(Far, 0), 12)) yield return shade;
            if (item.Cut is { } other && other.End.X < item.Box.End.X) foreach (Stroke shade in stroke.Shade(Roofs with { A = .62f }, other.End.X, new(-Far, 0), 12)) yield return shade;
        }
        else if (item.Key.Contains("/wall-") || item.Key.Contains("/edge-"))
            foreach (Stroke shade in stroke.Shade(Edge with { A = .62f }, item.Seen.Position.Y + 8, new(0, 170), 10)) yield return shade;
    }

    /// <summary>The earth is dark where the cellars are dug into it, so that they don't end in a hard line.</summary>
    private static IEnumerable<Stroke> CellarShadow(FortItem item)
    {
        Stroke stroke = new(item);
        foreach ((float wide, float dark) in new[] { (70f, .22f), (42f, .3f), (18f, .4f) })
            foreach (Stroke shadow in (stroke with { Cut = null }).Outline(Earth with { A = dark }, Vector2.Zero, wide, 12)) yield return shadow with { Cut = stroke.Seen.GrowIndividual(80, -10, 80, 80) };
    }

    private static IEnumerable<Stroke> Shown(Stroke stroke) => stroke.Outline(Dark with { A = .4f }, new(30, -4), 10, 8).Append(stroke);

    /// <summary>Somebody with their shadow on the wall behind them and a warm light round them.</summary>
    private static IEnumerable<Stroke> Person(FortPerson person)
    {
        Color warm = new("ffc470"), bright = new("fff0cc");
        Stroke stroke = new(person.Pose.Key, person.Box, person.IsMirrored, Colors.White, null, person.Pose.Box);
        return stroke.Outline(Dark with { A = .5f }, new(46, -6), 14, 8)
            .Concat(stroke.Outline(warm with { A = .34f }, Vector2.Zero, 11, 12))
            .Concat(stroke.Outline(bright with { A = .8f }, Vector2.Zero, 4, 8))
            .Append(stroke);
    }
}
