using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>
/// The page Upgrades of any building, as it is painted (point 4382): each tier's row begins with the picture of the building at that tier, and the next one is large below them. What comes after
/// that isn't shown yet. All of it is as large as there is room for.
/// </summary>
internal sealed partial class UpgradesSheet : InsideSheet
{
    private const float Gap = 8, RowGap = 16, Beside = 16, PictureShare = 1.7f, NextShare = 3.7f, LeastNext = 210, InNext = .76f, NameHigh = 30;
    private static readonly float[] Sides = [88, 80, 72, 64, 56, 50];

    private readonly KitTools _kit;
    private readonly Action<UpgradeView?> _opens;
    private readonly Action<UpgradeView> _buys;
    private readonly List<UpgradeTile> _tiles = [];
    private InsideView? _view;
    private UpgradesView? _laid;
    private UpgradeView? _picked;

    /// <param name="opens">Its sheet comes up.</param>
    /// <param name="buys">The next tier, whose button stands here.</param>
    public UpgradesSheet(KitTools kit, Action<UpgradeView?> opens, Action<UpgradeView> buys)
    {
        (_kit, _opens, _buys, MouseFilter) = (kit, opens, buys, MouseFilterEnum.Ignore);
        Resized += () => { if (_view is { } view) { _laid = null; Show(view); } };
    }

    internal IReadOnlyList<UpgradeTile> Tiles => _tiles;

    public override void Show(InsideView view)
    {
        _view = view;
        if (Size.X <= 0 || _laid == view.Upgrades) return;
        _laid = view.Upgrades;
        foreach (Node old in GetChildren()) old.QueueFree();
        _tiles.Clear();
        _kit.Turns.Forget(this);
        Rows(Sides.FirstOrDefault(side => Rows(side, isLaid: false) <= Size.Y, Sides[^1]), isLaid: true);
    }

    /// <summary>Whose sheet is open. None: nobody's.</summary>
    public void Pick(UpgradeView? upgrade)
    {
        _picked = upgrade;
        foreach (UpgradeTile tile in _tiles) tile.IsPicked = IsPicked(tile.Upgrade);
    }

    /// <summary>Buys it, or asks whether what is missing should be bought with it.</summary>
    public static void Buy(KitTools kit, OpenThings open, UpgradeView upgrade, Action<Command> does)
    {
        if (upgrade.Does is { } buys) does(buys);
        else if (upgrade.BuysMissing is { } missing)
            Dialog.Ask(kit, open, new(Line.Of("fort-page/inside/buy-missing"), Line.Of("fort-page/inside/missing-says", ("upgrade", upgrade.Name), ("gold", missing.Gold)), Line.Of("fort-page/inside/buy-all")) { Stays = Line.Of("fort-page/build/not-now"), Mood = Mood.Everyday }, () => does(missing.Does));
    }

    private bool IsPicked(UpgradeView one) => _picked is { } picked && (one.Sort, one.Kind, one.Name) == (picked.Sort, picked.Kind, picked.Name);

    /// <returns>How high it all is.</returns>
    private float Rows(float side, bool isLaid)
    {
        float y = 0, picture = MathF.Round(side * PictureShare);
        foreach (TierView tier in _laid!.Tiers)
        {
            // A place for one more worker is bought beside the workers (point 4380).
            Seq<UpgradeView> upgrades = tier.Upgrades.Where(upgrade => upgrade.Sort != UpgradeSort.Seat).ToSeq();
            if (tier.Raise is { } raise)
            {
                y += Next(tier, raise, upgrades, side, y, isLaid) + RowGap;
                continue;
            }
            if (!tier.IsReached) continue;
            float left = picture + Beside, tiles = Flow(upgrades, side, left, y, isLaid: false), high = Math.Max(picture, tiles);
            if (isLaid)
            {
                (string key, float top, int of) = (PictureAt(tier.Tier), y, tier.Tier);
                _kit.Turns.Take(this, () =>
                {
                    Put(new PictureBox(_kit, key), new(0, top + (high - picture) / 2, picture, picture));
                    Put(new TierBanner(of, 36), new(0, top + (high - picture) / 2, 36, 52));
                });
                Flow(upgrades, side, left, y + (high - tiles) / 2, isLaid: true);
                Put(new ColorRect { Color = Colours.Faint with { A = .4f } }, new(0, y + high + RowGap / 2 - 1, Size.X, 1.5f));
            }
            y += high + RowGap;
        }
        if (_laid.GoldLevel is not { } level) return y - RowGap;
        if (isLaid) Put(new Words(_kit, level.Name, TextSize.Plain, Weight.Heavy) { GivesWay = true }, new(0, y, Size.X, NameHigh));
        return y + NameHigh + Flow([level], side, 0, y + NameHigh, isLaid);
    }

