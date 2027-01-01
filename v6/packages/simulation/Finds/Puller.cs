using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Items;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Finds;

/// <summary>One pull. First whether it is gold, then how rare, then which row that has something so rare and not too dear, then what of it.</summary>
/// <param name="rarities">How often each comes.</param>
/// <param name="gold">How surely a draw is just gold, if nobody has it otherwise.</param>
/// <param name="isInChest">There is no chest in a chest, and only the first thing in it may take all it is worth.</param>
internal sealed class Puller(Reading reading, PullOrder order, ImmutableSortedDictionary<Key<Rarity>, int> rarities, Share gold, bool isInChest)
{
    private static readonly Amount Little = Amount.Of(1);

    private readonly Share _gold = order.Own is { GoldTimes: var times } ? new(Rounding.Divide((Int128)gold.Parts * times * Share.Whole, Share.Whole + (Int128)gold.Parts * (times - 1))) : gold;

    private readonly FindNumbers _numbers = reading.The<FindNumbers>();
    private readonly LootRow[] _rows = [.. (order.Own?.Rows ?? reading.Defs<LootRow>().ToSeq()).Where(row => reading.Holds(row.Needs, Cast.Nobody))];
    private readonly Rarity[] _byOrder = [.. reading.Defs<Rarity>().OrderBy(rarity => rarity.Order)];

    /// <param name="Takes">Of the budget.</param>
    /// <param name="IsLast">It took all it could; what is over is gold.</param>
    private sealed record Drawn(Loot What, Amount Takes, bool IsLast = false);

    /// <summary>A row and all it could bring now, each as likely.</summary>
    private sealed record Choice(LootRow Row, Func<Dice, Drawn>[] Brings);

    public Seq<Loot> Pull(Dice dice)
    {
        List<Loot> loot = [];
        Amount left = order.Budget;
        while (left >= Little && loot.Count < _numbers.MostThings)
        {
            left *= _numbers.Varies.Throw(dice);
            if (dice.Chance(_gold)) break;
            Choice[] choices = ChoicesFor(dice.Pick(_byOrder, OddsOf), left, isFirst: loot.Count == 0);
            if (choices.Length == 0) break;
            Share[] shares = SharesOf(choices);
            Drawn drawn = dice.Pick(dice.Pick([.. choices.Index()], one => (int)shares[one.Index].Parts).Item.Brings)(dice);
            loot.Add(drawn.What);
            left -= drawn.Takes;
            if (drawn.IsLast) break;
        }
        if (Rounding.ToWhole(left) is var rest && rest > Amount.Zero) loot.Add(new HoldingLoot(Holdings.Gold, rest, null));
        return loot.ToSeq();
    }

    public ImmutableSortedDictionary<Key<LootRow>, Share> Chances()
    {
        SortedDictionary<Key<LootRow>, Unrounded> chances = [];
        long all = _byOrder.Sum(OddsOf);
        foreach (Rarity rarity in _byOrder.Where(rarity => OddsOf(rarity) > 0))
        {
            Choice[] choices = ChoicesFor(rarity, order.Budget, isFirst: true);
            Share[] shares = SharesOf(choices);
            foreach ((int at, Choice choice) in choices.Index())
                chances[choice.Row.Key] = chances.GetValueOrDefault(choice.Row.Key) + Unrounded.Of(shares[at]).Times(OddsOf(rarity), all) * (Share.All - _gold);
        }
        return chances.ToImmutableSortedDictionary(one => one.Key, one => one.Value.ToShare());
    }

    private int OddsOf(Rarity rarity) => rarities.GetValueOrDefault(rarity.Key);

    /// <summary>What there is so rare; is there nothing, or nothing but a chest, of the next more common. In the end none: gold.</summary>
    private Choice[] ChoicesFor(Rarity rarity, Amount left, bool isFirst)
    {
        foreach (Rarity one in _byOrder.Where(one => one.Order <= rarity.Order).Reverse())
        {
            Choice[] choices = [.. _rows.Select(row => new Choice(row, [.. BroughtBy(row, one, left, isFirst)])).Where(choice => choice.Brings.Length > 0)];
            if (choices.Any(choice => choice.Row.Holds is not HoldsChest)) return choices;
        }
        return [];
    }

    /// <summary>By weight. What is wanted weighs more; what is unwanted loses in chance and not in weight, or the heaviest would hardly notice.</summary>
    private Share[] SharesOf(Choice[] choices)
    {
        Amount[] weights = [.. choices.Select(choice => IsWanted(choice) ? (choice.Row.Weight > Little ? choice.Row.Weight : Little) * order.WantedTimes : choice.Row.Weight)];
        Amount all = Sum(_ => true), unwanted = Sum(IsUnwanted), others = all - unwanted;
        if (unwanted == Amount.Zero || others == Amount.Zero) return [.. weights.Select(weight => Part(weight, all))];
        Share comes = Part(unwanted, all) * order.UnwantedTimes;
        return [.. choices.Zip(weights, (choice, weight) => IsUnwanted(choice) ? Part(weight, all) * order.UnwantedTimes : Part(weight, others) * (Share.All - comes))];

        Amount Sum(Func<Choice, bool> which) => choices.Zip(weights).Where(one => which(one.First)).Aggregate(Amount.Zero, (sum, one) => sum + one.Second);
        bool IsWanted(Choice choice) => order.Wanted.Contains(choice.Row.Key);
        bool IsUnwanted(Choice choice) => order.Unwanted.Contains(choice.Row.Key);
    }

