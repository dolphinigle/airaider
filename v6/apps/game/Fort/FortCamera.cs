using Godot;

namespace Misfits.Game.Fort;

/// <summary>What of the fort is on the screen. Everything is moved by it, so it knows nothing of what it looks at but how far that reaches.</summary>
/// <param name="Middle">The point of the fort in the middle of the screen.</param>
/// <param name="Scale">How many points of the page a unit has.</param>
public readonly record struct FortCamera(Vector2 Middle, float Scale)
{
    public const float Nearest = 1.2f;

    /// <summary>What it sees on a page of this size.</summary>
    public Rect2 View(Vector2 page) => new(Middle - page / Scale / 2, page / Scale);

    public Vector2 OnPage(Vector2 at, Vector2 page) => page / 2 + (at - Middle) * Scale;

    /// <summary>All of it, in the middle of the free part of the page.</summary>
    public static FortCamera Showing(Rect2 all, Rect2 free, Vector2 page)
    {
        float scale = Math.Min(free.Size.X / all.Size.X, free.Size.Y / all.Size.Y);
        return new(all.GetCenter() + (page / 2 - free.GetCenter()) / scale, scale);
    }

    /// <summary>Nearer or further, while the point under the pointer stays where it is.</summary>
    public FortCamera Zoomed(float by, Vector2 pointer, Vector2 page, float farthest)
    {
        float scale = Math.Clamp(Scale * by, farthest, Nearest);
        Vector2 at = Middle + (pointer - page / 2) / Scale;
        return new(at - (pointer - page / 2) / scale, scale);
    }

    /// <summary>Never past the end of what is painted.</summary>
    public FortCamera Within(Rect2 painted, Vector2 page)
    {
        Vector2 half = page / Scale / 2;
        static float Keep(float at, float from, float to) => from > to ? (from + to) / 2 : Math.Clamp(at, from, to);
        return this with { Middle = new(Keep(Middle.X, painted.Position.X + half.X, painted.End.X - half.X), Keep(Middle.Y, painted.Position.Y + half.Y, painted.End.Y - half.Y)) };
    }
}
