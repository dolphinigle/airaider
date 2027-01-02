using Misfits.Core;
using Misfits.Fort;

namespace Misfits.Records;

/// <summary>What goals teach about together: quests, Morale.</summary>
[Words("name")]
public sealed record GoalFamily(Key<GoalFamily> Key, int Order) : IRow<GoalFamily>;

/// <summary>A few things to do that teach how the game is played. Done once, a step stays done in every later company.</summary>
public sealed record Goal(Key<Goal> Key, int Order, Key<GoalFamily> Family, Seq<GoalStep> Steps) : IRow<Goal>, IWorded
{
    /// <summary>All of these must be done before it is open.</summary>
    public Seq<Key<Goal>> After { get; init; } = [];
    /// <summary>And this must be so besides: what it is about can be built.</summary>
    public Seq<Condition> OpensWhen { get; init; } = [];
    /// <summary>Its card opens by itself then, once. None: it waits in the menu.</summary>
    public Seq<Condition> Appears { get; init; } = [];
    /// <summary>It isn't in the menu either before it appears.</summary>
    public bool HiddenUntilThen { get; init; }
    /// <summary>The player follows it from the first day.</summary>
    public bool FromStart { get; init; }
    public bool IsHard { get; init; }
    /// <summary>One step leads to the next. Whatever is done counts all the same.</summary>
    public bool InOrder { get; init; }
    /// <summary>A line says what it is about. None: its name and its steps say it.</summary>
    public bool HasAbout { get; init; }
    /// <summary>None: nothing is drawn for it yet.</summary>
    public Key<Decoration>? Wins { get; init; }

    public IEnumerable<string> Words =>
    [
        "name",
        .. HasAbout ? ["about"] : Array.Empty<string>(),
        .. Steps.Select(step => $"step/{step.Name}"),
        .. Steps.Where(step => step.IsExplained).Select(step => $"how/{step.Name}"),
    ];
}

/// <param name="Name">Its own among the steps of the goal. A player's finished steps are kept by it for good.</param>
/// <param name="When">As things stand, or of a deed when it is told. Somebody unnamed in it is anybody.</param>
/// <param name="LeadsTo">Where its button goes: a page of the game, or one with what it is about, "building/war-room".</param>
public sealed record GoalStep(string Name, Seq<Condition> When, string LeadsTo)
{
    /// <summary>A second line says how.</summary>
    public bool IsExplained { get; init; }
    /// <summary>Of the buildings that will do it names the one somebody of the company is best for (D-1103 point 4697).</summary>
    public bool NamesTheBest { get; init; }
}

/// <summary>In this company or in an earlier one.</summary>
public sealed record GoalIsDone(Key<Goal> Goal) : Condition;

/// <summary>It can't be done yet: what it asks for is still to be made.</summary>
public sealed record NotYet(string WaitsFor) : Condition;
