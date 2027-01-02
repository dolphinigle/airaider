using Godot;
using Misfits.Core;
using Misfits.Game.Kit;

namespace Misfits.Game.People;

/// <summary>A carved bar that says how far something is: Morale, Terror, XP, Obedience; how much more it will be after this week; and marks on the way.</summary>
public sealed partial class Ruler : Control
{
    private readonly Color _ink;

    public Ruler(Color ink, float high = 22) => (_ink, CustomMinimumSize, MouseFilter) = (ink, new(120, high), MouseFilterEnum.Ignore);

    public Share Full { get; set { field = value; QueueRedraw(); } }
    /// <summary>What this week adds, or takes.</summary>
    public Share More { get; set { field = value; QueueRedraw(); } }
    /// <summary>Where something is needed or happens: a line across.</summary>
    public Seq<Share> Marks { get; set { field = value; QueueRedraw(); } } = [];

    public override void _Draw()
    {
        Rect2 all = new(Vector2.Zero, Size);
        Paint(this, all, Full, _ink, More);
        foreach (Share mark in Marks)
        {
            float at = Size.X * PartOf(mark);
            DrawLine(new(at, -3), new(at, Size.Y + 3), Colours.Card, 6);
            DrawLine(new(at, -3), new(at, Size.Y + 3), Colours.Ink, 3);
        }
    }

    internal static void Paint(CanvasItem on, Rect2 where, Share full, Color ink, Share? more)
    {
        float wide = where.Size.X * PartOf(full), next = where.Size.X * PartOf(full + (more ?? Share.None));
        on.DrawRect(where, Colours.Sunk);
        // What comes is lighter; what goes is taken out in red.
        if (next > wide) on.DrawRect(new(where.Position, next, where.Size.Y), ink.Lerp(Colours.Card, .55f));
        on.DrawRect(new(where.Position, Math.Min(wide, next), where.Size.Y), ink);
        if (next < wide) on.DrawRect(new(where.Position + new Vector2(next, 0), wide - next, where.Size.Y), Colours.Bad.Lerp(Colours.Card, .35f));
        // The cut along its top, and a notch at every tenth where there is room for it.
        on.DrawRect(new(where.Position, where.Size.X, where.Size.Y * .28f), Colours.Card with { A = .22f });
        if (where.Size.X >= 240)
            for (int tenth = 1; tenth < 10; tenth++) on.DrawLine(where.Position + new Vector2(where.Size.X * tenth / 10, where.Size.Y * .66f), where.Position + new Vector2(where.Size.X * tenth / 10, where.Size.Y), Colours.Ink with { A = .5f }, 1.5f);
        on.DrawRect(where, Colours.Ink, false, 2);
    }

    /// <summary>The same as a carved ruler with ornamented ends, for a page that has the room (ui-language.md, "v6: every progress bar is a woodcut").</summary>
    /// <param name="where">The ruler itself; its ends stand out a little above and below.</param>
    internal static void Carve(CanvasItem on, Rect2 where, Share full, Color ink)
    {
        // Measured on the drawing: the ruler between its two ends, and its empty field.
        const float End = 190, Top = 31, Foot = 138, FieldLeft = 124, FieldTop = 58, FieldFoot = 110;
        Texture2D ruler = Printed.Of("ruler");
        float scale = where.Size.Y / (Foot - Top), end = End * scale, above = where.Position.Y - Top * scale, high = ruler.GetHeight() * scale;
        foreach ((float from, float wide, float left, float cut) in new[] { (0, end, 0, End), (end, where.Size.X - 2 * end, End, ruler.GetWidth() - 2 * End), (where.Size.X - end, end, ruler.GetWidth() - End, End) })
            on.DrawTextureRectRegion(ruler, new(where.Position.X + from, above, wide, high), new(left, 0, cut, ruler.GetHeight()));
        Rect2 field = new(where.Position.X + FieldLeft * scale, above + FieldTop * scale, where.Size.X - 2 * FieldLeft * scale, (FieldFoot - FieldTop) * scale);
        Rect2 inked = new(field.Position, field.Size.X * PartOf(full), field.Size.Y);
        on.DrawRect(inked, ink);
        on.DrawRect(new(inked.Position, inked.Size.X, inked.Size.Y * .3f), Colours.Card with { A = .22f });
    }

    private static float PartOf(Share share) => Math.Clamp((float)share.Parts / Share.Whole, 0, 1);
}
