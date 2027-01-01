using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People.Spirits;

/// <summary>A good of a need, small: what it gives, or why it gives nothing. Pressed, it shows who gets it; what isn't there yet leads to its building.</summary>
internal sealed partial class MoodPlate : Pressable
{
    private readonly NeedPlateView _plate;
    private readonly bool _isPart;

    public MoodPlate(KitTools kit, NeedPlateView plate, int people, Vector2 size, Action does) : base(kit, does)
    {
        (_plate, CustomMinimumSize, Size) = (plate, Vector2.Zero, size);
        bool isGrey = plate.State is PlateState.Off or PlateState.Locked or PlateState.ForSale or PlateState.Out;
        _isPart = plate.State == PlateState.On && plate.Getting < people;
        Tip = new(plate.Name, plate.State switch
        {
            PlateState.On => Line.Of("fort-page/inside/of", ("has", Amount.Of(plate.Getting)), ("of", Amount.Of(people))),
            PlateState.Out => Line.Of("fort-page/inside/toggle-out"),
            PlateState.Off => Line.Of("spirits/off"),
            PlateState.ForSale => Line.Of("spirits/for-sale"),
            _ => plate.WhyNot ?? Line.Of("fort/needs-tier", ("tier", Amount.Of(plate.Tier))),
        });
        float icon = Math.Min(size.X - 16, size.Y - 16);
        Put(new Icon(kit, plate.Good is { } good ? "goods/" + good.Key : UpgradeSigns.Comforts(plate.Tier), null) { IsGrey = isGrey, Modulate = new(1, 1, 1, isGrey ? .6f : 1) }, new((size.X - icon) / 2, 5, icon, icon));
        float sign = Math.Min(30, size.Y * .36f);
        string? state = plate.State switch { PlateState.Off => "switched-off", PlateState.Locked or PlateState.ForSale => "locked", PlateState.Out => "out-of-stock", _ => null };
        if (state is not null) Put(new Icon(kit, "states-of-things-and-buildings/" + state, null), new(size.X - sign - 4, size.Y - sign - 4, sign, sign));
    }

    public override void _Ready()
    {
        if (_plate.State != PlateState.On) return;
        Printing over = new();
        AddChild(over);
        // A light edge round the number keeps it readable over the good.
        over.Frame(new(Size.X - 42, Size.Y - 29, 38, 25), Colours.Card with { A = .85f }, Colors.Transparent, 0, 6);
        over.Text(Numbers.Change(_plate.Gives), new(Size.X - 42, Size.Y - 29, 36, 25), 21, _isPart ? Colours.Bad : Colours.High, align: HorizontalAlignment.Right);
        if (_isPart) over.Text($"{_plate.Getting}", new(6, 3, Size.X - 12, 22), 17, Colours.Ink);
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        Color ground = State is PressState.Under or PressState.Pressed ? Colours.PickedCard : _plate.State == PlateState.On ? Colours.Card : Colours.Card with { A = .4f };
        switch (_plate.State)
        {
            case PlateState.On: Framed.Card(this, box, ground, _isPart ? Colours.Focus : Colours.Good); break;
            case PlateState.Off: Framed.Card(this, box, ground, Colours.Faint); break;
            case PlateState.Out: Framed.Stitched(this, box, Colours.Bad.Lerp(Colours.Card, .75f), Colours.Bad); break;
            default: Framed.Stitched(this, box, ground, Colours.Faint with { A = .7f }); break;
        }
        DrawFocus(box.Grow(-4));
    }

    private void Put(Icon part, Rect2 where)
    {
        (part.CustomMinimumSize, part.Position, part.Size, part.MouseFilter) = (Vector2.Zero, where.Position, where.Size, MouseFilterEnum.Ignore);
        AddChild(part);
    }
}
