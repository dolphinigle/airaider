using Misfits.Core;
using Misfits.Items;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Finds;

/// <summary>One thing a pull of loot can bring.</summary>
/// <param name="Weight">How often it comes beside the others that can come as rare as was thrown.</param>
public sealed record LootRow(Key<LootRow> Key, [property: FromBalance] Amount Weight, Holds Holds) : IRow<LootRow>
{
    /// <summary>What it takes of the budget, for each gold it is worth.</summary>
    public Share Price { get; init; } = Share.All;
    public Seq<Condition> Needs { get; init; } = [];
}

/// <summary>What a row brings, and how rare that is.</summary>
public abstract record Holds;

/// <param name="Tiers">How rare goods of the first tier are, of the second ... It only decides how often goods come: which ones they are goes by the level.</param>
public sealed record HoldsGoods(Seq<Key<Rarity>> Tiers) : Holds;

/// <summary>Somebody under a cover.</summary>
/// <param name="As">Merc or Captive.</param>
/// <param name="Rarities">It can come with each of them. How many stars they have is thrown by where they come from.</param>
public sealed record HoldsUnit(Standing As, Seq<Key<Rarity>> Rarities) : Holds;

/// <summary>A relic under its cover. It takes all that is left, and that is what it is worth.</summary>
public sealed record HoldsRelic(Seq<FoundAs> Found) : Holds;

public sealed record HoldsChest(Seq<FoundAs> Found) : Holds;

/// <summary>An item, as rare as its own row says it is found.</summary>
public sealed record HoldsItem(Key<ItemKind> Item) : Holds
{
    /// <summary>How rare it is in this row. None: as its own row says.</summary>
    public Seq<FoundAs> Found { get; init; } = [];
    /// <summary>If it is for a skill, for one of these. None: for any.</summary>
    public Seq<Key<Skill>> Skills { get; init; } = [];
}

/// <summary>All that is left, in whole pieces of something that is no good: a faction's favour.</summary>
public sealed record HoldsAmount(Holding What, Key<Rarity> Rarity) : Holds;

/// <summary>Loot of somebody's own, in place of the game's.</summary>
public sealed record OwnLoot(Seq<LootRow> Rows)
{
    /// <summary>Whether a draw is just gold weighs so many times as much against everything else. 0: it never is.</summary>
    public int GoldTimes { get; init; } = 1;
    /// <summary>If a draw is goods, these weigh</summary>
    public Seq<Key<Good>> Goods { get; init; } = [];
    /// <summary>so many times as much as others.</summary>
    public int GoodsTimes { get; init; } = 1;
}
