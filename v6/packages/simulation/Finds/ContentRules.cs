using Misfits.Core;
using Misfits.Fight;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Finds;

/// <summary>What must be true of loot, beyond its form.</summary>
internal static class ContentRules
{
    private const int Levels = 21;

    public static void Add(Registry to)
    {
        to.Check<LootRow>(OfRow);
        to.Check<LootOdds>(OfOdds);
        to.Check<Difficulty>((reading, difficulty) => reading.Find(new Key<LootOdds>(difficulty.Key.Name)) is null ? ["no row of finds/difficulties says what comes from it."] : []);
        to.Check<MoreLeans>((_, more) => more.HowMany.Values.Sum() <= 0 || more.Strengths.Values.Sum() <= 0 || more.Stars.Values.Sum() <= 0 ? ["it needs odds for how many, how sure and which stars."] : []);
        to.Check<FindNumbers>(OfNumbers);
    }

    private static IEnumerable<string> OfRow(Reading reading, LootRow row)
    {
        if (row.Weight <= Amount.Zero || row.Price <= Share.None) yield return "its weight and its price must be more than nothing.";
        if (row.Holds is HoldsGoods goods && reading.Defs<Good>().Max(good => good.Tier) != goods.Tiers.Count) yield return "it needs how rare goods of each tier are.";
        if (row.Holds is HoldsUnit { As: not (Standing.Merc or Standing.Captive) }) yield return "somebody found is a merc or a captive.";
        if (row.Holds is HoldsRelic { Found: var relics } && relics.Any(found => found.Stars.Count == 0) || row.Holds is HoldsChest { Found: var chests } && chests.Any(found => found.Stars.Count == 0)) yield return "it needs the stars for each rarity.";
        if (row.Holds is HoldsItem { Found.Count: 0 } item && reading.Def(item.Item).Found.Count == 0) yield return $"{item.Item} is never found.";
        if (row.Holds is HoldsAmount amount && reading.KindOf(amount.What)?.Gold is null) yield return $"{amount.What} is worth no gold.";
    }

    private static IEnumerable<string> OfOdds(Reading reading, LootOdds odds)
    {
        if (reading.Find(new Key<Difficulty>(odds.Key.Name)) is null) yield return "there is no difficulty of this name.";
        if (odds.Rarities.Values.Sum() <= 0) yield return "it needs how often each rarity comes.";
        if (reading.Defs<LootOdds>().Count(other => other.ChestFrom == odds.ChestFrom) > 1) yield return "people in a chest come from another row as well.";
        if (!reading.Defs<LootOdds>().Any(other => other.ChestFrom == Star.Lowest)) yield return "no row says who is in the poorest chest.";
    }

    private static IEnumerable<string> OfNumbers(Reading reading, FindNumbers numbers)
    {
        if (!numbers.OneThrow.Keys.SequenceEqual(Star.All)) yield return "\"oneThrow\" needs each of the nine stars.";
        if (numbers.OrdinaryWork.Count != Levels || numbers.RelicWorths.Count != Levels) yield return $"\"ordinaryWork\" and \"relicWorths\" need one for each of the {Levels} levels.";
        if (numbers.UnitWorths.Count != Star.All.Count) yield return "\"unitWorths\" needs one for each of the nine stars.";
        if (numbers.ChestWorths.Count != Star.Highest.Whole) yield return "\"chestWorths\" needs one for each whole star.";
        if (numbers.TiersFrom.Count != reading.Defs<Good>().Max(good => good.Tier) || !numbers.TiersFrom.SequenceEqual(numbers.TiersFrom.Order())) yield return "\"tiersFrom\" needs a level for each tier of goods, in their order.";
        if (!reading.Defs<MoreLeans>().Any(more => more.From <= numbers.PromisedFrom)) yield return "no row of finds/leans is for the fewest stars.";
    }
}
