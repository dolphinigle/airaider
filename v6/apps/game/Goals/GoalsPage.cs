using Godot;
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

/// <summary>The menu "Goals" (points 3074, 3077): at the left the player's list, beside it every other goal that is open, whole.</summary>
internal sealed partial class GoalsPage : Control, IOpenPage
{
    private const float Head = 128, Left = 40, ListWide = 590, Between = 664, Right = 690, ListGap = 12, Gap = 14;
    private const int Columns = 3;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly GoalActions _acts;
    private readonly Action<Key<Goal>> _opens;
    private readonly Func<int> _has;
    private readonly TopBar _bar;
    private readonly StarPoints _points;
    private readonly Control _list = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly LongSheet _others = new();
    private readonly Words _count = new("", TextSize.Heading, Weight.Heavy), _none;
    /// <summary>What belongs to the goals alone, and goes while the achievements are shown.</summary>
    private readonly Control[] _ofGoals;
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
        (_kit, _playing, _has, _opens, _acts) = (kit, playing, has, opens, new(leads, command => playing.Does(command)));
        _bar = new(kit, goes);
        _points = new(kit, "", TextSize.Title, 50);
        _none = new(kit, Line.Of("goals/no-others"), TextSize.Strong) { Ink = Colours.Faint, Wraps = true };
        AddChild(WayBack.Of(kit, closes));
        Seq<AchievementView> all = playing.Game()?.AllAchievements() ?? [];
        AddChild(_title = new(kit, Line.Of("goals/title"), () => Turn(isToAchievements: false)) { Position = new(WayBack.Ends, TopBar.High + 4), IsOpen = true });
        if (kept.IsAny(all))
        {
            AddChild(_second = new(kit, Line.Of("goals/achievements"), () => Turn(isToAchievements: true)) { Position = new(WayBack.Ends + _title.Size.X + 40, TopBar.High + 4) });
            AddChild(_achievements = new(kit, all, kept, opensAchievement) { Visible = false });
        }
        Lie(_count, new(Left, Head, ListWide, 44));
        Words more = new(kit, Line.Of("goals/more"), TextSize.Heading, Weight.Heavy) { IsSign = true };
        Lie(more, new(Right, Head, 400, 44));
        _ofGoals = [_count, more, _list, _others];
        foreach (Control part in new Control[] { _list, _others, _none, _points, _bar }) AddChild(part);
    }

    private static float Top => Head + 54;

    public override void _Ready()
    {
        Resized += Place;
        Place();
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        if (_achievements is { Visible: true }) return;
        DrawRect(new(Between - 1, Head, 2, Size.Y - Head - 24), Colours.Low with { A = .5f });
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
        foreach (Control part in _ofGoals) part.Visible = !isToAchievements;
        _none.Visible = !isToAchievements && _shown?.Others.Count == 0;
        QueueRedraw();
    }

    private void Lay(GoalsView view)
    {
        if (Size.X <= 0) return;
        Line full = Line.Of("goals/list-is-full");
        _count.Text = _kit.Book.Say(Line.Of("goals/your-list", ("have", Amount.Of(view.Followed.Count)), ("most", Amount.Of(view.Most))));
        foreach (Node old in _list.GetChildren()) old.QueueFree();
        float high = (Size.Y - Top - 20 + ListGap) / view.Most - ListGap;
        foreach ((int at, GoalView goal) in view.Followed.AsEnumerable().Index())
            _list.AddChild(new GoalOnList(_kit, goal, _acts, full, () => _opens(goal.Key), new(ListWide, high)) { Position = new(0, at * (high + ListGap)) });
        if (view.Followed.Count == 0) _list.AddChild(new Words(_kit, Line.Of("goals/nothing-on-the-list"), TextSize.Strong) { Ink = Colours.Faint, Wraps = true, Size = new(ListWide, 80) });
        _none.Visible = view.Others.Count == 0 && _achievements is not { Visible: true };
        // It stays where the player had scrolled to.
        float was = _others.At;
        _others.Show([Cards(view, full)]);
        _others.ScrollTo(was);
    }

    /// <summary>Each card lies where there is the most room, so that none has a hole under it.</summary>
    private Control Cards(GoalsView view, Line full)
    {
        float wide = (LongSheet.WideIn(_others.Size.X) - (Columns - 1) * Gap) / Columns;
        float[] ends = new float[Columns];
        Control all = new() { MouseFilter = MouseFilterEnum.Ignore };
        foreach (GoalView goal in view.Others)
        {
            int column = Array.IndexOf(ends, ends.Min());
            GoalCard card = new(_kit, goal, _acts, full, wide) { Position = new(column * (wide + Gap), ends[column]) };
            all.AddChild(card);
            ends[column] += card.Size.Y + Gap;
        }
        all.Size = new(LongSheet.WideIn(_others.Size.X), ends.Max());
        return all;
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        (_bar.Position, _bar.Size) = (Vector2.Zero, new(Size.X, TopBar.High));
        (_list.Position, _list.Size) = (new(Left, Top), new(ListWide, Size.Y - Top));
        (_others.Position, _others.Size) = (new(Right, Top), new(Size.X - Right - 24, Size.Y - Top - 20));
        (_none.Position, _none.Size) = (new(Right, Top + 10), new(700, 80));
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
