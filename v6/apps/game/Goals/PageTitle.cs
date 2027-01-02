using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Goals;

/// <summary>A page's title that is one of two: the open one is underlined, a press turns to the other.</summary>
internal sealed partial class PageTitle : Pressable
{
    private const float High = 64, Line = 5;
    private readonly Words _says;

    public PageTitle(KitTools kit, Line says, Action opens) : base(kit, opens)
    {
        AddChild(_says = new(kit, says, TextSize.Title, Weight.Heavy) { IsSign = true });
        Size = new(_says.GetMinimumSize().X, High);
        _says.Size = new(Size.X, High - Line);
    }

    public bool IsOpen
    {
        get;
        set
        {
            field = value;
            _says.Ink = value ? Colours.Ink : Colours.Faint;
            QueueRedraw();
        }
    }

    public override void _Draw()
    {
        if (IsOpen || State == PressState.Under) DrawRect(new(0, Size.Y - Line, Size.X, Line), IsOpen ? Colours.Bad : Colours.Low);
        DrawFocus(new(Vector2.Zero, Size));
    }
}
