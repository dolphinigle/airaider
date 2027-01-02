using Misfits.Core;
using Misfits.Factions;
using Misfits.Quests;

namespace Misfits.Views;

/// <summary>A kingdom on the map of the world: its border and its name are drawn over the picture.</summary>
/// <param name="Faction">Whose it is.</param>
/// <param name="Label">The middle of its name.</param>
/// <param name="Outline">As a path of the map's points.</param>
/// <param name="Colour">#5b2a6e.</param>
public sealed record CountryOnMap(Key<Faction> Faction, Line Name, MapPoint Label, string Outline, string Colour);

public static class MapShown
{
    public static Seq<CountryOnMap> CountriesOnMap(this Reading reading) => reading.Defs<Faction>().Select(faction => Of(reading, faction)).ToSeq();

    private static CountryOnMap Of(Reading reading, Faction faction)
    {
        Country country = reading.Def(faction.Country);
        return new(faction.Key, reading.NameOf(country.Key), country.Label, country.Outline, country.Colour);
    }
}
