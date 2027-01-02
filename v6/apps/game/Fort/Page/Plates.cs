using Godot;
using Misfits.Game.Kit;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page;

/// <summary>What the small things over the painted fort lie on: dark plates with a carved gilt rim.</summary>
internal static class Plates
{
    public static void Draw(CanvasItem on, Rect2 box, bool isLit) => Framed.Plate(on, box, Colours.Plate, isLit ? Colours.Lit : Colours.Gilt);

    public static void DrawRound(CanvasItem on, Rect2 box, bool isLit) => Drawn.Of("round").Print(on, box, new(Colours.Plate, isLit ? Colours.Lit : Colours.Gilt, default));

    /// <summary>How many wait: a small red disc with its number.</summary>
    public static void Count(CanvasItem on, Vector2 middle, int waiting) => Badge(on, middle, Numbers.Rounded(Core.Amount.Of(waiting)), Colours.Bad);

    /// <summary>How many people wait there for an answer: a disc in the colour of the waiting list. It lies at the foot, the other at the head.</summary>
    public static void AwaitAnswer(CanvasItem on, Vector2 middle, int many) => Badge(on, middle, Numbers.Rounded(Core.Amount.Of(many)), Colours.Good);

    /// <summary>In the same place: something was forgotten there.</summary>
    public static void Warning(CanvasItem on, Vector2 middle) => Badge(on, middle, "!", Colours.Bad);

    private static void Badge(CanvasItem on, Vector2 middle, string text, Color disc)
    {
        const int Size = 15;
        Font font = Type.Of(Weight.Heavy);
        Framed.Count(on, middle, 13.5f, disc, Colours.Card);
        Vector2 size = font.GetStringSize(text, fontSize: Size);
        on.DrawString(font, middle + new Vector2(-size.X / 2, font.GetAscent(Size) - size.Y / 2), text, fontSize: Size, modulate: Colours.Card);
    }
}
