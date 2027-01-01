using Misfits.Core;
using Misfits.Items;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>What the squad takes along. The goods for it are used up as the squad leaves.</summary>
public static class Packing
{
    /// <summary>What an item takes on this quest: the harder it is, the more.</summary>
    public static Seq<Price> ItemCost(this Reading reading, Quest quest, Key<BattleItem> item) => reading.UpkeepOf(item, quest.Work);

    /// <summary>All that the planned squad takes along.</summary>
    public static Cost PackCost(this Reading reading) => CostOf(reading, reading.PlanNow());

    internal static Cost CostOf(Reading reading, Plan plan)
    {
        if (plan.Quest is not { } id || reading.Quest(id) is not { } quest) return Cost.Nothing;
        return Together(plan.Squad.Select(goer => goer.Item).OfType<Key<BattleItem>>().SelectMany(item => reading.ItemCost(quest, item)));
    }

    private static Cost Together(IEnumerable<Price> all) =>
        new() { Pays = all.GroupBy(price => price.What).Select(same => new Price(same.Key, same.Aggregate(Amount.Zero, (sum, price) => sum + price.HowMuch))).ToSeq() };

    /// <summary>The squad as it would leave now. The goods for an item may have gone since it was packed: then it stays at home.</summary>
    internal static Seq<Goer> AsTheyLeave(this Reading reading, Quest quest, Seq<Goer> squad)
    {
        List<Price> taken = [];
        List<Goer> leaves = [];
        foreach (Goer goer in squad)
        {
            Seq<Price> more = goer.Item is { } item ? reading.ItemCost(quest, item) : [];
            bool isThere = more.Count == 0 || reading.CantPay(Together(taken.Concat(more))) is null;
            if (isThere) taken.AddRange(more);
            leaves.Add(isThere ? goer : goer with { Item = null });
        }
        return leaves.ToSeq();
    }

    internal static void Add(Registry to)
    {
        to.Command<Pack>(WhyNot, (change, pack) => change.SetPlan(With(change.Now, pack)));
        to.Command<Unpack>((reading, unpack) => Squads.WhyNotInSquad(reading, unpack.Unit), (change, unpack) => change.SetPlan(change.Now.PlanNow() is var plan ? Giving(plan, unpack.Unit, null) : null!));
    }

    private static Refusal? WhyNot(Reading reading, Pack pack)
    {
        Plan plan = reading.PlanNow();
        if (Squads.WhyNotInSquad(reading, pack.Unit) is { } notThere) return notThere;
        if (pack.From is { } from && !plan.Squad.Any(goer => goer.Unit == from && goer.Item == pack.Item)) return Refusal.Because("quests/doesnt-carry-it", ("who", new Somebody(from)));
        if (!reading.OpenBattleItems().Any(item => item.Key == pack.Item)) return Refusal.Because("quests/item-not-open");
        if (!reading.MayCarry(pack.Unit, pack.Item)) return Refusal.Because("quests/not-their-item", ("who", new Somebody(pack.Unit)));
        Plan with = With(reading, pack);
        if (reading.Def(pack.Item).OneASquad && with.Squad.Count(goer => goer.Item == pack.Item) > 1) return Refusal.Because("quests/one-a-squad", ("item", reading.NameOf(pack.Item)));
        return reading.CantPay(CostOf(reading, with));
    }

    /// <summary>Whoever gives theirs away gets what the other had, if it is for them.</summary>
    private static Plan With(Reading reading, Pack pack)
    {
        Plan plan = reading.PlanNow();
        Key<BattleItem>? had = plan.Squad.First(goer => goer.Unit == pack.Unit).Item;
        if (pack.From is { } from) plan = Giving(plan, from, had is { } item && reading.MayCarry(from, item) ? item : null);
        return Giving(plan, pack.Unit, pack.Item);
    }

    private static Plan Giving(Plan plan, Id<Unit> unit, Key<BattleItem>? item) => plan with { Squad = plan.Squad.Select(goer => goer.Unit == unit ? goer with { Item = item } : goer).ToSeq() };
}
