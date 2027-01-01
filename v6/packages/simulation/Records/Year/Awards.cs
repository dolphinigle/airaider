using System.Collections.Immutable;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>Goes at the end of a year to whoever has the most of something. Nobody has any: it isn't given.</summary>
/// <param name="Order">The first four given stand on the front of the paper.</param>
/// <param name="Pose">How whoever won it stands in its frame.</param>
/// <param name="Remark">What they say to it.</param>
[Words("name", "counts")]
public sealed record Award(Key<Award> Key, int Order, YearSum Most, Pose Pose, Key<Moment> Remark) : IRow<Award>
{
    /// <summary>None: mercs and thralls both.</summary>
    public Standing? OnlyFor { get; init; }
}

/// <param name="Amount">So much they had of what it is given for.</param>
public sealed record AwardGiven(Key<Award> Award, Id<Unit> To, Amount Amount);

internal sealed record AwardsGiven(Seq<AwardGiven> All);

/// <summary>A year is over: play week 15 ends the first, which began in its second week.</summary>
public sealed record YearOver(int Year) : Fact;

public static class Awards
{
    /// <summary>In the order in which they are shown. Nothing of a year that still runs.</summary>
    public static Seq<AwardGiven> AwardsOf(this Reading reading, int year) => reading.Row(RecordState.Awards.Table, year)?.All ?? [];

    /// <summary>At the end of a year's last week. The sums begin anew.</summary>
    /// <returns>Whether this was it.</returns>
    internal static bool EndYear(Change change)
    {
        Reading now = change.Now;
        if (now.WeekOfYear(now.Week()) != now.WeeksInYear()) return false;
        int year = now.Year(now.Week());
        Seq<AwardGiven> given = now.Defs<Award>().OrderBy(award => award.Order).Select(award => WonBy(now, award)).OfType<AwardGiven>().ToSeq();
        change.Put(RecordState.Awards, year, new(given));
        // It is told in the next year's first paper.
        foreach (AwardGiven one in given)
            if (now.KindOf(Happening.AwardWon) is { } kind) change.Remember(kind, [new(one.To, RoleIn.Subject)], memory => memory with { About = new AboutAward(one.Award) }, now.Week() + 1);
        change.All(RecordState.ThisYear, ImmutableSortedDictionary<Id<Unit>, DoneInYear>.Empty);
        change.Tell(new YearOver(year));
        return true;
    }

    /// <summary>Two have as much: whoever has been here longer.</summary>
    private static AwardGiven? WonBy(Reading reading, Award award) => reading.Of(RecordState.ThisYear.Table)
        .Where(one => award.OnlyFor is null || one.Value.As == award.OnlyFor)
        .Select(one => new AwardGiven(award.Key, one.Key, one.Value.Of(award.Most))).Where(one => one.Amount > Amount.Zero)
        .OrderByDescending(one => one.Amount).ThenByDescending(one => reading.WeeksWithUs(one.To)).ThenBy(one => one.To).FirstOrDefault();
}
