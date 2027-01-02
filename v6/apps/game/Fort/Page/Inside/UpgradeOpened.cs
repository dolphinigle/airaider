using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>A pressed upgrade: its sheet comes up from the bottom of the page, over the crew, as high as it needs (point 4394). Only here it is bought.</summary>
internal sealed partial class UpgradeOpened : Control
{
    private const float Edge = 34, LeftWide = 420, Picture = 150, Foot = 92, Head = 34, Gap = 10;
    private const double Rises = .22, Sinks = .16;
    private static readonly Vector2 Tile = new(112, 104);
    private readonly KitTools _kit;
    private readonly Action<Key<Good>> _good;
    private readonly Action<UpgradeView> _buys;
    private readonly Action<Command> _does;
    private readonly Action _closes;
    private UpgradeSheetView? _view;
    private float _wide, _room, _foot;
    private Tween? _moves;
    private bool _sinks;

    /// <param name="good">A good on it is pressed.</param>
    public UpgradeOpened(KitTools kit, Action<Key<Good>> good, Action<UpgradeView> buys, Action<Command> does, Action closes) =>
        (_kit, _good, _buys, _does, _closes, MouseFilter, ClipContents) = (kit, good, buys, does, closes, MouseFilterEnum.Stop, true);

    /// <summary>Another upgrade changes what is on it; the sheet stays where it is.</summary>
    public void Show(UpgradeSheetView view, Key<BuildingKind> building)
    {
        if (_view == view) return;
        _view = view;
        foreach (Node old in GetChildren()) old.QueueFree();
        Lay(view, building);
        QueueRedraw();
    }

    /// <param name="bottom">Where its lower edge stands.</param>
    public void Stand(float wide, float bottom, Key<BuildingKind> building)
    {
        bool isNew = _wide == 0;
        if (_wide != wide && _view is { } view)
        {
            (_wide, _view) = (wide, null);
            Show(view, building);
        }
        _room = bottom;
        if (isNew)
        {
            Position = new(0, bottom);
            Move(bottom - Size.Y, Rises);
        }
        else if (_moves?.IsRunning() != true) Position = new(0, bottom - Size.Y);
    }

