using Misfits.Core;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Vacation;

namespace Misfits.Needs;

/// <summary>One thing somebody would get this week.</summary>
/// <param name="Takes">Of the good, before anybody knows whether there is enough. Kept finer than an amount: only all of them together are rounded.</param>
public sealed record Portion(Line What, Key<Good> Good, Share Takes);

/// <summary>What somebody would get for one need.</summary>
/// <param name="IsRation">There is no building for it yet, so it makes nobody happier.</param>
/// <param name="IsFree">It is met for nothing: all points, and no goods.</param>
public sealed record Basket(Id<Unit> Unit, Need Need, bool IsRation, bool IsFree, Seq<Portion> Portions);

/// <param name="Wanted">By all together.</param>
/// <param name="Cover">What there is of it. Everybody gets the same part of their portion.</param>
public sealed record Demand(Key<Good> Good, Amount Wanted, Share Cover);

/// <summary>All baskets of a week, and how far the goods go.</summary>
internal sealed record Sharing(Seq<Basket> Baskets, Seq<Demand> Goods, Share Control)
{
    /// <summary>Thralls take their goods only as far as they are kept in line. What everybody gets without a building they get whole.</summary>
    public Share TakenOf(Basket basket) => basket.Need.Whose == Standing.Thrall && !basket.IsRation ? Control : Share.All;
}

/// <summary>What everybody uses up. All goods are asked for together and then shared out.</summary>
public static class Portions
{
    private static readonly Derived<Id<Unit>, Seq<Basket>> OfUnit = new("what somebody needs in a week", (reading, unit) =>
        reading.NeedsOf(reading.Unit(unit).Standing).Select(need => BasketOf(reading, unit, need)).OfType<Basket>().ToSeq());

    private static readonly Derived<bool, Sharing> Shared = new("how far the goods go", ShareOut);

    /// <summary>Nothing for a need they have but nobody provides for yet.</summary>
    public static Seq<Basket> BasketsOf(this Reading reading, Id<Unit> unit) => reading.Get(OfUnit, unit);

    /// <summary>With the goods that are there now: what the buildings will have used and made by then, only the forecast knows.</summary>
    public static Demand DemandFor(this Reading reading, Key<Good> good) => reading.SharingOut(hasWorked: false).Goods.FirstOrDefault(demand => demand.Good == good) ?? new(good, Amount.Zero, Share.All);

    /// <param name="hasWorked">The buildings have worked this week, so what counts is what came of it, not what would.</param>
    internal static Sharing SharingOut(this Reading reading, bool hasWorked) => reading.Get(Shared, hasWorked);

    private static Sharing ShareOut(Reading reading, bool hasWorked)
    {
        Seq<Basket> baskets = reading.Mercs().Concat(reading.Thralls()).SelectMany(reading.BasketsOf).ToSeq();
        Sharing before = new(baskets, [], reading.ControlShare(hasWorked));
        SortedDictionary<Key<Good>, Share> wanted = [];
        foreach (Basket basket in baskets.Where(basket => !basket.IsFree))
            foreach (Portion portion in basket.Portions)
                wanted[portion.Good] = wanted.GetValueOrDefault(portion.Good) + portion.Takes * before.TakenOf(basket);
        return before with { Goods = wanted.Select(one => DemandOf(one.Key, reading.Free(Holdings.Of(one.Key)), one.Value)).ToSeq() };
    }

    private static Demand DemandOf(Key<Good> good, Amount free, Share wanted)
    {
        Amount amount = Amount.Of(1) * wanted;
        // Whoever takes nothing of it still has it, as long as there is any.
        if (free >= amount) return new(good, amount, free > Amount.Zero ? Share.All : Share.None);
        return new(good, amount, free > Amount.Zero ? new(Rounding.Divide((Int128)free.Hundredths * Share.Whole, amount.Hundredths)) : Share.None);
    }

    private static Basket? BasketOf(Reading reading, Id<Unit> unit, Need need)
    {
        if (!reading.IsServed(need.Key))
            return need.HasRations ? new(unit, need, IsRation: true, IsFree: false, InStock(reading, need, reading.Rations(need.Key).Select(item => PortionOf(reading, unit, need, reading.NameOf(item), item.Good)))) : null;
        bool isFree = reading.IsFree(need.Key);
        IEnumerable<Portion> served = (isFree ? reading.Owned(need.Key) : reading.ItemsFor(need.Key).Where(item => reading.Gets(unit, item.Good))).Select(item => PortionOf(reading, unit, need, reading.NameOf(item), item.Good));
        IEnumerable<Portion> own = reading.ComfortsGiven(unit, need.Key).Where(comfort => reading.Gets(unit, comfort.Good)).Select(comfort => PortionOf(reading, unit, need, reading.NameOf(comfort.Good), comfort.Good));
        Seq<Portion> all = served.Concat(own).ToSeq();
        return new(unit, need, IsRation: false, isFree, isFree ? all : InStock(reading, need, all));
    }

    /// <summary>
    /// What there is nothing of is left out where it is an extra; and where somebody can go hungry, as long as there is something else for them.
    /// Else it stays, and gives nothing.
    /// </summary>
    private static Seq<Portion> InStock(Reading reading, Need need, IEnumerable<Portion> portions)
    {
        Portion[] all = [.. portions], there = [.. all.Where(portion => reading.Free(Holdings.Of(portion.Good)) > Amount.Zero)];
        bool leavesOut = need.IsExtra || need.LeavesAs is not null && there.Any(portion => !reading.Def(portion.Good).WearsOut);
        return leavesOut ? there.ToSeq() : all.ToSeq();
    }

    private static Portion PortionOf(Reading reading, Id<Unit> unit, Need need, Line what, Key<Good> good)
    {
        Int128 takes = (Int128)reading.The<NeedNumbers>().Of(need.Whose).Portion.Parts * reading.Raise(NeedsModule.Takes, new(unit, need.Key, good), Share.All).Total.Parts
            * reading.Raise(NeedsModule.ByDifficulty, Share.All).Total.Parts * reading.UseShare(unit).Parts;
        return new(what, good, new(Rounding.Divide(takes, (Int128)Share.Whole * Share.Whole * reading.Def(good).Worth.Parts)));
    }
}
