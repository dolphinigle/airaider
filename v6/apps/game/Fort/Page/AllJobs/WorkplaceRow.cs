using Godot;
using Misfits.Game.Fort.Page.Jobs;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.AllJobs;

/// <summary>A building in the list of the Jobs screen, with the cards of whoever works there. The list fills the same row with one building after the other.</summary>
internal sealed partial class WorkplaceRow(KitTools kit, Action<WorkplaceView> picks) : Workplace(kit, () => { })
{
    public const float High = 128;
    private const float Sign = 78, Banner = 27, Auto = 28, FamilyWide = 5, ForWords = 214, Between = 6, Most = 1.14f;
    private readonly List<SeatCard> _seats = [];

    /// <summary>The cards of its places.</summary>
    public IReadOnlyList<SeatCard> Seats => _seats;

    public void Show(WorkplaceView view)
    {
        if (View == view) return;
        Clear();
        View = view;
        BuildingPlateView plate = view.Plate;
        Put(new Icon(Kit, Signs.Of(plate.Building), null), new(18, 6, Sign, Sign));
        AddChild(new TierBanner(plate.Tier, Banner) { Position = new(11, 3) });
        if (plate.IsAuto) Put(new Icon(Kit, "buttons/auto", null), new(Sign - 4, Sign - Auto + 8, Auto, Auto));
        if (plate.Number is { } number)
        {
            AddChild(Number = new(Kit, number, isOnPaper: true) { Position = new(Sign + 32, 28) });
            Number.Gain = Says is { Welcome: Held.Welcome.Good or Held.Welcome.Best } says ? says.Gain : null;
        }
        Put(new Words(Kit, plate.Name, TextSize.Plain, Weight.Heavy) { GivesWay = true }, new(16, Sign + 6, ForWords - 24, High - Sign - 10));
        foreach (SeatView seat in plate.Seats)
        {
            SeatCard card = new(Kit, seat, isOnPaper: true);
            _seats.Add(card);
            AddChild(card);
        }
        Lay();
        QueueRedraw();
    }

    /// <summary>Nothing stands in it, until it is told what.</summary>
    public void Clear()
    {
        foreach (Node old in GetChildren()) old.QueueFree();
        _seats.Clear();
        (View, Number) = (null, null);
        QueueRedraw();
    }

    public override void _Ready() => Resized += Lay;

    public override void _Draw()
    {
        base._Draw();
        if (View is not { } view) return;
        DrawRect(new(3, 7, FamilyWide, Size.Y - 14), Colours.Family((int)view.Family));
        DrawRect(new(12, Size.Y + 5, Size.X - 24, 1), Colours.Faint with { A = .35f });
    }

    protected override void Act()
    {
        if (View is { } view) picks(view);
    }

    /// <summary>In one line or in two, whichever lets the cards be larger.</summary>
    private void Lay()
    {
        if (_seats.Count == 0 || Size.X <= 0) return;
        float wide = Size.X - ForWords - 8, high = Size.Y - 10;
        (float scale, int lines) = new[] { 1, 2 }.Select(rows => (Scale: Math.Min(Most, Math.Min((high - (rows - 1) * Between) / rows / SeatCard.Whole.Y, (wide / ((_seats.Count + rows - 1) / rows) - Between) / SeatCard.Whole.X)), rows)).MaxBy(one => one.Scale);
        int inALine = (_seats.Count + lines - 1) / lines;
        Vector2 each = SeatCard.Whole * scale;
        float top = (Size.Y - lines * each.Y - (lines - 1) * Between) / 2;
        for (int at = 0; at < _seats.Count; at++)
            (_seats[at].Position, _seats[at].Scale) = (new Vector2(ForWords + at % inALine * (each.X + Between), top + at / inALine * (each.Y + Between)).Round(), new(scale, scale));
    }
}
