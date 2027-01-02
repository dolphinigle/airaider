using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Stock;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page.Stall;

/// <summary>Beside the goods: the way into the building, what winter does, what is picked, and the button that pays it all.</summary>
internal sealed partial class BasketSide : Control
{
    private const float HeadHigh = 62, NoticeHigh = 56, StoresHigh = 50, Gap = 8, BuyHigh = 84, AfterHigh = 44, LineHigh = 64, LeastLine = 46, TilesFrom = 15, EmptySide = 220, Pale = .22f;
    private const int TilesInARow = 3;
    private readonly KitTools _kit;
    private readonly Picks _picks;
    private readonly Action _toBuilding, _buys;
    private readonly Action<StocksUpView> _stocksUp;
    private readonly Control _all = new() { MouseFilter = MouseFilterEnum.Ignore };
    private Key<Good>? _open;
    private (MarketView View, Basket Basket, Amount Gold, Line? WhyNot)? _shown;

    public BasketSide(KitTools kit, Picks picks, Action toBuilding, Action buys, Action<StocksUpView> stocksUp)
    {
        (_kit, _picks, _toBuilding, _buys, _stocksUp, MouseFilter) = (kit, picks, toBuilding, buys, stocksUp, MouseFilterEnum.Ignore);
        AddChild(_all);
        Resized += () => { if (_shown is { } last) Show(last.View, last.Basket, last.Gold, last.WhyNot); };
    }

    /// <param name="gold">What the basket costs.</param>
    /// <param name="whyNot">Why it can't be bought.</param>
    public void Show(MarketView view, Basket basket, Amount gold, Line? whyNot)
    {
        _shown = (view, basket, gold, whyNot);
        if (Size.X <= 0) return;
        foreach (Node old in _all.GetChildren()) old.QueueFree();
        Put(new BuildingButton(_kit, view.Tier, _toBuilding), new(0, 0, 176, HeadHigh));
        float y = LayNotice(view, basket, HeadHigh + 2 * Gap), foot = Size.Y - BuyHigh - AfterHigh - Gap;
        if (view.IsShut) return;
        if (basket.Goods.Count == 0)
        {
            Put(new Icon(_kit, "buttons/buy", null) { CustomMinimumSize = Vector2.Zero, Modulate = Colors.White with { A = Pale } }, new((Size.X - EmptySide) / 2, Math.Max(y, Size.Y * .33f), EmptySide, EmptySide));
            return;
        }
        LayBasket(view, basket, y, foot - y - Gap);
        LayFoot(view, gold, whyNot, foot);
    }

    private float LayNotice(MarketView view, Basket basket, float y)
    {
        Line? says = view.OpensIn is { } opens ? Line.Of("market/opens-in", ("time", RecoveryBlock.WeeksOf(opens))) : view.ShutsIn is { } shuts ? Line.Of("market/closes-in", ("time", RecoveryBlock.WeeksOf(shuts)))
            : view.TimesPrice > 1 ? Line.Of("market/winter-price", ("times", Amount.Of(view.TimesPrice))) : null;
        if (says is null) return y;
        Put(new Icon(_kit, "time/winter", null) { CustomMinimumSize = Vector2.Zero }, new(0, y + 4, NoticeHigh - 8, NoticeHigh - 8));
        Put(new Words(_kit, says, TextSize.Strong, Weight.Heavy) { GivesWay = true }, new(NoticeHigh + 2, y, Size.X - NoticeHigh - 2, NoticeHigh));
        y += NoticeHigh + Gap;
        if (view.StocksUp is not { } stores) return y;
        (string Name, Said Said) weeks = ("weeks", Amount.Of(stores.Weeks));
        if (stores.Lacks.Count == 0)
        {
            Put(new Words(_kit, Line.Of("market/stores-are-full", weeks), TextSize.Plain, Weight.Bold) { Wraps = true, Ink = Colours.High }, new(0, y, Size.X, StoresHigh + Gap));
            return y + StoresHigh + 3 * Gap;
        }
        DeedButton button = new(_kit, () => _stocksUp(stores));
        Put(button, new(0, y, Size.X, BuyHigh));
        button.Show(new(Line.Of("market/stock-up", ("weeks", Amount.Of(stores.Weeks))), "menus-and-layers/goods", Signs.Numbers + "gold", Line.Of("people/gold", ("gold", stores.Gold)), Deed.Plain), stores.Gold == Amount.Zero ? Line.Of("market/no-gold") : stores.Lacks.All(one => basket.Of(new(one.What.Name)) >= Rounding.Wholes(one.HowMuch)) ? Line.Of("market/all-added") : null);
        y += BuyHigh + Gap;
        Put(new Words(_kit, stores.IsTooDear ? Line.Of("market/stores-too-dear") : Line.Of("market/stores-are-for", weeks), TextSize.Small, Weight.Bold) { Wraps = true }, new(0, y, Size.X, StoresHigh));
        return y + StoresHigh + Gap;
    }

