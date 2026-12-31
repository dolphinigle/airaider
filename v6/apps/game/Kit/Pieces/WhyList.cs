using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>Why something can't be done, in sight and not only under the pointer: a red cross and the reason, one line each.</summary>
public sealed partial class WhyList : VBoxContainer
{
    private const float Sign = 16;

    public WhyList(KitTools kit, Seq<Line> reasons)
    {
        AddThemeConstantOverride("separation", 4);
        foreach (Line reason in reasons)
        {
            HBoxContainer line = new();
            line.AddThemeConstantOverride("separation", 10);
            line.AddChild(new Mark("cross", Sign, Colours.Bad));
            line.AddChild(new Words(kit, reason, TextSize.Small, Weight.Bold) { Ink = Colours.Bad, GivesWay = true, SizeFlagsHorizontal = SizeFlags.ExpandFill });
            AddChild(line);
        }
    }
}

/// <summary>A drawn sign that only shows something and can't be pressed.</summary>
public sealed partial class Mark : Control
{
    private readonly string _sign;
    private readonly Color _ink;

    public Mark(string sign, float size, Color ink)
    {
        (_sign, _ink, CustomMinimumSize, MouseFilter) = (sign, ink, new(size, size), MouseFilterEnum.Ignore);
        SizeFlagsVertical = SizeFlags.ShrinkCenter;
    }

    public override void _Draw() => Drawn.Of(_sign).Stamp(this, new(Vector2.Zero, Size), _ink);
}