    private static Share Part(Amount of, Amount all) => new(Rounding.Divide((Int128)of.Hundredths * Share.Whole, all.Hundredths));

    private IEnumerable<Func<Dice, Drawn>> BroughtBy(LootRow row, Rarity rarity, Amount left, bool isFirst)
    {
        Amount buys = left / row.Price;
        bool mayTakeAll = isFirst || !isInChest;
        return row.Holds switch
        {
            HoldsGoods goods when goods.Tiers.Index().Any(tier => tier.Item == rarity.Key && tier.Index <= reading.TierAt(order.Level)) && GoodsFor(buys) is { Length: > 0 } fits => [dice => OfGood(dice.Pick(fits, WeightOf), row, rarity, buys)],
            HoldsUnit unit when unit.Rarities.Contains(rarity.Key) && buys >= _numbers.UnitCosts => [dice => Somebody(dice, unit.As, row)],
            HoldsRelic relic when mayTakeAll => StarsAt(relic.Found, rarity).Select(star => All(FindKind.Relic, star)),
            HoldsChest chest when !isInChest => StarsAt(chest.Found, rarity).Select(star => All(FindKind.Chest, star)),
            HoldsItem item => ItemsOf(item, row, rarity, buys, mayTakeAll),
            HoldsAmount amount when amount.Rarity == rarity.Key && AmountOf(amount.What, row, rarity, buys) is { } drawn => [_ => drawn],
            _ => [],
        };

        Func<Dice, Drawn> All(FindKind kind, Star star) => _ => new(new CoveredLoot(Found(kind, star) with { Worth = Rounding.ToWhole(buys) }, rarity.Key), left, IsLast: true);
    }

    private static IEnumerable<Star> StarsAt(Seq<FoundAs> found, Rarity rarity) => found.Where(one => one.Rarity == rarity.Key).SelectMany(one => one.Stars);

    private NewFind Found(FindKind kind, Star star) => new(kind, star) { Level = order.Level, WonAt = order.Difficulty, Leans = kind == FindKind.Relic ? [] : order.Leans, Taste = kind == FindKind.Relic ? Taste.None : order.Taste };

    /// <summary>Of the level's tier, or of the highest below it of which one can be paid.</summary>
    private Good[] GoodsFor(Amount buys)
    {
        for (int tier = reading.TierAt(order.Level); tier > 0; tier--)
            if (reading.Defs<Good>().Where(good => good.Tier == tier && reading.WorthInGold(good.Key) <= buys).ToArray() is { Length: > 0 } fits) return fits;
        return [];
    }

    private int WeightOf(Good good) => order.Own is { } own && own.Goods.Contains(good.Key) ? own.GoodsTimes : 1;

    private Drawn OfGood(Good good, LootRow row, Rarity rarity, Amount buys) => Pieces(Holdings.Of(good.Key), reading.WorthInGold(good.Key), row, rarity, buys);

    private Drawn? AmountOf(Holding what, LootRow row, Rarity rarity, Amount buys) => reading.KindOf(what)!.Gold is { } each && each <= buys ? Pieces(what, each, row, rarity, buys) : null;

    private static Drawn Pieces(Holding what, Amount each, LootRow row, Rarity rarity, Amount buys)
    {
        Amount pieces = Rounding.DownToWhole((Int128)buys.Hundredths * Amount.Of(1).Hundredths, each.Hundredths);
        return new(new HoldingLoot(what, pieces, rarity.Key), new Amount(Rounding.Divide((Int128)pieces.Hundredths * each.Hundredths, Amount.Of(1).Hundredths)) * row.Price, IsLast: true);
    }

    /// <summary>The rarity on their card is that of the star they ended with: 1★ is the second, each half star one more.</summary>
    private Drawn Somebody(Dice dice, Standing standing, LootRow row)
    {
        Star star = reading.StarFrom(dice, order.Difficulty, order.Level);
        return new(new CoveredLoot(Found(standing == Standing.Merc ? FindKind.Recruit : FindKind.Captive, star), _byOrder[star.Place + 1].Key), _numbers.UnitCosts * row.Price);
    }

    /// <summary>One whose stars go by what is paid has as many as that can be.</summary>
    private IEnumerable<Func<Dice, Drawn>> ItemsOf(HoldsItem item, LootRow row, Rarity rarity, Amount buys, bool mayTakeAll)
    {
        ItemKind kind = reading.Def(item.Item);
        foreach (FoundAs found in (item.Found.Count > 0 ? item.Found : kind.Found).Where(one => one.Rarity == rarity.Key))
        {
            if (kind.Stars.Count == 0)
            {
                if (kind.Worths[0] <= buys) yield return dice => Give(dice, null, kind.Worths[0]);
                continue;
            }
            (Star Star, Amount Worth)[] fits = [.. kind.Stars.Zip(kind.Worths).Where(one => one.Second <= buys && (item.Skills.Count == 0 || reading.SkillsFor(kind, one.First, item.Skills).Any()))];
            if (found.Stars.Count == 0 && mayTakeAll && fits.Length > 0) yield return dice => Give(dice, fits[^1].Star, fits[^1].Worth);
            foreach ((Star star, Amount worth) in fits.Where(one => found.Stars.Contains(one.Star))) yield return dice => Give(dice, star, worth);
        }

        Drawn Give(Dice dice, Star? star, Amount worth) => new(new ItemLoot(new(kind.Key, star, reading.DealSkillFor(dice, kind, star, item.Skills)), rarity.Key), worth * row.Price);
    }
}
