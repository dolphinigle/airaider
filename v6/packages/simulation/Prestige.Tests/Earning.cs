using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Prestige.Tests;

/// <summary>A company that earns exactly as much Prestige as a test wants.</summary>
internal static class Earning
{
    public static readonly Key<BuildingKind> Gate = new("gate"), Library = new("library");
    public static readonly Seat Librarian = new(Library, "librarian"), Fighter = new(Company.Colosseum, "gladiator");

    /// <summary>The fort works for a week, and what comes of it is counted.</summary>
    public static Seq<Fact> Works(this TestGame game)
    {
        foreach (Step step in game.Now.Run()) game.Do(step);
        return game.Do(PrestigeModule.Count);
    }

    /// <summary>A week in which this much is earned, in fives from 20 on: 10 by the Gate, the rest by one librarian of the right level.</summary>
    public static Seq<Fact> Earns(this TestGame game, int prestige)
    {
        if (game.Now.Sitting(Librarian) is not [var librarian, ..])
        {
            librarian = game.JoinsPlain(Standing.Merc, "lore", 1);
            game.Must(new GiveJob(librarian, Librarian));
        }
        game.Knows(librarian, "lore", prestige / 5 - 3);
        Seq<Fact> told = game.Works();
        Xunit.Assert.Equal(Amount.Of(prestige), game.Now.Held(Holdings.Prestige));
        return told;
    }

    /// <summary>So much more of it is in use.</summary>
    public static void Uses(this TestGame game, int prestige)
    {
        Amount held = game.Now.Held(Holdings.Prestige);
        game.Do(change =>
        {
            change.SetHeld(Holdings.Prestige, change.Now.InUse(Holdings.Prestige) + Amount.Of(prestige));
            change.Pay(new() { Holds = [new(Holdings.Prestige, Amount.Of(prestige))] }, Line.Of("test/from"));
            change.SetHeld(Holdings.Prestige, held);
        });
    }

    /// <summary>More than any fort in a test could earn.</summary>
    public static void Reaches(this TestGame game, int prestige) => game.Do(change =>
    {
        change.SetHeld(Holdings.Prestige, Amount.Of(prestige));
        change.Set(PrestigeState.Renown, change.Now.Of(PrestigeState.Renown.Part) with { AtHome = Amount.Of(prestige) });
        change.PayRungs();
    });

    public static void HasNoGraceLeft(this TestGame game) => game.Do(change =>
        change.Set(PrestigeState.Renown, change.Now.Of(PrestigeState.Renown.Part) with { GraceUsed = change.Now.The<PrestigeNumbers>().GraceWeeks }));

    /// <summary>As if so many things had been met.</summary>
    public static void Met(this TestGame game, Measure collection, int howMany) => game.Do(change =>
        change.Put(PrestigeState.Collections, collection, new(Collection.Empty.Things.AddRange(Enumerable.Range(0, howMany).Select(number => KeyValuePair.Create($"test-{number}", 1))))));
}
