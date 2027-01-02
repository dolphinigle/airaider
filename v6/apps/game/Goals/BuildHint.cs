using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Goals;

/// <summary>Which building to build, and for whom: its sign, the sentence, and the face of who is good at it, on a card that nobody overlooks (D-1103 point 4697).</summary>
internal sealed partial class BuildHint : Control
{
    private const float In = 12;

    public BuildHint(KitTools kit, BuildHintView hint, float wide, bool isLarge)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        float side = isLarge ? 84 : 52, left = In + side + In, room = wide - 2 * left;
        Words says = new(kit, hint.Says, isLarge ? TextSize.Strong : TextSize.Small, Weight.Heavy) { Wraps = true };
        float high = says.HighAt(room), own = Math.Max(side, high) + 2 * In;
        Lie(new Icon(kit, Signs.Of(hint.Building), null) { CustomMinimumSize = Vector2.Zero }, new(In, (own - side) / 2, side, side));
        Lie(says, new(left, (own - high) / 2, room, high));
        Lie(new FaceBox(kit, hint.Who.Unit, hint.Who.Look), new(wide - In - side, (own - side) / 2, side, side));
        CustomMinimumSize = Size = new(wide, own);
    }

    public override void _Draw() => Framed.Card(this, new(Vector2.Zero, Size), Colours.Lit, Colours.Ink);

    private void Lie(Control part, Rect2 place)
    {
        (part.Position, part.Size) = (place.Position, place.Size);
        AddChild(part);
    }
}
