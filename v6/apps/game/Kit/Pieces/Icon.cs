using Godot;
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
    public Icon(KitTools kit, string key, Line? name, IconSize size = IconSize.Usual) : this(name, kit, "icons/" + key, size) { }

    private Icon(Line? name, KitTools kit, string picture, IconSize size) : base(kit, picture)
    {
        CustomMinimumSize = new((float)size, (float)size);
        SizeFlagsVertical = SizeFlags.ShrinkCenter;
        SizeFlagsHorizontal = SizeFlags.ShrinkCenter;
        MouseEntered += () => { if (Says is { } says) kit.Tips.Show(kit, new Tip(says), this); };
        MouseExited += () => kit.Tips.Hide(this);
        TreeExiting += () => kit.Tips.Hide(this);
        Says = name;
    }

    /// <summary>A small picture that isn't among the woodcuts: "types/bandits".</summary>
    public static Icon OfPicture(KitTools kit, string picture, Line? name, Rect2 place) => new(name, kit, picture, IconSize.Usual) { CustomMinimumSize = Vector2.Zero, Position = place.Position, Size = place.Size };

    /// <summary>What it says under the pointer.</summary>
    public Line? Says
    {
        get;
        set
        {
            field = value;
            // It passes a press on to what it stands on.
            MouseFilter = value is null ? MouseFilterEnum.Ignore : MouseFilterEnum.Pass;
        }
    }

    /// <summary>What isn't built or can't be done yet.</summary>
    public bool IsGrey { get; set { field = value; Material = value ? Colours.Locked : null; } }
}
