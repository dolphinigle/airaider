using Misfits.Calendar;
using Misfits.Core;
using Misfits.Stock;

namespace Misfits.Records;

/// <summary>There is so much food in the stores, whatever it is.</summary>
public sealed record FoodIsStored(Amount AtLeast) : Condition;

/// <summary>Told as this season ends: the company was here from its first week, and nobody went hungry in any.</summary>
public sealed record NobodyWentHungryIn(Key<Season> Season) : Condition
{
    protected override string IsAbout => nameof(SeasonTurned);
}

/// <summary>What the goals ask about a season in which little grows.</summary>
public static class HardSeasons
{
    public static Amount FoodStored(this Reading reading) => reading.Defs<Good>().Where(good => good.IsFood).Aggregate(Amount.Zero, (sum, good) => sum + reading.Held(Holdings.Of(good.Key)));

    internal static void Add(Registry to)
    {
        to.Condition<FoodIsStored>((reading, asked, _) => reading.FoodStored() >= asked.AtLeast);
        to.Condition<NobodyWentHungryIn>((reading, asked, cast) => cast.Told is SeasonTurned && IsOverWithoutHunger(reading, reading.Def(asked.Season)));
    }

    private static bool IsOverWithoutHunger(Reading reading, Season season)
    {
        int last = reading.Week() - 1;
        return reading.SeasonOf(last).Key == season.Key && Enumerable.Range(last - season.Weeks + 1, season.Weeks).All(week => reading.InBrief(week) is { Hungry: 0 });
    }
}