    /// <summary>A line for each good; past so many small tiles, and the one that is pressed has its line above them.</summary>
    private void LayBasket(MarketView view, Basket basket, float y, float high)
    {
        Dictionary<Key<Good>, WareView> wares = view.Shelves.SelectMany(shelf => shelf.Wares).ToDictionary(ware => ware.Good.Good);
        (WareView Ware, int Many)[] goods = [.. wares.Values.Select(ware => (ware, basket.Of(ware.Good.Good))).Where(one => one.Item2 > 0)];
        float line = (high + Gap) / goods.Length - Gap, gold = goods.Max(one => PickedLine.GoldWide(_picks.Costs(one.Ware.Good.Good, one.Many)));
        if (goods.Length < TilesFrom && line >= LeastLine)
        {
            foreach ((int at, (WareView ware, int many)) in goods.Index()) PutLine(ware, many, y + at * (Math.Min(line, LineHigh) + Gap), Math.Min(line, LineHigh), gold);
            return;
        }
        if (_open is { } open && basket.Of(open) is > 0 and var of)
        {
            PutLine(wares[open], of, y, LineHigh, gold);
            (y, high) = (y + LineHigh + Gap, high - LineHigh - Gap);
        }
        int rows = (goods.Length + TilesInARow - 1) / TilesInARow;
        float tile = Math.Min(LineHigh, (high + Gap) / rows - Gap), wide = (Size.X - (TilesInARow - 1) * Gap) / TilesInARow;
        foreach ((int at, (WareView ware, int many)) in goods.Index())
            Put(new PickedTile(_kit, ware, many, _open == ware.Good.Good, () => Open(ware.Good.Good), tile), new(at % TilesInARow * (wide + Gap), y + at / TilesInARow * (tile + Gap), wide, tile));
    }

    private void Open(Key<Good> good)
    {
        _open = _open == good ? null : good;
        if (_shown is { } last) Show(last.View, last.Basket, last.Gold, last.WhyNot);
    }

    /// <param name="gold">As wide as the dearest line needs, so that the buttons stand below each other.</param>
    private void PutLine(WareView ware, int many, float y, float high, float gold) => Put(new PickedLine(_kit, ware, many, _picks, Size.X, high, gold), new(0, y, Size.X, high));

    private void LayFoot(MarketView view, Amount gold, Line? whyNot, float y)
    {
        DeedButton buy = new(_kit, _buys);
        Put(buy, new(0, y, Size.X, BuyHigh));
        buy.Show(new(Line.Of("market/buy"), "buttons/buy", Signs.Numbers + "gold", Line.Of("people/gold", ("gold", gold)), Deed.Main), whyNot);
        HBoxContainer after = new() { MouseFilter = MouseFilterEnum.Ignore, Alignment = BoxContainer.AlignmentMode.Center };
        after.AddThemeConstantOverride("separation", 8);
        after.AddChild(new Icon(_kit, Signs.Numbers + "gold", null));
        after.AddChild(new NumberText(view.Gold).Becoming(view.Gold - gold, isWorse: gold > view.Gold));
        Put(after, new(0, y + BuyHigh, Size.X, AfterHigh));
    }

