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

/// <param name="Takes">What they want together, not rounded yet.</param>
public sealed record WantedFor(Need Need, int People, Share Takes);

/// <param name="Wanted">By all together.</param>
/// <param name="Cover">What there is of it. Everybody gets the same part of their portion.</param>
/// <param name="For">The mercs' needs first.</param>
public sealed record Demand(Key<Good> Good, Amount Wanted, Share Cover, Seq<WantedFor> For);

/// <summary>All baskets of a week, and how far the goods go.</summary>
internal sealed record Sharing(Seq<Basket> Baskets, Seq<Demand> Goods, Share Control)
{
    /// <summary>Thralls take their goods only as far as they are kept in line. What everybody gets without a building they get whole.</summary>
    public Share TakenOf(Basket basket) => basket.Need.Whose == Standing.Thrall && !basket.IsRation ? Control : Share.All;
}

/// <summary>What everybody uses up. All goods are asked for together and then shared out.</summary>
public static class Portions
{
    // The stock changes with nearly everything, how much somebody takes hardly ever: so that stands by itself.
    private static readonly Derived<Id<Unit>, Seq<Basket>> Wished = new("what somebody would take of everything they are given", (reading, unit) =>
        reading.NeedsOf(reading.Unit(unit).Standing).Select(need => WishFor(reading, unit, need)).OfType<Basket>().ToSeq());

    private static readonly Derived<TheGame, Seq<Key<Good>>> AtHand = new("goods of which there is something", (reading, _) =>
        reading.Defs<Good>().Select(good => good.Key).Where(good => reading.Free(Holdings.Of(good)) > Amount.Zero).ToSeq());

    private static readonly Derived<Id<Unit>, Seq<Basket>> OfUnit = new("what somebody needs in a week", (reading, unit) =>
    {
        HashSet<Key<Good>> atHand = [.. reading.Get(AtHand)];
        return reading.Get(Wished, unit).Select(basket => basket.IsFree ? basket : basket with { Portions = LeftIn(reading, basket.Need, basket.Portions, atHand) }).ToSeq();
    });

    private static readonly Derived<bool, Sharing> Shared = new("how far the goods go", ShareOut);

    /// <summary>Nothing for a need they have but nobody provides for yet.</summary>
    public static Seq<Basket> BasketsOf(this Reading reading, Id<Unit> unit) => reading.Get(OfUnit, unit);

    /// <summary>With the goods that are there now: what the buildings will have used and made by then, only the forecast knows.</summary>
    public static Demand DemandFor(this Reading reading, Key<Good> good) => reading.SharingOut(hasWorked: false).Goods.FirstOrDefault(demand => demand.Good == good) ?? new(good, Amount.Zero, Share.All, []);

    /// <param name="hasWorked">The buildings have worked this week, so what counts is what came of it, not what would.</param>
    internal static Sharing SharingOut(this Reading reading, bool hasWorked) => reading.Get(Shared, hasWorked);

    private static Sharing ShareOut(Reading reading, bool hasWorked)
    {
        Seq<Basket> baskets = reading.Mercs().Concat(reading.Thralls()).SelectMany(reading.BasketsOf).ToSeq();
        Sharing before = new(baskets, [], reading.ControlShare(hasWorked));
        SortedDictionary<(Key<Good> Good, Standing Whose, int Order), WantedFor> wanted = [];
        foreach (Basket basket in baskets.Where(basket => !basket.IsFree))
            foreach (Portion portion in basket.Portions)
            {
                var what = (portion.Good, basket.Need.Whose, basket.Need.Order);
                WantedFor sofar = wanted.GetValueOrDefault(what) ?? new(basket.Need, 0, Share.None);
                wanted[what] = sofar with { People = sofar.People + 1, Takes = sofar.Takes + portion.Takes * before.TakenOf(basket) };
            }
        return before with { Goods = wanted.GroupBy(one => one.Key.Good, one => one.Value).Select(one => DemandOf(one.Key, reading.Free(Holdings.Of(one.Key)), one.ToSeq())).ToSeq() };
    }

    private static Demand DemandOf(Key<Good> good, Amount free, Seq<WantedFor> wanted)
    {
        Amount amount = Amount.Of(1) * wanted.Aggregate(Share.None, (sum, one) => sum + one.Takes);
        // Whoever takes nothing of it still has it, as long as there is any.
        Share cover = free <= Amount.Zero ? Share.None : free >= amount ? Share.All : new(Rounding.Divide((Int128)free.Hundredths * Share.Whole, amount.Hundredths));
        return new(good, amount, cover, wanted);
    }

    private static Basket? WishFor(Reading reading, Id<Unit> unit, Need need)
    {
        bool isServed = reading.IsServed(need.Key), isFree = reading.IsFree(need.Key);
        if (!isServed && !need.HasRations) return null;
        IEnumerable<(Line What, Key<Good> Good)> served = (!isServed ? reading.Rations(need.Key) : isFree ? reading.Owned(need.Key) : reading.ItemsFor(need.Key).Where(item => reading.Gets(unit, item.Good)))
            .Select(item => (reading.NameOf(item), item.Good));
        IEnumerable<(Line What, Key<Good> Good)> own = reading.ComfortsGiven(unit, need.Key).Where(comfort => reading.Gets(unit, comfort.Good)).Select(comfort => (reading.NameOf(comfort.Good), comfort.Good));
        // In work: what a portion is worth, for whoever this is.
        Int128 each = (Int128)reading.The<NeedNumbers>().Of(need.Whose).Portion.Parts * reading.Raise(NeedsModule.ByDifficulty, Share.All).Total.Parts * reading.UseShare(unit).Parts;
        return new(unit, need, IsRation: !isServed, isFree, served.Concat(isServed ? own : []).Select(one => new Portion(one.What, one.Good, TakesOf(one.Good))).ToSeq());

        Share TakesOf(Key<Good> good) =>
            new(Rounding.Divide(each * reading.Raise(NeedsModule.Takes, new(unit, need.Key, good), Share.All).Total.Parts, (Int128)Share.Whole * Share.Whole * reading.Def(good).Worth.Parts));
    }

    /// <summary>
    /// What there is nothing of is left out where it is an extra; and where somebody can go hungry, as long as there is something else for them.
    /// Else it stays, and gives nothing.
    /// </summary>
    private static Seq<Portion> LeftIn(Reading reading, Need need, Seq<Portion> all, HashSet<Key<Good>> atHand)
    {
        Seq<Portion> there = all.Where(portion => atHand.Contains(portion.Good)).ToSeq();
        bool leavesOut = need.IsExtra || need.LeavesAs is not null && there.Any(portion => !reading.Def(portion.Good).WearsOut);
        return leavesOut && there.Count < all.Count ? there : all;
    }
}
