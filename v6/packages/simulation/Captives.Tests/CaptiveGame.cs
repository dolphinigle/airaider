using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using static Misfits.TestCompany.Company;

namespace Misfits.Captives.Tests;

/// <summary>What the tests of captives ask of a company: somebody in the pens, somebody who can teach them, and work in the classroom.</summary>
internal static class CaptiveGame
{
    public static readonly Key<BuildingKind> Hall = new("training-ground"), Yard = new("training-pit"), Classroom = new("broker-s-hall");
    public static readonly Seat Handler = new(Classroom, "handler");

    /// <summary>A captive whose best skill has so many stars, with these traits and no others.</summary>
    public static Id<Unit> Captive(this TestGame game, double star, params string[] traits)
    {
        Id<Unit> captive = game.JoinsWith(Standing.Captive, ("lore", star));
        game.IsOnly(captive, traits);
        return captive;
    }

    public static Id<Unit> Leader(this TestGame game, int level) => game.JoinsPlain(Standing.Merc, "leadership", level);

    public static Id<Unit> Torturer(this TestGame game, int level) => game.JoinsPlain(Standing.Merc, "intimidation", level);

    /// <summary>What they get done in the classroom in a week.</summary>
    public static Amount Teaches(this TestGame game, int level)
    {
        game.Must(new GiveJob(game.Torturer(level), Handler));
        return game.Now.TurnOf(Classroom)!.Output;
    }

    public static void HasDone(this TestGame game, Id<Unit> captive, double work) => game.Do(change => change.MoveObedience(captive, Much(work)));

    public static Id<Unit>[] Row(this TestGame game) => [.. game.Now.TrainingRow().Select(one => one.Captive)];

    public static double Lost(Share lost) => (double)lost.Parts / Share.Whole;
}
