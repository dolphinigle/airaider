using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Testing;
using Misfits.Training;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;

namespace Misfits.TestCompany;

/// <summary>A full fort at a week with something for every part of its report.</summary>
public static class BusyWeek
{
    /// <summary>A week of which there is much to tell: some are about to rise, lessons run, a few goods run out, and the hardest quest is planned.</summary>
    public static TestGame New()
    {
        const int BeforeIt = 6, Rising = 12, Lessons = 3, TaughtBelow = 13, WeekTakes = 2;
        TestGame game = FullFort.New();
        for (int week = 0; week < BeforeIt; week++) game.Must(new EndWeek());
        Seq<Id<Unit>> working = game.Now.Company().Where(unit => game.Now.SeatOf(unit) is { } seat && game.Now.JobOf(seat)!.IsWork).ToSeq();
        // Goods are short, so this week takes some levels from what their spirits carry: whoever is to rise is further below it.
        foreach ((int number, Id<Unit> unit) in working.Take(Rising).Index())
        {
            if (game.Now.JobOf(game.Now.SeatOf(unit)!)!.Skill is not { } skill) continue;
            // Every third of them is better at something else, so only the skill of their work rises; and every fourth has as much as their spirits carry.
            int carried = game.Now.CarriedLevel(unit), level = Math.Max(1, number % 4 == 3 ? carried - WeekTakes : carried - WeekTakes - 1), best = number % 3 == 2 ? carried : level;
            game.Do(change => change.Put(UnitState.Skills, unit, change.Now.SkillsOf(unit).ToImmutableSortedDictionary(one => one.Key, one => one.Key == skill ? one.Value with { Level = level, Xp = change.Now.XpToRise(level) - new Amount(1) } : one.Value with { Level = Math.Min(one.Value.Level, best), Xp = Amount.Zero })));
        }
        int booked = 0;
        foreach (Teach lesson in from pupil in game.Now.Company() from skill in game.Now.SkillsOf(pupil) from teacher in game.Now.Company() where skill.Value.Level < TaughtBelow select new Teach(pupil, skill.Key, teacher, skill.Value.Level + 2))
        {
            if (booked == Lessons) break;
            if (game.Now.Refuse(lesson) is not null) continue;
            game.Must(lesson);
            booked++;
        }
        game.Hold(("wood", 30), ("ore", 20), ("bread", 60));
        FullFort.PromiseAll(game);
        FullFort.PlanTheHardest(game);
        OnlyAsManyAsTheGameAllows(game, working.Skip(Rising));
        return game;
    }

    /// <summary>A full fort has hands from the script that the game itself doesn't give, and there its week wouldn't end.</summary>
    private static void OnlyAsManyAsTheGameAllows(TestGame game, IEnumerable<Id<Unit>> idle)
    {
        foreach (Building building in game.Now.Buildings())
            if (game.Now.Refuse(new SetAuto(building.Kind, IsAuto: false)) is null) game.Must(new SetAuto(building.Kind, IsAuto: false));
        foreach (Id<Unit> unit in idle.Where(unit => game.Now.SeatOf(unit) is not null))
            if (game.Now.ManpowerAtWork() > game.Now.ManpowerLimit().Total - Amount.Of(FullFort.Mercs + FullFort.Thralls)) game.Must(new TakeOffJob(unit));
    }
}
