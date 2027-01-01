using Godot;
using Misfits.Core;

namespace Misfits.Game.People;

/// <summary>A row of whole and half stars.</summary>
public static class Stars
{
    // Drawn large: on a 4K screen the largest are some 60 points high.
    private const float DrawnAt = 4, Beside = .92f;
    private const string Drawing = """
        <svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M12 1.6l3.1 6.9 7.4.8-5.5 5 1.5 7.4L12 18l-6.5 3.7 1.5-7.4-5.5-5 7.4-.8z" fill="#f5b921" stroke="#5e3503" stroke-width="1.8" stroke-linejoin="round"/></svg>
        """;
    private static readonly Lazy<Texture2D> One = new(() =>
    {
        using Image drawn = new();
        drawn.LoadSvgFromString(Drawing, DrawnAt);
        drawn.GenerateMipmaps();
        return ImageTexture.CreateFromImage(drawn);
    });

    public static float Wide(Star stars, float size) => size * Beside * ((stars.Whole - 1) + (stars.IsHalf ? .5f : 0)) + size;

    /// <summary>On whatever has smooth small copies (TextureFilter).</summary>
    public static void Draw(CanvasItem on, Vector2 at, float size, Star stars)
    {
        for (int i = 0; i < stars.Whole; i++) on.DrawTextureRect(One.Value, new(at + new Vector2(i * size * Beside, 0), size, size), false);
        if (!stars.IsHalf) return;
        Vector2 whole = One.Value.GetSize();
        on.DrawTextureRectRegion(One.Value, new(at + new Vector2(stars.Whole * size * Beside, 0), size / 2, size), new(0, 0, whole.X / 2, whole.Y));
    }
}

/// <summary>Stars in a row, as large as their place is high.</summary>
internal sealed partial class StarRow : Control
{
    private readonly Star _stars;

    public StarRow(Star stars) => (_stars, MouseFilter, TextureFilter) = (stars, MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);

    /// <summary>In the middle of its place, not at its left.</summary>
    public bool IsCentred { get; init; }

    public override void _Draw()
    {
        float size = Math.Min(Size.Y, Size.X / Stars.Wide(_stars, 1));
        Stars.Draw(this, IsCentred ? new((Size.X - Stars.Wide(_stars, size)) / 2, (Size.Y - size) / 2) : Vector2.Zero, size, _stars);
    }
}
