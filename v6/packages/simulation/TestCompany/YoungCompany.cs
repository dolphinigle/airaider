using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Modules;
using Misfits.NewGame;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;

namespace Misfits.TestCompany;

/// <summary>A company as a player has it in its first weeks, and only by what a player can do.</summary>
public static class YoungCompany
{
    private static readonly Key<BuildingKind> WarRoom = new("war-room"), WorkYard = new("work-yard");
    private static readonly Key<Skill> Melee = new("melee"), Crafting = new("crafting");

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

    /// <summary>What is known of a player who may make a person of their own, and nothing else.</summary>
    public static readonly PlayedBefore OneGoal = PlayedBefore.Nothing with { HasDoneAGoal = true };

    /// <summary>In its first week, with the War Room, and led by somebody who fights well.</summary>
    public static void Begins(this TestGame game)
    {
        game.Founds();
        game.Builds(WarRoom);
    }

    /// <summary>On its first day: what happened as it began.</summary>
    public static Seq<Fact> Founds(this TestGame game)
    {
        game.Must(new NewCompany(OneGoal));
        game.Must(new TakeYourself(IsMade: true));
        SelfMade nobody = game.Now.ChoicesOf();
        game.Must(new MakeYourself(nobody with { Skills = nobody.Skills.SetItem(Melee, Star.Of(4)).SetItem(Crafting, Star.Of(3)) }));
        return game.Must(new Begin());
    }

    /// <summary>Where there is no free place, one on the ground is opened for it.</summary>
    public static void Builds(this TestGame game, Key<BuildingKind> building)
    {
        if (game.Now.PlacesFor(building).Count == 0) game.Must(new OpenPlace(game.Now.Openable().First(place => place.Floor == Spot.Ground)));
        game.Must(new Build(building, game.Now.PlacesFor(building)[0]));
    }

    /// <summary>Everything in Fortune is opened, and whoever there is a bed for stays.</summary>
    public static void EverybodyJoins(this TestGame game)
    {
        game.Must(new OpenFinds([.. game.Now.Unopened().Select(find => find.Id)]));
        foreach (Id<Unit> unit in game.Now.WhoWaits().Select(one => one.Unit).ToArray())
            if (game.Now.Refuse(new Hire(unit)) is null) game.Must(new Hire(unit));
    }
}
