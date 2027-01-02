using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Screens;
using Misfits.Trade;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Fort.Page.Stall;

/// <summary>
/// The Market (concept-art.md): what runs short, or all goods of a tier, as cards; beside them the basket. Nothing is bought before the basket is. Which tiers
/// "Add all" leaves out is remembered from week to week.
/// </summary>
internal sealed partial class MarketPage : Control, IOpenPage
{
    private const float Edge = 28, HeadHigh = 100, StripWide = 54, SideWide = 414, ListTop = 16, Foot = 14, RowGap = 10, ColumnGap = 11, BlockGap = 19, Engraved = .27f, Woodcut = 620, Flight = .3f;
    private const int TierColumns = 6, SmallMarksFrom = 61, InAShelf = 4;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly Action<Seq<int>> _leavesOut;
    private readonly TopBar _bar;
    private readonly SignButton _back;
    private readonly HBoxContainer _head = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Control _list = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly PictureBox _frieze, _under, _beside;
    private readonly BasketSide _side;
    private readonly Picks _picks;
    private readonly List<WareCard> _cards = [];
    private Carving? _strip;
    private ClosedSign? _closed;
    private MarketView? _view;
    private Basket _basket = Basket.Empty;
    private Seq<int> _leftOut;
    private bool? _isAll;
    private int _shelf;

    /// <param name="leftOut">The tiers that "Add all" leaves out.</param>
    public MarketPage(KitTools kit, Playing playing, Seq<int> leftOut, Action<Seq<int>> leavesOut, Action toBuilding, Action<Goes> goes, Action closes)
    {
        (_kit, _playing, _leftOut, _leavesOut, ClipContents) = (kit, playing, leftOut, leavesOut, true);
        _bar = new(kit, goes);
        _back = new(kit, "arrow", Line.Of("kit/back"), closes);
        _picks = new(good => _basket.Of(good), (good, many) => Pick(_basket.With(good, many)), (good, many) => _playing.Game()?.StallPrice(good, Amount.Of(many)) ?? Amount.Zero);
        _side = new(kit, _picks, toBuilding, Buy, stores => _playing.Does(stores));
        _frieze = Engraving("paper/stores-frieze", fills: true);
        _under = Engraving("paper/storehouse", fills: true);
        _beside = Engraving("paper/storehouse", fills: true);
        _head.AddThemeConstantOverride("separation", 8);

        PictureBox Engraving(string key, bool fills) => new(kit, key, fills) { Modulate = Colors.White with { A = Engraved } };
    }

    internal Basket Basket => _basket;

    public override void _Ready()
    {
        foreach (Control part in new Control[] { _frieze, _under, _beside, _list, _side, _back, _head, _bar }) AddChild(part);
        Resized += Lay;
        Lay();
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        DrawRect(new(0, TopBar.High + HeadHigh, ListWide, 2), Colours.TabLine);
    }

    private float ListWide => Size.X - SideWide - StripWide;

    public void Show(FortPageView fort, Forecast? coming)
    {
        _bar.Show(fort.Bar);
        if (_playing.Game()?.MarketView(coming) is not { } view || view == _view) return;
        // It opens with what is short, if anything is. Without the forecast nobody knows that yet.
        if (_isAll is null && coming is not null) _isAll = view.Short == 0;
        Show(view);
    }

    internal void Show(MarketView view)
    {
        if (_view?.Tier != view.Tier) LayStrip(view.Tier);
        _view = view;
        Lay();
    }

    internal void AddAll() => Pick(_basket.WithLacking(Lacking()));

    public bool StepBack() => false;

    internal void Open(bool isAll)
    {
        _isAll = isAll;
        Lay();
    }

    internal void OpenShelf(int tier)
    {
        _shelf = tier;
        Lay();
    }

    private void Pick(Basket basket)
    {
        foreach (WareCard card in _cards.Where(card => _basket.Of(card.Good) == 0 && basket.Of(card.Good) > 0)) Fly(card);
        _basket = basket;
        foreach (WareCard card in _cards) card.Renew();
        LayHead();
        ShowSide();
    }

    /// <summary>Its picture goes over into the basket.</summary>
    private void Fly(WareCard card)
    {
        Rect2 from = card.PictureAt;
        Vector2 to = _side.GetGlobalRect().GetCenter() - from.Size / 4;
        Icon flies = new(_kit, "goods/" + card.Good, null) { CustomMinimumSize = Vector2.Zero, Size = from.Size };
        AddChild(flies);
        flies.GlobalPosition = from.Position;
        Tween goes = flies.CreateTween().SetParallel().SetTrans(Tween.TransitionType.Cubic).SetEase(Tween.EaseType.In);
        goes.TweenProperty(flies, "global_position", to, Flight);
        goes.TweenProperty(flies, "scale", Vector2.One / 2, Flight);
        goes.Chain().TweenCallback(Callable.From(flies.QueueFree));
    }

