using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Build;

/// <summary>What the picked building does, makes and costs, at the right side of the Build layer and of the building tree; its last line says what comes next.</summary>
internal sealed partial class BuildPanel : SidePanel
{
    private const int Good = 40, GoodsInARow = 8;

    /// <param name="picture">Its room as it looks when it is new.</param>
    /// <param name="onPressedPlace">A place was pressed first: it is built there at once.</param>
    /// <param name="isOnPaper">In the tree. Otherwise it lies dark over the fort.</param>
    /// <param name="does">Builds it there, goes to what has to stand first, or looks inside.</param>
    public BuildPanel(KitTools kit, BuildingToBuildView view, Line? first, string picture, bool onPressedPlace, Action does, Action closes, bool isOnPaper = false) : base(kit, picture, Line.Of("fort-page/build/not-now"), closes, isOnPaper)
    {
        (Color ink, Color bad) = isOnPaper ? (Colours.Ink, Colours.Bad) : (Colours.OnDark, Colours.BadOnDark);
        Rows.AddChild(new Words(kit, view.Sign.Name, TextSize.Heading, Weight.Heavy) { Ink = ink, GivesWay = true });
        Rows.AddChild(new Words(kit, view.About, TextSize.Small, Weight.Plain) { Ink = ink, Wraps = true });
        foreach (Named<Units.Skill> skill in view.Skills)
        {
            bool isMissing = view.Missing?.Key == skill.Key;
            Line says = isMissing ? Line.Of("fort-page/build/nobody", ("skill", skill.Name)) : skill.Name;
            Rows.AddChild(Row(new Icon(kit, Signs.Of(skill.Key), null), new Words(kit, says, TextSize.Small, Weight.Bold) { Ink = isMissing ? bad : ink, GivesWay = true, SizeFlagsHorizontal = SizeFlags.ExpandFill }));
        }
        foreach (TierGoods tier in view.Goods) Rows.AddChild(Row(new TierBanner(tier.Tier, 30), GoodsOf(kit, tier)));
        Rows.AddChild(Room());
        if (view.Sign.Price.Count > 0) Rows.AddChild(Prices.Large(kit, view.Sign.Price, isOnPaper));
        Rows.AddChild(Next(kit, view, first, onPressedPlace, does));
    }

    private static Control Next(KitTools kit, BuildingToBuildView view, Line? first, bool onPressedPlace, Action does) => view.Sign.State switch
    {
        SignState.Locked => new WordButton(kit, Line.Of("fort-page/build/first", ("building", first!)), does, icon: "states-of-things-and-buildings/locked"),
        SignState.Built => new WordButton(kit, Line.Of("fort-page/build/inside"), does),
        SignState.Short => new WordButton(kit, Line.Of("fort-page/build/not-yet"), does, Deed.Main, icon: "buttons/build-here") { WhyNot = [Line.Of("stock/short-of", ("what", view.Sign.Price.Where(price => price.IsShort).Select(price => price.Name).Aggregate((one, next) => Line.Of("stock/and-also", ("first", one), ("next", next)))))] },
        _ when onPressedPlace => new WordButton(kit, Line.Of(view.Sign.Tier is null ? "fort-page/build/build" : "fort-page/build/another"), does, Deed.Main, icon: "buttons/build-here"),
        _ => new PressGreen(kit),
    };

    private static GridContainer GoodsOf(KitTools kit, TierGoods tier)
    {
        GridContainer goods = new() { Columns = GoodsInARow };
        goods.AddThemeConstantOverride("h_separation", 4);
        goods.AddThemeConstantOverride("v_separation", 2);
        foreach (Named<Good> good in tier.Goods) goods.AddChild(new Icon(kit, "goods/" + good.Key, good.Name) { CustomMinimumSize = new(Good, Good) });
        return goods;
    }

    /// <summary>No button: the place itself is pressed.</summary>
    private sealed partial class PressGreen : Control
    {
        public PressGreen(KitTools kit)
        {
            (CustomMinimumSize, MouseFilter) = (new(0, 58), MouseFilterEnum.Ignore);
            Words says = new(kit, Line.Of("fort-page/build/press-green"), TextSize.Strong, Weight.Bold) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, GivesWay = true };
            says.SetAnchorsPreset(LayoutPreset.FullRect);
            AddChild(says);
        }

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            DrawRect(box, Colours.GoodOnDark with { A = .16f });
            Vector2[] corners = [box.Position, new(box.End.X, 0), box.End, new(0, box.End.Y), box.Position];
            for (int at = 0; at < 4; at++) DrawDashedLine(corners[at], corners[at + 1], Colours.GoodOnDark, 3, 12);
        }
    }
}
