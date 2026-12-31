using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;

namespace Misfits.Retirement.Tests;

/// <summary>A fort with a Mail Room.</summary>
internal static class PostGame
{
    public static readonly Key<BuildingKind> MailRoom = new("mail-room");

    public static TestGame New(int tier = 1)
    {
        TestGame game = Company.New();
        game.Do(change => change.Place(MailRoom, tier, change.Now.Openable()[^1]));
        return game;
    }

    public static void WaitUntil(this TestGame game, int week)
    {
        while (game.Now.Week() < week) game.Do(CalendarModule.WeekTurns);
    }

    /// <summary>Somebody who may retire: they came long before.</summary>
    public static Id<Unit> Veteran(this TestGame game, string skill = "cooking", int level = 3)
    {
        Id<Unit> unit = game.JoinsPlain(Standing.Merc, skill, level);
        game.Becomes(unit, who => who with { Joined = -40, StandingSince = -40 });
        return unit;
    }

    /// <summary>What of the end of a week is about retiring, and the next week begins.</summary>
    public static void EndAWeek(this TestGame game)
    {
        game.Do(AsksModule.RoundBegins);
        game.Do(UnitsModule.LeaversGo);
        game.Do(RetirementModule.ComeBack);
        game.NextWeek();
        game.Do(AsksModule.OldOnesClose);
    }

    public static void Retires(this TestGame game, Id<Unit> unit)
    {
        game.Must(new Retire(unit));
        game.EndAWeek();
    }

    public static Request? Asked<T>(this TestGame game, Id<Unit> unit) where T : Dealt => game.Now.RequestOf<T>(new AfterTheCompany(unit));

    public static Remembered Memory(this TestGame game, string kind, MemoryRarity rarity, string about = "") =>
        new(new(kind), rarity, [.. game.Now.Def(new Key<LetterMemory>(kind)).With.Select(slot => new Slot(slot, new Word(about)))], Line.Of($"test/{kind}{about}"));
}
