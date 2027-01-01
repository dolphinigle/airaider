using Godot;
using Misfits.Game.Fort.Page.OnRooms;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.AllJobs;

/// <summary>A building among all the others: its sign with the tier, a dot for each place, its name and its one number (point 2847).</summary>
internal sealed partial class BuildingSign : Workplace
{
    private const float NameHigh = 40, Banner = 25, Auto = 26, Dot = 5.5f, DotStep = 14;
    private const int InAColumn = 5;
    private readonly Icon _sign;
    private readonly Icon? _auto;
    private readonly Words _name;
    private readonly TierBanner _tier;
    private readonly SeatView[] _places;

    public BuildingSign(KitTools kit, WorkplaceView view, Action picks) : base(kit, picks)
    {
        View = view;
        _places = [.. view.Plate.Seats.Where(seat => seat is { IsBed: false, Job: not null })];
        AddChild(_sign = new(kit, Signs.Of(view.Plate.Building), null) { CustomMinimumSize = Vector2.Zero });
        AddChild(_tier = new(view.Plate.Tier, Banner));
        AddChild(_name = new(kit, view.Plate.Name, TextSize.Small, Weight.Bold) { Align = HorizontalAlignment.Center, GivesWay = true });
        if (view.Plate.IsAuto) AddChild(_auto = new(kit, "buttons/auto", null) { CustomMinimumSize = Vector2.Zero, Size = new(Auto, Auto) });
        if (view.Plate.Number is { } number) AddChild(Number = new(kit, number, isOnPaper: true));
        // What somebody would add has another length.
        Number?.Resized += CentreNumber;
        Resized += Place;
    }

    public override void _Ready() => Place();

    public override void _Draw()
    {
        base._Draw();
        Color[] inks = [.. _places.Select(place => place.Who is not { } who ? Colours.Card : place.IsAway ? Colours.Iron : who.Standing == Units.Standing.Thrall ? Colours.Family((int)BuildFamily.Quests).Lightened(.25f) : Colours.Good)];
        float top = _sign.Position.Y + _sign.Size.Y / 2 - (Math.Min(inks.Length, InAColumn) - 1) * DotStep / 2;
        for (int at = 0; at < inks.Length; at++)
        {
            Vector2 middle = new(Size.X - 11 - at / InAColumn * DotStep, top + at % InAColumn * DotStep);
            bool isFree = _places[at].Who is null;
            DrawCircle(middle, Dot + 1.5f, isFree ? Colours.Bad : Colours.Ink, antialiased: true);
            DrawCircle(middle, isFree ? Dot - 1 : Dot, inks[at], antialiased: true);
        }
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        float side = Math.Min(Size.Y - NameHigh - PlateEnd.High - 6, Size.X - 24);
        (_sign.Position, _sign.Size) = (new((Size.X - side) / 2 - 2, 4), new(side, side));
        _tier.Position = new(4, 3);
        _auto?.Position = new(4, side - Auto + 4);
        (_name.Position, _name.Size) = (new(3, side + 4), new(Size.X - 6, NameHigh));
        CentreNumber();
    }

    private void CentreNumber()
    {
        if (Number is { } number) number.Position = new(MathF.Round((Size.X - number.Wide) / 2), Size.Y - PlateEnd.High - 1);
    }
}
