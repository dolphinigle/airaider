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
    /// <summary>What the staff of its building gives everybody who gets anything of this need.</summary>
    public static Amount StaffPoints(this Reading reading, Key<Need> need) => reading.StaffPoints(need, hasWorked: false);

    /// <summary>How their needs were met in the last week.</summary>
    public static Seq<NeedMet> NeedsMet(this Reading reading, Id<Unit> unit) => reading.Row(NeedState.Got.Table, unit)?.Needs ?? [];

    internal static Amount StaffPoints(this Reading reading, Key<Need> need, bool hasWorked)
    {
        Key<BuildingKind> building = reading.BuildingFor(need);
        if (!reading.Def(building).Jobs.Any(job => job.IsWork)) return Amount.Zero;
        NeedNumbers numbers = reading.The<NeedNumbers>();
        long people = Math.Max(Share.Whole, (long)reading.Mercs().Count * Share.Whole + reading.Thralls().Count * numbers.ThrallCounts.Parts);
        Amount output = hasWorked ? reading.Output(building) : reading.TurnOf(building)?.Output ?? Amount.Zero;
        return new(Rounding.Divide((Int128)output.Hundredths * numbers.PointsForWork.AsShare().Parts, people));
    }

    internal static void Use(Change change)
    {
        Sharing sharing = change.Now.SharingOut(hasWorked: true);
        TakeGoods(change, sharing);
        Dictionary<Key<Good>, Demand> goods = sharing.Goods.ToDictionary(demand => demand.Good);
        ILookup<Id<Unit>, Basket> baskets = sharing.Baskets.ToLookup(basket => basket.Unit);
        Dictionary<Key<Need>, Amount> staff = change.Now.Defs<Need>().ToDictionary(need => need.Key, need => change.Now.StaffPoints(need.Key, hasWorked: true));
        foreach (Id<Unit> unit in change.Now.Mercs().Concat(change.Now.Thralls()).ToSeq())
        {
            Seq<NeedMet> met = change.Now.NeedsOf(change.Now.Unit(unit).Standing).Select(need => MetBy(change.Now, need, baskets[unit].FirstOrDefault(basket => basket.Need == need), goods, staff[need.Key])).ToSeq();
            change.Put(NeedState.Got, unit, new(met));
            foreach (NeedMet missed in met.Where(one => !one.IsMet && change.Now.Def(one.Need).Missed > Amount.Zero)) change.Tell(new NeedMissed(unit, missed.Need));
        }
        TellFirsts(change, sharing.Baskets, goods);
    }

    private static void TakeGoods(Change change, Sharing sharing)
    {
        foreach (Demand demand in sharing.Goods)
        {
            if (demand.Wanted == Amount.Zero) continue;
            if (demand.Cover < Share.All) change.Tell(new NeedShort(demand.Good, demand.Cover));
            Amount left = change.Now.Free(Holdings.Of(demand.Good)) is var free && free < demand.Wanted ? free : demand.Wanted, taken = Amount.Zero, all = left;
            Share wanted = Share.None, whole = Share.None;
            var needs = sharing.Baskets.Where(basket => !basket.IsFree).SelectMany(basket => basket.Portions.Where(portion => portion.Good == demand.Good).Select(portion => (basket.Need, Takes: portion.Takes * sharing.TakenOf(basket))))
                .GroupBy(one => one.Need, one => one.Takes).OrderBy(need => need.Key.Order).Select(need => (Need: need.Key, People: need.Count(), Takes: need.Aggregate(Share.None, (sum, one) => sum + one))).ToSeq();
            foreach (var need in needs) whole += need.Takes;
            foreach (var need in needs)
            {
                // Split by running totals, so that the parts add up to what is taken.
                wanted += need.Takes;
                Amount upToHere = new(Rounding.Divide((Int128)all.Hundredths * wanted.Parts, whole.Parts)), wantedHere = new(Rounding.Divide((Int128)demand.Wanted.Hundredths * need.Takes.Parts, whole.Parts));
                Amount now = upToHere - taken;
                change.Use(demand.Good, now, now > wantedHere ? now : wantedHere, UsedBy(change.Now, need.Need, need.People));
                taken = upToHere;
            }
        }
    }

    private static Line UsedBy(Reading reading, Need need, int people) => need.Whose == Standing.Merc
        ? Line.Of("needs/used-by-mercs", ("need", reading.NameOf(need.Key)), ("many", Amount.Of(people)))
        : Line.Of("needs/used-by-thralls", ("need", reading.NameOf(need.Key)), ("many", Amount.Of(people)));

    private static NeedMet MetBy(Reading reading, Need need, Basket? basket, Dictionary<Key<Good>, Demand> goods, Amount staff)
    {
        (Portion Portion, Share Cover)[] got = [.. (basket?.Portions ?? []).Select(portion => (portion, basket!.IsFree ? Share.All : goods[portion.Good].Cover))];
        bool isMet = got.Any(one => one.Cover > Share.None);
        List<Entry> points = [];
        if (!isMet && need.Missed > Amount.Zero) points.Add(new(-need.Missed, Line.Of("needs/went-without", ("need", reading.NameOf(need.Key)))));
        if (isMet && !basket!.IsRation)
        {
            points.AddRange(got.Select(one => new Entry(reading.The<NeedNumbers>().Of(need.Whose).Points * one.Cover, one.Portion.What)));
            if (need.Whose == Standing.Merc) points.Add(new(staff, StaffOf(reading, need.Key)));
        }
        Share[] eaten = [.. got.Where(one => !reading.Def(one.Portion.Good).WearsOut).Select(one => one.Cover)];
        // The average is short of what counts as fed; multiplied out, so nothing is rounded.
        bool isShort = need.LeavesAs is not null && eaten.Sum(cover => cover.Parts) < reading.The<NeedNumbers>().Fed.Parts * Math.Max(1, eaten.Length);
        return new(need.Key, isMet, isShort, points.Where(entry => entry.Amount != Amount.Zero).ToSeq());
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
