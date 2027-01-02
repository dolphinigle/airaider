using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Goals;

/// <summary>The gold star and a number: points for making your own character in a new company (point 3088).</summary>
internal sealed partial class StarPoints : HBoxContainer
{
    private readonly Words _number;

    public StarPoints(KitTools kit, string says, TextSize size, float star)
    {
        // The pointer on it says what the points are for.
        MouseFilter = MouseFilterEnum.Stop;
        AddThemeConstantOverride("separation", 8);
        AddChild(new PictureBox(kit, "goals/star") { CustomMinimumSize = new(star, star), SizeFlagsVertical = SizeFlags.ShrinkCenter });
        AddChild(_number = new(says, size, Weight.Heavy) { SizeFlagsVertical = SizeFlags.ShrinkCenter });
        MouseEntered += () => kit.Tips.Show(kit, new Tip(Line.Of("goals/points")), this);
        MouseExited += () => kit.Tips.Hide(this);
        TreeExiting += () => kit.Tips.Hide(this);
    }

    public string Says { set => _number.Text = value; }
}
