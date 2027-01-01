using Misfits.Calendar;
using Misfits.Core;
using Misfits.Quests;
using Misfits.Work;

namespace Misfits.Factions;

/// <summary>Where the fort stands, and what the land there does to it.</summary>
public static class Homes
{
    /// <summary>None: nobody has chosen yet.</summary>
    public static Place? HomePlace(this Reading reading) => reading.Of(FactionState.Home.Part).Place is { } place ? reading.Def(place) : null;

    public static Land? HomeLand(this Reading reading) => reading.HomePlace()?.Land is { } land ? reading.Def(land) : null;

    /// <summary>Whose country the fort stands in.</summary>
    public static Key<Faction>? FactionAtHome(this Reading reading) => reading.HomeLand() is { } land ? reading.Defs<Faction>().Single(faction => faction.Country == land.Country).Key : null;

    public static Refusal? CantSettle(this Reading reading, Key<Place> place) => reading.Def(place).Land is not { } land ? Refusal.Because("factions/no-land-there") : reading.Def(land).IsCity ? Refusal.Because("factions/in-a-city") : null;

    /// <summary>Once, for good.</summary>
    public static void SettleAt(this Change change, Key<Place> place)
    {
        if (change.Now.CantSettle(place) is { } no) throw new InvalidOperationException($"No fort can stand at {place}: {no.Why.Key}.");
        change.Set(FactionState.Home, new(place));
    }

    /// <summary>What the sky does round the fort this week. It is only seen and heard. None: it is clear.</summary>
    public static Key<Weather>? WeatherAtHome(this Reading reading)
    {
        if (reading.HomeLand() is not { } land) return null;
        Dice dice = reading.Settled("weather round the fort", reading.Week());
        Seq<Key<Weather>> all = reading.Def(land.Kind).Weathers[reading.SeasonOf(reading.Week()).Key];
        return all.Count == 0 || dice.Chance(reading.The<FactionNumbers>().ClearSky) ? null : dice.Pick(all);
    }

    internal static void Add(Registry to) => to.Gives((reading, stat) => stat == WorkModule.GoodsMade && reading.HomeLand() is { } land
        ? reading.Give(stat, reading.Def(land.Kind).Bonuses, Line.Of("factions/our-land", ("land", reading.NameOf(land.Kind))), new WholeGame(), Cast.Nobody, Share.All) : []);
}
