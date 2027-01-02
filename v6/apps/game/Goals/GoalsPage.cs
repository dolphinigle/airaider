using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Records;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Goals;

/// <summary>The menu "Goals" (points 3074, 3077, 4605): what is to do, at the left the player's list and beside it every other goal that is open, whole; what is completed, the newest first; and the achievements.</summary>
internal sealed partial class GoalsPage : Control, IOpenPage
{
    private const float Head = 128, TabsHigh = 54, Left = 40, ListWide = 590, Between = 664, Right = 690, ListGap = 12, Gap = 14, MostHigh = 118, LeastOfFoot = 130;
    private const int Columns = 3, ColumnsOfDone = 4;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly GoalActions _acts;
    private readonly Action<Key<Goal>> _opens;
    private readonly Func<int> _has;
    private readonly TopBar _bar;
    private readonly StarPoints _points;
    private readonly Control _list = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly LongSheet _others = new(), _done = new();
    private readonly Woodcut _foot = new("goals-foot");
    private readonly AchievementsKept _kept;
    private readonly Words _more, _noneDone;
    private Tabs? _tabs;
    private bool _isDoneShown;
    private readonly Words _count = new("", TextSize.Heading, Weight.Heavy), _none;
    private readonly AchievementsSheet? _achievements;
    private readonly PageTitle _title;
    private readonly PageTitle? _second;
    private GoalsView? _shown;

    /// <param name="leads">To where a step is done.</param>
    /// <param name="opens">A goal's card.</param>
    /// <param name="has">All the points the player has, from every game.</param>
    /// <param name="kept">The achievements are there from the first that was earned, in any game.</param>
    public GoalsPage(KitTools kit, Playing playing, Func<int> has, AchievementsKept kept, Action<GoalWay> leads, Action<Key<Goal>> opens, Action<AchievementView> opensAchievement, Action<Goes> goes, Action closes)
    {
        (_kit, _playing, _has, _opens, _kept, _acts) = (kit, playing, has, opens, kept, new(leads, command => playing.Does(command)));
        _bar = new(kit, goes);
        _points = new(kit, "", TextSize.Title, 50);
        _none = new(kit, Line.Of("goals/no-others"), TextSize.Strong) { Ink = Colours.Faint, Wraps = true };
        _noneDone = new(kit, Line.Of("goals/none-completed"), TextSize.Strong) { Ink = Colours.Faint, Wraps = true };
        AddChild(WayBack.Of(kit, closes));
        AddChild(WayBack.SignOf(kit, "menus-and-layers/goals"));
        Seq<AchievementView> all = playing.Game()?.AllAchievements() ?? [];
        AddChild(_title = new(kit, Line.Of("goals/title"), () => Turn(isToAchievements: false)) { Position = new(WayBack.TitleFrom, TopBar.High + 4), IsOpen = true });
        if (kept.IsAny(all))
        {
            AddChild(_second = new(kit, Line.Of("goals/achievements"), () => Turn(isToAchievements: true)) { Position = new(WayBack.TitleFrom + _title.Size.X + 40, TopBar.High + 4) });
            AddChild(_achievements = new(kit, all, kept, opensAchievement) { Visible = false });
        }
        Lie(_count, new(Left, Top - 54, ListWide, 44));
        _more = new(kit, Line.Of("goals/more"), TextSize.Heading, Weight.Heavy) { IsSign = true };
        Lie(_more, new(Right, Top - 54, 400, 44));
        foreach (Control part in new Control[] { _foot, _list, _others, _none, _done, _noneDone, _points, _bar }) AddChild(part);
    }

    private static float Top => Head + TabsHigh + 10 + 54;

    public override void _Ready()
    {
        Resized += Place;
        Place();
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        if (_achievements is { Visible: true } || _isDoneShown) return;
        DrawRect(new(Between - 1, Top - 54, 2, Size.Y - Top + 30), Colours.Low with { A = .5f });
    }

    public void Show(FortPageView fort, Forecast? coming)
    {
        _bar.Show(fort.Bar);
        if (_playing.Game()?.GoalsView() is not { } view || view == _shown) return;
        _shown = view;
        _points.Says = $"{_has()}";
        Lay(view);
        PlacePoints();
    }

    public bool StepBack() => false;

    public void Turn(bool isToAchievements)
    {
        if (_achievements is null || _second is null) return;
        _achievements.Visible = _second.IsOpen = isToAchievements;
        _title.IsOpen = !isToAchievements;
        ShowParts();
    }

    /// <summary>To what is to do, or to what is completed.</summary>
    public void TurnTo(bool isToDone)
    {
        _isDoneShown = isToDone;
        ShowParts();
    }