    /// <summary>The next tier: how the building looks then, what it is called, what it costs, and what could be bought in it.</summary>
    private float Next(TierView tier, UpgradeView raise, Seq<UpgradeView> upgrades, float side, float top, bool isLaid)
    {
        float picture = MathF.Max(LeastNext, MathF.Round(side * NextShare)), left = picture + Beside, wide = Size.X - left, y = top + 6;
        Seq<PriceView> gold = raise.Price.Where(price => price.What == Holdings.Gold).ToSeq(), goods = raise.Price.Where(price => price.What != Holdings.Gold).ToSeq();
        Words name = new(_kit, tier.Name, TextSize.Heading, Weight.Heavy) { IsSign = true, Wraps = true };
        float nameHigh = name.HighAt(wide);
        if (!isLaid) name.Free();
        else
        {
            string key = PictureAt(tier.Tier);
            float nameTop = y, pictureTop = top;
            _kit.Turns.Take(this, () =>
            {
                Put(new PictureBox(_kit, key), new(0, pictureTop, picture, picture));
                Put(new TierBanner(tier.Tier, 48), new(0, pictureTop, 48, 68));
                Put(name, new(left, nameTop, wide, nameHigh));
            });
        }
        y += nameHigh + 8;
        if (isLaid)
        {
            WordButton does = new(_kit, Line.Of("fort-page/inside/improve"), () => _buys(raise), Deed.Main, icon: "buttons/build-here", price: gold is [var costs, ..] ? (Signs.Numbers + "gold", costs.HowMuch) : null);
            if (raise.Does is null && raise.BuysMissing is null) does.WhyNot = raise.State == UpgradeState.Short ? [Lacks.Of(raise.Price)] : raise.WhyNot is { } why ? [why] : [];
            Put(does, new(left, y, wide, (float)ButtonSize.Usual));
        }
        y += (float)ButtonSize.Usual + 8;
        if (goods.Count > 0)
        {
            if (isLaid) Put(Build.Prices.Large(_kit, goods, isOnPaper: true), new(left, y, wide, 50));
            y += 58;
        }
        if (tier.Brings is { } brings) Says(brings, Colours.High);
        if (raise is { Does: null, WhyNot: { } reason, State: not UpgradeState.Short }) Says(reason, Colours.Bad);
        return Math.Max(picture, y - top + Flow(upgrades, MathF.Round(side * InNext), left, y, isLaid));

        void Says(Line line, Color ink)
        {
            Words says = new(_kit, line, TextSize.Small, Weight.Bold) { Ink = ink, Wraps = true };
            float high = says.HighAt(wide);
            if (isLaid) Put(says, new(left, y, wide, high)); else says.Free();
            y += high + 8;
        }
    }

    private string PictureAt(int tier)
    {
        string picture = $"fort/increase-tier/{_view!.Building}-t{tier}";
        return _kit.Pictures.Has(picture) ? picture : "icons/" + Signs.Of(_view.Building);
    }

    /// <summary>One after the other, and on a new line where the place ends.</summary>
    private float Flow(Seq<UpgradeView> upgrades, float side, float left, float top, bool isLaid)
    {
        float x = left, y = 0, high = 0;
        foreach (UpgradeView upgrade in upgrades)
        {
            Vector2 size = UpgradeTile.SizeOf(upgrade, side);
            if (x + size.X > Size.X && x > left) (x, y, high) = (left, y + high + Gap, 0);
            if (isLaid)
            {
                (Rect2 where, Key<BuildingKind> building) = (new(new Vector2(x, top + y), size), _view!.Building);
                _kit.Turns.Take(this, () =>
                {
                    UpgradeTile tile = new(_kit, upgrade, building, side, _opens) { IsPicked = IsPicked(upgrade) };
                    _tiles.Add(tile);
                    Put(tile, where);
                });
            }
            (x, high) = (x + size.X + Gap, Math.Max(high, size.Y));
        }
        return y + high;
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        if (part is ColorRect or PictureBox) part.MouseFilter = MouseFilterEnum.Ignore;
        AddChild(part);
        Lie(part, where);
    }
}
