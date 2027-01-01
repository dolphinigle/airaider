using Misfits.Core;

namespace Misfits.Units;

/// <summary>Whom a move hits, always from the front.</summary>
public enum Reach { Front, FrontAndNext, FrontTwo, All }

public enum Speed { Normal, Slow, Quick }

/// <summary>One thing a move or a mod does beside its hit. Fight knows them all and adds them.</summary>
public abstract record MovePart;

/// <summary>What an attack is made of. Every attack is one move, with mods upon it.</summary>
/// <param name="Hit">How much of a plain hit each one struck takes.</param>
/// <param name="Classes">Whose attack it can be. None: only foes have it.</param>
[Words("name", "flavor")]
public sealed record Move(Key<Move> Key, Reach Reach, Share Hit, Seq<Key<Skill>> Classes) : IRow<Move>
{
    /// <summary>What the second one takes, where it is less.</summary>
    public Share HitOnNext { get; init; }
    public Speed Speed { get; init; }
    public Seq<MovePart> Does { get; init; } = [];
}

/// <param name="Does">Added to what the move does.</param>
[Words("name", "flavor")]
public sealed record Mod(Key<Mod> Key, Seq<MovePart> Does) : IRow<Mod>
{
    public Seq<Key<Move>> NotOn { get; init; } = [];
    public bool OnlyOnSingleFoe { get; init; }
    /// <summary>The attack becomes one of fire, frost ...: only for a class that has an element sometimes.</summary>
    public bool BringsElement { get; init; }
    /// <summary>Foes with stars have it too.</summary>
    public bool ForFoes { get; init; }

    public bool Fits(Move move) => !NotOn.Contains(move.Key) && (!OnlyOnSingleFoe || move.Reach == Reach.Front);
}

/// <summary>A mod that raises who has it, not the hit. One at most.</summary>
[Words("name")]
public sealed record Passive(Key<Passive> Key, Seq<BonusRow> Bonuses) : IRow<Passive>;

[Words("name", "flavor")]
public sealed record DamageKind(Key<DamageKind> Key) : IRow<DamageKind>
{
    /// <summary>One of those a Magic fighter is born with.</summary>
    public bool IsMagic { get; init; }
}

/// <summary>How somebody of a class fights, to look at and to write about. It changes nothing but, for a few, the kind of damage.</summary>
[Words("name", "flavor")]
public sealed record Style(Key<Style> Key, Key<Skill> Class) : IRow<Style>
{
    /// <summary>Only these; none: all.</summary>
    public Seq<Key<People>> Peoples { get; init; } = [];
    public Key<DamageKind>? Damage { get; init; }

    public bool Fits(Key<People> people) => Peoples.Count == 0 || Peoples.Contains(people);
}
