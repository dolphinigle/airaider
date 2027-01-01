using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>An upgrade as a small tile: bought with a tick, for sale with its price, or still to come in dashes. Its name stands under the pointer.</summary>
internal sealed partial class UpgradeTile : Pressable
{
    private const float PriceHigh = 28;
    private readonly UpgradeView _upgrade;
    private readonly float _side;

    public UpgradeTile(KitTools kit, UpgradeView upgrade, Key<BuildingKind> building, float side, Action<UpgradeView> buys, Action<Command> undoes) : base(kit, () => buys(upgrade))
    {
        (_upgrade, _side) = (upgrade, side);
        CustomMinimumSize = Size = SizeOf(upgrade, side);
        Tip = new(upgrade.Name, upgrade.State == UpgradeState.Bought ? Line.Of("fort-page/inside/bought") : null)
        {
            Rows = upgrade.Price.Where(price => price.IsShort).Select(price => new TipRow(Line.Of("fort-page/inside/has-of", ("good", price.Name), ("has", price.Has), ("needed", price.HowMuch)))).ToSeq(),
        };
        if (upgrade.State == UpgradeState.Bought) (FocusMode, MouseDefaultCursorShape) = (FocusModeEnum.None, CursorShape.Arrow);
        else if (upgrade.Does is null && upgrade.BuysMissing is null && upgrade.WhyNot is { } why) WhyNot = [why];

        // Where some of several are bought, how many stands under the icon.
        bool isCounted = upgrade.Of > 1;
        float icon = side - (isCounted ? 32 : 18);
        bool isPale = upgrade.State is UpgradeState.Later or UpgradeState.Waits;
        AddChild(new Icon(kit, UpgradeSigns.Of(upgrade, building), null) { CustomMinimumSize = Vector2.Zero, Position = new((Size.X - icon) / 2, isCounted ? 4 : 8), Size = new(icon, icon), IsGrey = isPale });
        if (isCounted) AddChild(new Words(kit, Line.Of("fort-page/inside/of", ("has", Amount.Of(upgrade.Has)), ("of", Amount.Of(upgrade.Of!.Value))), TextSize.Small, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new(3, side - 27), Size = new(Size.X - 6, 24) });
        if (IsForSale(upgrade))
        {
            VBoxContainer price = Build.Prices.Column(kit, upgrade.Price, PriceHigh - 3, TextSize.Small);
            (price.Position, price.Size) = (new(2, side + 2), new(Size.X - 4, Size.Y - side - 6));
            AddChild(price);
        }
        if (upgrade.Undo is { } undo) AddChild(new SignButton(kit, "arrow", Line.Of("fort-page/inside/undo"), () => undoes(undo), 34) { Position = new(-6, Size.Y - 30), Size = new(34, 34) });
    }

    public static bool IsForSale(UpgradeView upgrade) => upgrade.State is UpgradeState.CanBuy or UpgradeState.Short;
    public static Vector2 SizeOf(UpgradeView upgrade, float side) => IsForSale(upgrade) ? new(side + 12, side + 8 + upgrade.Price.Count * PriceHigh) : new(side, side + 6);

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        bool isUnder = State is PressState.Under or PressState.Pressed;
        switch (_upgrade.State)
        {
            case UpgradeState.Bought:
                DrawRect(box.Grow(-1), Colours.Card with { A = .75f });
                DrawRect(box.Grow(-1), Colours.Faint with { A = .6f }, false, 2);
                DrawCircle(new(Size.X - 12, 12), 13, Colours.Card, antialiased: true);
                Drawn.Of("tick").Stamp(this, new(Size.X - 23, 1, 22, 22), Colours.Good);
                break;
            case UpgradeState.CanBuy or UpgradeState.Short:
                DrawRect(box.Grow(-1), isUnder ? Colours.PickedCard : Colours.Card);
                DrawRect(box.Grow(-1.5f), _upgrade.State == UpgradeState.CanBuy ? Colours.Good : Colours.Faint, false, 3);
                DrawRect(new(8, _side, Size.X - 16, 1.5f), Colours.Faint with { A = .5f });
                break;
            default: Dashed.Draw(this, box.Grow(-2), Colours.Faint with { A = .8f }, 2); break;
        }
        DrawFocus(box.Grow(-4));
    }
}
