using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Fort.Page.Build;

/// <summary>A button over the painted fort: light words on a dark plate, or dark ones on gold.</summary>
internal sealed partial class DarkButton : Pressable
{
    private const float Edge = 14;
    private readonly Words _words;
    private readonly Icon? _icon;

    public DarkButton(KitTools kit, Line words, Action does, string? icon = null) : base(kit, does)
    {
        AddChild(_words = new(kit, words, TextSize.Plain, Weight.Bold) { Ink = Colours.OnDark, GivesWay = true, Align = HorizontalAlignment.Center });
        if (icon is not null) AddChild(_icon = new(kit, icon, null) { CustomMinimumSize = Vector2.Zero });
        CustomMinimumSize = new(Words.WidthOf(_words.Text, TextSize.Plain, Weight.Bold) + 2 * Edge + (icon is null ? 0 : 44), 42);
        Resized += Place;
    }

    public bool IsLit { get; init { field = value; _words?.Ink = value ? Colours.Ink : Colours.OnDark; } }
    /// <summary>It can't be taken back.</summary>
    public bool IsLoss { get; init; }

    public override void _Draw()
    {
        StyleBoxFlat ground = new() { BgColor = IsLoss ? Colours.Bad : IsLit ? Colours.Lit : Colours.Plate, BorderColor = IsLit ? Colours.Ink : Colours.Gilt, AntiAliasing = true };
        if (State is PressState.Under) ground.BgColor = ground.BgColor.Lightened(.14f);
        if (State is PressState.Pressed) ground.BgColor = ground.BgColor.Darkened(.15f);
        ground.SetBorderWidthAll(2);
        ground.SetCornerRadiusAll(10);
        DrawStyleBox(ground, new(Vector2.Zero, Size));
        DrawFocus(new(Vector2.Zero, Size));
    }

    private void Place()
    {
        float picture = Size.Y - 8, left = Edge;
        if (_icon is not null)
        {
            (_icon.Position, _icon.Size) = (new(8, 4), new(picture, picture));
            left = picture + 12;
        }
        (_words.Position, _words.Size) = (new(left, 0), new(Size.X - left - Edge, Size.Y));
    }
}