    private void ShowParts()
    {
        bool isOfGoals = _achievements is not { Visible: true }, isToDo = isOfGoals && !_isDoneShown;
        foreach (Control part in new Control[] { _count, _more, _list, _others }) part.Visible = isToDo;
        _foot.Visible = isToDo && _foot.Size.Y >= LeastOfFoot;
        _none.Visible = isToDo && _shown?.Others.Count == 0;
        _done.Visible = isOfGoals && _isDoneShown;
        _noneDone.Visible = _done.Visible && _shown?.Done.Count == 0;
        if (_tabs is not null) _tabs.Visible = isOfGoals;
        QueueRedraw();
    }

    private void LayTabs(GoalsView view)
    {
        _tabs?.QueueFree();
        AddChild(_tabs = new(_kit, [new(Line.Of("goals/to-do")), new(Line.Of("goals/completed", ("many", Amount.Of(view.Done.Count))))], _isDoneShown ? 1 : 0, at => TurnTo(at == 1)) { Position = new(Left, Head) });
    }

    private void Lay(GoalsView view)
    {
        if (Size.X <= 0) return;
        Line full = Line.Of("goals/list-is-full");
        _count.Text = _kit.Book.Say(Line.Of("goals/your-list", ("have", Amount.Of(view.Followed.Count)), ("most", Amount.Of(view.Most))));
        foreach (Node old in _list.GetChildren()) old.QueueFree();
        float high = Math.Min(MostHigh, (Size.Y - Top - 20 + ListGap) / view.Most - ListGap);
        foreach ((int at, GoalView goal) in view.Followed.AsEnumerable().Index())
            _list.AddChild(new GoalOnList(_kit, goal, _acts, full, () => _opens(goal.Key), new(ListWide, high)) { Position = new(0, at * (high + ListGap)) });
        if (view.Followed.Count == 0) _list.AddChild(new Words(_kit, Line.Of("goals/nothing-on-the-list"), TextSize.Strong) { Ink = Colours.Faint, Wraps = true, Size = new(ListWide, 80) });
        float under = Top + Math.Max(1, view.Followed.Count) * (high + ListGap) + 8;
        (_foot.Position, _foot.Size) = (new(Left, under), new(ListWide, Math.Max(0, Size.Y - under - 12)));
        LayTabs(view);
        // It stays where the player had scrolled to.
        float was = _others.At;
        _others.Show([Cards(view.Others, Columns, _others, (goal, wide) => GoalCard.Open(_kit, goal, _acts, full, wide))]);
        _others.ScrollTo(was);
        _done.Show([Cards(view.Done.OrderByDescending(goal => _kept.Of(goal)?.At), ColumnsOfDone, _done, (goal, wide) => GoalCard.Done(_kit, goal, When(goal), wide))]);
        ShowParts();
    }

    private Line? When(GoalView goal) => _kept.Of(goal) is { } entry && _playing.Game() is { } game ? Line.Of("goals/completed-when", ("company", new Word(entry.Company)), ("date", game.DateOf(entry.Week))) : null;

    /// <summary>Each card lies where there is the most room, so that none has a hole under it.</summary>
    private static Control Cards(IEnumerable<GoalView> goals, int columns, LongSheet on, Func<GoalView, float, GoalCard> made)
    {
        float wide = (LongSheet.WideIn(on.Size.X) - (columns - 1) * Gap) / columns;
        float[] ends = new float[columns];
        Control all = new() { MouseFilter = MouseFilterEnum.Ignore };
        foreach (GoalView goal in goals)
        {
            int column = Array.IndexOf(ends, ends.Min());
            GoalCard card = made(goal, wide);
            card.Position = new(column * (wide + Gap), ends[column]);
            all.AddChild(card);
            ends[column] += card.Size.Y + Gap;
        }
        all.Size = new(LongSheet.WideIn(on.Size.X), ends.Max());
        return all;
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        (_bar.Position, _bar.Size) = (Vector2.Zero, new(Size.X, TopBar.High));
        (_list.Position, _list.Size) = (new(Left, Top), new(ListWide, Size.Y - Top));
        (_others.Position, _others.Size) = (new(Right, Top), new(Size.X - Right - 24, Size.Y - Top - 20));
        (_none.Position, _none.Size) = (new(Right, Top + 10), new(700, 80));
        (_done.Position, _done.Size) = (new(Left, Top - 50), new(Size.X - 2 * Left, Size.Y - Top + 30));
        (_noneDone.Position, _noneDone.Size) = (new(Left, Top - 40), new(900, 80));
        if (_achievements is not null) (_achievements.Position, _achievements.Size) = (new(Left, Head), new(Size.X - 2 * Left, Size.Y - Head - 14));
        PlacePoints();
        if (_shown is { } view) Lay(view);
    }

    private void PlacePoints()
    {
        Vector2 size = _points.GetCombinedMinimumSize();
        (_points.Position, _points.Size) = (new(Size.X - 40 - size.X, TopBar.High + 10), size);
    }

    private void Lie(Control part, Rect2 place)
    {
        (part.Position, part.Size) = (place.Position, place.Size);
        AddChild(part);
    }
}
