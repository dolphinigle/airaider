using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Fort.Page.Build;

internal enum PlaceKind
{
    /// <summary>A room as it stands. Nothing is seen of the mark until the pointer is there.</summary>
    Room,
    /// <summary>It can be opened: framed or dug.</summary>
    Opening,
    /// <summary>Open, and nothing stands there.</summary>
    Empty,
    /// <summary>It was pressed: what comes next is for this place.</summary>
    Picked,
    /// <summary>What is in hand can come here.</summary>
    Free,
    /// <summary>It can't.</summary>
    Closed,
}

/// <param name="Sign">What is in hand, as it would hang here.</param>
/// <param name="Icon">Before the words.</param>
/// <param name="Price">In gold.</param>
internal sealed record MarkOf(Spot Where, PlaceKind Kind, Line? Says = null, string? Sign = null, string? Icon = null, (Amount Gold, bool IsShort)? Price = null);

/// <summary>What the Build layer says over one place of the fort. It goes with the camera; its words keep their size and go when the place is too small for them.</summary>
internal sealed partial class PlaceMark : Control
{
    private const float PlateHigh = 40, LeastForWords = 150, LeastForPlate = 76, SignShare = .62f, Gold = 24, Picture = 34, Side = 10;
    private readonly Words? _says, _price;
    private readonly Icon? _sign, _icon, _gold;

    public PlaceMark(KitTools kit, MarkOf mark)
    {
        (Mark, MouseFilter) = (mark, MouseFilterEnum.Ignore);
        if (mark.Sign is { } sign) AddChild(_sign = Loose(kit, sign));
        if (mark.Icon is { } icon) AddChild(_icon = Loose(kit, icon));
        if (mark.Says is { } says) AddChild(_says = new(kit, says, TextSize.Small, Weight.Bold) { Ink = mark.Kind == PlaceKind.Closed ? Colours.BadOnDark : Colours.OnDark, GivesWay = true, Align = HorizontalAlignment.Center });
        if (mark.Price is not var (gold, isShort)) return;
        AddChild(_gold = Loose(kit, "company-numbers/gold"));
        AddChild(_price = new(Numbers.Rounded(gold), TextSize.Plain, Weight.Heavy) { Ink = isShort ? Colours.BadOnDark : Colours.OnDark });
    }

    public MarkOf Mark { get; }
    public bool CanBePressed => Mark.Kind != PlaceKind.Closed;
    public bool IsUnder { get; set { if (field != value) { field = value; QueueRedraw(); } } }

    /// <param name="place">Where its place is on the page now.</param>
    public void Lie(Rect2 place)
    {
        (Position, Size) = (place.Position.Round(), place.Size.Round());
        bool hasWords = Size.X >= LeastForWords, hasPlate = Size.X >= LeastForPlate;
        if (_sign is not null)
        {
            float side = Size.Y * SignShare;
            (_sign.Size, _sign.Position) = (new(side, side), ((Size - new Vector2(side, side)) / 2).Round());
        }
        _says?.Visible = hasWords;
        if (_icon is not null) (_icon.Visible, _gold!.Visible, _price!.Visible) = (hasPlate, hasPlate, hasPlate);
        if (_says is null) return;
        if (_icon is null)
        {
            // Alone, over as many lines as it needs.
            float wide = Math.Min(Size.X - 24, Words.WidthOf(_says.Text, TextSize.Small, Weight.Bold));
            float high = wide < Words.WidthOf(_says.Text, TextSize.Small, Weight.Bold) ? 46 : 26;
            (_says.Size, _says.Position) = (new(wide, high), new((Size.X - wide) / 2, _sign is null ? (Size.Y - high) / 2 : Size.Y - high - 8));
            return;
        }
        float words = hasWords ? Words.WidthOf(_says.Text, TextSize.Small, Weight.Bold) + 8 : 0, price = Words.WidthOf(_price!.Text, TextSize.Plain, Weight.Heavy);
        float all = Picture + 4 + words + Gold + 3 + price, left = (Size.X - all) / 2, middle = Size.Y / 2;
        (_icon.Size, _icon.Position) = (new(Picture, Picture), new(left, middle - Picture / 2));
        (_says.Size, _says.Position) = (new(Math.Max(0, words - 8), PlateHigh), new(left + Picture + 4, middle - PlateHigh / 2));
        (_gold!.Size, _gold.Position) = (new(Gold, Gold), new(left + Picture + 4 + words, middle - Gold / 2));
        (_price.Size, _price.Position) = (new(price, PlateHigh), new(left + Picture + 4 + words + Gold + 3, middle - PlateHigh / 2));
        QueueRedraw();
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        switch (Mark.Kind)
        {
            case PlaceKind.Room:
                if (IsUnder) DrawRect(box.Grow(-2), Colours.OnDark, false, 4);
                break;
            case PlaceKind.Opening:
                DrawRect(box, IsUnder ? Colours.Lit with { A = .25f } : Colours.Shade with { A = .22f });
                Dashes(box, IsUnder ? Colours.Lit : Colours.OnDark with { A = .65f }, 3);
                if (_icon is { Visible: true }) Plates.Draw(this, new Rect2(_icon.Position.X, (Size.Y - PlateHigh) / 2, _price!.Position.X + _price.Size.X - _icon.Position.X, PlateHigh).GrowIndividual(Side, 2, Side, 2), IsUnder);
                break;
            case PlaceKind.Empty or PlaceKind.Picked:
                DrawRect(box, Colours.Shade with { A = .25f });
                if (Mark.Kind == PlaceKind.Picked) DrawRect(box.Grow(-3), Colours.Lit, false, 6);
                else Dashes(box, Colours.Lit, 4);
                Plus(Math.Min(33, Size.Y * .24f) * (IsUnder ? 1.12f : 1));
                break;
            case PlaceKind.Free:
                DrawRect(box, Colours.GoodOnDark with { A = IsUnder ? .46f : .26f });
                DrawRect(box.Grow(3), Colours.GoodOnDark with { A = .3f }, false, 8);
                DrawRect(box.Grow(-2), Colours.GoodOnDark, false, IsUnder ? 7 : 4);
                break;
            default:
                DrawRect(box, Colours.Shade with { A = .6f });
                Dashes(box, Colours.OutOnDark with { A = .8f }, 3);
                break;
        }
        if (_says is { Visible: true } && _icon is null) DrawRect(new Rect2(_says.Position, _says.Size).GrowIndividual(7, 1, 7, 1), Colours.Shade with { A = .78f });
    }

    private void Plus(float half)
    {
        Vector2 middle = Size / 2;
        DrawCircle(middle, half, Colours.Lit, antialiased: true);
        float arm = half * .5f, thick = Math.Max(3, half * .17f);
        DrawLine(middle - new Vector2(arm, 0), middle + new Vector2(arm, 0), Colours.Ink, thick);
        DrawLine(middle - new Vector2(0, arm), middle + new Vector2(0, arm), Colours.Ink, thick);
    }

    private void Dashes(Rect2 box, Color colour, float thick)
    {
        const float Dash = 14;
        Rect2 line = box.Grow(-thick / 2);
        Vector2[] corners = [line.Position, new(line.End.X, line.Position.Y), line.End, new(line.Position.X, line.End.Y), line.Position];
        for (int at = 0; at < 4; at++) DrawDashedLine(corners[at], corners[at + 1], colour, thick, Dash);
    }

    private static Icon Loose(KitTools kit, string key) => new(kit, key, null) { CustomMinimumSize = Vector2.Zero };
}
