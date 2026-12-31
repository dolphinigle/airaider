using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Testing;

namespace Misfits.Units.Tests;

/// <summary>A game with people in it, and nothing for them to do.</summary>
internal static class UnitGame
{
    public static readonly Line From = Line.Of("test/from");
    public static readonly Key<Strength> Surely = new("guaranteed");
    /// <summary>Nobody is asked for their words, so that thousands are made in no time.</summary>
    public static readonly Order AMerc = new(Standing.Merc, From) { AsksNothing = true }, ACaptive = new(Standing.Captive, From) { AsksNothing = true };

    private static readonly TestGame First = new(new CalendarModule(), new AsksModule(), new UnitsModule(), new Moves());

    public static TestGame New() => First.Again();

    /// <summary>What attacks do, which only a fight reads.</summary>
    private sealed class Moves : Module
    {
        public override void Add(Registry to) => FightModule.SayMoves(to);
    }

    public static Id<Unit>[] Make(this TestGame game, int howMany, Order order)
    {
        Id<Unit>[] made = new Id<Unit>[howMany];
        game.Do(change =>
        {
            for (int one = 0; one < howMany; one++) made[one] = change.Make(order);
        });
        return made;
    }

    public static Id<Unit> Joined(this TestGame game, Standing standing)
    {
        Id<Unit> unit = game.Make(1, standing == Standing.Merc ? AMerc : ACaptive)[0];
        game.Do(change => change.Join(unit, standing, standing == Standing.Merc ? Arrival.Hired : Arrival.Captured));
        return unit;
    }

    /// <summary>What is open of this kind about them, or nothing.</summary>
    public static T? Asked<T>(this TestGame game, Id<Unit> unit) where T : AboutOne => game.Now.RequestOf<T>(new OneUnit(unit)) is { State: RequestState.Open } request ? (T)request.Dealt : null;

    /// <summary>The AI answers it.</summary>
    public static void Answer<T>(this TestGame game, Id<Unit> unit, params Reply[] fields) where T : AboutOne => game.Must(new AnswerRequest(game.Now.RequestOf<T>(new OneUnit(unit))!.Id, [.. fields]));

    public static void WaitUntil(this TestGame game, int week)
    {
        while (game.Now.Week() < week) game.Do(CalendarModule.WeekTurns);
    }

    public static IEnumerable<Unit> All(this TestGame game, IEnumerable<Id<Unit>> units) => units.Select(unit => game.Now.Unit(unit));

    public static bool IsForFighting(this TestGame game, Key<Skill> skill) => game.Now.Def(skill).Group == SkillGroup.Combat;
}
