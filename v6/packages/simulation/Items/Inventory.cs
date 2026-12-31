using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;

namespace Misfits.Items;

/// <summary>What lies there, what it is worth, and what becomes of it. What is won before the inventory is open waits there.</summary>
public static class Inventory
{
    private static Refusal NoneLeft => Refusal.Because("items/none-left");
    private static Refusal NotOpen => Refusal.Because("items/not-open");

    /// <summary>In the order of the kinds, each with the most stars first.</summary>
    public static Seq<(Item Item, int HowMany)> Inventoried(this Reading reading) => reading.Of(ItemState.Piles.Table).Where(pile => pile.Value.Held > 0)
        .OrderBy(pile => reading.Def(pile.Key.Kind).Order).ThenByDescending(pile => pile.Key.Star).Select(pile => (pile.Key, pile.Value.Held)).ToSeq();

    public static int CountOf(this Reading reading, Item item) => reading.Row(ItemState.Piles.Table, item)?.Held ?? 0;

    /// <summary>Every item there ever was, each star and each skill by itself.</summary>
    public static Seq<Item> EverGained(this Reading reading) => reading.Of(ItemState.Piles.Table).Keys.ToSeq();

    public static Amount WorthOf(this Reading reading, Item item) => reading.Def(item.Kind) is var kind ? kind.Worths[PlaceOf(kind, item)] : default;

    public static Key<Rarity> RarityOf(this Reading reading, Item item) => reading.Def(item.Kind) is var kind ? kind.Rarities[PlaceOf(kind, item)] : default;

    public static Amount SellPrice(this Reading reading, Item item) => Rounding.DownToWhole((reading.WorthOf(item) * reading.The<ItemNumbers>().SellShare).Hundredths, 1);

    public static Line NameOf(this Reading reading, Item item) => item.Skill is { } skill
        ? Line.Of($"items/items/{item.Kind}/name-with-skill", ("skill", reading.NameOf(skill)))
        : reading.NameOf(item.Kind);

    /// <summary>Everything that can come of using it so, and how surely.</summary>
    public static Seq<May> MayCome(this Reading reading, UseItem use) => reading.Def(use.Item.Kind).Does.MayCome(reading, use.Item, use.On).ToSeq();

    public static void GiveItem(this Change change, Item item, int howMany = 1)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(howMany);
        PlaceOf(change.Now.Def(item.Kind), item);
        Pile pile = change.Now.Row(ItemState.Piles.Table, item) ?? Pile.None;
        change.Put(ItemState.Piles, item, new(pile.Held + howMany, pile.Gained + howMany));
        change.Tell(new ItemGained(item, howMany));
    }

    internal static void Add(Registry to)
    {
        to.Command<UseItem>(
            (reading, use) => reading.Def(use.Item.Kind).Does is var does && reading.CountOf(use.Item) == 0 ? NoneLeft : !does.IsOpen(reading) ? NotOpen : does.WhyNot(reading, use.Item, use.On),
            Use,
            throwsDice: true);
        to.Command<SellItem>((reading, sell) => reading.CountOf(sell.Item) == 0 ? NoneLeft : reading.Able<OpensInventory>().Count == 0 ? NotOpen : null, (change, sell) =>
        {
            Amount gold = change.Now.SellPrice(sell.Item);
            TakeOne(change, sell.Item);
            change.Gain(Holdings.Gold, gold, Line.Of("items/sold", ("item", change.Now.NameOf(sell.Item))));
            change.Tell(new ItemSold(sell.Item, gold));
        });
        to.Offer<Item>((reading, item) => [.. reading.Def(item.Kind).Does.Targets(reading, item).Select(on => new UseItem(item, on)), new SellItem(item)]);
    }

    private static void Use(Change change, UseItem use)
    {
        ItemCounts counts = change.Now.Of(ItemState.Counts.Part);
        change.Set(ItemState.Counts, counts with { Uses = counts.Uses + 1 });
        TakeOne(change, use.Item);
        change.Now.Def(use.Item.Kind).Does.Run(change, change.Dice("item", counts.Uses), use.Item, use.On);
        change.Tell(new ItemUsed(use.Item, use.On));
    }

    private static void TakeOne(Change change, Item item)
    {
        Pile pile = change.Now.Row(ItemState.Piles.Table, item)!;
        change.Put(ItemState.Piles, item, pile with { Held = pile.Held - 1 });
    }

    /// <summary>Where its star stands among those of its kind. An item that can't be is a fault of whoever made it.</summary>
    private static int PlaceOf(ItemKind kind, Item item)
    {
        int place = item.Star is { } star ? kind.Stars.TakeWhile(one => one != star).Count() : 0;
        bool isOne = item.Star is null ? kind.Stars.Count == 0 : place < kind.Stars.Count;
        if (!isOne || kind.NamesSkill == NamesSkill.Always && item.Skill is null || kind.NamesSkill == NamesSkill.Never && item.Skill is not null)
            throw new ArgumentException($"There is no such item: {item}.");
        return place;
    }
}
