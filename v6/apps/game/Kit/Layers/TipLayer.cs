using Godot;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Kit.Layers;

/// <summary>The one tooltip. It stands beside the pointer and never outside the screen.</summary>
public sealed partial class TipLayer : CanvasLayer
{
    private const int Widest = 460, Beside = 22, Edge = 10;
    private Control? _of;
    private Sheet? _sheet;

    public TipLayer() => Layer = 100;

    public void Show(KitTools kit, Tip tip, Control of)
    {
        Clear();
        _of = of;
        // Nothing on it either: in a corner of the screen it lies over the pointer, and the press is for what is under it.
        _sheet = new(SheetKind.Tip) { MouseFilter = Control.MouseFilterEnum.Ignore, MouseBehaviorRecursive = Control.MouseBehaviorRecursiveEnum.Disabled };
        _sheet.Inside.AddThemeConstantOverride("separation", 4);
        _sheet.Inside.AddChild(Short(kit.Book.Say(tip.Name), Weight.Bold));
        if (tip.Says is { } says) _sheet.Inside.AddChild(Short(kit.Book.Say(says), Weight.Plain));
        foreach (TipRow row in tip.Rows) _sheet.Inside.AddChild(Row(kit, row));
        AddChild(_sheet);
        _sheet.ResetSize();
        Follow();
    }

    /// <summary>Only the one it belongs to may take it away, so that leaving one thing doesn't close the tooltip of the next.</summary>
    public void Hide(Control of)
    {
        if (_of == of) Clear();
    }

    public override void _Process(double delta)
    {
        if (_sheet is null) return;
        if (!IsInstanceValid(_of) || !_of!.IsVisibleInTree()) Clear();
        else Follow();
    }

    private void Follow()
    {
        Vector2 screen = GetViewport().GetVisibleRect().Size, pointer = GetViewport().GetMousePosition(), size = _sheet!.Size, at = pointer + new Vector2(Beside, Beside);
        // No room to the right or below: on the other side of the pointer, not over it.
        if (at.X + size.X > screen.X - Edge) at.X = pointer.X - size.X - Beside / 2f;
        if (at.Y + size.Y > screen.Y - Edge) at.Y = pointer.Y - size.Y - Beside / 2f;
        _sheet.Position = at.Clamp(new(Edge, Edge), (screen - size - new Vector2(Edge, Edge)).Max(new Vector2(Edge, Edge)));
    }

    private void Clear()
    {
        _sheet?.QueueFree();
        (_sheet, _of) = (null, null);
    }

    private static Words Short(string text, Weight weight)
    {
        float natural = Words.WidthOf(text, TextSize.Small, weight);
        return new(text, TextSize.Small, weight) { Wraps = natural > Widest, CustomMinimumSize = new(Math.Min(natural, Widest), 0) };
    }

    private static HBoxContainer Row(KitTools kit, TipRow row)
    {
        HBoxContainer line = new();
        line.AddThemeConstantOverride("separation", 18);
        Words says = Short(kit.Book.Say(row.Says), Weight.Plain);
        says.SizeFlagsHorizontal = Control.SizeFlags.ExpandFill;
        line.AddChild(says);
        if (row.HowMuch is { } amount) line.AddChild(new Words(Numbers.Change(amount), TextSize.Small, Weight.Bold) { Ink = amount < Core.Amount.Zero ? Colours.Bad : Colours.Good });
        return line;
    }
}

public static class Tipping
{
    /// <summary>From now on this is told whoever holds the pointer over it.</summary>
    public static void Tells(this Control of, KitTools kit, Tip tip)
    {
        of.MouseEntered += () => kit.Tips.Show(kit, tip, of);
        of.MouseExited += () => kit.Tips.Hide(of);
        of.TreeExiting += () => kit.Tips.Hide(of);
    }
}
