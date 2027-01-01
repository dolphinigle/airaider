using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Screens;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Fort.Page.Goods;

/// <summary>
/// The Goods page (concept-art.md): every good by the building that makes it, in the largest cards at which all of them fit. Filters take goods away and the
/// rest grows; a good that is pressed opens its popup.
/// </summary>
internal sealed partial class GoodsPage : Control, IOpenPage
{
    private const float Edge = 28, RowHigh = 62;
    private const int AtATime = 15;
    private static readonly UseKind[] Uses = [UseKind.Morale, UseKind.Terror, UseKind.Toggle, UseKind.Made, UseKind.Quest, UseKind.Building];
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly TopBar _bar;
    private readonly HBoxContainer _row = new();
    private readonly Control _over = new() { MouseFilter = MouseFilterEnum.Ignore };
    private Control _list = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly SignButton _close;
    private readonly HashSet<string> _closed = [];
    private GoodsPageView? _view;
    private Control? _menu;

    public GoodsPage(KitTools kit, Playing playing, Action<Goes> goes, Action closes)
    {
        (_kit, _playing) = (kit, playing);
        _bar = new(kit, goes);
        _close = new(kit, "cross", Line.Of("kit/close"), closes);
        _row.AddThemeConstantOverride("separation", 6);
    }

    public GoodsChoice Choice { get; private set; } = GoodsChoice.All;

    /// <summary>How many goods there are.</summary>
    internal int All => _view?.Makers.Sum(maker => maker.Goods.Count) ?? 0;

    public override void _Ready()
    {
        foreach (Control part in new Control[] { _list, _row, _close, _bar, _over }) AddChild(part);
        Resized += Lay;
        Lay();
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        DrawRect(new(0, TopBar.High + RowHigh + 6, Size.X, 2), Colours.Faint with { A = .5f });
    }

    public void Show(FortPageView fort, Forecast? coming)
    {
        _bar.Show(fort.Bar);
        if (_playing.Game()?.GoodsPage(coming) is { } view && view != _view) Show(view);
    }

    internal void Show(GoodsPageView view)
    {
        _view = view;
        Lay();
    }

    public bool StepBack()
    {
        if (_menu is null) return false;
        CloseMenu();
        return true;
    }

    public void Choose(GoodsChoice choice)
    {
        Choice = choice;
        CloseMenu();
        Lay();
    }

    /// <summary>All groups, or none.</summary>
    public void Close(bool isClosed)
    {
        _closed.Clear();
        if (isClosed && _view is { } view) _closed.UnionWith(Choice.Groups(view, _kit.Book.Say).Select(group => group.Key));
        Lay();
    }

    private void Lay()
    {
        if (Size.X <= 0) return;
        Lie(_bar, new(0, 0, Size.X, TopBar.High));
        float side = _close.CustomMinimumSize.X;
        Lie(_close, new(Size.X - Edge - side, TopBar.High + 8, side, side));
        Lie(_row, new(Edge, TopBar.High + 4, Size.X - 2 * Edge - side - 12, RowHigh - 4));
        Lie(_over, new(Edge, TopBar.High + RowHigh + 8, Math.Min(820, Size.X - 2 * Edge), Size.Y - TopBar.High - RowHigh - 8));
        if (_view is not { } view) return;
        LayRow(view);
        _kit.Turns.Forget(this);
        _kit.Turns.Take(this, () => LayList(view));
        QueueRedraw();
    }

