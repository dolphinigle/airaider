using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Fame;

/// <summary>The brass plate under a painting: the tier's name, and the level of the world or the week it was reached in.</summary>
internal sealed partial class NamePlate : Control
{
    public const float High = 60;
    private const float Ends = 46, Between = 18;
    private readonly Ornament _plate;
    private readonly Words _name, _says;

    public NamePlate(KitTools kit, Line name, Line says, bool isReached)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        Color ink = isReached ? Colours.Ink : Colours.OnDark;
        _name = new(kit, name, TextSize.Heading, Weight.Heavy) { IsSign = true, Ink = ink };
        _says = new(kit, says, TextSize.Plain, Weight.Bold) { Ink = ink };
        _plate = new(kit, "week-plaque") { Dye = isReached ? Colors.White : new(.5f, .42f, .36f) };
        foreach (Control part in new Control[] { _plate, _name, _says }) AddChild(part);
        float first = _name.GetCombinedMinimumSize().X, second = _says.GetCombinedMinimumSize().X;
        Size = CustomMinimumSize = new(first + Between + second + 2 * Ends, High);
        _plate.Size = Size;
        (_name.Position, _name.Size) = (new(Ends, 0), new(first, High - 4));
        (_says.Position, _says.Size) = (new(Ends + first + Between, 2), new(second, High - 4));
    }
}
