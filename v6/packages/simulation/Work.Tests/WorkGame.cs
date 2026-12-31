using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;

namespace Misfits.Work.Tests;

/// <summary>A week of one building or of all, and what is on its tiles.</summary>
internal static class WorkGame
{
    public static readonly Key<BuildingKind> Tailor = new("tailor"), Workshop = new("workshop"), Infirmary = new("infirmary"), MessHall = new("mess-hall"), Library = new("library");

    /// <summary>With these painted from the first on, as many tiles as it needs, and empty ones after them.</summary>
    public static void Paints(this TestGame game, Key<BuildingKind> building, params string?[] recipes)
    {
        int more = recipes.Length - game.Now.Tiles(building);
        if (more > 0) game.Must(new BuyTiles([new(building, more)]));
        for (int tile = 0; tile < game.Now.Tiles(building); tile++)
            game.Must(new Paint(building, tile, tile < recipes.Length && recipes[tile] is { } recipe ? new Key<Recipe>($"{building}/{recipe}") : null));
    }

    /// <summary>Somebody plain at a job, whose skill is of this level.</summary>
    public static Id<Unit> Works(this TestGame game, Seat seat, int level, params string[] traits)
    {
        Id<Unit> unit = game.JoinsPlain(Standing.Merc, game.Now.Def(seat.Building).Jobs.Single(job => job.Name == seat.Job).Skill!.Value.Name, level, traits);
        game.Must(new GiveJob(unit, seat));
        return unit;
    }

    /// <summary>All buildings work, each in its turn.</summary>
    public static Seq<Fact> Run(this TestGame game) => game.Now.Run().SelectMany(step => game.Do(step)).ToSeq();

    /// <summary>As if last week had used so much of each.</summary>
    public static void UsedLastWeek(this TestGame game, params (string Good, double HowMuch)[] used)
    {
        game.Hold([.. used]);
        game.Do(change =>
        {
            foreach ((string good, double howMuch) in used) change.Use(new(good), Company.Much(howMuch), Company.Much(howMuch), Line.Of("test/used"));
        });
        game.Do(StockModule.GoodsSpoil);
    }

    public static void WaitFor(this TestGame game, string season)
    {
        while (game.Now.SeasonOf(game.Now.Week()).Key.Name != season) game.NextWeek();
    }

    public static Seq<TileWeek> TilesOf(this TestGame game, Key<BuildingKind> building) => game.Now.PlanOf(building)!.Tiles;
}
