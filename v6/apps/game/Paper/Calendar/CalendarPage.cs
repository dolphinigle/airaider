using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Paper.Year;
using Misfits.Game.Screens;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Paper.Calendar;

/// <summary>A year at a glance (point 3415): four seasons, each a band of its land with four weeks. What has been shows its picture and opens its paper; what is to come, what is known of it.</summary>
internal sealed partial class CalendarPage : Control, IOpenPage
{
    private const float HeadHigh = 112, TitleWide = 560, Button = 52, ReviewWide = 380, Edge = 24, Gap = 8, Foot = 24, Border = 12;
    private readonly KitTools _kit;
    private readonly PaperTools _tools;
    private readonly Action<int> _opens;
    private readonly TextureRect _scroll = new() { Texture = Printed.Of("parchment"), ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, MouseFilter = MouseFilterEnum.Ignore, TextureFilter = TextureFilterEnum.LinearWithMipmaps };
    private readonly Words _title = new("", TextSize.Title, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true };
    private readonly SignButton _before, _after, _close;
    private readonly InkButton _review;
    private readonly Control _bands = new() { MouseFilter = MouseFilterEnum.Ignore };
    private int? _year;
    private CalendarView? _view;

    /// <param name="opens">The paper of that week.</param>
    public CalendarPage(KitTools kit, PaperTools tools, Action<int> opens, Action closes)
    {
        (_kit, _tools, _opens) = (kit, tools, opens);
        _before = new(kit, "arrow", Line.Of("paper/year-before"), () => Turn(-1), Button);
        _after = new(kit, "arrow", Line.Of("paper/year-after"), () => Turn(1), Button) { IsMirrored = true };
        _close = new(kit, "cross", Line.Of("kit/close"), closes);
        _review = new(kit, Line.Of("paper/year-in-review"), () => tools.ToYear(_year!.Value), TextSize.Strong);
        foreach (Control part in new Control[] { _bands, _scroll, _title, _before, _after, _review, _close }) AddChild(part);
        Resized += Place;
    }

    /// <summary>This one is opened first. None: the one that runs.</summary>
    internal int? StartsAt { init => _year = value; }

    public void Show(FortPageView fort, Forecast? coming) => Read();

    public bool StepBack() => false;

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        DrawRect(new Rect2(Vector2.Zero, Size).Grow(-Border / 2), Colours.Dark, false, Border);
        DrawRect(new Rect2(Vector2.Zero, Size).Grow(-Border), Colours.Picked, false, 3);
    }

    private void Turn(int by)
    {
        _year += by;
        Read();
    }

    private void Read()
    {
        if (_tools.Game() is not { } game) return;
        int running = game.YearNow();
        CalendarView view = game.CalendarView(_year ??= running);
        if (view.Equals(_view)) return;
        _view = view;
        _title.Text = _kit.Book.Say(ToldWords.TitleOf(view.Year.Year));
        _before.WhyNot = view.Year.Year > 1 ? [] : [Line.Of("paper/first-year")];
        _after.WhyNot = view.Year.Year < running ? [] : [Line.Of("paper/not-yet")];
        _review.Visible = view.Year.IsOver;
        Place();
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        float left = (Size.X - TitleWide) / 2, middle = (HeadHigh - Button) / 2;
        (_scroll.Position, _scroll.Size) = (new(left, 2), new(TitleWide, HeadHigh - 8));
        (_title.Position, _title.Size) = (new(left + Button * 2, 0), new(TitleWide - Button * 4, HeadHigh - 6));
        (_before.Position, _before.Size) = (new(left - Button - Gap, middle), new(Button, Button));
        (_after.Position, _after.Size) = (new(left + TitleWide + Gap, middle), new(Button, Button));
        _close.Size = _close.CustomMinimumSize;
        _close.Position = new(Size.X - _close.Size.X - Edge, Edge);
        (_review.Position, _review.Size) = (new(_close.Position.X - ReviewWide - Edge, (HeadHigh - 64) / 2), new(ReviewWide, 64));
        foreach (Node gone in _bands.GetChildren()) gone.QueueFree();
        if (_view is not { } view) return;
        // The newest paper is of the week that runs.
        int? now = view.Year.IsOver ? null : view.Year.Weeks.Last(week => week.Week is not null).OfYear;
        float high = (Size.Y - HeadHigh - Foot - Gap * (view.Seasons.Count - 1)) / view.Seasons.Count;
        foreach ((int i, SeasonBandView season) in view.Seasons.Index())
            _bands.AddChild(new SeasonBand(_kit, season, [.. view.Year.Weeks.Where(week => week.Season == season.Season)], now, view.GoesOn, _opens, new(Size.X - 2 * Edge, high)) { Position = new(Edge, HeadHigh + i * (high + Gap)) });
    }
}
