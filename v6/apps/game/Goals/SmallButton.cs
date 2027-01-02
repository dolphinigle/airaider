using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Goals;

/// <summary>A small square button with one drawn sign: a step's green arrow, the flag that puts a goal on the list.</summary>
internal sealed partial class SmallButton : Pressable
{
    private readonly string _sign;
    private readonly Deed _deed;

    /// <param name="sign">Its drawing: "then", "flag".</param>
    public SmallButton(KitTools kit, string sign, Line name, Deed deed, Action does) : base(kit, does) => (_sign, _deed, Tip) = (sign, deed, new(name));

    public override void _Draw()
    {
        Rect2 box = new(new(0, State == PressState.Pressed ? 2 : 0), Size);
        Print look = WordButton.LookOf(_deed, State);
        Drawn.Of("button-short").Print(this, box, look);
        float side = Math.Min(Size.X, Size.Y) * .56f;
        Drawn.Of(_sign).Stamp(this, new(box.GetCenter() - new Vector2(side, side) / 2, side, side), look.Words);
        DrawFocus(box);
    }
}
