using Misfits.Core;
using Misfits.Fort;
using Misfits.NewGame;
using Misfits.Records;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>The goals that can be done now (goals.md). What isn't open yet is never spoken of.</summary>
/// <param name="Followed">The player's own list, in the order in which they took them. It stands at the top right of the fort.</param>
/// <param name="Others">All that are open besides.</param>
/// <param name="Done">In any company of the player's (D-1103 point 4605).</param>
/// <param name="Most">So many can be followed.</param>
public sealed record GoalsView(Seq<GoalView> Followed, Seq<GoalView> Others, Seq<GoalView> Done, int Most)
{
    public bool IsFull => Followed.Count >= Most;
}

/// <param name="About">None: its name and its steps say it.</param>
/// <param name="Turns">Puts it on the list, or takes it off. None: the list is full.</param>
/// <param name="InOrder">One step leads to the next.</param>
/// <param name="Points">For a person the player makes themselves, in every company after this one.</param>
public sealed record GoalView(Key<Goal> Key, Line Name, Line? About, Named<GoalFamily> Family, bool IsHard, bool InOrder, bool IsFollowed, int Points, Command? Turns, Seq<GoalStepView> Steps)
{
    /// <summary>The decoration it gives besides. None: nothing is drawn for it yet.</summary>
    public Named<Decoration>? Wins { get; init; }
    /// <summary>What the player does next for it.</summary>
    public GoalStepView? Now => Steps.FirstOrDefault(step => !step.IsDone);
    /// <summary>The first goal of all shows how the building is built that it asks for (D-1103 point 4572). None: it shows nothing, or that one stands.</summary>
    public Key<BuildingKind>? ShowsHow { get; init; }
    public Share Done => Share.Percent(100 * Steps.Count(step => step.IsDone) / Steps.Count);
}

/// <param name="How">None: what to do is clear.</param>
public sealed record GoalStepView(string Name, Line Says, Line? How, bool IsDone, GoalWay Leads)
{
    /// <summary>In place of <see cref="How"/>: this one, for somebody is good at it. None: it asks for no building, or nobody is.</summary>
    public BuildHintView? Hint { get; init; }
}

/// <summary>A goal that has just been done.</summary>
/// <param name="Opens">What can be done now because of it.</param>
public sealed record GoalDoneView(GoalView Goal, Seq<GoalView> Opens);

/// <summary>Where the button of a step goes: there its player can do it.</summary>
public abstract record GoalWay
{
    public sealed record ToPage(Goes Page) : GoalWay;
    /// <summary>It stands.</summary>
    public sealed record ToBuilding(Key<BuildingKind> Building, bool IsToUpgrades) : GoalWay;
    /// <param name="Building">None: any of the family will do, and the game never says which to pick.</param>
    public sealed record ToBuild(BuildFamily Family, Key<BuildingKind>? Building) : GoalWay;
    /// <param name="Building">None: any of several.</param>
    public sealed record ToJobs(Key<BuildingKind>? Building) : GoalWay;
    /// <summary>To choose who goes on the quest that is picked.</summary>
    public sealed record ToSquad : GoalWay;
    /// <summary>To the recruits who wait for an answer.</summary>
    public sealed record ToRecruits : GoalWay;
}

public static class GoalsShown
{
    private static readonly Derived<TheGame, GoalsView> All = new("the goals that can be done", (reading, _) =>
    {
        Seq<Key<Goal>> followed = reading.FollowedGoals();
        return new(
            followed.Select(goal => reading.GoalView(goal)).ToSeq(),
            reading.OpenGoals().Where(goal => !followed.Contains(goal.Key)).Select(goal => reading.GoalView(goal.Key)).ToSeq(),
            reading.DoneGoals().Select(goal => reading.GoalView(goal.Key)).ToSeq(),
            reading.The<RecordNumbers>().MostFollowed);
    });

    public static GoalsView GoalsView(this Reading reading) => reading.Get(All);

    public static GoalView GoalView(this Reading reading, Key<Goal> key)
    {
        Goal goal = reading.Def(key);
        Seq<string> done = reading.StepsDone(key);
        bool isFollowed = reading.FollowedGoals().Contains(key);
        Command turns = isFollowed ? new DropGoal(key) : new FollowGoal(key);
        GoalView view = new(key, reading.NameOf(key), goal.HasAbout ? reading.WordOf(key, "about") : null, new(goal.Family, reading.NameOf(goal.Family)), goal.IsHard, goal.InOrder, isFollowed, reading.The<SelfPrices>().ForAGoal, reading.Refuse(turns) is null ? turns : null,
            goal.Steps.Select(step => new GoalStepView(step.Name, SaysOf(reading, key, step, done.Contains(step.Name)), step.IsExplained ? reading.WordOf(key, $"how/{step.Name}") : null, done.Contains(step.Name), WayOf(reading, step)) { Hint = reading.HintFor(goal, step) }).ToSeq())
        {
            Wins = goal.Wins is { } wins ? new(wins, reading.NameOf(wins)) : null,
        };
        return goal.FromStart && view.Now?.Leads is GoalWay.ToBuild { Building: { } first } ? view with { ShowsHow = first } : view;
    }

