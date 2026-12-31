using System.Collections.Immutable;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Relations.Tests;

/// <summary>People about whom a test says everything that counts between them.</summary>
internal static class PeopleGame
{
    private static readonly Key<Background>[] Backgrounds = [.. Company.New().Now.Defs<Background>().Select(background => background.Key)];
    private static readonly Key<People>[] Peoples = [.. Company.New().Now.Defs<People>().Select(people => people.Key)];

    /// <summary>Of a people and a background of their own, and with these traits alone; nothing has happened between them and anybody.</summary>
    public static Id<Unit> Comes(this TestGame game, Gender gender, params string[] traits) => game.Comes(Standing.Merc, gender, traits);

    public static Id<Unit> Comes(this TestGame game, Standing standing, Gender gender, params string[] traits)
    {
        Id<Unit> unit = game.Joins(standing);
        int number = game.Now.Here().Count;
        game.Becomes(unit, who => who with { Gender = gender, People = Peoples[number % Peoples.Length], Background = Backgrounds[number % Backgrounds.Length] });
        game.IsOnly(unit, traits);
        game.AreStrangers();
        return unit;
    }

    /// <summary>Nobody has met anybody, and nobody is family.</summary>
    public static void AreStrangers(this TestGame game) => game.Do(change =>
    {
        change.All(RelationState.Pairs, ImmutableSortedDictionary<PairOf, Pair>.Empty);
        change.All(RelationState.Kin, ImmutableSortedDictionary<Id<Person>, Person>.Empty);
    });

    public static void Are(this TestGame game, Id<Unit> a, Id<Unit> b, Pair pair) => game.Do(change => change.PutPair(a, b, pair));

    /// <summary>A meeting this week that brings their opinion to exactly this.</summary>
    public static void Think(this TestGame game, Id<Unit> a, Id<Unit> b, int opinion) => game.Do(change =>
    {
        Pair pair = change.Now.PairAt(a, b) with { Meetings = [] };
        change.PutPair(a, b, pair);
        change.PutPair(a, b, pair with { Meetings = [new(change.Now.Week(), Amount.Of(opinion) - change.Now.OpinionOf(a, b), MetAt.Event)] });
    });

    public static Pair Lovers(this TestGame game, int since = 0, RomanceStage stage = RomanceStage.Lovers) => new() { Status = Status.Friends, Romance = new(stage, game.Now.Week() - since) };

    public static bool Feels(this TestGame game, Id<Unit> unit, string mood) => game.Now.MoodsNow(unit).Any(one => one.Kind.Name == mood);

    /// <summary>They can do this job, and there is a seat for each of them.</summary>
    public static void WorkAt(this TestGame game, Seat seat, params ReadOnlySpan<Id<Unit>> units)
    {
        game.Hold([("gold", 1_000_000), .. game.Now.Defs<Good>().Select(good => (good.Key.Name, 1_000.0))]);
        foreach (Id<Unit> unit in units)
        {
            game.Knows(unit, game.Now.Def(seat.Building).Jobs[0].Skill!.Value.Name, level: 1);
            if (game.Now.FreeSeats(seat) == 0) game.Must(new BuyUpgrade(new($"{seat.Building}/seat-{seat.Job}")));
            game.Must(new GiveJob(unit, seat));
        }
    }

    /// <summary>Nobody works or does anything else: they only meet, and the next week begins.</summary>
    public static Seq<Fact> MeetAWeek(this TestGame game)
    {
        Seq<Fact> told = game.Do(RelationsModule.PeopleMeet);
        game.Do(CalendarModule.WeekTurns);
        return told;
    }

    public static void IsParentOf(this TestGame game, Id<Unit> parent, params Id<Unit>[] children) => game.Do(change =>
    {
        foreach (Id<Unit> child in children)
        {
            (Id<Person> person, Id<Person> above) = (change.PlaceOnTree(child), change.PlaceOnTree(parent));
            change.Put(RelationState.Kin, person, change.Now.Person(person) with { Parents = [.. change.Now.Person(person).Parents, above] });
        }
    });
}
