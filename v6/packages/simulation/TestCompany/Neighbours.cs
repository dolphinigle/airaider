using Misfits.Core;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Testing;
using Misfits.Work;

namespace Misfits.TestCompany;

/// <summary>A company the nine factions like in very different ways, as on the picture of the Embassy: some are friends, one hates it, two are at war, and its wagons go to some of them.</summary>
public static class Neighbours
{
    private static readonly Key<BuildingKind> Embassy = new("embassy");
    private static readonly (string Faction, int Favour, int Wagons)[] All =
    [
        ("northern-jarldom", 96, 5), ("western-kingdom", 61, 4), ("eastern-empire", 34, 2), ("southern-isles", 52, 0), ("wolfkin-tribes", 1_040, 0),
        ("catfolk-bazaar", 27, 0), ("elven-woods", 18, 1), ("dragon-throne", 8, 2), ("orc-horde", -12, 2),
    ];

    public static TestGame New()
    {
        TestGame game = FullFort.New();
        game.Hold([.. All.Select(one => (Favour.HoldingOf(new(one.Faction)).Name, (double)one.Favour))]);
        // Something is on its way from whoever likes us enough.
        for (int week = 0; week < 3; week++) game.Do(FactionsModule.LanesFill);
        int tile = 0;
        int tiles = game.Now.PlanOf(Embassy)!.Tiles.Count;
        foreach ((string faction, _, int wagons) in All)
            for (int wagon = 0; wagon < wagons && tile < tiles; wagon++) game.Must(new Paint(Embassy, tile++, new($"embassy/{faction}")));
        while (tile < tiles) game.Must(new Paint(Embassy, tile++, null));
        return game;
    }
}
