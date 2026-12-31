using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Items;
using Misfits.Stock;

namespace Misfits.Finds;

/// <summary>Loot is wanted for so much gold.</summary>
/// <param name="Difficulty">It says how rare things are, how often it is just gold, and how good people are.</param>
public sealed record PullOrder(Amount Budget, Key<Difficulty> Difficulty, int Level)
{
    /// <summary>None: those of the game. A faction has its own.</summary>
    public Seq<LootRow>? Rows { get; init; }
    /// <summary>None: as often as from such a quest.</summary>
    public Share? Gold { get; init; }
    /// <summary>These come so many times as often.</summary>
    public Seq<Key<LootRow>> Wanted { get; init; } = [];
    public int WantedTimes { get; init; } = 1;
    /// <summary>Whether one of these comes is only so likely as it would be.</summary>
    public Seq<Key<LootRow>> Unwanted { get; init; } = [];
    public Share UnwantedTimes { get; init; } = Share.All;
    /// <summary>Promised about whoever is found.</summary>
    public Seq<Units.Lean> Leans { get; init; } = [];
}

/// <summary>A budget becomes things. Whatever is not spent on them is gold.</summary>
public static class Pulling
{
    public static Seq<Loot> Pull(this Reading reading, Dice dice, PullOrder order)
    {
        LootOdds odds = reading.OddsOf(order.Difficulty);
        return new Puller(reading, order, odds.Rarities, order.Gold ?? odds.Gold, isInChest: false).Pull(dice);
    }

    /// <summary>What is in a chest that was won there; from nowhere, it goes by its stars, and no draw is just gold.</summary>
    internal static Seq<Loot> PullForChest(this Reading reading, Dice dice, NewFind chest, Amount worth)
    {
        Key<Difficulty> peopleFrom = chest.WonAt ?? new(reading.Defs<LootOdds>().Where(odds => odds.ChestFrom <= chest.Star).MaxBy(odds => odds.ChestFrom)!.Key.Name);
        PullOrder order = new(worth, peopleFrom, chest.Level) { Leans = chest.Leans };
        LootOdds odds = reading.OddsOf(peopleFrom);
        return (chest.WonAt is null
            ? new Puller(reading, order, reading.Defs<Rarity>().ToImmutableSortedDictionary(rarity => rarity.Key, rarity => rarity.Odds[chest.Star]), Share.None, isInChest: true)
            : new Puller(reading, order, odds.Rarities, odds.Gold, isInChest: true)).Pull(dice);
    }

    /// <summary>How surely the first draw of a pull brings each row. What is missing to the whole is gold.</summary>
    public static ImmutableSortedDictionary<Key<LootRow>, Share> RowChances(this Reading reading, PullOrder order)
    {
        LootOdds odds = reading.OddsOf(order.Difficulty);
        return new Puller(reading, order, odds.Rarities, order.Gold ?? odds.Gold, isInChest: false).Chances();
    }

    /// <summary>All to whom it belongs: gold, goods and items at once, the rest unopened.</summary>
    public static void GiveLoot(this Change change, Seq<Loot> loot, Source from)
    {
        foreach (Loot one in loot)
            if (one is CoveredLoot covered) change.AddCovered(covered.Find, from);
            else change.GiveOpen(one, from);
        change.Tell(new LootGiven(loot, from));
    }

    internal static void GiveOpen(this Change change, Loot loot, Source from)
    {
        if (loot is HoldingLoot holding) change.Gain(holding.What, holding.HowMuch, from.Says);
        else if (loot is ItemLoot item) change.GiveItem(item.Item);
        else throw new InvalidOperationException($"{loot} lies under a cover.");
    }

    /// <summary>The tier of what is found, made and built at this level.</summary>
    public static int TierAt(this Reading reading, int level) => Math.Max(1, reading.The<FindNumbers>().TiersFrom.Count(from => from <= level));
}
