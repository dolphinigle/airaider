using Misfits.Calendar;
using Misfits.Core;
using Misfits.Stock;

namespace Misfits.Records;

/// <summary>All food in the stores together is so much (D-1103 point 4779).</summary>
public sealed record FoodInStore(Amount AtLeast) : Condition;

/// <summary>Told as this season ends: the company was here from its first week, and nobody went hungry in any.</summary>
public sealed record NobodyWentHungryIn(Key<Season> Season) : Condition
{
    protected override string IsAbout => nameof(SeasonTurned);
}

/// <summary>What the goals ask about a season in which little grows.</summary>
internal static class HardSeasons
{
    public static void Add(Registry to)
    {
        to.Condition<FoodInStore>((reading, asked, _) => Food(reading) >= asked.AtLeast);
        to.Condition<NobodyWentHungryIn>((reading, asked, cast) => cast.Told is SeasonTurned && IsOverWithoutHunger(reading, reading.Def(asked.Season)));
    }

    private static Amount Food(Reading reading) =>
        reading.Defs<Good>().Where(good => good.IsFood).Aggregate(Amount.Zero, (sum, good) => sum + reading.Held(Holdings.Of(good.Key)));

    private static bool IsOverWithoutHunger(Reading reading, Season season)
    {
        int last = reading.Week() - 1;
        return reading.SeasonOf(last).Key == season.Key && Enumerable.Range(last - season.Weeks + 1, season.Weeks).All(week => reading.InBrief(week) is { Hungry: 0 });
    }
}
