using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page;

/// <summary>The level on its small dark disc at the corner.</summary>
internal sealed partial class LevelDisc : Control
{
    private readonly string _level;

    public LevelDisc(int level) => (_level, MouseFilter) = (Numbers.Rounded(Amount.Of(level)), MouseFilterEnum.Ignore);

    public override void _Draw()
    {
        const int Size = 19;
        Vector2 middle = new(17, 17);
        DrawCircle(middle, 16, Colours.Gilt, antialiased: true);
        DrawCircle(middle, 13.5f, Colours.Plate with { A = 1 }, antialiased: true);
        Font font = Type.Of(Weight.Heavy);
        Vector2 size = font.GetStringSize(_level, fontSize: Size);
        DrawString(font, middle + new Vector2(-size.X / 2, font.GetAscent(Size) - size.Y / 2), _level, fontSize: Size, modulate: Colours.OnDark);
    }
}
