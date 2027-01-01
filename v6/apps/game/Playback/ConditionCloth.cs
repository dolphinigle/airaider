using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>A cloth on a rod names what lies on the quest and what it changes, as it begins; afterwards only its round sign stays at the top left (picture midquest-14).</summary>
internal sealed partial class ConditionCloth : Node2D
{
    private const float Wide = 560, High = 176, Down = 168, Side = 104, Apart = 60;
    private static readonly Color Gold = new("#ffd97a");
    private readonly string _name;

    /// <param name="number">Which of them it is, and how many hang side by side.</param>
    public ConditionCloth(KitTools kit, ConditionOnNotice on, int number, int of)
    {
        (_name, Position) = (kit.Book.Say(on.Name), new((BattleStage.Wide - of * (Wide + Apart) + Apart) / 2 + number * (Wide + Apart), Down));
        AddChild(new Ornament(kit, "cloth") { Position = new(0, -6), Size = new(Wide, High + 14), Dye = DyeOf(on.What.Name), ShowBehindParent = true });
        AddChild(new Ornament(kit, "rod") { Position = new(-28, -18), Size = new(Wide + 56, 32), ShowBehindParent = true });
        AddChild(new Icon(kit, Signs.Of(on.What), null) { CustomMinimumSize = Vector2.Zero, Position = new(44, 36), Size = new(Side, Side), Material = Colours.Edged });
        AddChild(new Words(kit, on.About, TextSize.Plain, Weight.Bold) { Ink = Gold, Wraps = true, Position = new(172, 86), Size = new(Wide - 210, 70) });
    }

    /// <summary>0: it is rolled up, 1: it hangs.</summary>
    public float In { set => (Scale, Modulate) = (new(1, .2f + .8f * (1 - MathF.Pow(1 - value, 3))), new(1, 1, 1, Math.Min(1, value * 2))); }

    public override void _Draw()
    {
        Font font = Type.Of(Weight.Heavy);
        int size = (int)TextSize.Title;
        while (size > (int)TextSize.Plain && font.GetStringSize(_name, fontSize: size).X > Wide - 200) size--;
        DrawStringOutline(font, new(172, 70), _name, fontSize: size, size: 10, modulate: Colours.Ink);
        DrawString(font, new(172, 70), _name, fontSize: size, modulate: Colours.OnDark);
    }

    /// <summary>The pale cloth in the colour of what it tells of.</summary>
    private static Color DyeOf(string what) => what switch { "blood-moon" => new("#a3202c"), "dread-fog" => new("#4f6b5e"), _ => new("#4a5f8c") };
}
