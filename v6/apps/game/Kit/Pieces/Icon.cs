using Godot;
using Misfits.Core;
using Misfits.Game.Kit.Layers;
using Misfits.Views;

namespace Misfits.Game.Kit.Pieces;

public enum IconSize { Small = 26, Usual = 36, Large = 52, Huge = 96 }

/// <summary>
/// One word of the game as a woodcut. It says its name under the pointer (point 4121); where the name already stands beside it, it is given none.
/// </summary>
public sealed partial class Icon : PictureBox
{
    /// <summary>The heads of the enemy types are no woodcuts and lie in a folder of their own.</summary>
    private const string Types = "types/";

    /// <param name="key">Which: "company-numbers/gold".</param>
    /// <param name="name">Null: it stands beside it.</param>
    public Icon(KitTools kit, string key, Line? name, IconSize size = IconSize.Usual) : this(name, kit, key.StartsWith(Types, StringComparison.Ordinal) ? key : "icons/" + key, size) { }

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

    /// <summary>What it stands for: the right mouse button opens its popup (point 4369). The left one does what the thing it stands on does.</summary>
    /// <param name="onLeft">It stands on nothing that can be pressed, so the left button opens it, too.</param>
    public Icon Asking(KitTools kit, Topic thing, bool onLeft = false)
    {
        if (MouseFilter == MouseFilterEnum.Ignore) MouseFilter = MouseFilterEnum.Pass;
        if (onLeft) MouseDefaultCursorShape = CursorShape.PointingHand;
        GuiInput += happened =>
        {
            if (happened is not InputEventMouseButton { Pressed: true } button || button.ButtonIndex != MouseButton.Right && !(onLeft && button.ButtonIndex == MouseButton.Left)) return;
            AcceptEvent();
            kit.Sound("click");
            kit.Asks(thing);
        };
        return this;
    }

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
