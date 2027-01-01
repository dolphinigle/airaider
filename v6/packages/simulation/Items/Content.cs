using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Items;

public sealed record OpensInventory : Ability;

public sealed record OpensBattleItems : Ability;

/// <summary>How seldom something is found: Common to Mythic++.</summary>
/// <param name="Order">From 1, the most common.</param>
/// <param name="Odds">How often it comes out of a chest of each star, beside the others. What is found anywhere else comes as out of the poorest chest.</param>
[Words("name")]
public sealed record Rarity(Key<Rarity> Key, int Order, [property: FromBalance] ImmutableSortedDictionary<Star, int> Odds) : IRow<Rarity>;

/// <summary>Whether one of this kind is for a single skill: "Raise Cooking".</summary>
public enum NamesSkill { Never, Sometimes, Always }

/// <summary>Something used up once: a potion, a book, an orb.</summary>
/// <param name="Stars">Those it comes in. None: it is the same for everybody and shows none.</param>
/// <param name="Rarities">Of one of each star, in the same order; without stars the one it has.</param>
/// <param name="Worths">In gold, the same way.</param>
public sealed record ItemKind(Key<ItemKind> Key, int Order, Seq<Star> Stars, Use Does, Seq<Key<Rarity>> Rarities, [property: FromBalance] Seq<Amount> Worths) : IRow<ItemKind>, IWorded
{
    public NamesSkill NamesSkill { get; init; }
    /// <summary>What it can be found as. None: only who gives it by name has it.</summary>
    public Seq<FoundAs> Found { get; init; } = [];

    public IEnumerable<string> Words =>
    [
        .. NamesSkill == NamesSkill.Always ? Array.Empty<string>() : ["name", "does"],
        .. NamesSkill == NamesSkill.Never ? Array.Empty<string>() : ["name-with-skill", "does-with-skill"],
    ];
}

/// <param name="Stars">Equally likely. None: as many as whoever gives it pays for, the fewest where nobody pays.</param>
public sealed record FoundAs(Key<Rarity> Rarity, Seq<Star> Stars);

/// <summary>One a person, taken along to a quest. It is never stocked: the goods for it are used up as the squad leaves.</summary>
/// <param name="Goods">The same worth of each.</param>
[Words("name", "flavor")]
public sealed record BattleItem(Key<BattleItem> Key, int Tier, Seq<Key<Good>> Goods, Seq<BattlePart> Does) : IRow<BattleItem>
{
    /// <summary>Only for who fights so; none: for everybody.</summary>
    public Key<Skill>? OnlyFor { get; init; }
    /// <summary>None: it comes with the building.</summary>
    public Key<UpgradeKind>? UnlockedBy { get; init; }
    public bool OneASquad { get; init; }
}

/// <summary>One thing a battle item does. Whoever plays the fight or the checks knows its kinds and adds them.</summary>
public abstract record BattlePart;

/// <summary>The squad is likelier to pass a check: so much is added, and then it is so many times as likely.</summary>
public sealed record HelpsAtChecks : BattlePart
{
    public Share Plus { get; init; }
    public Share Times { get; init; } = Share.All;
}

/// <summary>An item that content gives by its name: a rung's, an event's.</summary>
/// <param name="Star">None, where the kind has none.</param>
/// <param name="Skill">Only of one for a single skill.</param>
public sealed record GiveItem(Key<ItemKind> Item, Star? Star = null, Key<Skill>? Skill = null) : Effect;

/// <param name="SellShare">Of what an item is worth.</param>
/// <param name="FirstGift">So rare is the one that comes with the first building that opens the inventory.</param>
/// <param name="BattleItemWork">What a battle item of each tier uses up, as a share of the work of one person's part in the quest.</param>
public sealed record ItemNumbers(Key<ItemNumbers> Key, Share SellShare, Key<Rarity> FirstGift, [property: FromBalance] Seq<Share> BattleItemWork) : IRow<ItemNumbers>;
