using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The page Upgrades of any building: a row a tier with what can be bought in it, the next tier large with its picture. The tiles are as large as all of it has room for.</summary>
internal sealed partial class UpgradesSheet : InsideSheet
{
    private const float HeadWide = 54, Gap = 8, RowGap = 12, NextHigh = 268, PictureWide = 262, NameHigh = 30, LeastSide = 50;
    private static readonly float[] Sides = [88, 78, 70, 62, 56, LeastSide];

    private readonly KitTools _kit;
    private readonly OpenThings _open;
    private readonly Action<Command> _does;
    private InsideView? _view;
    private UpgradesView? _laid;

    public UpgradesSheet(KitTools kit, OpenThings open, Playing playing)
    {
        (_kit, _open, _does, MouseFilter) = (kit, open, does => playing.Does(does), MouseFilterEnum.Ignore);
        Resized += () => { if (_view is { } view) { _laid = null; Show(view); } };
    }

    public override void Show(InsideView view)
    {
        _view = view;
        if (Size.X <= 0 || _laid == view.Upgrades) return;
        _laid = view.Upgrades;
        foreach (Node old in GetChildren()) old.QueueFree();
        _kit.Turns.Forget(this);
        float side = Sides.FirstOrDefault(side => Rows(side, isLaid: false) <= Size.Y, LeastSide);
        Rows(side, isLaid: true);
    }

    /// <returns>How high it all is.</returns>
    private float Rows(float side, bool isLaid)
    {
        float y = 0;
        foreach (TierView tier in _laid!.Tiers)
        {
            if (tier.Raise is { } raise)
            {
                float from = y;
                if (isLaid) _kit.Turns.Take(this, () => LayNext(tier, raise, from));
                y += NextHigh + Gap;
            }
            else
            {
                if (tier.Upgrades.Count == 0 && !tier.IsReached) continue;
                if (isLaid) Put(new Words(_kit, tier.Name, TextSize.Plain, Weight.Heavy) { Ink = tier.IsReached ? Colours.Ink : Colours.Faint, GivesWay = true }, new(HeadWide, y, Size.X - HeadWide, NameHigh));
                if (isLaid) Put(new TierBanner(tier.Tier, 36), new(4, y, 36, 56));
                y += NameHigh;
            }
            y += Math.Max(Flow(tier.Upgrades, side, y, isLaid), tier.Raise is null ? 56 - NameHigh : 0) + RowGap;
        }
        if (_laid.GoldLevel is not { } level) return y - RowGap;
        if (isLaid)
        {
            Put(new ColorRect { Color = Colours.Faint with { A = .5f } }, new(0, y - RowGap / 2, Size.X, 2));
            Put(new Words(_kit, level.Name, TextSize.Plain, Weight.Heavy) { GivesWay = true }, new(HeadWide, y, Size.X - HeadWide, NameHigh));
        }
        return y + NameHigh + Flow([level], side, y + NameHigh, isLaid);
    }

    /// <summary>One after the other, and on a new line where the place ends.</summary>
    private float Flow(Seq<UpgradeView> upgrades, float side, float top, bool isLaid)
    {
        float x = HeadWide, y = 0, high = 0;
        foreach (UpgradeView upgrade in upgrades)
        {
            Vector2 size = UpgradeTile.SizeOf(upgrade, side);
            if (x + size.X > Size.X) (x, y, high) = (HeadWide, y + high + Gap, 0);
            if (isLaid)
            {
                (Rect2 where, Key<BuildingKind> building) = (new(new Vector2(x, top + y), size), _view!.Building);
                _kit.Turns.Take(this, () => Put(new UpgradeTile(_kit, upgrade, building, side, Buy, _does), where));
            }
            (x, high) = (x + size.X + Gap, Math.Max(high, size.Y));
        }
        return y + high;
    }

    private void LayNext(TierView tier, UpgradeView raise, float top)
    {
        string picture = $"fort/increase-tier/{_view!.Building}-t{tier.Tier}";
        NextTier next = new(_kit, tier, raise, _kit.Pictures.Has(picture) ? picture : "icons/" + Signs.Of(_view.Building), new(Size.X, NextHigh), PictureWide, Buy);
        Put(next, new(0, top, Size.X, NextHigh));
    }

    private void Buy(UpgradeView upgrade)
    {
        if (upgrade.Does is { } buys) _does(buys);
        else if (upgrade.BuysMissing is { } missing)
            Dialog.Ask(_kit, _open, new(Line.Of("fort-page/inside/buy-missing"), Line.Of("fort-page/inside/missing-says", ("upgrade", upgrade.Name), ("gold", missing.Gold)), Line.Of("fort-page/inside/buy-all")) { Stays = Line.Of("fort-page/build/not-now"), Mood = Mood.Everyday }, () => _does(missing.Does));
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        if (part is ColorRect) part.MouseFilter = MouseFilterEnum.Ignore;
        AddChild(part);
        Lie(part, where);
    }

    /// <summary>The next tier: how the building looks then, what it is called, and what it costs.</summary>
    private sealed partial class NextTier : Control
    {
        public NextTier(KitTools kit, TierView tier, UpgradeView raise, string picture, Vector2 size, float pictureWide, Action<UpgradeView> buys)
        {
            MouseFilter = MouseFilterEnum.Ignore;
            PictureBox looks = new(kit, picture) { Position = new(4, 4), Size = new(pictureWide, size.Y - 8) };
            AddChild(looks);
            AddChild(new TierBanner(tier.Tier, 44) { Position = new(8, 0) });
            VBoxContainer rows = new() { Position = new(pictureWide + 20, 14), Size = new(size.X - pictureWide - 30, size.Y - 24) };
            rows.AddThemeConstantOverride("separation", 10);
            AddChild(rows);
            rows.AddChild(new Words(kit, tier.Name, TextSize.Heading, Weight.Heavy) { Wraps = true });
            if (raise.Price.Count > 0) rows.AddChild(Build.Prices.Large(kit, raise.Price, isOnPaper: true));
            WordButton does = new(kit, Line.Of("fort-page/inside/improve"), () => buys(raise), Deed.Main, icon: "buttons/build-here");
            if (raise.Does is null && raise.BuysMissing is null) does.WhyNot = raise.State == UpgradeState.Short ? [Lacks.Of(raise.Price)] : raise.WhyNot is { } why ? [why] : [];
            rows.AddChild(does);
            if (raise is { Does: null, WhyNot: { } reason, State: not UpgradeState.Short }) rows.AddChild(new Words(kit, reason, TextSize.Small, Weight.Bold) { Ink = Colours.Bad, Wraps = true });
        }

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            DrawRect(box.Grow(-1), Colours.Card with { A = .7f });
            DrawRect(box.Grow(-1.5f), Colours.Ink, false, 2.5f);
        }
    }
}
