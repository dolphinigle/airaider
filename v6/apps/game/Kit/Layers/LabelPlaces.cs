using Godot;

namespace Misfits.Game.Kit.Layers;

/// <param name="From">Where the arrow begins, at the label's edge.</param>
/// <param name="To">Where its head is, at the edge of what it points at.</param>
internal sealed record LabelPlace(Rect2 Label, Vector2 From, Vector2 To);

/// <summary>Where the labels of a <see cref="Spotlight"/> stand: each beside its square, on the screen, over no other square, no other label and no arrow if there is any such place. Of a large square in a crowd it may lie on that square itself.</summary>
internal static class LabelPlaces
{
    private const float Edge = 16, Gap = 6, Corner = 14;
    private const float Covers = 1000, Crosses = 400;
    private static readonly float[] Aways = [72, 120, 190, 280, 400], Alongs = [0, -.5f, .5f, -1, 1];
    private static readonly Vector2[] Sides = [Vector2.Right, Vector2.Left, Vector2.Down, Vector2.Up];

    /// <param name="sizes">Of each square's label. None: it has no label.</param>
    /// <param name="taken">Where something stands already.</param>
    public static LabelPlace?[] Of(Vector2 screen, IReadOnlyList<Rect2> squares, IReadOnlyList<Vector2?> sizes, IEnumerable<Rect2> taken)
    {
        List<Rect2> labels = [.. taken];
        List<LabelPlace> placed = [];
        LabelPlace?[] places = new LabelPlace?[squares.Count];
        for (int at = 0; at < squares.Count; at++)
        {
            if (sizes[at] is not { } size) continue;
            Rect2 square = squares[at];
            Rect2[] others = [.. squares.Where((_, one) => one != at), .. labels];
            LabelPlace best = Candidates(screen, square, size).MinBy(place => Cost(place, square, others, placed))!;
            places[at] = best;
            placed.Add(best);
            labels.Add(best.Label);
        }
        return places;
    }

    private static IEnumerable<LabelPlace> Candidates(Vector2 screen, Rect2 square, Vector2 size)
    {
        foreach (Vector2 side in Sides)
            foreach (float away in Aways)
                foreach (float along in Alongs)
                {
                    Vector2 half = (square.Size + size) / 2, middle = square.GetCenter() + side * (half + new Vector2(away, away)) + new Vector2(Math.Abs(side.Y), Math.Abs(side.X)) * half * along;
                    // What would reach past the screen is moved back onto it.
                    Vector2 at = (middle - size / 2).Clamp(new(Edge, Edge), (screen - size - new Vector2(Edge, Edge)).Max(new Vector2(Edge, Edge)));
                    yield return Arrow(new(at.Round(), size), square, side);
                }
    }

    private static LabelPlace Arrow(Rect2 label, Rect2 square, Vector2 side)
    {
        Vector2 middle = label.GetCenter(), target = square.GetCenter();
        return side.X != 0
            ? new(label, new(side.X > 0 ? label.Position.X : label.End.X, middle.Y), new(side.X > 0 ? square.End.X + Gap : square.Position.X - Gap, Within(middle.Y, square.Position.Y, square.End.Y)))
            : new(label, new(Within(target.X, label.Position.X, label.End.X), side.Y > 0 ? label.Position.Y : label.End.Y), new(target.X, side.Y > 0 ? square.End.Y + Gap : square.Position.Y - Gap));
    }

    private static float Within(float at, float from, float to) => to - from <= 2 * Corner ? (from + to) / 2 : Math.Clamp(at, from + Corner, to - Corner);

    private static float Cost(LabelPlace place, Rect2 square, IReadOnlyList<Rect2> others, IReadOnlyList<LabelPlace> placed)
    {
        float cost = place.From.DistanceTo(place.To) + (place.Label.Grow(Gap).Intersects(square) ? Covers : 0);
        foreach (Rect2 other in others)
        {
            if (place.Label.Grow(Gap).Intersects(other)) cost += Covers;
            if (Meets(place.From, place.To, other)) cost += Crosses;
        }
        foreach (LabelPlace one in placed)
        {
            if (Meets(one.From, one.To, place.Label)) cost += Crosses;
            if (Cross(one.From, one.To, place.From, place.To)) cost += Crosses;
        }
        return cost;
    }

    private static bool Cross(Vector2 a, Vector2 b, Vector2 c, Vector2 d) => IsLeft(a, b, c) != IsLeft(a, b, d) && IsLeft(c, d, a) != IsLeft(c, d, b);

    private static bool IsLeft(Vector2 from, Vector2 to, Vector2 at) => (to - from).Cross(at - from) > 0;

    /// <summary>Looked at in steps shorter than anything that has a label.</summary>
    private static bool Meets(Vector2 from, Vector2 to, Rect2 box)
    {
        int steps = Math.Max(1, (int)(from.DistanceTo(to) / 8));
        for (int step = 0; step <= steps; step++) if (box.HasPoint(from.Lerp(to, step / (float)steps))) return true;
        return false;
    }
}
