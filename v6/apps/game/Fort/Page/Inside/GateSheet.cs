using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The Gate (picture screens/building-15-gate): its six tiers one below the other, each with the Prestige it gives by standing there; the next one has its price.</summary>
internal sealed partial class GateSheet : InsideSheet
{
    private const float SumHigh = 76, Picture = 200, Edge = 10, BuyWide = 250, TickSide = 44, Gem = 46;
    private readonly KitTools _kit;
    private readonly Action<UpgradeView> _buys;
    private readonly Action<Goes> _goes;
    private InsideView? _view;

    /// <param name="buys">The next tier.</param>
    public GateSheet(KitTools kit, Action<UpgradeView> buys, Action<Goes> goes)
    {
        (_kit, _buys, _goes, MouseFilter) = (kit, buys, goes, MouseFilterEnum.Ignore);
        Resized += () => { if (_view is { } view) Lay(view); };
    }

    public override void Show(InsideView view)
    {
        if (_view == view) return;
        _view = view;
        Lay(view);
    }

    private void Lay(InsideView view)
    {
        if (Size.X <= 0 || view.Gate is not { } tiers) return;
        foreach (Node old in GetChildren()) old.QueueFree();
        Put(this, new Icon(_kit, Signs.Numbers + "prestige", Line.Of("prestige/held")), new(0, 4, 54, 54));
        Put(this, new Words(Numbers.Change(tiers.First(tier => tier.IsNow).Prestige ?? Amount.Zero), TextSize.Key, Weight.Heavy), new(66, 0, 200, 62));
        if (view.ChangesNameAndFlag)
        {
            WordButton renames = new(_kit, Line.Of("fort-page/inside/name-and-flag"), () => _goes(Goes.NameAndFlag), size: ButtonSize.Small);
            float wide = renames.GetCombinedMinimumSize().X;
            Put(this, renames, new(Size.X - wide, 8, wide, (float)ButtonSize.Small));
        }
        float high = (Size.Y - SumHigh) / tiers.Count;
        foreach ((int at, GateTierView tier) in tiers.Index())
        {
            TierBox row = new(tier.IsNow, isLast: at == tiers.Count - 1);
            Put(this, row, new(0, SumHigh + at * high, Size.X, high));
            Fill(row, view, tier, high);
        }
    }

    private void Fill(Control row, InsideView view, GateTierView gate, float high)
    {
        TierView tier = gate.Tier;
        bool isFar = !tier.IsReached && tier.Raise is null;
        float tall = high - 2 * Edge, left = Edge + Picture + 20, wide = Size.X - left - (tier.Raise is null ? TickSide + 2 * Edge : BuyWide + 2 * Edge);
        string key = $"fort/increase-tier/{view.Building}-t{tier.Tier}";
        Put(row, new PictureBox(_kit, _kit.Pictures.Has(key) ? key : "icons/" + Signs.Of(view.Building)) { Material = isFar ? Colours.Locked : null, Modulate = isFar ? new(1, 1, 1, .7f) : Colors.White }, new(Edge, Edge, Picture, tall));
        Put(row, new TierBanner(tier.Tier, 36), new(Edge, Edge, 36, 56));
        float half = gate.Prestige is null ? high : high / 2;
        Put(row, new Words(_kit, tier.Name, TextSize.Strong, Weight.Heavy) { GivesWay = true, Ink = isFar ? Colours.Low : Colours.Ink }, new(left, gate.Prestige is null ? 0 : 6, wide, half));
        if (gate.Prestige is { } gives)
        {
            Put(row, new Icon(_kit, Signs.Numbers + "prestige", null), new(left, half, Gem, Gem));
            Put(row, new Words(Numbers.Change(gives), TextSize.Heading, Weight.Heavy) { Ink = isFar ? Colours.Low : Colours.Ink }, new(left + Gem + 8, half, 130, Gem));
        }
        if (tier.IsReached) Put(row, new Reached(), new(Size.X - TickSide - 2 * Edge, (high - TickSide) / 2, TickSide, TickSide));
        if (tier.Raise is { } raise) LayPrice(row, raise, new(Size.X - BuyWide - Edge, Edge, BuyWide, tall));
    }

    private void LayPrice(Control row, UpgradeView raise, Rect2 place)
    {
        // Until its step of the Prestige ladder is reached there is nothing to pay.
        if (raise is { State: UpgradeState.Waits, WhyNot: { } waits })
        {
            Put(row, new Words(_kit, waits, TextSize.Strong, Weight.Bold) { Wraps = true, Align = HorizontalAlignment.Center, Ink = Colours.Faint }, place);
            return;
        }
        Seq<PriceView> gold = raise.Price.Where(price => price.What == Holdings.Gold).ToSeq(), goods = raise.Price.Where(price => price.What != Holdings.Gold).ToSeq();
        WordButton does = new(_kit, Line.Of("fort-page/inside/improve"), () => _buys(raise), Deed.Main, icon: "buttons/build-here", price: gold is [var costs, ..] ? (Signs.Numbers + "gold", costs.HowMuch) : null);
        if (raise.Does is null && raise.BuysMissing is null) does.WhyNot = raise.State == UpgradeState.Short ? [Lacks.Of(raise.Price)] : raise.WhyNot is { } why ? [why] : [];
        Put(row, does, new(place.Position.X, place.Position.Y, place.Size.X, (float)ButtonSize.Usual));
        if (goods.Count > 0) Put(row, Build.Prices.Large(_kit, goods, isOnPaper: true), new(place.Position.X, place.Position.Y + (float)ButtonSize.Usual + 4, place.Size.X, 50));
    }

    private static void Put(Control into, Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        into.AddChild(part);
        Lie(part, where);
    }

    /// <summary>The one that stands lies on a card, and a line parts them.</summary>
    private sealed partial class TierBox : Control
    {
        private readonly bool _isNow, _isLast;

        public TierBox(bool isNow, bool isLast) => (_isNow, _isLast, MouseFilter) = (isNow, isLast, MouseFilterEnum.Ignore);

        public override void _Draw()
        {
            if (_isNow)
            {
                DrawStyleBox(Sheet.LookOf(SheetKind.Card), new(Vector2.Zero, Size));
                DrawRect(new Rect2(Vector2.Zero, Size).Grow(-1), Colours.Gilt, false, 3);
            }
            else if (!_isLast) DrawLine(new(0, Size.Y), Size, Colours.Low with { A = .35f }, 1.5f);
        }
    }

    private sealed partial class Reached : Control
    {
        public Reached() => MouseFilter = MouseFilterEnum.Ignore;
        public override void _Draw() => Drawn.Of("tick").Stamp(this, new(Vector2.Zero, Size), Colours.Good);
    }
}
