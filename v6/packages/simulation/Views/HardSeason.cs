using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Records;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>A season in which little grows, a few weeks before it comes: what it stops, and whether the food in the stores lasts through it (D-1103 point 4792).</summary>
/// <param name="In">1: next week.</param>
/// <param name="Stops">What it does to the fort, in one sentence.</param>
/// <param name="Needs">What everybody eats in all its weeks.</param>
public sealed record HardSeasonView(Key<Season> Season, Line Name, int In, Line Stops, Amount Has, Amount Needs)
{
    public bool IsEnough => Has >= Needs;
}

public static class HardSeasonShown
{
    /// <summary>None: it isn't near, or nobody eats anything.</summary>
    public static HardSeasonView? HardSeasonAhead(this Reading reading)
    {
        StallNumbers stall = reading.The<TradeNumbers>().Stall;
        int ahead = reading.Next(stall.Shut, reading.Week()).In, weeks = reading.Def(stall.Shut).Weeks;
        Amount needs = reading.Defs<Good>().Where(good => good.IsFood).Aggregate(Amount.Zero, (sum, good) => sum + reading.DemandFor(good.Key).Wanted) * weeks;
        return ahead > 0 && ahead <= stall.SaidAhead && needs > Amount.Zero ? new(stall.Shut, reading.NameOf(stall.Shut), ahead, Stops(reading, stall.Shut, weeks), reading.FoodStored(), needs) : null;
    }

    private static Line Stops(Reading reading, Key<Season> season, int weeks)
    {
        Key<BuildingKind>[] bare = [.. reading.Defs<Recipe>().Where(recipe => recipe.NotIn.Contains(season) && reading.Standing(recipe.Building) is not null).OrderBy(recipe => recipe.Order).Select(recipe => recipe.Building).Distinct().Take(1)];
        Slot many = new("weeks", Amount.Of(weeks));
        return (bare, reading.StallShutsIn() is not null) switch
        {
            ([var farm], true) => new("end-week/hard/fields-and-market", [new("building", new Phrase(reading.BuildingName(farm))), many]),
            ([var farm], false) => new("end-week/hard/fields", [new("building", new Phrase(reading.BuildingName(farm))), many]),
            (_, true) => new("end-week/hard/market", [many]),
            _ => new("end-week/hard/nothing-grows", [many]),
        };
    }
}