    private void LayRow(GoodsPageView view)
    {
        foreach (Node old in _row.GetChildren()) old.QueueFree();
        GoodCardView[] all = [.. view.Makers.SelectMany(maker => maker.Goods)];
        _row.AddChild(new Toggle(_kit, SignOf(Choice.Order), Line.Of("fort-page/goods/sorted", ("by", NameOf(Choice.Order))), OpenOrders) { HasName = true, IsOn = true });
        if (Choice.Order is GoodsOrder.Workplace or GoodsOrder.Tier)
        {
            _row.AddChild(new SignButton(_kit, "minus", Line.Of("fort-page/goods/close-all"), () => Close(true), 36));
            _row.AddChild(new SignButton(_kit, "plus", Line.Of("fort-page/goods/open-all"), () => Close(false), 36));
        }
        Space(10);
        foreach (GoodsState state in Enum.GetValues<GoodsState>())
        {
            int many = all.Count(card => GoodsChoice.Is(card, state));
            if (many == 0) continue;
            _row.AddChild(new Toggle(_kit, SignOf(state), Line.Of("fort-page/goods/so-many", ("what", NameOf(state)), ("many", Amount.Of(many))), () => Choose(Choice.Turned(state))) { HasName = true, IsOn = Choice.States.Contains(state) });
        }
        _row.AddChild(new Control { SizeFlagsHorizontal = SizeFlags.ExpandFill, MouseFilter = MouseFilterEnum.Ignore });
        foreach (int tier in all.Where(card => Choice.ShowsLocked || !card.IsLocked).Select(card => card.Tier).Distinct().Order())
            _row.AddChild(new Toggle(_kit, null, Line.Of("fort-page/goods/tier", ("tier", Amount.Of(tier))), () => Choose(Choice.Turned(tier))) { Tier = tier, IsOn = Choice.Tiers.Contains(tier) });
        Space(8);
        foreach (UseKind use in Uses) _row.AddChild(new Toggle(_kit, GoodFacts.SignOf(use), NameOf(use), () => Choose(Choice.Turned(use))) { IsOn = Choice.Uses.Contains(use) });
        Space(8);
        _row.AddChild(new Toggle(_kit, Choice.ShowsLocked ? "buttons/show-locked" : "buttons/hide-locked", Choice.ShowsLocked ? Line.Of("fort-page/goods/hide-locked") : Line.Of("fort-page/goods/show-locked"), () => Choose(Choice with { ShowsLocked = !Choice.ShowsLocked })) { IsOn = Choice.ShowsLocked });

        void Space(float wide) => _row.AddChild(new Control { CustomMinimumSize = new(wide, 0), MouseFilter = MouseFilterEnum.Ignore });
    }

    private void LayList(GoodsPageView view)
    {
        // All goods are far more cards than one picture has time for: the new ones are laid down one after the other, and the old ones go when the page has turned.
        Control gone = _list;
        gone.Visible = false;
        _kit.Turns.Forget(gone);
        AddChild(_list = new() { MouseFilter = MouseFilterEnum.Ignore });
        MoveChild(_list, 0);
        // Throwing a hundred cards away takes its time, too.
        foreach (Node[] some in gone.GetChildren().Chunk(AtATime)) _kit.Turns.Take(gone, () => { foreach (Node old in some) old.QueueFree(); }, isSeen: false);
        _kit.Turns.Take(gone, gone.QueueFree, isSeen: false);
        const float top = TopBar.High + RowHigh + 20;
        Lie(_list, new(Edge, top, Size.X - 2 * Edge, Size.Y - top - 10));
        Seq<GoodsGroup> groups = Choice.Groups(view, _kit.Book.Say);
        if (groups.Count == 0)
        {
            Put(new Words(_kit, Line.Of("fort-page/goods/nothing"), TextSize.Title, Weight.Heavy) { Align = HorizontalAlignment.Center, Ink = Colours.Faint }, new(0, 200, _list.Size.X, 80));
            return;
        }
        if (GoodsFit.Of(groups, IsClosed, _list.Size.X, _list.Size.Y) is not { } fit) return;
        foreach ((GoodsGroup group, int column, float y) in fit.Places)
        {
            Vector2 at = new(column * (fit.ColumnWide + GoodsFit.Between), y);
            if (group.HasHead)
            {
                Put(new GroupHead(_kit, group, IsClosed(group), () => Turn(group.Key)), new(at, new(fit.ColumnWide, GoodsFit.HeadHigh)));
                at.Y += GoodsFit.HeadHigh + 8;
            }
            if (IsClosed(group)) LaySigns(group, at, fit.ColumnWide);
            else
                foreach ((int place, GoodCardView card) in group.Goods.Index())
                {
                    (Control list, Vector2 size) = (_list, new(fit.CardWide, fit.CardHigh));
                    Vector2 where = (at + new Vector2(place % fit.InARow * (fit.CardWide + GoodsFit.Gap), place / fit.InARow * (fit.CardHigh + GoodsFit.RowGap))).Round();
                    _kit.Turns.Take(list, () => list.AddChild(new GoodCard(_kit, card, size, () => _playing.ShowsGood(card.Good.Good)) { Position = where }));
                }
        }

        void Put(Control part, Rect2 where)
        {
            part.CustomMinimumSize = Vector2.Zero;
            _list.AddChild(part);
            Lie(part, where);
        }
    }