    /// <summary>What a new company is shown how to build. None: it stands.</summary>
    public static Key<BuildingKind>? FirstToBuild(this Reading reading) => reading.GoalsView() is var goals ? goals.Followed.Concat(goals.Others).Select(goal => goal.ShowsHow).FirstOrDefault(building => building is not null) : null;

    public static GoalDoneView GoalDoneView(this Reading reading, Key<Goal> key) => new(reading.GoalView(key),
        reading.OpenGoals().Where(goal => goal.After.Contains(key)).Select(goal => reading.GoalView(goal.Key)).ToSeq());

    /// <summary>What it asks, and while it asks for so much of something, how far that is: "Store 30 food (18 of 30)".</summary>
    private static Line SaysOf(Reading reading, Key<Goal> goal, GoalStep step, bool isDone)
    {
        Line says = reading.WordOf(goal, $"step/{step.Name}");
        (Amount Has, Amount Asks)? soFar = step.When switch
        {
            [Work.MadeGood { AtLeast: { } asks } made] => (reading.MadeInAll(made.Good), asks),
            [FoodIsStored stored] => (reading.FoodStored(), stored.AtLeast),
            _ => default((Amount, Amount)?),
        };
        // Rounded down: "30 of 30" is said of nothing that is still missing.
        return isDone || soFar is not var (has, of) ? says : Line.Of("goals/so-far", ("step", says), ("has", Amount.Of(has.Hundredths / Amount.Of(1).Hundredths)), ("asks", of));
    }

    /// <summary>"build/inn", "building/gate", "jobs/prestige", or a page by its name.</summary>
    internal static GoalWay WayOf(Reading reading, GoalStep step)
    {
        string[] to = step.LeadsTo.Split('/');
        Key<BuildingKind>? building = to.Length > 1 && reading.Find(new Key<BuildingKind>(to[1])) is { } kind ? kind.Key : null;
        return (to[0], building) switch
        {
            // A step that names its building leads to that one, whatever its family.
            ("build", _) => step.When is [BuildingStands { Building: var wanted }] ? new GoalWay.ToBuild(BuildShown.FamilyOf(wanted), wanted) : new GoalWay.ToBuild(FamilyOf(to[1]), null),
            ("building", { } one) => Into(one, step.When.Any(IsAboutUpgrades)),
            ("jobs", _) => new GoalWay.ToJobs(building is { } works && reading.Standing(works) is not null ? works : null),
            ("side-quests", _) => Into(new("contracts-office"), isToUpgrades: false),
            ("squad", _) => new GoalWay.ToSquad(),
            ("recruits", _) => new GoalWay.ToRecruits(),
            _ => new GoalWay.ToPage(PageOf(step.LeadsTo)),
        };

        GoalWay Into(Key<BuildingKind> one, bool isToUpgrades) => reading.Standing(one) is null ? new GoalWay.ToBuild(BuildShown.FamilyOf(one), one) : new GoalWay.ToBuilding(one, isToUpgrades);
    }

    private static bool IsAboutUpgrades(Condition asked) => asked switch
    {
        AnyOf any => any.These.Any(IsAboutUpgrades),
        UpgradeIsBought or SomeUpgrades or BuildingStands { Tier: > 1 } => true,
        _ => false,
    };

    /// <summary>By the group a building has in the rules; on the shelf they lie in families.</summary>
    private static BuildFamily FamilyOf(string group) => group switch
    {
        "gatherers" or "workshops" => BuildFamily.Industry,
        "captives" => BuildFamily.Thralls,
        "prestige" => BuildFamily.Prestige,
        "morale" => BuildFamily.Morale,
        _ => throw new ArgumentOutOfRangeException(nameof(group), group, "The shelf has no such family."),
    };

    private static Goes PageOf(string name) => name switch
    {
        "fort" => Goes.Rooms,
        "toggles" => Goes.Toggles,
        "week" => Goes.EndWeek,
        "items" => Goes.Inventory,
        "factions" => Goes.Embassy,
        "fortune" => Goes.Fortune,
        "prestige" => Goes.Prestige,
        "quests" => Goes.Quests,
        "morale" => Goes.Morale,
        "terror" => Goes.Terror,
        "relics" => Goes.Relics,
        "people" => Goes.People,
        "goods" => Goes.Goods,
        "captives" => Goes.Captives,
        _ => throw new ArgumentOutOfRangeException(nameof(name), name, "No step can lead there."),
    };
}
