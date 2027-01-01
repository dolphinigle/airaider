using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Modules;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;

namespace Misfits.TestCompany;

/// <summary>A company as a player has it in its first weeks, and only by what a player can do.</summary>
public static class YoungCompany
{
    private static readonly Key<BuildingKind> WarRoom = new("war-room"), WorkYard = new("work-yard");

    /// <summary>In its second week: the War Room and the Work Yard stand, and the two recruits of the first news have joined.</summary>
    public static TestGame New()
    {
        TestGame game = new(GameModules.All());
        game.Begins();
        game.Must(new EndWeek());
        game.Builds(WorkYard);
        game.EverybodyJoins();
        return game;
    }

    /// <summary>In its first week, with the War Room.</summary>
    public static void Begins(this TestGame game)
    {
        game.Must(new BeginCompany());
        game.Builds(WarRoom);
    }

    public static void Builds(this TestGame game, Key<BuildingKind> building) => game.Must(new Build(building, game.Now.PlacesFor(building)[0]));

    /// <summary>Everything in Fortune is opened, and whoever there is a bed for stays.</summary>
    public static void EverybodyJoins(this TestGame game)
    {
        game.Must(new OpenFinds([.. game.Now.Unopened().Select(find => find.Id)]));
        foreach (Id<Unit> unit in game.Now.WhoWaits().Select(one => one.Unit).ToArray())
            if (game.Now.Refuse(new Hire(unit)) is null) game.Must(new Hire(unit));
    }
}
