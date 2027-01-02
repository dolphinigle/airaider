using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Paper.Old;

/// <summary>
/// The cellar where the company's papers lie (points 3512 to 3540): a year at a time, a season to a shelf. Beside them hangs the year's own page, and as long
/// as it runs the sunrise carved into the board.
/// </summary>
internal sealed partial class OldPapersPage : Control, IOpenPage
{
    private const int InARow = 4;
    private const float Button = 52, FromTheCorner = 18;
    // Where things are in the painting, in its own points (E-0785, cellar.py).
    private static readonly Vector2 Painting = new(1672, 941), Slot = new(238, 165), CatSize = new(168, 120);
    private static readonly float[] Columns = [579, 830, 1081, 1332], Rows = [143, 322, 500, 678];
    private static readonly Rect2 Title = new(850, 42, 338, 60), Board = new(130, 168, 403, 602);
    private static readonly Vector2 Before = new(810, 72), After = new(1228, 72), OnTheTable = new(304, 932);

    private readonly KitTools _kit;
    private readonly PaperTools _tools;
    private readonly Action<int> _opens;
    private readonly PictureBox _cellar;
    private readonly Control _lies = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Words _title = new("", TextSize.Title, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true };
    private readonly SignButton _before, _after, _close;
    private int? _year;
    private YearOfPapersView? _view;

    /// <param name="opens">The paper of that week.</param>
    public OldPapersPage(KitTools kit, PaperTools tools, Action<int> opens, Action closes)
    {
        (_kit, _tools, _opens) = (kit, tools, opens);
        _cellar = new(kit, Cellar(isOver: true), fills: true);
        _before = new(kit, "arrow", Line.Of("paper/year-before"), () => Turn(-1), Button);
        _after = new(kit, "arrow", Line.Of("paper/year-after"), () => Turn(1), Button) { IsMirrored = true };
        _close = new(kit, "cross", Line.Of("kit/close"), closes);
        foreach (Control part in new Control[] { _cellar, _lies, _title, _before, _after, _close }) AddChild(part);
        Resized += Place;
    }

    /// <summary>This one is opened first. None: the one that runs.</summary>
    internal int? StartsAt { init => _year = value; }

    public void Show(FortPageView fort, Forecast? coming) => Read();

    public bool StepBack() => false;

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Dark);

    private static string Cellar(bool isOver) => isOver ? "paper/screens/cellar" : "paper/screens/cellar-sunrise";

    private void Turn(int by)
    {
        _year += by;
        Read();
    }

    private void Read()
    {
        if (_tools.Game() is not { } game) return;
        int running = game.YearNow();
        YearOfPapersView view = game.YearOfPapersView(_year ??= running);
        if (view.Equals(_view)) return;
        _view = view;
        _title.Text = _kit.Book.Say(Line.Of("paper/year-number", ("year", Amount.Of(view.Year))));
        _before.WhyNot = view.Year > 1 ? [] : [Line.Of("paper/first-year")];
        _after.WhyNot = view.Year < running ? [] : [Line.Of("paper/not-yet")];
        _cellar.Key = Cellar(view.IsOver);
        Place();
    }

    /// <summary>The whole painting is seen, whatever shape the screen has: the shelf is in it.</summary>
    private void Place()
    {
        if (Size.X <= 0) return;
        float scale = Math.Min(Size.X / Painting.X, Size.Y / Painting.Y);
        Vector2 corner = (Size - Painting * scale) / 2;
        Lay(_cellar, new(Vector2.Zero, Painting));
        Lay(_title, Title);
        (_before.Position, _after.Position) = (Point(Before) - _before.CustomMinimumSize / 2, Point(After) - _after.CustomMinimumSize / 2);
        (_before.Size, _after.Size, _close.Size) = (_before.CustomMinimumSize, _after.CustomMinimumSize, _close.CustomMinimumSize);
        _close.Position = new(Size.X - _close.Size.X - FromTheCorner, FromTheCorner);
        foreach (Node gone in _lies.GetChildren()) gone.QueueFree();
        if (_view is { } view) Fill(view);

        Vector2 Point(Vector2 drawn) => corner + drawn * scale;

        void Lay(Control part, Rect2 drawn) => (part.Position, part.Size) = (Point(drawn.Position).Round(), (drawn.Size * scale).Round());

        void Fill(YearOfPapersView view)
        {
            foreach ((int i, PaperOfWeekView week) in view.Weeks.Index())
            {
                Control lies = week.Week is { } paper ? new PaperInSlot(_kit, week, _tools.Company, () => _opens(paper)) : new EmptySlot(_kit, week.OfYear);
                Put(lies, new(SlotAt(i), Slot));
            }
            if (view.Review is { } review) Put(new YearOnTheBoard(_kit, _tools, review), Board);
            // In a slot that waits for its paper, or else on the table.
            int free = view.Weeks.ToList().FindIndex(week => week.Week is null && week.OfYear > 1);
            Vector2 foot = free < 0 ? OnTheTable : SlotAt(free) + new Vector2(Slot.X / 2, Slot.Y - EmptySlot.LabelHigh / scale);
            Put(new SleepingCat(), new(foot - new Vector2(CatSize.X / 2, CatSize.Y), CatSize));
        }

        void Put(Control part, Rect2 drawn)
        {
            Lay(part, drawn);
            _lies.AddChild(part);
        }
    }

    private static Vector2 SlotAt(int number) => new(Columns[number % InARow], Rows[number / InARow]);
}
