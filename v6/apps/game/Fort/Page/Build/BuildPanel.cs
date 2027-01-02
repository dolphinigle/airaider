using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Report;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Build;

/// <summary>What the picked building does, makes and costs, at the right side of the Build layer; its last line says what comes next.</summary>
internal sealed partial class BuildPanel : SidePanel
{
    private const int Good = 40, GoodsInARow = 8;

    /// <param name="picture">Its room as it looks when it is new.</param>
    /// <param name="onPressedPlace">A place was pressed first: it is built there at once.</param>
    /// <param name="does">Builds it there, goes to what has to stand first, or looks inside.</param>
    public BuildPanel(KitTools kit, BuildingToBuildView view, Line? first, string picture, bool onPressedPlace, Action does, Action closes) : base(kit, picture, Line.Of("fort-page/build/not-now"), closes)
    {
        (Color ink, Color bad) = (Colours.OnDark, Colours.BadOnDark);
        Rows.AddChild(new Words(kit, view.Sign.Name, TextSize.Heading, Weight.Heavy) { IsSign = true, Ink = ink, GivesWay = true });
        Rows.AddChild(new Words(kit, view.About, TextSize.Small, Weight.Plain) { Ink = ink, Wraps = true });
        foreach (BestWithView best in view.Best)
        {
            Line says = best.Highest is null ? Line.Of("fort-page/build/nobody", ("skill", best.Skill.Name)) : best.Skill.Name;
            Rows.AddChild(Row(new Icon(kit, Signs.Of(best.Skill.Key), null), new Words(kit, says, TextSize.Small, Weight.Bold) { Ink = view.Missing?.Key == best.Skill.Key ? bad : ink, GivesWay = true, SizeFlagsHorizontal = SizeFlags.ExpandFill }));
            if (best.Highest is { } highest) Rows.AddChild(new BestRow(kit, highest, best.MostStars is null ? Line.Of("fort-page/build/best", LevelOf(highest)) : Line.Of("fort-page/build/highest", LevelOf(highest))));
            if (best.MostStars is { } stars) Rows.AddChild(new BestRow(kit, stars, Line.Of("fort-page/build/most-stars", LevelOf(stars))));
        }
        foreach (TierGoods tier in view.Goods) Rows.AddChild(Row(new TierBanner(tier.Tier, 30), GoodsOf(kit, tier)));
        Rows.AddChild(Room());
        if (view.Sign.Price.Count > 0) Rows.AddChild(Prices.Large(kit, view.Sign.Price));
        if (view.Buys is { } gold) Rows.AddChild(BuysToo(kit, gold, ink));
        Rows.AddChild(Next(kit, view, first, onPressedPlace, does));
    }

    private static (string, Said) LevelOf(WorkerThere who) => ("level", Amount.Of(who.Skill!.Own));

    private static Control Next(KitTools kit, BuildingToBuildView view, Line? first, bool onPressedPlace, Action does) => view.Sign.State switch
    {
        SignState.Locked when view.Sign.Opens is { } opens => new WordButton(kit, opens, does, icon: "states-of-things-and-buildings/locked") { WhyNot = [opens] },
        SignState.Locked => new WordButton(kit, Line.Of("fort-page/build/first", ("building", first!)), does, icon: "states-of-things-and-buildings/locked"),
        SignState.Built => new WordButton(kit, Line.Of("fort-page/build/inside"), does),
        SignState.Short when view.Buys is null => new WordButton(kit, Line.Of("fort-page/build/not-yet"), does, Deed.Main, icon: "buttons/build-here") { WhyNot = [ShortOf(view.Sign)] },
        _ when onPressedPlace => new WordButton(kit, Line.Of(view.Sign.Tier is null ? "fort-page/build/build" : "fort-page/build/another"), does, Deed.Main, icon: "buttons/build-here"),
        _ => new PressGreen(kit),
    };

    /// <summary>What is missing is bought with it, and for how much.</summary>
    internal static Control BuysToo(KitTools kit, Amount gold, Color ink) =>
        Row(new Icon(kit, "menus-and-layers/market-menu", null), new Words(kit, Line.Of("fort-page/build/buys-too", ("gold", gold)), TextSize.Small, Weight.Bold) { Ink = ink, Wraps = true, SizeFlagsHorizontal = SizeFlags.ExpandFill });

    /// <summary>What there isn't enough of.</summary>
    internal static Line ShortOf(SignView sign) => Line.Of("stock/short-of", ("what", sign.Price.Where(price => price.IsShort).Select(price => price.Name).Aggregate((one, next) => Line.Of("stock/and-also", ("first", one), ("next", next)))));

    private static GridContainer GoodsOf(KitTools kit, TierGoods tier)
    {
        GridContainer goods = new() { Columns = GoodsInARow };
        goods.AddThemeConstantOverride("h_separation", 4);
        goods.AddThemeConstantOverride("v_separation", 2);
        foreach (Named<Good> good in tier.Goods) goods.AddChild(new Icon(kit, "goods/" + good.Key, good.Name) { CustomMinimumSize = new(Good, Good) });
        return goods;
    }

    /// <summary>One of the company who is the best at it: the face, the name, and what they are best in, with their level and stars. A click opens their page.</summary>
    private sealed partial class BestRow : Control
    {
        private const float Face = 54, Stars = 20;

        public BestRow(KitTools kit, WorkerThere who, Line says)
        {
            (CustomMinimumSize, MouseFilter) = (new(0, Face), MouseFilterEnum.Ignore);
            AddChild(new FaceFrame(kit, new(who.Who.Unit, who.Who.Name, who.Who.Look, who.Who.Star), Face));
            Words name = new(who.Who.Name, TextSize.Plain, Weight.Bold) { Ink = Colours.OnDark, GivesWay = true, Position = new(Face + 10, 0) };
            Words best = new(kit, says, TextSize.Small, Weight.Plain) { Ink = Colours.OnDark, GivesWay = true, Position = new(Face + 10, 28) };
            StarRow stars = new(who.Skill!.Star);
            foreach (Control part in new Control[] { name, best, stars }) AddChild(part);
            this.LaysOut(() =>
            {
                float wide = Size.X - Face - 10;
                (name.Size, best.Size) = (new(wide, 28), new(wide - Stars * 5 - 8, 24));
                (stars.Position, stars.Size) = (new(Size.X - Stars * 5, 30), new(Stars * 5, Stars));
            });
        }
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
            Framed.Stitched(this, box, Colours.GoodOnDark with { A = .16f }, Colours.GoodOnDark);
        }
    }
}
