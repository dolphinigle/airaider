using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Goods;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The Warehouse's sheet: what goes bad this week, and the bench where two relics become one.</summary>
internal sealed partial class StoresSheet : InsideSheet
{
    private const float ButtonHigh = 60, BenchHigh = 372, Cell = 54, Arrow = 40;
    private const int InARow = 3;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly Action<Goes> _goes;
    private readonly List<Control> _bench = [];
    private InsideView? _view;
    private StoresView? _laid;
    private bool _isChoosing;
    private int _first;

    public StoresSheet(KitTools kit, Playing playing, Action<Goes> goes)
    {
        (_kit, _playing, _goes, MouseFilter) = (kit, playing, goes, MouseFilterEnum.Ignore);
        Resized += () => { if (_view is { } view) { _laid = null; Show(view); } };
    }

    public override IReadOnlyList<Opening> Openings => _bench.Count == 0 ? [] : [new("warehouse/bench", Line.Of("fort-page/new/bench"), _bench)];

    public override void Show(InsideView view)
    {
        _view = view;
        if (Size.X <= 0 || _laid == view.Stores) return;
        _laid = view.Stores!;
        if (_laid.Bench is not { On.Count: < 2 }) _isChoosing = false;
        foreach (Node old in GetChildren()) old.QueueFree();
        _bench.Clear();
        Put(new WordButton(_kit, Line.Of("fort-page/inside/inventory"), () => _goes(Goes.Inventory), Deed.Main, icon: "menus-and-layers/items"), new(0, Size.Y - ButtonHigh, Size.X, ButtonHigh));
        if (_isChoosing) LayChoice(_laid.Bench!);
        else
        {
            // Until it is bought nothing stands in its place (D-1103 point 4577).
            LaySpoils(_laid, Size.Y - ButtonHigh - 24 - (_laid.Bench is null ? 0 : BenchHigh));
            if (_laid.Bench is { } bench) LayBench(bench, Size.Y - ButtonHigh - BenchHigh - 12);
        }
    }

    public override bool StepBack()
    {
        if (!_isChoosing) return false;
        Choose(false);
        return true;
    }

    private void Choose(bool isOpen)
    {
        (_isChoosing, _laid, _first) = (isOpen, null, 0);
        Show(_view!);
    }

    private void LaySpoils(StoresView stores, float high)
    {
        Put(new Words(_kit, Line.Of("fort-page/inside/spoils"), TextSize.Heading, Weight.Heavy) { IsSign = true }, new(0, 0, Size.X, 46));
        Seq<SpoilView> all = stores.Gold.Gone > Amount.Zero ? [stores.Gold, .. stores.Spoils] : stores.Spoils;
        if (all.Count == 0) Put(new Words(_kit, Line.Of("fort-page/inside/nothing-spoils"), TextSize.Strong), new(0, 50, Size.X, 40));
        int inARow = all.Count <= InARow * (int)((high - 50) / Cell) ? InARow : InARow + 2, rows = (int)((high - 50) / Cell);
        float wide = Size.X / inARow;
        // The list begins with what loses most; what has no room loses next to nothing.
        foreach ((int at, SpoilView one) in all.Take(inARow * rows).Index())
        {
            Rect2 where = new(at % inARow * wide, 50 + at / inARow * Cell, wide, Cell);
            Control sign = one.Good is { } good ? new SmallGood(_kit, good, () => _playing.ShowsGood(good.Key)) : new Icon(_kit, "company-numbers/gold", Line.Of("fort-page/bar/gold"));
            Put(sign, new(where.Position + new Vector2(3, 3), new(40, 40)));
            Put(new Words(Numbers.Change(-one.Gone), TextSize.Plain, Weight.Heavy) { Ink = Colours.Bad, GivesWay = true }, new(where.Position + new Vector2(50, 0), new(wide - 54, 28)));
            Put(new Words(Numbers.PartOf(one.Rate), TextSize.Small, Weight.Bold) { Ink = Colours.Faint, GivesWay = true }, new(where.Position + new Vector2(50, 25), new(wide - 54, 22)));
        }
    }

