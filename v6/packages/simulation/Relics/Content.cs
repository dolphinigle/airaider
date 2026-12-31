using Misfits.Core;
using Misfits.Fort;

namespace Misfits.Relics;

/// <summary>Relics can be given to people, and all of them are the stronger the higher the building.</summary>
public sealed record OpensRelics : Ability;

/// <summary>Two relics can be made into one.</summary>
public sealed record CombinesRelics : Ability;

/// <summary>What a relic does for who carries it.</summary>
/// <param name="OpensAt">How valuable a relic must be to have it, in the stars of its Value.</param>
/// <param name="Bonuses">For each star the relic has it at.</param>
public sealed record RelicEffect(Key<RelicEffect> Key, int OpensAt, [property: FromBalance] Seq<BonusRow> Bonuses) : IRow<RelicEffect>, IWorded
{
    /// <summary>How often it comes beside the others.</summary>
    public Share Weight { get; init; } = Share.All;

    /// <summary>One that raises a single skill, building or attribute is called what that is called.</summary>
    public IEnumerable<string> Words => Bonuses.Any(bonus => bonus.Of is not null) ? [] : ["name"];
}

/// <summary>What kind of thing a relic is, for events that ask for one ("a sword"). The player never reads it.</summary>
public sealed record RelicTag(Key<RelicTag> Key) : IRow<RelicTag>;

/// <summary>One finished thing, with a name, a story and a picture, which is called as its key. A relic is a thing of its strongest effect.</summary>
/// <param name="Star">For relics whose strongest effect has these stars, whole ones.</param>
[Words("name", "kind", "story")]
public sealed record Relic(Key<Relic> Key, Key<RelicEffect> Effect, int Star, Key<RelicTag> Tag) : IRow<Relic>;
