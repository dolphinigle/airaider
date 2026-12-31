using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Fight;

/// <summary>How strong a foe is beside the others of its fight: most are normal, some fights have an elite, the last one of a quest a boss.</summary>
public enum Rank { Normal, Elite, Boss }

/// <summary>How a foe fights: from the back with one big weapon, in front with a shield.</summary>
/// <param name="Class">What its hits count as.</param>
/// <param name="Places">How well it stands in each place, front to back. It is best where the number is highest; nought: never there.</param>
/// <param name="Hp">How much of what it is worth goes into its HP. The rest is damage.</param>
/// <param name="Moves">It has one of them, all as often.</param>
/// <param name="About">For whoever writes or draws one.</param>
[Words("name")]
public sealed record FoeClass(Key<FoeClass> Key, Key<Skill> Class, Seq<int> Places, Share Hp, Seq<Key<Move>> Moves, string About) : IRow<FoeClass>
{
    /// <summary>The hit of a move where it is another than everybody's.</summary>
    public ImmutableSortedDictionary<Key<Move>, Share> Hits { get; init; } = ImmutableSortedDictionary<Key<Move>, Share>.Empty;

    public Share HitOf(Move move) => Hits.GetValueOrDefault(move.Key, move.Hit);
}

/// <summary>Bandits, vampires, the Orc Horde: who is met in one place.</summary>
/// <param name="Classes">How often each comes, beside the others. Who isn't here has no picture and never does.</param>
/// <param name="About">For whoever writes or draws them.</param>
[Words("name", "line")]
public sealed record EnemyKind(Key<EnemyKind> Key, ImmutableSortedDictionary<Key<FoeClass>, Share> Classes, string About) : IRow<EnemyKind>
{
    /// <summary>Takes little of this.</summary>
    public Key<DamageKind>? Resists { get; init; }
    /// <summary>Takes much of this.</summary>
    public Key<DamageKind>? WeakTo { get; init; }
    /// <summary>They come to the fort, too.</summary>
    public bool Raids { get; init; }
}

/// <summary>One drawn enemy. How strong it is comes from kind, class, rank and level, never from here.</summary>
/// <param name="Member">What it is among its kind: "living statues".</param>
/// <param name="About">For whoever gives it a name.</param>
public sealed record Enemy(Key<Enemy> Key, Key<EnemyKind> Kind, Key<FoeClass> Class, Rank Rank, EnemySounds Sounds, string Member, string About) : IRow<Enemy>
{
    /// <summary>None: neither, a beast or a thing. It is shown whoever is switched off.</summary>
    public Gender? Sex { get; init; }
}

/// <param name="Struck">What is heard when it is hit, by what it is made of: "flesh".</param>
public sealed record EnemySounds(AttackSounds Attack, string Struck)
{
    /// <summary>What lies under that: the flesh under the mail.</summary>
    public string? Under { get; init; }
    /// <summary>Whose cry it has. None: a man's or a woman's.</summary>
    public string? Cry { get; init; }
}

/// <summary>What a boss may be called after: "Warden", "Queen".</summary>
[Words("name")]
public sealed record BossWord(Key<BossWord> Key) : IRow<BossWord>
{
    /// <summary>Only for a man or a woman, no beast and no thing.</summary>
    public bool ForPeople { get; init; }
    public Gender? OnlyFor { get; init; }
}
