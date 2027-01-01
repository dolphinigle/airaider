using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>A good of a need in its five looks: its switch at the upper left, what it gives at the right, the good, its name, and how many get it. What is for sale is bought by pressing it.</summary>
internal sealed partial class NeedPlate : Pressable
{
    private const float NameHigh = 38, Head = 34, PriceHigh = 27;
    private readonly NeedPlateView _plate;

    public NeedPlate(KitTools kit, NeedPlateView plate, NeedPageView need, Vector2 size, Action asks, Action<Command> does) : base(kit, () => { if (plate.State == PlateState.ForSale) does(plate.Does!); else asks(); })
    {
        (_plate, CustomMinimumSize, Size) = (plate, Vector2.Zero, size);
        bool isOwned = plate.State is PlateState.On or PlateState.Off or PlateState.Out;
        Tip = new(plate.Name, isOwned ? Line.Of("fort-page/inside/who-gets-it") : null);
        if (plate.State == PlateState.Locked) WhyNot = plate.WhyNot is { } why ? [why] : [Line.Of("fort/needs-tier", ("tier", Amount.Of(plate.Tier)))];
        if (plate is { State: PlateState.ForSale, Does: null }) WhyNot = [plate.Price.Any(price => price.IsShort) ? Lacks.Of(plate.Price) : plate.WhyNot!];

        float middle = size.Y - NameHigh - (isOwned ? Head + 4 : 6), icon = Math.Min(size.X - 24, plate.State == PlateState.ForSale ? Math.Min(middle * .55f, middle - plate.Price.Count * PriceHigh) : middle);
        string key = plate.Good is { } good ? "goods/" + good.Key : UpgradeSigns.Comforts(plate.Tier);
        Put(new Icon(kit, key, null) { IsGrey = plate.State is PlateState.Off or PlateState.Locked }, new((size.X - icon) / 2, isOwned ? Head : 6, icon, icon));
        Put(new Words(kit, plate.Name, TextSize.Small, Weight.Bold) { Align = HorizontalAlignment.Center, GivesWay = true, Ink = plate.State is PlateState.Off or PlateState.Locked ? Colours.Faint : Colours.Ink }, new(6, size.Y - NameHigh - 3, size.X - 12, NameHigh));
        switch (plate.State)
        {
            case PlateState.ForSale:
                VBoxContainer price = Build.Prices.Column(kit, plate.Price, 24, TextSize.Small);
                (price.Position, price.Size) = (new(4, icon + 6), new(size.X - 8, size.Y - NameHigh - icon - 8));
                AddChild(price);
                break;
            case PlateState.Locked: Put(new Icon(kit, "states-of-things-and-buildings/locked", null), new(size.X - 38, 6, 32, 32)); break;
            default:
                if (!plate.IsOwn) AddChild(new Kit.Pieces.Switch(kit, plate.State != PlateState.Off, _ => { if (plate.Does is { } turns) does(turns); }) { Position = new(6, 6), Scale = new(.72f, .72f), WhyNot = plate.Does is null && plate.WhyNot is { } no ? [no] : [] });
                if (plate.State == PlateState.Out) Put(new Icon(kit, "states-of-things-and-buildings/out-of-stock", Line.Of("fort-page/inside/toggle-out")), new(size.X - 38, 4, 32, 32));
                else Put(new Words(Numbers.Change(plate.Gives), TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Right, Ink = plate.State == PlateState.On ? Colours.Good : Colours.Faint }, new(size.X - 74, 4, 66, 30));
                // So many of all: only where it isn't everybody.
                if (plate.State != PlateState.Off && plate.Getting < need.People)
                    Put(new Words(kit, Line.Of("fort-page/inside/of", ("has", Amount.Of(plate.Getting)), ("of", Amount.Of(need.People))), TextSize.Small, Weight.Heavy) { Align = HorizontalAlignment.Right, Ink = Colours.Bad }, new(size.X - 96, size.Y - NameHigh - 26, 90, 24));
                break;
        }
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        bool isUnder = State is PressState.Under or PressState.Pressed;
        (Color ground, Color rim) = _plate.State switch
        {
            PlateState.On => (Colours.Card, Colours.Good),
            PlateState.Out => (Colours.Card, Colours.Bad),
            PlateState.Off => (Colours.Sunk with { A = .6f }, Colours.Faint),
            PlateState.ForSale => (Colours.Card with { A = .7f }, Colours.Ink),
            _ => (Colors.Transparent, Colours.Faint with { A = .6f }),
        };
        DrawRect(box.Grow(-1), isUnder ? Colours.PickedCard : ground);
        if (_plate.State is PlateState.On or PlateState.Off) DrawRect(box.Grow(-1.5f), rim, false, 3);
        else Dashed.Draw(this, box.Grow(-2), rim, 2.5f);
        DrawFocus(box.Grow(-5));
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        (part.Position, part.Size) = (where.Position, where.Size);
        if (part is not Icon { Says: not null }) part.MouseFilter = MouseFilterEnum.Ignore;
        AddChild(part);
    }
}
