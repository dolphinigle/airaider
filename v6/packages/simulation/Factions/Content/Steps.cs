using Misfits.Core;
using Misfits.Fight;

namespace Misfits.Factions;

/// <summary>How a faction feels about us, by its favour. It holds until the favour of the next one is there.</summary>
/// <param name="GiftWork">What a week of a gift is worth, in work. 0: the gifts stay as they were.</param>
/// <param name="PeopleTake">So much of a week's work goes into the people they send from here on. 0: these stay as they were.</param>
public sealed record FavourStep(Key<FavourStep> Key, [property: FromBalance] Amount GiftWork, [property: FromBalance] Share PeopleTake) : IRow<FavourStep>, IWorded
{
    /// <summary>With so much favour. None: with whatever is less than the next one asks.</summary>
    public Amount? From { get; init; }
    /// <summary>So much this faction counts when somebody brings a quest or a request. 0: it brings none.</summary>
    public int Shares { get; init; }
    /// <summary>What a gift is like from here on.</summary>
    public GiftLike? Gift { get; init; }
    /// <summary>These have a word of their own for it.</summary>
    public Seq<Key<Faction>> NamedBy { get; init; } = [];

    IEnumerable<string> IWorded.Words => NamedBy.Count == 0 ? ["name"] : NamedBy.Select(faction => faction.Name);
}

/// <summary>As good as what comes from such a quest.</summary>
public sealed record GiftLike(Key<Difficulty> Difficulty, int Level);

/// <summary>At so much favour, so much of it goes in a week.</summary>
public sealed record DecayPoint(Amount At, Amount Goes);
