using System.Collections.Immutable;

namespace Misfits.Core.Tests.World;

internal sealed record EndWeek : Command;

internal sealed record GoalReached(string Goal) : Fact;
internal sealed record CoverCame(int Week) : Fact;

internal sealed record Garden(ImmutableSortedSet<string> GoodsEverMade);
/// <summary>Goals done, and how often each was told of: twice would be a fault.</summary>
internal sealed record Goals(ImmutableSortedDictionary<string, int> Reached);
internal sealed record Cover(int Week, int Behind);
internal sealed record Date(int Week);

/// <summary>The systems above Work: the Garden raises output by all goods ever made, a goal closes itself, a cover comes with somebody unknown behind it.</summary>
internal sealed class WeekModule : Module
{
    public const int GoodsForGoal = 2;
    private static readonly Pen<Date> DatePen = new("date", 1, new(1));
    private static readonly Pen<Garden> GardenPen = new("garden", 1, new([]));
    private static readonly Pen<Goals> GoalsPen = new("goals", 1, new(ImmutableSortedDictionary<string, int>.Empty));
    private static readonly TablePen<int, Cover> CoverPen = new("covers", 1);
    public static readonly Part<Goals> Goals = GoalsPen.Part;
    public static readonly Part<Date> Date = DatePen.Part;
    public static readonly Table<int, Cover> Covers = CoverPen.Table;

    private static readonly Step CoverComes = new("cover comes", change =>
    {
        int week = change.Now.Of(Date).Week;
        change.Put(CoverPen, week, new(week, Behind: 0));
        change.Unseen(unseen => unseen.Put(CoverPen, week, new(week, Behind: 1 + unseen.Dice("cover", week).Below(1000))));
        change.Tell(new CoverCame(week));
    });
    private static readonly Step Raid = new("raid", change => change.Dice("raid", change.Now.Of(Date).Week).Below(6), ThrowsDice: true);
    private static readonly Step NextWeek = new("next week", change => change.Set(DatePen, new(change.Now.Of(Date).Week + 1)));

    private static readonly ImmutableArray<Step> AtHome = [WorkModule.RoomsWork, CoverComes];
    private static readonly ImmutableArray<Step> Order = [.. AtHome, Raid, NextWeek];

    public static readonly Derived<TheGame, Seq<Fact>> Forecast = new("forecast", (reading, _) => reading.If(AtHome, after => after.Facts));

    public override void Add(Registry to)
    {
        to.Part(Date);
        to.Part(GardenPen.Part);
        to.Part(Goals);
        to.Part(Covers);
        to.Fact<GoalReached>();
        to.Fact<CoverCame>();
        to.Command<EndWeek>((_, _) => null, (change, _) =>
        {
            foreach (Step step in Order) change.Step(step);
        }, throwsDice: true);
        to.Hear<Made>((change, made) =>
        {
            ImmutableSortedSet<string> goods = change.Now.Of(GardenPen.Part).GoodsEverMade.Add(made.Good);
            change.Set(GardenPen, new(goods));
            WorkModule.SetExtra(change, goods.Count);
        });
        to.CloseUp(change =>
        {
            ImmutableSortedDictionary<string, int> reached = change.Now.Of(Goals).Reached;
            if (change.Now.Of(GardenPen.Part).GoodsEverMade.Count >= GoodsForGoal && !reached.ContainsKey("two-goods")) change.Tell(new GoalReached("two-goods"));
        });
        to.Hear<GoalReached>((change, goal) =>
        {
            ImmutableSortedDictionary<string, int> reached = change.Now.Of(Goals).Reached;
            change.Set(GoalsPen, new(reached.SetItem(goal.Goal, reached.GetValueOrDefault(goal.Goal) + 1)));
        });
    }
}
