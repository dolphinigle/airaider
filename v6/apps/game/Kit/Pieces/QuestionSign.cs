using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A small ring with a question mark: what stands beside it is explained there.</summary>
internal sealed partial class QuestionSign : Control
{
    private const float Side = 26;
    private const int Letters = 17;

    public QuestionSign()
    {
        (CustomMinimumSize, MouseFilter) = (new(Side, Side), MouseFilterEnum.Ignore);
        SizeFlagsVertical = SizeFlags.ShrinkCenter;
    }

    public override void _Draw()
    {
        Framed.Count(this, Size / 2, Side / 2, Colours.Card, Colours.Ink);
        Mark(this, Size / 2, Letters, Colours.Ink);
    }

    /// <summary>The question mark alone. What is in the middle is its drawing, not the line it would be written on.</summary>
    internal static void Mark(CanvasItem on, Vector2 middle, int letters, Color ink)
    {
        const float HighOfALetter = .72f;
        Font font = Type.Of(Weight.Heavy);
        float wide = font.GetStringSize("?", fontSize: letters).X;
        on.DrawString(font, middle + new Vector2(-wide / 2, letters * HighOfALetter / 2), "?", fontSize: letters, modulate: ink);
    }
}
