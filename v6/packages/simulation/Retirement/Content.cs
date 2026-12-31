using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Retirement;

/// <summary>How many of those who retired it keeps track of, at each tier.</summary>
public sealed record KeepsRetired(Seq<int> ByTier) : Ability;

public sealed record SomebodyRetired : Condition;

public sealed record RetiredLivesIn(Key<NewHome> Home) : Condition;

/// <summary>Where somebody lives now. One picture shows it, with nobody in it.</summary>
/// <param name="Zones">The countries that have such a home.</param>
/// <param name="About">What it looks like, for the AI.</param>
[Words("name")]
public sealed record NewHome(Key<NewHome> Key, Seq<Key<Faction>> Zones, string About) : IRow<NewHome>;

/// <summary>What somebody does now; doing nothing is one too.</summary>
[Words("name", "retires-1", "retires-2", "retires-3", "retires-4", "retires-5", "returns-1", "returns-2", "returns-3", "returns-4", "returns-5")]
public sealed record NewJob(Key<NewJob> Key, Seq<Key<NewHome>> Homes) : IRow<NewJob>
{
    /// <summary>What leads to it. None: it is for everybody.</summary>
    public Seq<Key<Skill>> Skills { get; init; } = [];

    /// <summary>The paper's titles as somebody leaves for it, and as they come back from it.</summary>
    internal const int Titles = 5;
}

/// <summary>What somebody does in the picture of their home. Work is the craft their figure was drawn with.</summary>
public enum HomePose { Work, Leisure, Rest, Talk, Walk, Celebrate, Idle, Angry, Attack }

public sealed record Life(Key<NewJob> Job, Key<NewHome> Home, HomePose Pose);

/// <summary>Whoever writes such letters: an archetype, a man or a woman. The letters themselves are words of a big kind, and lie in the order of what stands here.</summary>
/// <param name="Greetings">So many go with any life.</param>
/// <param name="Low">The lives they may lead, by their best skill.</param>
/// <param name="High">The same for a master of it.</param>
public sealed record LetterVoice(
    Key<LetterVoice> Key,
    Key<Archetype> Archetype,
    Gender Gender,
    int Greetings,
    ImmutableSortedDictionary<Key<Skill>, Seq<Life>> Low,
    ImmutableSortedDictionary<Key<Skill>, Seq<Life>> High) : IRow<LetterVoice>
{
    public Seq<Life> LivesOf(Key<Skill> best, bool isMaster) => (isMaster ? High : Low)[best];
}

/// <summary>Something a letter can tell of.</summary>
/// <param name="Versions">So many texts everybody has for it.</param>
public sealed record LetterMemory(Key<LetterMemory> Key, int Versions) : IRow<LetterMemory>
{
    /// <summary>What is filled into its texts: name, place, skill.</summary>
    public Seq<string> With { get; init; } = [];
    /// <summary>A letter tells it though it is less rare than Epic.</summary>
    public bool IsToldLikeEpic { get; init; }
    /// <summary>Only when there is nothing better to tell, and then one of these alone.</summary>
    public bool IsLastResort { get; init; }
}

/// <param name="WeeksAsMerc">After so many one may retire.</param>
/// <param name="MasterFrom">From this level of their best skill on they lead the grander life.</param>
public sealed record RetirementNumbers(
    Key<RetirementNumbers> Key, int WeeksAsMerc, int MasterFrom, int LeastMemories, int MostMemories, RetirementMoments Moments, LongestFromAi LongestFromAi) : IRow<RetirementNumbers>;

/// <summary>When somebody says something about it: a partner, relative or best friend, or else a comrade; and whoever is back themselves.</summary>
public sealed record RetirementMoments(Key<Moment> ClosestRetired, Key<Moment> ComradeRetired, Key<Moment> ClosestIsBack, Key<Moment> ComradeIsBack, Key<Moment> IAmBack);

/// <summary>In letters: what the AI writes that is longer isn't taken.</summary>
public sealed record LongestFromAi(int Job, int Title, int Greeting, int Life, int Memory, int Farewell, int Remark);
