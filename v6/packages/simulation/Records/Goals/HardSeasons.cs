using Misfits.Calendar;
using Misfits.Core;
using Misfits.Needs;
using Misfits.Stock;

namespace Misfits.Records;

/// <summary>There is as much food as everybody eats in so many weeks as this season has.</summary>
public sealed record FoodLastsThrough(Key<Season> Season) : Condition;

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
        to.Condition<FoodLastsThrough>((reading, asked, _) => FoodLasts(reading, reading.Def(asked.Season).Weeks));
        to.Condition<NobodyWentHungryIn>((reading, asked, cast) => cast.Told is SeasonTurned && IsOverWithoutHunger(reading, reading.Def(asked.Season)));
    }

    private static bool FoodLasts(Reading reading, int weeks)
    {
        Key<Good>[] food = [.. reading.Defs<Good>().Where(good => good.IsFood).Select(good => good.Key)];
        Amount eaten = Sum(good => reading.DemandFor(good).Wanted);
        return eaten > Amount.Zero && Sum(good => reading.Held(Holdings.Of(good))) >= eaten * weeks;

        Amount Sum(Func<Key<Good>, Amount> of) => food.Aggregate(Amount.Zero, (sum, good) => sum + of(good));
    }

    private static bool IsOverWithoutHunger(Reading reading, Season season)
    {
        int last = reading.Week() - 1;
        return reading.SeasonOf(last).Key == season.Key && Enumerable.Range(last - season.Weeks + 1, season.Weeks).All(week => reading.InBrief(week) is { Hungry: 0 });
    }
}
