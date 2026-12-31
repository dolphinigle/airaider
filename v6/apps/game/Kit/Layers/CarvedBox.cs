using Godot;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Kit.Layers;

/// <summary>Paper between two carved strips: what dialogs and popups are made of. Its height follows what lies in it.</summary>
public sealed partial class CarvedBox : PanelContainer
{
    private const int Strip = 50, Side = 32, Edge = 2;

    public CarvedBox(float wide, Func<bool, Carving> carving, int top, int bottom)
    {
        CustomMinimumSize = new(wide, 0);
        StyleBoxFlat look = Sheet.LookOf(SheetKind.Sheet);
        look.SetContentMarginAll(Edge);
        AddThemeStyleboxOverride("panel", look);
        HBoxContainer across = new();
        across.AddThemeConstantOverride("separation", 0);
        MarginContainer middle = new() { SizeFlagsHorizontal = SizeFlags.ExpandFill };
        foreach ((string margin, int size) in new[] { ("margin_left", Side), ("margin_right", Side), ("margin_top", top), ("margin_bottom", bottom) }) middle.AddThemeConstantOverride(margin, size);
        middle.AddChild(Inside);
        across.AddChild(carving(false));
        across.AddChild(middle);
        across.AddChild(carving(true));
        AddChild(across);
    }

    public VBoxContainer Inside { get; } = new() { SizeFlagsHorizontal = SizeFlags.ExpandFill };

    /// <summary>The cross in its upper right corner, or the way back in its upper left.</summary>
    public void AddCorner(SignButton button, bool isLeft)
    {
        // Lies over the paper and takes no room of its own.
        Control over = new() { MouseFilter = MouseFilterEnum.Ignore };
        over.AddChild(button);
        AddChild(over);
        float in_ = Strip + 14;
        over.Resized += () => button.Position = new(isLeft ? in_ : over.Size.X - in_ - button.Size.X, 14);
    }

    internal static Func<bool, Carving> Strips(string file, int column = 0, int columns = 1) => isMirrored => new(file, Strip, isMirrored, column, columns);
}
