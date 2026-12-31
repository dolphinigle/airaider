using Godot;

namespace Misfits.Game.Fort;

/// <summary>One picture laid down once.</summary>
/// <param name="From">Only this piece of the picture, in its own points: a pose on a sheet.</param>
/// <param name="Cut">What of the box is seen.</param>
/// <param name="Ink">White prints it as it is. What another colour means, its shader says.</param>
internal readonly record struct Stroke(string Key, Rect2 Box, bool IsFlipped, Color Ink, Rect2? Cut = null, Rect2? From = null)
{
    public Stroke(FortItem item) : this(item.Key, item.Box, item.IsFlipped, Colors.White, item.Cut) { }

    public Rect2 Seen => Cut is { } cut ? Box.Intersection(cut) : Box;

    public Stroke Moved(Vector2 by) => this with { Box = new(Box.Position + by, Box.Size) };

    /// <summary>Its outline in one colour, soft at the edge: a shadow, or a light.</summary>
    /// <param name="wide">How far it is spread.</param>
    public IEnumerable<Stroke> Outline(Color colour, Vector2 by, float wide, int times)
    {
        Stroke still = this;
        // Laid over each other they are as strong as one alone would be.
        Color each = colour with { A = 1 - MathF.Pow(1 - colour.A, 1f / times) };
        return Enumerable.Range(0, times).Select(turn => still.Moved(by + Vector2.FromAngle(MathF.Tau * turn / times) * wide) with { Ink = each });
    }

    /// <summary>A shade on its own shape that fades away from one side of a line.</summary>
    /// <param name="start">Where it is darkest.</param>
    /// <param name="across">Which way it fades, and how far.</param>
    public IEnumerable<Stroke> Shade(Color colour, float start, Vector2 across, int steps)
    {
        for (int step = 0; step < steps; step++)
        {
            float from = (float)step / steps, to = (step + 1f) / steps, strength = MathF.Pow(1 - (from + to) / 2, 1.8f);
            Vector2 a = across * from, b = across * to;
            Rect2 slice = across.X != 0
                ? new(Math.Min(start + a.X, start + b.X), Box.Position.Y, Math.Abs(b.X - a.X), Box.Size.Y)
                : new(Box.Position.X, start + a.Y, Box.Size.X, b.Y - a.Y);
            Rect2 seen = Seen.Intersection(slice);
            if (seen.HasArea()) yield return this with { Ink = colour with { A = colour.A * strength }, Cut = seen };
        }
    }
}
