using Misfits.Core;
using Misfits.Game.Kit.Layers;

namespace Misfits.Game.Kit.Pieces;

public enum IconSize { Small = 26, Usual = 36, Large = 52, Huge = 96 }

/// <summary>
/// One word of the game as a woodcut. It says its name under the pointer (point 4121); where the name already stands beside it, it is given none.
/// </summary>
public sealed partial class Icon : PictureBox
{
    /// <param name="key">Which: "company-numbers/gold".</param>
    /// <param name="name">Null: it stands beside it.</param>
    public Icon(KitTools kit, string key, Line? name, IconSize size = IconSize.Usual) : base(kit, "icons/" + key)
    {
        CustomMinimumSize = new((float)size, (float)size);
        SizeFlagsVertical = SizeFlags.ShrinkCenter;
        SizeFlagsHorizontal = SizeFlags.ShrinkCenter;
        if (name is null) return;
        // It passes a press on to what it stands on.
        MouseFilter = MouseFilterEnum.Pass;
        MouseEntered += () => kit.Tips.Show(kit, new Tip(name), this);
        MouseExited += () => kit.Tips.Hide(this);
        TreeExiting += () => kit.Tips.Hide(this);
    }

    /// <summary>What isn't built or can't be done yet.</summary>
    public bool IsGrey { get; set { field = value; Material = value ? Colours.Locked : null; } }
}
