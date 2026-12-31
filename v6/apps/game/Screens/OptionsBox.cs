using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Screens;

/// <summary>Options. Only what works already stands in it; the rest comes with what it sets (step 7).</summary>
public static class OptionsBox
{
    private const float RowHigh = 66;

    public static void Open(KitTools kit, OpenThings open)
    {
        CarvedBox box = Dialog.Box(kit, Line.Of("menu/options"), DialogSize.List, About.Options, Mood.Everyday, open.CloseTop);
        bool isFull = DisplayServer.WindowGetMode() is DisplayServer.WindowMode.Fullscreen or DisplayServer.WindowMode.ExclusiveFullscreen;
        Switch full = new(kit, isFull, on => DisplayServer.WindowSetMode(on ? DisplayServer.WindowMode.Fullscreen : DisplayServer.WindowMode.Windowed));
        box.Inside.AddChild(Row(kit, Line.Of("options/full-screen"), full));
        open.Open(box, Layer.Dialog, full);
    }

    internal static HBoxContainer Row(KitTools kit, Line name, Control sets)
    {
        HBoxContainer row = new() { CustomMinimumSize = new(0, RowHigh) };
        row.AddThemeConstantOverride("separation", 24);
        row.AddChild(new Words(kit, name, TextSize.Strong, Weight.Heavy) { GivesWay = true, SizeFlagsHorizontal = Control.SizeFlags.ExpandFill });
        row.AddChild(sets);
        return row;
    }
}
