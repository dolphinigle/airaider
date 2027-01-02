using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.People;

/// <summary>
/// Many small words, frames and stars, printed in one go. A card of a person has about forty of them; as forty things of their own they would cost more
/// than the picture each time a list scrolls.
/// </summary>
internal sealed partial class Printing : Control
{
    private const int Smallest = 12;
    private readonly record struct Box(Color Ground, Color Line, float Edge, float Round);
    private static readonly Dictionary<Box, StyleBoxFlat> Boxes = [];
    private readonly List<Action> _all = [];

    /// <summary>What lies behind the words, soft, so that they are read over a drawing (D-1103 point 2683). None: they lie on plain paper.</summary>
    public Color? Glow { get; set; }

    public Printing()
    {
        (MouseFilter, TextureFilter) = (MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);
        SetAnchorsPreset(LayoutPreset.FullRect);
    }

    public override void _Draw()
    {
        foreach (Action print in _all) print();
    }

    public void Clear()
    {
        _all.Clear();
        QueueRedraw();
    }

    /// <summary>In one line. If it is too long for its place it gets smaller, and what would be too small to read then stands in two lines.</summary>
    /// <returns>How wide it came out.</returns>
    public float Text(string text, Rect2 where, int size, Color ink, Weight weight = Weight.Heavy, HorizontalAlignment align = HorizontalAlignment.Left)
    {
        Font font = Type.Of(weight);
        float wide = Width();
        while (wide > where.Size.X && size > Smallest)
        {
            size = Math.Max(Smallest, Math.Min(size - 1, (int)(size * where.Size.X / wide)));
            wide = Width();
        }
        if (wide > where.Size.X && text.Contains(' ')) return InTwo(text, where, size, ink, weight, align);
        Vector2 at = where.Position + new Vector2(align switch { HorizontalAlignment.Center => (where.Size.X - wide) / 2, HorizontalAlignment.Right => where.Size.X - wide, _ => 0 },
            (where.Size.Y - font.GetHeight(size)) / 2 + font.GetAscent(size));
        if (Glow is { } glow)
        {
            // Two, one over the other: the edge is soft.
            _all.Add(() => DrawStringOutline(font, at, text, fontSize: size, size: 16, modulate: glow with { A = glow.A * .45f }));
            _all.Add(() => DrawStringOutline(font, at, text, fontSize: size, size: 8, modulate: glow));
        }
        _all.Add(() => DrawString(font, at, text, fontSize: size, modulate: ink));
        return wide;

        float Width() => font.GetStringSize(text, fontSize: size).X;
    }

    /// <summary>Broken at the space nearest to its middle.</summary>
    private float InTwo(string text, Rect2 where, int size, Color ink, Weight weight, HorizontalAlignment align)
    {
        int middle = text.Length / 2, before = text.LastIndexOf(' ', middle), after = text.IndexOf(' ', middle);
        int at = before < 0 || (after >= 0 && after - middle < middle - before) ? after : before;
        Vector2 half = new(where.Size.X, where.Size.Y / 2);
        return Math.Max(Text(text[..at], new(where.Position, half), size, ink, weight, align), Text(text[(at + 1)..], new(where.Position + new Vector2(0, half.Y), half), size, ink, weight, align));
    }

    public void Frame(Rect2 where, Color ground, Color line, float edge = 2, float round = 8)
    {
        Box box = new(ground, line, edge, round);
        if (!Boxes.TryGetValue(box, out StyleBoxFlat? look))
        {
            Boxes[box] = look = new() { BgColor = ground, BorderColor = line, AntiAliasing = true };
            look.SetBorderWidthAll((int)edge);
            look.SetCornerRadiusAll((int)round);
        }
        _all.Add(() => DrawStyleBox(look, where));
    }

    public void Stars(Vector2 at, float size, Star stars) => _all.Add(() => People.Stars.Draw(this, at, size, stars));

    /// <summary>The Kit's arrow, drawn to the left and printed to the right: from what is to what will be.</summary>
    public void Arrow(Rect2 where, Color ink) => _all.Add(() =>
    {
        DrawSetTransform(new(2 * where.Position.X + where.Size.X, 0), 0, new(-1, 1));
        Drawn.Of("arrow").Stamp(this, where, ink);
        DrawSetTransform(Vector2.Zero);
    });

    /// <summary>Lines aslant over what is lost of something.</summary>
    public void Hatch(Rect2 where, Color ink) => _all.Add(() =>
    {
        const float Apart = 8;
        float high = where.Size.Y;
        // Each goes up to the right, and is cut where the place ends.
        for (float from = -high; from < where.Size.X; from += Apart)
        {
            float left = Math.Max(from, 0), right = Math.Min(from + high, where.Size.X);
            DrawLine(where.Position + new Vector2(left, high - (left - from)), where.Position + new Vector2(right, high - (right - from)), ink, 2, true);
        }
    });

