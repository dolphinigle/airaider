using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>A kind of clip every voice has: a greeting, a grumble, a cry in a fight.</summary>
public sealed record Noise(Key<Noise> Key) : IRow<Noise>
{
    /// <summary>A written line can be said this way. The others belong to what is done: hurt, sent on a quest.</summary>
    public bool Expresses { get; init; }
}

/// <summary>How somebody sounds: an archetype, or a disposition of captives and thralls. Whoever has none yet is silent.</summary>
/// <param name="Clips">How many there are of each kind.</param>
public sealed record Voice(Key<Voice> Key, Gender Gender, ImmutableSortedDictionary<Key<Noise>, int> Clips) : IRow<Voice>
{
    public Key<Archetype>? Archetype { get; init; }
    public Key<Disposition>? Disposition { get; init; }
}

/// <summary>Whether somebody says the same at a moment whatever they can do, or has other lines for each skill.</summary>
public enum LinesBy { Voice, Skill, SkillOrStyle }

/// <summary>When somebody can say something. The lines themselves are words of a big kind, a file for each voice.</summary>
/// <param name="Who">Merc, Thrall or both.</param>
public sealed record Moment(Key<Moment> Key, Seq<Standing> Who, string About) : IRow<Moment>
{
    public LinesBy By { get; init; }
    /// <summary>With lines for each skill: there are others that fit whatever they can do.</summary>
    public bool HasCommonLines { get; init; }
    /// <summary>So many lines the AI writes for it, for one person alone. None: they say what the game has for them.</summary>
    public int FromAi { get; init; }
    /// <summary>What is heard at this moment whatever is said. None: each line has its own.</summary>
    public Key<Noise>? Clip { get; init; }
}