    private void LayBench(BenchView bench, float top)
    {
        Put(new ColorRect { Color = Colours.Faint with { A = .5f } }, new(0, top, Size.X, 2));
        Put(new Words(_kit, Line.Of("fort-page/inside/bench"), TextSize.Heading, Weight.Heavy) { GivesWay = true }, new(0, top + 8, Size.X, 44));
        float y = top + 62, x = 20;
        for (int place = 0; place < 2; place++)
        {
            Rect2 where = new(new(x, y), RelicPiece.Whole);
            if (place < bench.On.Count)
            {
                RelicCardView on = bench.On[place];
                On(new RelicPiece(_kit, on, () => _playing.Does(on.Does!)), where);
            }
            else On(new EmptyBench(_kit, () => Choose(true)), where);
            x += RelicPiece.Whole.X + 20;
        }
        Put(new PointsOn(), new(x, y + RelicPiece.Whole.Y / 2 - Arrow / 2, 70, Arrow));
        x += 90;
        if (bench.Comes is not { } comes) return;
        Put(new StarRow(comes.Star), new(x, y + 20, Size.X - x, 34));
        Put(new Words(_kit, Line.Of("fort-page/inside/comes-out", ("from", comes.From), ("to", comes.To)), TextSize.Plain, Weight.Bold) { Wraps = true }, new(x, y + 62, Size.X - x, 84));
        y += RelicPiece.Whole.Y + 12;
        Put(new Words(_kit, Line.Of("fort-page/inside/may-have"), TextSize.Small, Weight.Bold) { Ink = Colours.Faint }, new(20, y, Size.X - 20, 26));
        const int EffectsInARow = 2;
        foreach ((int at, EffectView effect) in comes.Effects.Index())
        {
            Vector2 where = new(20 + at % EffectsInARow * (Size.X - 20) / EffectsInARow, y + 28 + at / EffectsInARow * 30);
            Put(new StarRow(effect.Star), new(where, new(96, 22)));
            Put(new Words(_kit, effect.Name, TextSize.Small, Weight.Bold) { GivesWay = true }, new(where + new Vector2(100, -2), new((Size.X - 20) / EffectsInARow - 104, 26)));
        }

        void On(Control place, Rect2 where)
        {
            Put(place, where);
            _bench.Add(place);
        }
    }

    private void LayChoice(BenchView bench)
    {
        Put(new SignButton(_kit, "arrow", Line.Of("kit/back"), () => Choose(false), 44), new(0, 4, 44, 44));
        Put(new Words(_kit, Line.Of("fort-page/inside/which-relic"), TextSize.Heading, Weight.Heavy), new(56, 2, Size.X - 200, 48));
        RelicGrid.Lay(_kit, this, bench.Loose, new(0, 62, Size.X, Size.Y - ButtonHigh - 74), _first, first => { (_first, _laid) = (first, null); Show(_view!); }, relic => { if (relic.Does is { } does) _playing.Does(does); });
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        if (part is ColorRect) part.MouseFilter = MouseFilterEnum.Ignore;
        AddChild(part);
        Lie(part, where);
    }

    /// <summary>A place on the bench where nothing lies.</summary>
    private sealed partial class EmptyBench : Pressable
    {
        public EmptyBench(KitTools kit, Action does) : base(kit, does)
        {
            Tip = new(Line.Of("fort-page/inside/put-relic"));
            AddChild(new PlusSign { Position = RelicPiece.Whole / 2 - new Vector2(28, 28), Size = new(56, 56), MouseFilter = MouseFilterEnum.Ignore });
        }

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            DrawRect(box.Grow(-2), State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card with { A = .6f });
            Dashed.Draw(this, box.Grow(-3), Colours.Focus);
            DrawFocus(box.Grow(-5));
        }
    }

    /// <summary>From the two to the one.</summary>
    private sealed partial class PointsOn : Control
    {
        public override void _Draw()
        {
            Drawn.Of("then").Stamp(this, new(Vector2.Zero, Size), Colours.Faint);
        }
    }
}