    private void LaySigns(GoodsGroup group, Vector2 at, float wide)
    {
        int inALine = (int)((wide + GoodsFit.SignGap) / (GoodsFit.SignSize + GoodsFit.SignGap));
        foreach ((int place, GoodCardView card) in group.Troubled.Index())
        {
            (Control list, Vector2 where) = (_list, at + new Vector2(place % inALine, place / inALine) * (GoodsFit.SignSize + GoodsFit.SignGap));
            _kit.Turns.Take(list, () => list.AddChild(new TroubledSign(_kit, card, () => _playing.ShowsGood(card.Good.Good)) { Position = where }));
        }
    }

    private bool IsClosed(GoodsGroup group) => group.HasHead && _closed.Contains(group.Key);

    private void Turn(string group)
    {
        if (!_closed.Remove(group)) _closed.Add(group);
        Lay();
    }

    private void OpenOrders()
    {
        bool wasOpen = _menu is not null;
        CloseMenu();
        if (wasOpen) return;
        _menu = Choices.Open(_over, Enum.GetValues<GoodsOrder>().Select(order => new Toggle(_kit, SignOf(order), NameOf(order), () => Choose(Choice.By(order))) { HasName = true, IsOn = order == Choice.Order, SizeFlagsHorizontal = SizeFlags.ExpandFill }), CloseMenu);
    }

    private void CloseMenu()
    {
        _menu?.QueueFree();
        _menu = null;
    }

    private static Line NameOf(GoodsOrder order) => order switch
    {
        GoodsOrder.Workplace => Line.Of("fort-page/goods/by-workplace"),
        GoodsOrder.Tier => Line.Of("fort-page/goods/by-tier"),
        GoodsOrder.Name => Line.Of("fort-page/goods/by-name"),
        GoodsOrder.Stock => Line.Of("fort-page/goods/by-stock"),
        _ => Line.Of("fort-page/goods/by-change"),
    };

    private static string SignOf(GoodsOrder order) => order switch
    {
        GoodsOrder.Workplace => "parts-of-the-build-menu-and-tabs/workshops",
        GoodsOrder.Tier => "parts-of-the-build-menu-and-tabs/upgrades",
        GoodsOrder.Name => "buttons/edit",
        GoodsOrder.Stock => "menus-and-layers/goods",
        _ => "company-numbers/income",
    };

    private static Line NameOf(GoodsState state) => state switch
    {
        GoodsState.OutOrShort => Line.Of("fort-page/goods/out-or-short"),
        GoodsState.RunningOut => Line.Of("fort-page/goods/running-out"),
        GoodsState.Growing => Line.Of("fort-page/goods/growing"),
        GoodsState.Steady => Line.Of("fort-page/goods/steady"),
        _ => Line.Of("fort-page/goods/not-used"),
    };

    private static string SignOf(GoodsState state) => state switch
    {
        GoodsState.OutOrShort => "states-of-things-and-buildings/out-of-stock",
        GoodsState.RunningOut => "time/weeks-left",
        GoodsState.Growing => "company-numbers/income",
        GoodsState.Steady => "company-numbers/work",
        _ => "states-of-things-and-buildings/at-rest",
    };

    private static Line NameOf(UseKind use) => use switch
    {
        UseKind.Morale => Line.Of("fort-page/goods/for-morale"),
        UseKind.Terror => Line.Of("fort-page/goods/for-terror"),
        UseKind.Toggle => Line.Of("fort-page/goods/for-toggles"),
        UseKind.Made => Line.Of("fort-page/goods/for-goods"),
        UseKind.Quest => Line.Of("fort-page/goods/for-quests"),
        _ => Line.Of("fort-page/goods/for-building"),
    };

    private static void Lie(Control part, Rect2 where) => (part.Position, part.Size) = (where.Position, where.Size);
}