    /// <summary>Back under the edge, and away.</summary>
    public void Sink()
    {
        if (_sinks) return;
        _sinks = true;
        MouseFilter = MouseFilterEnum.Ignore;
        Move(_room, Sinks);
        _moves!.TweenCallback(Callable.From(QueueFree));
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size + new Vector2(0, 20));
        Framed.Card(this, box, Colours.Paper, Colours.Ink);
        DrawRect(new(Edge, _foot, Size.X - 2 * Edge, 2), Colours.Faint with { A = .5f });
        if (_view is { } view && HasRight(view)) DrawRect(new(Edge + LeftWide + 12, 24, 2, _foot - 44), Colours.Faint with { A = .5f });
    }

    private static bool HasRight(UpgradeSheetView view) => view.From.Count + view.Into.Count + view.Brings.Count > 0;

    private void Move(float to, double seconds)
    {
        _moves?.Kill();
        _moves = CreateTween();
        _moves.TweenProperty(this, "position:y", to, seconds).SetTrans(Tween.TransitionType.Cubic).SetEase(Tween.EaseType.Out);
    }

    private void Lay(UpgradeSheetView view, Key<BuildingKind> building)
    {
        if (_wide <= 0) return;
        bool hasRight = HasRight(view);
        float text = hasRight ? LeftWide : _wide - 2 * Edge - Picture - 30, from = hasRight ? Edge : Edge + Picture + 30, y = 22;
        // Alone it stands beside its words, with all that is beside it below its picture.
        Put(new Icon(_kit, UpgradeSigns.Of(view.Upgrade, building), null), new(hasRight ? Edge + (LeftWide - Picture) / 2 : Edge, y, Picture, Picture));
        if (hasRight) y += Picture + 8;
        Put(new TierBanner(view.Tier, 40), new(from, y, 40, 56));
        Put(new Words(_kit, view.Upgrade.Name, TextSize.Heading, Weight.Heavy) { IsSign = true, GivesWay = true, Least = 20 }, new(from + 54, y + 2, text - 54, 44));
        y += 46;
        Put(new Words(_kit, view.Is, TextSize.Small, Weight.Bold) { GivesWay = true, Ink = Colours.Faint }, new(from + 54, y, text - 54, 26));
        y += 36;
        Words does = new(_kit, view.Does, TextSize.Strong, Weight.Bold) { Wraps = true };
        float high = does.HighAt(text);
        Put(does, new(from, y, text, high));
        y = Math.Max(y + high, 22 + Picture) + 16;
        if (hasRight) y = Math.Max(y, LayRight(view) + 16);
        _foot = y;
        LayFoot(view.Upgrade);
        SignButton close = new(_kit, "cross", Line.Of("kit/close"), _closes, 44);
        Put(close, new(_wide - 56, 10, 44, 44));
        Size = new(_wide, _foot + Foot);
    }

    /// <returns>How far down it reaches.</returns>
    private float LayRight(UpgradeSheetView view)
    {
        float left = Edge + LeftWide + 34, y = 20;
        foreach (Seq<Named<Good>> way in view.From)
        {
            Heading(Line.Of("fort-page/upgrade/made-from"));
            y = Flow(way.Select(good => (Control)new NamedGood(_kit, good, Tile, () => _good(good.Key))));
        }
        if (view.Into.Count > 0)
        {
            Heading(Line.Of("fort-page/upgrade/used-for"));
            int most = 2 * InARow(), shown = view.Into.Count > most ? most - 1 : view.Into.Count;
            List<Control> tiles = [.. view.Into.Take(shown).Select(good => new NamedGood(_kit, good, Tile, () => _good(good.Key)))];
            if (shown < view.Into.Count) tiles.Add(new Words(Numbers.Change(Amount.Of(view.Into.Count - shown)), TextSize.Heading, Weight.Heavy) { Align = HorizontalAlignment.Center });
            y = Flow(tiles);
        }
        foreach (Line item in view.Brings)
        {
            Put(new Words(_kit, item, TextSize.Strong, Weight.Heavy) { GivesWay = true }, new(left, y + 6, _wide - Edge - left - 30, 40));
            y += 46;
        }
        return y;

        int InARow() => (int)((_wide - Edge - left + Gap) / (Tile.X + Gap));
        void Heading(Line says)
        {
            Put(new Words(_kit, says, TextSize.Plain, Weight.Heavy) { GivesWay = true }, new(left, y, _wide - Edge - left - 40, Head));
            y += Head;
        }
        float Flow(IEnumerable<Control> tiles)
        {
            int inARow = InARow(), many = 0;
            foreach ((int at, Control tile) in tiles.Index())
            {
                Put(tile, new(new Vector2(left + at % inARow * (Tile.X + Gap), y + at / inARow * (Tile.Y + Gap)), Tile));
                many++;
            }
            return y + (many + inARow - 1) / inARow * (Tile.Y + Gap) + 4;
        }
    }

    private void LayFoot(UpgradeView upgrade)
    {
        float high = (float)ButtonSize.Usual, y = _foot + (Foot - high) / 2, right = _wide - Edge;
        if (upgrade.State == UpgradeState.Bought)
        {
            Put(new Words(_kit, Line.Of("fort-page/inside/bought"), TextSize.Strong, Weight.Heavy) { Ink = Colours.High }, new(Edge, y, 400, high));
            if (upgrade.Undo is { } undo) Button(new(_kit, Line.Of("fort-page/inside/undo"), () => _does(undo)));
            return;
        }
        WordButton buy = new(_kit, Line.Of("fort-page/upgrade/buy"), () => _buys(upgrade), Deed.Main);
        if (upgrade.Does is null && upgrade.BuysMissing is null) buy.WhyNot = upgrade.State == UpgradeState.Short ? [Lacks.Of(upgrade.Price)] : upgrade.WhyNot is { } why ? [why] : [];
        float left = Button(buy);
        if (upgrade.Price.Count > 0) Put(Build.Prices.Large(_kit, upgrade.Price, isOnPaper: true), new(Edge, y, Math.Min(left - Edge - 24, upgrade.Price.Count * 150), high));
        // Nothing stands only under the pointer.
        if (upgrade is { Does: null, WhyNot: { } reason } && upgrade.State != UpgradeState.Short)
            Put(new Words(_kit, reason, TextSize.Small, Weight.Bold) { Ink = Colours.Bad, GivesWay = true, Align = HorizontalAlignment.Right }, new(Edge, _foot + Foot - 24, _wide - 2 * Edge, 22));

        float Button(WordButton button)
        {
            float wide = Math.Max(220, button.GetCombinedMinimumSize().X);
            Put(button, new(right - wide, y, wide, high));
            return right - wide;
        }
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }
}

/// <summary>A good with its name, to be opened.</summary>
internal sealed partial class NamedGood : Pressable
{
    public NamedGood(KitTools kit, Named<Good> good, Vector2 size, Action opens) : base(kit, opens)
    {
        Size = size;
        float side = size.Y - 38;
        AddChild(new Icon(kit, "goods/" + good.Key, null) { CustomMinimumSize = Vector2.Zero, Position = new((size.X - side) / 2, 6), Size = new(side, side) });
        AddChild(new Words(kit, good.Name, TextSize.Small, Weight.Bold) { CustomMinimumSize = Vector2.Zero, Position = new(4, size.Y - 31), Size = new(size.X - 8, 26), Align = HorizontalAlignment.Center, GivesWay = true, Least = 12 });
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        Framed.Card(this, box, State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card, Colours.Low);
        DrawFocus(box.Grow(-4));
    }
}