    private void Buy()
    {
        // The page is shown anew while it is being bought, and the basket is empty by then.
        Basket bought = _basket;
        _basket = Basket.Empty;
        if (!_playing.Does(bought.Buys)) _basket = bought;
        Lay();
    }

    private void Turn(int tier)
    {
        _leftOut = _leftOut.Contains(tier) ? _leftOut.Where(one => one != tier).ToSeq() : [.. _leftOut, tier];
        _leavesOut(_leftOut);
        Lay();
    }

    private void LayStrip(int tier)
    {
        _strip?.QueueFree();
        AddChild(_strip = new(_kit, new("carvings/buildings/market", tier - 1, TierColumns), StripWide, isMirrored: false));
        MoveChild(_strip, _bar.GetIndex());
    }

    private void Lay()
    {
        if (Size.X <= 0) return;
        float wide = ListWide, top = TopBar.High, back = _back.CustomMinimumSize.X;
        Lie(_bar, new(0, 0, Size.X, top));
        Lie(_frieze, new(0, top, wide, HeadHigh));
        Lie(_back, new(Edge - 8, top + (HeadHigh - back) / 2, back, back));
        Lie(_head, new(Edge + back + 4, top, wide - 2 * Edge - back, HeadHigh));
        Lie(_beside, new(wide + StripWide, Size.Y - Woodcut, SideWide, Woodcut));
        Lie(_side, new(wide + StripWide + 20, top + 18, SideWide - 42, Size.Y - top - 18 - Foot));
        if (_strip is not null) Lie(_strip, new(wide, top, StripWide, Size.Y - top));
        if (_view is null) return;
        LayHead();
        LayList(_view);
        ShowSide();
        QueueRedraw();
    }

    private void LayHead()
    {
        if (_view is not { } view) return;
        foreach (Node old in _head.GetChildren()) old.QueueFree();
        _head.AddChild(new Tabs(_kit, [new(Line.Of("market/running-short"), view.Short > 0 ? view.Short : null) { Sign = "menus-and-layers/market-menu", IsTrouble = true }, new(Line.Of("market/all-goods")) { Sign = "menus-and-layers/goods" }], _isAll == true ? 1 : 0, at => Open(at == 1)) { SizeFlagsVertical = SizeFlags.ShrinkCenter });
        _head.AddChild(new Control { SizeFlagsHorizontal = SizeFlags.ExpandFill, MouseFilter = MouseFilterEnum.Ignore });
        if (view.IsShut || _isAll == true) return;
        foreach (ShelfView shelf in view.Shelves) _head.AddChild(new TierSwitch(_kit, shelf, !_leftOut.Contains(shelf.Tier), () => Turn(shelf.Tier)));
        WareView[] lacking = [.. Lacking()], missing = [.. lacking.Where(ware => _basket.Of(ware.Good.Good) < ware.Lacks)];
        bool isIn = lacking.Length > 0 && missing.Length == 0;
        DeedButton add = new(_kit, AddAll) { CustomMinimumSize = new(232, 74), SizeFlagsVertical = SizeFlags.ShrinkCenter };
        _head.AddChild(add);
        Amount gold = missing.Aggregate(Amount.Zero, (sum, ware) => sum + ware.Gold);
        add.Show(new(isIn ? Line.Of("market/all-added") : Line.Of("market/add-all"), "buttons/buy", isIn ? null : Signs.Numbers + "gold", isIn ? null : Line.Of("people/gold", ("gold", gold)), Deed.Main, isIn), missing.Length > 0 || isIn ? null : Line.Of("market/nothing-lacking"));
    }

    /// <summary>What the week lacks of the tiers that aren't left out.</summary>
    private IEnumerable<WareView> Lacking() => _view!.Shelves.Where(shelf => !_leftOut.Contains(shelf.Tier)).SelectMany(shelf => shelf.Short).Where(ware => ware.Lacks > 0);

    private void LayList(MarketView view)
    {
        foreach (Node old in _list.GetChildren()) old.QueueFree();
        _cards.Clear();
        Rect2 where = new(Edge, TopBar.High + HeadHigh + ListTop, ListWide - Edge - 20, Size.Y - TopBar.High - HeadHigh - ListTop - Foot);
        Lie(_list, where);
        bool isFew = _isAll == true ? LayShelf(view, where.Size) : LayShort(view, where.Size);
        _under.Visible = isFew;
        if (isFew) Lie(_under, new(0, Size.Y - Woodcut * .76f, ListWide, Woodcut * .76f));
        _closed?.QueueFree();
        _closed = null;
        if (!view.IsShut) return;
        _list.AddChild(new ColorRect { Material = Colours.Faded, MouseFilter = MouseFilterEnum.Ignore, Position = new(-Edge, -ListTop), Size = where.Size + new Vector2(Edge + 20, ListTop + Foot) });
        AddChild(_closed = new(_kit) { Position = new(where.GetCenter().X - ClosedSign.Wide / 2 + 120, TopBar.High) });
        MoveChild(_closed, _bar.GetIndex());
    }

