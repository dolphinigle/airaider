using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Needs;

/// <summary>The week's goods go to the people, and it is written down how each of their needs was met.</summary>
public static class Eating
{
    // Everybody who has the need gets the same of them.
    private static readonly Derived<(Key<Need> Need, bool HasWorked), Amount> OfStaff = new("what the staff of a need gives", (reading, of) => StaffGives(reading, of.Need, of.HasWorked));

    /// <summary>What the staff of its building gives everybody who gets anything of this need.</summary>
    public static Amount StaffPoints(this Reading reading, Key<Need> need) => reading.StaffPoints(need, hasWorked: false);

    /// <summary>How their needs were met in the last week.</summary>
    public static Seq<NeedMet> NeedsMet(this Reading reading, Id<Unit> unit) => reading.Row(NeedState.Got.Table, unit)?.Needs ?? [];

    internal static Amount StaffPoints(this Reading reading, Key<Need> need, bool hasWorked) => reading.Get(OfStaff, (need, hasWorked));

    private static Amount StaffGives(Reading reading, Key<Need> need, bool hasWorked)
    {
        Key<BuildingKind> building = reading.BuildingFor(need);
        if (!reading.Def(building).Jobs.Any(job => job.IsWork)) return Amount.Zero;
        NeedNumbers numbers = reading.The<NeedNumbers>();
        long people = Math.Max(Share.Whole, (long)reading.Mercs().Count * Share.Whole + reading.Thralls().Count * numbers.ThrallCounts.Parts);
        Amount output = reading.OutputOfThisWeek(building, hasWorked);
        return new(Rounding.Divide((Int128)output.Hundredths * numbers.PointsForWork.AsShare().Parts, people));
    }

    internal static void Use(Change change)
    {
        Sharing sharing = change.Now.SharingOut(hasWorked: true);
        foreach (Demand demand in sharing.Goods.Where(demand => demand.Wanted > Amount.Zero)) TakeGood(change, demand);
        Dictionary<Key<Good>, Demand> goods = sharing.Goods.ToDictionary(demand => demand.Good);
        ILookup<Id<Unit>, Basket> baskets = sharing.Baskets.ToLookup(basket => basket.Unit);
        Dictionary<Key<Need>, Entry> staff = change.Now.Defs<Need>().ToDictionary(need => need.Key, need => new Entry(change.Now.StaffPoints(need.Key, hasWorked: true), StaffOf(change.Now, need.Key)));
        foreach (Id<Unit> unit in change.Now.Company())
        {
            Seq<NeedMet> met = change.Now.NeedsOf(change.Now.Unit(unit).Standing).Select(need => MetBy(change.Now, need, baskets[unit].FirstOrDefault(basket => basket.Need == need), goods, staff[need.Key])).ToSeq();
            change.Put(NeedState.Got, unit, new(met));
            foreach (NeedMet missed in met.Where(one => !one.IsMet && change.Now.Def(one.Need).Missed > Amount.Zero)) change.Tell(new NeedMissed(unit, missed.Need));
        }
        TellFirsts(change, sharing.Baskets, goods);
    }

    /// <summary>In the book each need stands by itself. What there is and what is lacking are each split by running totals, so that the parts add up and nobody uses more than they want.</summary>
    internal static void TakeGood(Change change, Demand demand)
    {
        if (demand.Cover < Share.All) change.Tell(new NeedShort(demand.Good, demand.Cover));
        Amount free = change.Now.Free(Holdings.Of(demand.Good)), all = free < demand.Wanted ? free : demand.Wanted, lack = demand.Wanted - all, taken = Amount.Zero, lacking = Amount.Zero;
        Share whole = demand.For.Aggregate(Share.None, (sum, one) => sum + one.Takes), part = Share.None;
        foreach (WantedFor one in demand.For)
        {
            part += one.Takes;
            (Amount takenThen, Amount lackingThen) = (Of(all), Of(lack));
            change.Use(demand.Good, takenThen - taken, takenThen - taken + lackingThen - lacking, UsedBy(change.Now, one.Need, one.People));
            (taken, lacking) = (takenThen, lackingThen);
        }

        Amount Of(Amount sum) => new(Rounding.Divide((Int128)sum.Hundredths * part.Parts, whole.Parts));
    }

    private static Line UsedBy(Reading reading, Need need, int people) => need.Whose == Standing.Merc
        ? Line.Of("needs/used-by-mercs", ("need", reading.NameOf(need.Key)), ("many", Amount.Of(people)))
        : Line.Of("needs/used-by-thralls", ("need", reading.NameOf(need.Key)), ("many", Amount.Of(people)));

    private static NeedMet MetBy(Reading reading, Need need, Basket? basket, Dictionary<Key<Good>, Demand> goods, Entry staff)
    {
        NeedNumbers numbers = reading.The<NeedNumbers>();
        List<Entry> points = [];
        bool isMet = false;
        Share eaten = Share.None;
        int meals = 0;
        foreach (Portion portion in basket?.Portions ?? [])
        {
            Share cover = basket!.IsFree ? Share.All : goods[portion.Good].Cover;
            isMet |= cover > Share.None;
            if (!basket.IsRation) points.Add(new(numbers.Of(need.Whose).Points * cover, portion.What));
            if (reading.Def(portion.Good).WearsOut) continue;
            eaten += cover;
            meals++;
        }
        if (!isMet && need.Missed > Amount.Zero) points.Add(new(-need.Missed, Line.Of("needs/went-without", ("need", reading.NameOf(need.Key)))));
        if (isMet && !basket!.IsRation && need.Whose == Standing.Merc) points.Add(staff);
        points.RemoveAll(entry => entry.Amount == Amount.Zero);
        // The average is short of what counts as fed; multiplied out, so nothing is rounded.
        bool isShort = need.LeavesAs is not null && eaten.Parts < numbers.Fed.Parts * Math.Max(1, meals);
        return new(need.Key, isMet, isShort, points.ToSeq());
    }

    internal static Line StaffOf(Reading reading, Key<Need> need) => Line.Of("needs/staff", ("building", reading.BuildingName(reading.BuildingFor(need))));

    /// <summary>People remark on something new to them. What a company has from its first week on is nothing new.</summary>
    private static void TellFirsts(Change change, Seq<Basket> baskets, Dictionary<Key<Good>, Demand> goods)
    {
        bool isNews = change.Now.Of(NeedState.FirstServed.Table).Count > 0;
        foreach (Basket basket in baskets)
            foreach (Portion portion in basket.Portions)
            {
                GoodFor what = new(basket.Need.Whose, portion.Good);
                if (basket.IsFree || goods[portion.Good] is { Cover.Parts: 0 } or { Wanted.Hundredths: 0 } || change.Now.Row(NeedState.FirstServed.Table, what) is not null) continue;
                change.Put(NeedState.FirstServed, what, new(change.Now.Week()));
                if (isNews) change.Tell(new FirstServed(what, basket.Unit));
            }
    }
}
