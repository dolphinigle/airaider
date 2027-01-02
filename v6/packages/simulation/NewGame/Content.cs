using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.NewGame;

/// <summary>Which world a company begins in, and with what. There is one so far.</summary>
/// <param name="Buildings">They stand there from the first day.</param>
/// <param name="AlsoPaid">What these cost is given besides, for the player builds them first.</param>
/// <param name="Names">Ideas for what the company could be called.</param>
[Words("name", "title", "story-title", "story")]
public sealed record Scenario(
    Key<Scenario> Key,
    Seq<Key<BuildingKind>> Buildings,
    Seq<Key<BuildingKind>> AlsoPaid,
    Amount Gold,
    ImmutableSortedDictionary<Key<Good>, Amount> Goods,
    CompanyNames Names) : IRow<Scenario>
{
    /// <summary>What the player's own person is called, unless they say otherwise: "Captain".</summary>
    public const string Title = "title";
}

/// <summary>"The Iron Wolves": any first word goes with any second, but for the pairs that never do.</summary>
public sealed record CompanyNames(Seq<string> First, Seq<string> Second, Seq<Seq<string>> Never)
{
    internal string Deal(Dice dice)
    {
        while (true)
        {
            (string first, string second) = (dice.Pick(First), dice.Pick(Second));
            if (!Never.Any(pair => pair[0] == first && pair[1] == second)) return $"The {first} {second}";
        }
    }
}

/// <summary>How hard the whole game is.</summary>
/// <param name="Order">The hardest first.</param>
[Words("name", "for", "recommended")]
public sealed record GameDifficulty(Key<GameDifficulty> Key, int Order) : IRow<GameDifficulty>
{
    public bool IsDefault { get; init; }
    /// <summary>What it gives the whole game. The hardest gives nothing.</summary>
    public Seq<BonusRow> Bonuses { get; init; } = [];
}

/// <summary>What the player has for a person they make themselves, and what each thing costs. What is worse than usual gives points back.</summary>
/// <param name="Budget">At the very start.</param>
/// <param name="ForAGoal">So many more for each goal done in any game.</param>
/// <param name="ForAnEpithet">And for each epithet that was ever earned.</param>
/// <param name="Skills">All of it, by the star. With the star everybody has it costs nothing.</param>
/// <param name="Attributes">All of it, by the whole number.</param>
/// <param name="Traits">Those that can be had.</param>
/// <param name="Promised">A person who is rolled surely has one skill with so many stars, or more.</param>
public sealed record SelfPrices(
    Key<SelfPrices> Key,
    int Budget,
    int ForAGoal,
    int ForAnEpithet,
    ImmutableSortedDictionary<Star, int> Skills,
    ImmutableSortedDictionary<Amount, int> Attributes,
    ImmutableSortedDictionary<Key<Trait>, int> Traits,
    Star Promised) : IRow<SelfPrices>;

/// <summary>Patterns and emblems that are shown together.</summary>
[Words("name")]
public sealed record FlagFamily(Key<FlagFamily> Key, int Order) : IRow<FlagFamily>
{
    public bool IsOfEmblems { get; init; }
}

[Words("name")]
public sealed record FlagPattern(Key<FlagPattern> Key, int Order, Key<FlagFamily> Family) : IRow<FlagPattern>;

[Words("name")]
public sealed record FlagEmblem(Key<FlagEmblem> Key, int Order, Key<FlagFamily> Family) : IRow<FlagEmblem>;

/// <param name="Code">#2f6fc0.</param>
[Words("name")]
public sealed record FlagColour(Key<FlagColour> Key, int Order, string Code) : IRow<FlagColour>
{
    private const int Red = 30, Green = 59, Blue = 11, Hundred = 100;

    /// <summary>As bright as the eye sees it, 0 to 255.</summary>
    public int Brightness => (Red * Part(0) + Green * Part(1) + Blue * Part(2)) / Hundred;

    private int Part(int which) => Convert.ToInt32(Code.Substring(1 + 2 * which, 2), 16);
}

/// <param name="Usual">Of a company that never chose one.</param>
/// <param name="Smallest">The emblem, in hundredths of its usual size.</param>
/// <param name="Dealt">What the die keeps to. The player need not.</param>
public sealed record FlagNumbers(Key<FlagNumbers> Key, Flag Usual, int Smallest, int Largest, int SizeStep, FlagDie Dealt) : IRow<FlagNumbers>;

/// <summary>So far apart, in brightness, are the colours the die deals, so that one sees pattern and emblem.</summary>
/// <param name="Cloths">The two of the cloth.</param>
/// <param name="OnCloth">The emblem and the cloth.</param>
/// <param name="OnSecond">The emblem and the pattern.</param>
public sealed record FlagDie(int Cloths, int OnCloth, int OnSecond, int Smallest, int Largest);
