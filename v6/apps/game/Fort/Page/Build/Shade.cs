using Godot;
using Misfits.Game.Kit;

namespace Misfits.Game.Fort.Page.Build;

/// <summary>While one builds, everything but the rooms and the places for them is dark: the land, the sky, the walls, the yard (D-1103 point 4615).</summary>
internal sealed partial class Shade : Control
{
    private static readonly Color Dark = Colours.Ink with { A = .6f };
    private IReadOnlyList<Rect2> _light = [];

    public Shade() => MouseFilter = MouseFilterEnum.Ignore;

    /// <param name="light">What stays light. Those of one storey are equally high, and none lies over another.</param>
    public void Leaves(IReadOnlyList<Rect2> light)
    {
        _light = light;
        QueueRedraw();
    }

    public override void _Draw()
    {
        float down = 0;
        foreach (IGrouping<float, Rect2> storey in _light.Where(place => place.Position.Y < Size.Y && place.End.Y > 0).GroupBy(place => place.Position.Y).OrderBy(storey => storey.Key))
        {
            float top = Math.Max(down, storey.Key), bottom = Math.Min(Size.Y, storey.First().End.Y), along = 0;
            Darken(new(0, down), new(Size.X, top));
            foreach (Rect2 place in storey.OrderBy(place => place.Position.X))
            {
                Darken(new(along, top), new(place.Position.X, bottom));
                along = Math.Max(along, place.End.X);
            }
            Darken(new(along, top), new(Size.X, bottom));
            down = bottom;
        }
        Darken(new(0, down), Size);
    }

    private void Darken(Vector2 from, Vector2 to)
    {
        from = from.Max(Vector2.Zero);
        to = to.Min(Size);
        if (to.X > from.X && to.Y > from.Y) DrawRect(new(from, to - from), Dark);
    }
}
