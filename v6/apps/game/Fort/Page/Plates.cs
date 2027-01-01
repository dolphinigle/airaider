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
    public static void Count(CanvasItem on, Vector2 middle, int waiting)
    {
        const int Size = 15;
        string text = Numbers.Rounded(Core.Amount.Of(waiting));
        Font font = Type.Of(Weight.Heavy);
        Framed.Count(on, middle, 13.5f, Colours.Bad, Colours.Card);
        Vector2 size = font.GetStringSize(text, fontSize: Size);
        on.DrawString(font, middle + new Vector2(-size.X / 2, font.GetAscent(Size) - size.Y / 2), text, fontSize: Size, modulate: Colours.Card);
    }
}
