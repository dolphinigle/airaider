using System.Diagnostics;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Items;
using Misfits.Stock;

namespace Misfits.Events;

/// <summary>What was given, line by line, with the same words and signs wherever it comes from: an event's own row, a new tier, a faction (D-1103 point 4601).</summary>
internal static class Given
{
    public static IEnumerable<Deed> Of(Reading reading, Seq<Loot> loot) =>
        // Two of a kind stand on one line.
        from one in loot
        group one by one is CoveredLoot { Find: var find } ? (object)(find.Kind, find.Star) : one into same
        select same.First() is CoveredLoot { Find: var find } ? OfFinds(find.Kind, find.Star, same.Count()) : Of(reading, same.First());

    public static Line Says(FindKind kind, Star star) => kind switch
    {
        FindKind.Relic => Line.Of("events/brings-relic", StarsOf(star)),
        FindKind.Chest => Line.Of("events/brings-chest", StarsOf(star)),
        FindKind.Captive => Line.Of("events/brings-captive", StarsOf(star)),
        _ => Line.Of("events/brings-recruit", StarsOf(star)),
    };

    private static Deed OfFinds(FindKind kind, Star star, int many)
    {
        (string, Said)[] with = [("many", Amount.Of(many)), StarsOf(star)];
        return new(new BringsFind(kind), many == 1 ? Says(kind, star) : kind switch
        {
            FindKind.Relic => Line.Of("events/brings-relics", with),
            FindKind.Chest => Line.Of("events/brings-chests", with),
            FindKind.Captive => Line.Of("events/brings-captives", with),
            _ => Line.Of("events/brings-recruits", with),
        });
    }

    private static Deed Of(Reading reading, Loot one) => one switch
    {
        ItemLoot { Item: var item } => new(new BringsItem(item.Kind, item.Skill), Line.Of("events/brings-item", ("item", reading.NameOf(item)))),
        HoldingLoot { What: var what, HowMuch: var much } when what == Holdings.Gold => new(new MovesGold(Way.Up), Line.Of("events/gold-more", ("amount", much))),
        HoldingLoot { What: var what, HowMuch: var much } when reading.GoodOf(what) is { Key: var good } => new(new MovesGood(good, Way.Up), Line.Of("events/good-more", ("good", reading.NameOf(good)), ("amount", much))),
        _ => throw new UnreachableException($"Nobody says what {one} is."),
    };

    private static (string, Said) StarsOf(Star star) => ("stars", Amount.Of(star.Whole));
}