    private void Put(Control part, Rect2 where)
    {
        (part.Position, part.Size) = (where.Position, where.Size);
        _all.AddChild(part);
    }

    /// <summary>Into the building itself: its sign, its tier and what makes it better.</summary>
    internal sealed partial class BuildingButton : Pressable
    {
        public BuildingButton(KitTools kit, int tier, Action does) : base(kit, does)
        {
            Tip = new(Line.Of("market/to-building"));
            AddChild(new Icon(kit, Signs.Of(new Key<BuildingKind>("market")), null) { CustomMinimumSize = Vector2.Zero, Position = new(10, 7), Size = new(48, 48) });
            AddChild(new TierBanner(tier, 34) { Position = new(68, 5) });
            AddChild(new Icon(kit, Signs.Tabs + "upgrades", null) { CustomMinimumSize = Vector2.Zero, Position = new(114, 7), Size = new(48, 48) });
        }

        public override void _Draw()
        {
            Framed.Plate(this, new(Vector2.Zero, Size), State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card, Colours.TabLine);
            DrawFocus(new(Vector2.Zero, Size));
        }
    }

    private sealed partial class PickedLine : Control
    {
        private const int Letters = 20;
        private readonly int _tier;
        private readonly string _gold;

        public PickedLine(KitTools kit, WareView ware, int many, Picks picks, float wide, float high, float goldWide)
        {
            (_tier, _gold, MouseFilter) = (ware.Tier, Numbers.Rounded(picks.Costs(ware.Good.Good, many)), MouseFilterEnum.Ignore);
            float picture = high - 10, side = Math.Min(36, high - 14);
            Size = new(wide, high);
            AddChild(new Icon(kit, "goods/" + ware.Good.Good, ware.Good.Name) { CustomMinimumSize = Vector2.Zero, Position = new(7, 5), Size = new(picture, picture) });
            PickedRow row = new(kit, ware, picks, side) { Position = new(picture + 14, 0), Size = new(wide - picture - 14 - goldWide, high) };
            AddChild(row);
            row.Show(many);
        }

        public static float GoldWide(Amount gold) => Type.Of(Weight.Heavy).GetStringSize(Numbers.Rounded(gold), fontSize: Letters).X + 20;

        public override void _Draw()
        {
            Framed.Card(this, new(Vector2.Zero, Size), Colours.Card, Colours.Tier(_tier));
            DrawString(Type.Of(Weight.Heavy), new(0, Size.Y / 2 + Letters * .36f), _gold, HorizontalAlignment.Right, Size.X - 11, Letters, Colours.Ink);
        }
    }

    private sealed partial class PickedTile : Pressable
    {
        private readonly int _tier, _many;
        private readonly bool _isOpen;

        public PickedTile(KitTools kit, WareView ware, int many, bool isOpen, Action does, float high) : base(kit, does)
        {
            (_tier, _many, _isOpen, Tip) = (ware.Tier, many, isOpen, new(ware.Good.Name));
            AddChild(new Icon(kit, "goods/" + ware.Good.Good, null) { CustomMinimumSize = Vector2.Zero, Position = new(8, 5), Size = new(high - 10, high - 10) });
        }

        public override void _Draw()
        {
            Framed.Card(this, new(Vector2.Zero, Size), _isOpen || State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card, Colours.Tier(_tier));
            int letters = (int)Math.Min(24, Size.Y * .5f);
            DrawString(Type.Of(Weight.Heavy), new(Size.Y + 2, Size.Y / 2 + letters * .36f), $"{_many}", fontSize: letters, modulate: Colours.Ink);
            DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
        }
    }
}
