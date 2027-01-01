using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Build;

/// <summary>What something costs: an icon and a number each, red where there isn't enough.</summary>
internal static class Prices
{
    public static string IconOf(PriceView price) => price.What.Name is "gold" or "prestige" ? "company-numbers/" + price.What.Name : "goods/" + price.What.Name;

    /// <summary>Close together, for a small sign.</summary>
    public static HBoxContainer Small(KitTools kit, Seq<PriceView> prices)
    {
        HBoxContainer row = new() { MouseFilter = Control.MouseFilterEnum.Ignore, Alignment = BoxContainer.AlignmentMode.Center };
        row.AddThemeConstantOverride("separation", 2);
        foreach (PriceView price in prices)
        {
            row.AddChild(new Icon(kit, IconOf(price), null) { CustomMinimumSize = new(22, 22) });
            row.AddChild(Number(price, TextSize.Small));
        }
        return row;
    }

    /// <summary>A box each, as wide as there is room.</summary>
    public static HBoxContainer Large(KitTools kit, Seq<PriceView> prices, bool isOnPaper = false)
    {
        HBoxContainer row = new() { MouseFilter = Control.MouseFilterEnum.Ignore, CustomMinimumSize = new(0, 50) };
        row.AddThemeConstantOverride("separation", 8);
        foreach (PriceView price in prices)
        {
            PanelContainer box = new() { SizeFlagsHorizontal = Control.SizeFlags.ExpandFill };
            StyleBoxFlat rim = new() { BgColor = Colors.Transparent, BorderColor = price.IsShort ? isOnPaper ? Colours.Bad : Colours.OutOnDark : isOnPaper ? Colours.Ink : Colours.Gilt, AntiAliasing = true };
            rim.SetBorderWidthAll(2);
            rim.SetCornerRadiusAll(8);
            box.AddThemeStyleboxOverride("panel", rim);
            HBoxContainer inside = new() { Alignment = BoxContainer.AlignmentMode.Center };
            inside.AddThemeConstantOverride("separation", 5);
            inside.AddChild(new Icon(kit, IconOf(price), price.Name) { CustomMinimumSize = new(34, 34) });
            inside.AddChild(Number(price, TextSize.Strong, isOnPaper));
            box.AddChild(inside);
            row.AddChild(box);
        }
        return row;
    }

    /// <summary>One under the other on paper, for a narrow tile.</summary>
    public static VBoxContainer Column(KitTools kit, Seq<PriceView> prices, float side, TextSize size)
    {
        VBoxContainer column = new() { MouseFilter = Control.MouseFilterEnum.Ignore, Alignment = BoxContainer.AlignmentMode.Center };
        column.AddThemeConstantOverride("separation", 0);
        foreach (PriceView price in prices)
        {
            HBoxContainer row = new() { MouseFilter = Control.MouseFilterEnum.Ignore, Alignment = BoxContainer.AlignmentMode.Center };
            row.AddThemeConstantOverride("separation", 3);
            row.AddChild(new Icon(kit, IconOf(price), null) { CustomMinimumSize = new(side, side) });
            row.AddChild(Number(price, size, isOnPaper: true));
            column.AddChild(row);
        }
        return column;
    }

    private static Words Number(PriceView price, TextSize size, bool isOnPaper = false) => new(Numbers.Rounded(price.HowMuch), size, Weight.Heavy) { Ink = price.IsShort ? isOnPaper ? Colours.Bad : Colours.BadOnDark : isOnPaper ? Colours.Ink : Colours.OnDark };
}
