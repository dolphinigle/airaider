using Misfits.Core;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Records;
using Misfits.Units;

namespace Misfits.NewGame;

/// <summary>A pattern on a cloth of two colours, and an emblem on it.</summary>
/// <param name="Size">The emblem's, in hundredths of the usual one.</param>
public sealed record Flag(Key<FlagPattern> Pattern, Key<FlagEmblem> Emblem, Key<FlagColour> Cloth, Key<FlagColour> Second, Key<FlagColour> EmblemColour, int Size);

/// <summary>What the company is called and how hard its game is. It is there as soon as the player begins to choose.</summary>
/// <param name="Dealt">How often an idea was dealt, for a name or a flag: the next one is another.</param>
internal sealed record TheCompany(Key<Scenario> Scenario, Key<GameDifficulty> Difficulty, string Name, Flag Flag, int Dealt)
{
    /// <summary>In an earlier company the ladder opened it.</summary>
    public bool MayCourtFromStart { get; init; }
}

/// <summary>What the player wants of the next person they roll. None: whoever comes.</summary>
public sealed record Wish(Gender? Gender, Key<People>? People);

/// <param name="Number">How often they have rolled.</param>
/// <param name="Wished">What they wanted of this one.</param>
internal sealed record Rolled(int Number, Wish Wished);

/// <summary>Steps of a goal that are done.</summary>
public sealed record GoalSteps(Key<Goal> Goal, Seq<string> Done);

/// <summary>What the player brings from all games before.</summary>
/// <param name="Epithets">How many of them they have ever earned.</param>
public sealed record PlayedBefore(Seq<GoalSteps> Goals, int Epithets, Seq<Key<Decoration>> Decorations)
{
    public static readonly PlayedBefore Nothing = new([], 0, []);

    /// <summary>All of one goal, in any company: from then on they may make a person of their own.</summary>
    public bool HasDoneAGoal { get; init; }

    /// <summary>They may choose a Love Interest from the first day.</summary>
    public bool MayCourt { get; init; }

    /// <summary>What they said of the last person they made their own.</summary>
    public Flavor LastSelf { get; init; } = Flavor.None;
}

/// <summary>Everything that is chosen before a company begins. Then it is gone.</summary>
/// <param name="FromDice">The person who was rolled.</param>
/// <param name="FromChoices">The one the player makes. Both are there until the company begins.</param>
/// <param name="IsMade">It will be the one the player makes.</param>
internal sealed record Draft(Id<Unit> FromDice, Id<Unit> FromChoices, bool IsMade, Wish Wish, Rolled Rolled, SelfMade Choices, Flavor Says, PlayedBefore Before, Key<Place> Home)
{
    /// <summary>The player has changed something that counts of the one they make.</summary>
    public bool IsTheirOwn { get; init; }
    /// <summary>The last one that was dealt as an idea.</summary>
    public FullName? DealtName { get; init; }
    /// <summary>None: nobody wrote one.</summary>
    public FullName? WrittenName => Says.Name == DealtName ? null : Says.Name;
}

internal static class NewGameState
{
    public static readonly Pen<Held<TheCompany>> Company = new("the-company", 1, new(null));
    public static readonly Pen<Held<Draft>> Draft = new("new-company", 1, new(null));
}

/// <summary>Something that is there or not.</summary>
internal sealed record Held<T>(T? It) where T : class;
