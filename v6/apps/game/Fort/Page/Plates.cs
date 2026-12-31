using Godot;
using Misfits.Game.Kit;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page;

/// <summary>What the small things over the painted fort lie on: dark plates with a thin gilt rim.</summary>
internal static class Plates
{
    private static readonly StyleBoxFlat Rest = Plate(Colours.Gilt), Lit = Plate(Colours.Lit), Round = Disc(Colours.Gilt), RoundLit = Disc(Colours.Lit);

    public static void Draw(CanvasItem on, Rect2 box, bool isLit) => on.DrawStyleBox(isLit ? Lit : Rest, box);

    public static void DrawRound(CanvasItem on, Rect2 box, bool isLit) => on.DrawStyleBox(isLit ? RoundLit : Round, box);

    /// <summary>How many wait: a small red disc with its number.</summary>
    public static void Count(CanvasItem on, Vector2 middle, int waiting)
    {
        const float Wide = 11;
        const int Size = 15;
        string text = Numbers.Rounded(Core.Amount.Of(waiting));
        Font font = Type.Of(Weight.Heavy);
        on.DrawCircle(middle, Wide + 1.5f, Colours.Card, antialiased: true);
        on.DrawCircle(middle, Wide, Colours.Bad, antialiased: true);
        Vector2 size = font.GetStringSize(text, fontSize: Size);
        on.DrawString(font, middle + new Vector2(-size.X / 2, font.GetAscent(Size) - size.Y / 2), text, fontSize: Size, modulate: Colours.Card);
    }

    private static StyleBoxFlat Plate(Color rim)
    {
        StyleBoxFlat plate = new() { BgColor = Colours.Plate, BorderColor = rim, AntiAliasing = true, ShadowColor = Colors.Black with { A = .5f }, ShadowSize = 4 };
        plate.SetBorderWidthAll(2);
        plate.SetCornerRadiusAll(9);
        return plate;
    }

    private static StyleBoxFlat Disc(Color rim)
    {
        StyleBoxFlat disc = Plate(rim);
        disc.SetCornerRadiusAll(200);
        return disc;
    }
}
