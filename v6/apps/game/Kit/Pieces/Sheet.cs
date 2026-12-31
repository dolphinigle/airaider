using Godot;

namespace Misfits.Game.Kit.Pieces;

public enum SheetKind { Page, Sheet, Card, Tip, Plate }

/// <summary>The paper everything lies on, always of the one colour (point 3713); a plate is the see-through dark of what lies on the fort.</summary>
public sealed partial class Sheet : PanelContainer
{
    /// <summary>What lies on it, from top to bottom.</summary>
    public VBoxContainer Inside { get; } = new();

    public Sheet(SheetKind kind)
    {
        AddThemeStyleboxOverride("panel", LookOf(kind));
        AddChild(Inside);
    }

    /// <param name="line">The colour of its edge, where that says something: a rarity, a good's tier.</param>
    internal static StyleBoxFlat LookOf(SheetKind kind, Color? line = null)
    {
        (Color ground, int edge, int round, int in_, int shade) = kind switch
        {
            SheetKind.Page => (Colours.Paper, 0, 0, 32, 0),
            SheetKind.Sheet => (Colours.Paper, 2, 5, 24, 24),
            SheetKind.Card => (Colours.Card, 2, 9, 12, 4),
            SheetKind.Tip => (Colours.Card, 2, 6, 12, 8),
            SheetKind.Plate => (Colours.Dark, 2, 9, 12, 0),
            _ => throw new ArgumentOutOfRangeException(nameof(kind)),
        };
        StyleBoxFlat look = new() { BgColor = ground, BorderColor = line ?? (kind == SheetKind.Plate ? Colours.Gilt : Colours.Ink), ShadowColor = Colours.Shadow, ShadowSize = shade, ShadowOffset = new(0, shade / 3f), AntiAliasing = true };
        look.SetBorderWidthAll(edge);
        look.SetCornerRadiusAll(round);
        look.SetContentMarginAll(in_);
        return look;
    }
}
