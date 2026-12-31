using Misfits.Core;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Fight;

public enum Side { Squad, Foes }

/// <summary>One who fights: which side, and which of it, from the front.</summary>
public readonly record struct Who(Side Side, int Number)
{
    public override string ToString() => $"{Side} {Number + 1}";
}

/// <summary>Something that makes one of ours hit harder or softer all fight long, and why: a friend beside them, a strengthening on the way.</summary>
public sealed record Factor(Line Why, Share Times);

/// <summary>One of ours as they go into a fight.</summary>
/// <param name="Class">The skill for fighting their attack is of.</param>
/// <param name="Hit">What their move does at 100%, with what its mods add.</param>
/// <param name="Damage">What they do in a second without move and mods. What they heal and block goes by it.</param>
public sealed record Fighter(Id<Unit> Unit, Key<Skill> Class, Amount Hp, Amount MaxHp, Amount Hit, Amount Damage, Time Cooldown, Share Critical, Key<Move> Move, Seq<Key<Mod>> Mods, Key<DamageKind> Element)
{
    /// <summary>How much of an effect they bring about. Less than all: they have no skill for fighting.</summary>
    public Share Effect { get; init; } = Share.All;
    public Key<BattleItem>? Item { get; init; }
    /// <summary>It works once a quest, and has.</summary>
    public bool IsItemSpent { get; init; }
    public Seq<Factor> Factors { get; init; } = [];

    public bool IsImprovised => Effect != Share.All;
}

public sealed record StarredMod(Key<FoeMod> Mod, Star Star);

/// <summary>One foe, dealt with the quest and never changed after.</summary>
/// <param name="Hp">All of it, with what its stars add.</param>
/// <param name="Hit">What its move does at 100%, with what its mods and stars add.</param>
public sealed record Foe(Key<FoeClass> Class, Rank Rank, Key<Move> Move, Seq<Key<Mod>> Mods, Seq<StarredMod> Starred, Amount Hp, Amount Hit, Time Cooldown)
{
    /// <summary>What it takes of a hit. Its stars may have made that less.</summary>
    public Share Takes { get; init; } = Share.All;
    /// <summary>What its hits do once more over the next seconds.</summary>
    public Share Poison { get; init; }
    /// <summary>Which of those drawn it is.</summary>
    public Key<Enemy>? Drawn { get; init; }
    /// <summary>Thrown with it: which of all the names of its kind it has.</summary>
    public int Naming { get; init; }
}

/// <summary>All that goes into a fight. The same one, with the same luck, always comes out the same.</summary>
/// <param name="Squad">Front to back, with whoever fell in an earlier fight.</param>
/// <param name="Level">Of the quest.</param>
public sealed record Bout(Seq<Fighter> Squad, Seq<Foe> Foes, Key<EnemyKind> Kind, Key<Difficulty> Difficulty, int Level)
{
    /// <summary>On every foe: the one a battle item answers, and in a nightmare the other.</summary>
    public Seq<Key<FoeMod>> Mods { get; init; } = [];
    /// <summary>What lies on the quest may give the foes more HP.</summary>
    public Share FoeHp { get; init; } = Share.All;
}