    /// <summary>A shade that grows from nothing at its upper edge.</summary>
    public void Fade(Rect2 where, Color foot) => _all.Add(() =>
    {
        Color none = foot with { A = 0 };
        DrawPolygon([where.Position, new(where.End.X, where.Position.Y), where.End, new(where.Position.X, where.End.Y)], [none, none, foot, foot]);
    });

    /// <summary>In the middle of a place, and smaller if they would not fit.</summary>
    public void Stars(Rect2 where, Star stars)
    {
        float size = Math.Min(where.Size.Y, where.Size.Y * where.Size.X / People.Stars.Wide(stars, where.Size.Y));
        Stars(new(where.Position.X + (where.Size.X - People.Stars.Wide(stars, size)) / 2, where.Position.Y + (where.Size.Y - size) / 2), size, stars);
    }

    public void Picture(Texture2D printed, Rect2 where, float turned = 0) => _all.Add(() =>
    {
        DrawSetTransform(where.GetCenter(), Mathf.DegToRad(turned));
        DrawTextureRect(printed, new(-where.Size / 2, where.Size), false);
        DrawSetTransform(Vector2.Zero);
    });

    /// <summary>The level, on a small light disc.</summary>
    public void Disc(string number, Vector2 middle, float radius)
    {
        _all.Add(() => Framed.Disc(this, middle, radius, Colours.Card, Colours.Ink));
        Text(number, new(middle - new Vector2(radius, radius), 2 * radius, 2 * radius), (int)(radius * 1.25f), Colours.Ink, align: HorizontalAlignment.Center);
    }

    /// <summary>Red ink across a picture, a little askew: AWAY, and for how long.</summary>
    public void Stamp(string word, string? below, Rect2 over)
    {
        const int Large = 100;
        float wide = Type.Of(Weight.Heavy).GetStringSize(word, fontSize: Large).X;
        Stamp(word, below, over.Position + over.Size * new Vector2(.5f, .42f), (int)Math.Min(Large * over.Size.X * .82f / wide, over.Size.Y * .3f));
    }

    /// <summary>A small one whose lower right corner lies there.</summary>
    public void StampAt(string word, string? below, Vector2 corner)
    {
        const int Letters = 34;
        float wide = Type.Of(Weight.Heavy).GetStringSize(word, fontSize: Letters).X;
        // Turned a little, it is higher than its letters.
        Stamp(word, below, corner - new Vector2(wide / 2 + 6, Letters * (below is null ? .8f : 1.6f) + wide * .09f), Letters);
    }

    // The letters are drawn as large as they are seen, never enlarged: so they stay sharp (D-1103 point 4683).
    private void Stamp(string word, string? below, Vector2 middle, int letters)
    {
        Font font = Type.Of(Weight.Heavy);
        float wide = font.GetStringSize(word, fontSize: letters).X;
        int small = Math.Max(1, letters * 13 / 20);
        _all.Add(() =>
        {
            DrawSetTransform(middle, Mathf.DegToRad(-10));
            Vector2 at = new(-wide / 2, letters * .36f);
            // A light edge round the letters, so that they are read on any picture.
            DrawStringOutline(font, at, word, fontSize: letters, size: letters * 7 / 20, modulate: Colours.Card with { A = .85f });
            foreach (float y in new[] { -letters * .62f, letters * .62f })
            {
                DrawLine(new(-wide / 2, y), new(wide / 2, y), Colours.Card with { A = .85f }, letters * .3f);
                DrawLine(new(-wide / 2, y), new(wide / 2, y), Colours.Stamp, letters * .125f);
            }
            DrawString(font, at, word, fontSize: letters, modulate: Colours.Stamp);
            if (below is not null)
            {
                float own = font.GetStringSize(below, fontSize: small).X;
                DrawStringOutline(font, new(-own / 2, letters * 1.35f), below, fontSize: small, size: letters * 3 / 10, modulate: Colours.Card with { A = .9f });
                DrawString(font, new(-own / 2, letters * 1.35f), below, fontSize: small, modulate: Colours.Stamp);
            }
            DrawSetTransform(Vector2.Zero);
        });
    }

    /// <summary>How far along something is, with what comes this week in a lighter colour.</summary>
    public void Ruler(Rect2 where, Share full, Color ink, Share? more = null) => _all.Add(() => People.Ruler.Paint(this, where, full, ink, more));

    /// <summary>The same where there is room for a carved one.</summary>
    public void Carved(Rect2 where, Share full, Color ink) => _all.Add(() => People.Ruler.Carve(this, where, full, ink));

    /// <summary>A piece of the Kit in this ink, its ground left out.</summary>
    public void Lines(string piece, Rect2 where, Color ink) => _all.Add(() => Drawn.Of(piece).Print(this, where, new(Colors.Transparent, ink, default)));
}
