using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Prestige;
using Misfits.Relations;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;

namespace Misfits.Events.Tests;

/// <summary>What the tests of Events do again and again.</summary>
internal static class Newsreader
{
    public static readonly Key<BuildingKind> Embassy = new("embassy");
    public static readonly Key<Tier> Fourth = new("mentioned");

    /// <summary>What came up while the fort was built is old news.</summary>
    public static TestGame HasReadAll(this TestGame game)
    {
        game.Do(change => change.All(EventState.Queue, System.Collections.Immutable.ImmutableSortedDictionary<Id<Waiting>, Waiting>.Empty));
        return game;
    }

    /// <summary>The next week, and nothing of it but who threatens us and what the newspaper says.</summary>
    public static Seq<NewsStory> NextPaper(this TestGame game)
    {
        game.NextWeek();
        game.Do(EventsModule.ThreatsCome);
        game.Do(EventsModule.NewsComes);
        return game.Now.StoriesOf(game.Now.Week());
    }

    /// <summary>This event comes now, with its first story.</summary>
    public static NewsStory Tells(this TestGame game, string row, Id<Unit>? a = null, Id<Unit>? b = null, Fact? of = null)
    {
        game.Do(change => Newspaper.Tell(change, new(change.Now.Def(new Key<Event>(row)), 1, a, b), of));
        return game.Now.StoriesOf(game.Now.Week())[^1];
    }

    /// <summary>The first random event of these stars that does just this.</summary>
    public static string That(this TestGame game, double stars, Func<Seq<Outcome>, bool> does) =>
        game.Now.Defs<Event>().First(row => row.Comes == Comes.Random && row.Star == Company.Stars(stars) && does(row.Does)).Key.Name;

    public static void WaitUntil(this TestGame game, int week)
    {
        while (game.Now.Week() < week) game.Do(CalendarModule.WeekTurns);
    }

    public static Id<Unit> ComesAs(this TestGame game, Gender gender)
    {
        while (true)
        {
            Id<Unit> unit = game.Joins(Standing.Merc);
            if (game.Now.Unit(unit).Gender == gender) return unit;
            game.Do(change => change.Leave(unit, Departure.Dismissed));
        }
    }

    /// <summary>People meet, and whoever is married to the player's own person tries for a child.</summary>
    public static void LiveAWeek(this TestGame game)
    {
        if (!game.Now.Courtship().TriesForAChild && game.Now.Refuse(new TryForAChild(true)) is null) game.Must(new TryForAChild(true));
        game.Do(RelationsModule.PeopleMeet);
    }
}