    /// <summary>In blocks by tier, and in as many columns as keep the cards large.</summary>
    /// <returns>Whether it leaves much of the sheet empty.</returns>
    private bool LayShort(MarketView view, Vector2 room)
    {
        ShelfView[] shelves = [.. view.Shelves.Where(shelf => shelf.Short.Count > 0)];
        int many = shelves.Sum(shelf => shelf.Short.Count);
        if (many == 0)
        {
            _list.AddChild(new Words(_kit, Line.Of("market/nothing-short"), TextSize.Title, Weight.Heavy) { Align = HorizontalAlignment.Center, Ink = Colours.Good, Position = new(0, room.Y * .3f), Size = new(room.X, 80) });
            return true;
        }
        Plan plan = Plan.For([.. shelves.Select(shelf => shelf.Short.Count)], room.Y);
        float wide = (room.X - (plan.Columns - 1) * ColumnGap) / plan.Columns, y = 0;
        foreach ((int block, ShelfView shelf) in shelves.Index())
        {
            if (block > 0) _list.AddChild(new ColorRect { Color = Colours.TabLine with { A = .44f }, Position = new(0, y + (BlockGap - RowGap) / 2 - 1), Size = new(room.X, 2), MouseFilter = MouseFilterEnum.Ignore });
            if (block > 0) y += BlockGap - RowGap;
            foreach ((int at, WareView ware) in shelf.Short.Index())
                Put(view, ware, new(at % plan.Columns * (wide + ColumnGap), y + at / plan.Columns * (plan.High + RowGap), wide, plan.High), plan.Letters, hasPrice: true, isSmall: many >= SmallMarksFrom);
            y += (shelf.Short.Count + plan.Columns - 1) / plan.Columns * (plan.High + RowGap);
        }
        return y < room.Y * .55f;
    }

    /// <summary>A tier at a time: a button for each, and all its goods.</summary>
    private bool LayShelf(MarketView view, Vector2 room)
    {
        if (view.Shelves.FirstOrDefault(shelf => shelf.Tier == _shelf) is not { } open) open = view.Shelves[0];
        float tab = Math.Min(340, (room.X - (view.Shelves.Count - 1) * ColumnGap) / view.Shelves.Count);
        foreach ((int at, ShelfView shelf) in view.Shelves.Index())
            _list.AddChild(new ShelfTab(_kit, shelf, shelf == open, () => OpenShelf(shelf.Tier)) { Position = new(at * (tab + ColumnGap), 0), Size = new(tab, ShelfTab.High) });
        float top = ShelfTab.High + BlockGap, wide = (room.X - (InAShelf - 1) * ColumnGap) / InAShelf;
        int rows = (open.Wares.Count + InAShelf - 1) / InAShelf;
        float high = Math.Min(Plan.Highest, (room.Y - top + RowGap) / rows - RowGap);
        foreach ((int at, WareView ware) in open.Wares.Index())
            Put(view, ware, new(at % InAShelf * (wide + ColumnGap), top + at / InAShelf * (high + RowGap), wide, high), (int)Math.Min(26, high * .3f), hasPrice: false, isSmall: false);
        return top + rows * (high + RowGap) < room.Y * .55f;
    }

    private void Put(MarketView view, WareView ware, Rect2 where, int letters, bool hasPrice, bool isSmall)
    {
        WareCard card = new(_kit, ware, _picks, where.Size, letters, hasPrice && !view.IsShut, isQuiet: hasPrice && !view.IsShut && _leftOut.Contains(ware.Tier), isSmall) { Position = where.Position };
        if (view.IsShut) card.WhyNot = [Line.Of("trade/market-shut")];
        _cards.Add(card);
        _list.AddChild(card);
    }

    private void ShowSide()
    {
        if (_view is not { } view || _playing.Game() is not { } game) return;
        _side.Show(view, _basket, game.StallPrice(_basket.Goods), _basket.Goods.Count > 0 ? game.Refuse(_basket.Buys)?.Why : null);
    }

    private static void Lie(Control part, Rect2 where) => (part.Position, part.Size) = (where.Position, where.Size);

    /// <summary>How many columns the blocks stand in, and how large their cards are.</summary>
    private readonly record struct Plan(int Columns, float High, int Letters)
    {
        public const float Highest = 112;
        private const int Fewest = 3, Most = 6;

        public static Plan For(int[] blocks, float room)
        {
            for (int columns = Fewest; ; columns++)
            {
                int rows = blocks.Sum(many => (many + columns - 1) / columns);
                float high = MathF.Floor((room - (blocks.Length - 1) * (BlockGap - RowGap) + RowGap) / rows - RowGap);
                if (columns < Most && high < (columns < 5 ? 74 : 50)) continue;
                high = Math.Min(high, Highest);
                return new(columns, high, (int)Math.Min(columns switch { 3 => 29, 4 => 23, 5 => 20, _ => 18 }, high * .36f));
            }
        }
    }
}
