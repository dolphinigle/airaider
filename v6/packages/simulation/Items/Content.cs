using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Items;

public sealed record OpensInventory : Ability;

public sealed record OpensBattleItems : Ability;

/// <summary>Whether one of this kind is for a single skill: "Raise Cooking".</summary>
public enum NamesSkill { Never, Sometimes, Always }

/// <summary>Something used up on somebody: a potion, a book. What it does comes from the modules that can do it.</summary>
/// <param name="Stars">Those it comes in. None: it is the same for everybody and shows none.</param>
/// <param name="Worths">What one of each star is worth in gold, in the same order; without stars the one worth it has.</param>
public sealed record ItemKind(Key<ItemKind> Key, int Order, Seq<Star> Stars, [property: FromBalance] Seq<Amount> Worths) : IRow<ItemKind>, IWorded
{
    public NamesSkill NamesSkill { get; init; }

    public IEnumerable<string> Words =>
    [
        .. NamesSkill == NamesSkill.Always ? Array.Empty<string>() : ["name"],
        .. NamesSkill == NamesSkill.Never ? Array.Empty<string>() : ["name-with-skill"],
    ];
}

/// <summary>One a person, taken along to a quest. It is never stocked: the goods for it are used up as the squad leaves.</summary>
/// <param name="Goods">The same worth of each.</param>
[Words("name")]
public sealed record BattleItem(Key<BattleItem> Key, int Tier, Seq<Key<Good>> Goods) : IRow<BattleItem>
{
    /// <summary>Only for who fights so; none: for everybody.</summary>
    public Key<Skill>? OnlyFor { get; init; }
    /// <summary>None: it comes with the building.</summary>
    public Key<UpgradeKind>? UnlockedBy { get; init; }
    public bool OneASquad { get; init; }
}
