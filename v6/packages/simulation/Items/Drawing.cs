using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Items;

/// <summary>An item of which only the rarity is known beforehand.</summary>
public static class Drawing
{
    /// <summary>First how rare, by the odds of the poorest chest; then what, each equally likely. Nobody pays for it, so what has as many stars as were paid for has the fewest.</summary>
    public static Item GiveDrawnItem(this Change change, Dice dice, Key<Rarity> least, Key<Rarity> most)
    {
        int from = change.Now.Def(least).Order, to = change.Now.Def(most).Order;
        ILookup<Key<Rarity>, (ItemKind Kind, Star? Star)> found = (from kind in change.Now.Defs<ItemKind>()
                                                                   from one in kind.Found
                                                                   from star in one.Stars.Count > 0 ? one.Stars.Select(star => (Star?)star) : [kind.Stars.Count > 0 ? kind.Stars[0] : null]
                                                                   select (one.Rarity, What: (kind, star))).ToLookup(one => one.Rarity, one => one.What);
        Rarity rarity = dice.Pick([.. change.Now.Defs<Rarity>().Where(one => one.Order >= from && one.Order <= to && found.Contains(one.Key))], one => one.Odds[Star.Lowest]);
        (ItemKind what, Star? ofStar) = dice.Pick([.. found[rarity.Key]]);
        Item item = new(what.Key, ofStar, change.Now.DealSkillFor(dice, what, ofStar));
        change.GiveItem(item);
        return item;
    }

    /// <summary>The skill it is for, if it is for one: any for which so many stars make sense.</summary>
    /// <param name="only">One of these. None: any.</param>
    public static Key<Skill>? DealSkillFor(this Reading reading, Dice dice, ItemKind kind, Star? star, Seq<Key<Skill>>? only = null) => kind.NamesSkill switch
    {
        NamesSkill.Never => null,
        NamesSkill.Sometimes when dice.Below(2) == 0 => null,
        _ => dice.Pick([.. reading.SkillsFor(kind, star, only ?? [])]).Key,
    };

    /// <summary>Those for which so many stars make sense.</summary>
    /// <param name="only">Of these. None: of all.</param>
    public static IEnumerable<Skill> SkillsFor(this Reading reading, ItemKind kind, Star? star, Seq<Key<Skill>> only) =>
        reading.Defs<Skill>().Where(skill => (only.Count == 0 || only.Contains(skill.Key)) && kind.Does.IsFor(skill, star));

    internal static void Add(Registry to) => to.Hear<BuildingBuilt>((change, built) =>
    {
        ItemCounts counts = change.Now.Of(ItemState.Counts.Part);
        if (counts.HadFirstGift || !change.Now.Def(built.Building).Can.OfType<OpensInventory>().Any()) return;
        change.Set(ItemState.Counts, counts with { HadFirstGift = true });
        change.Unseen(unseen => unseen.GiveDrawnItem(unseen.Dice("first item"), unseen.Now.The<ItemNumbers>().FirstGift, unseen.Now.The<ItemNumbers>().FirstGift));
    });
}
