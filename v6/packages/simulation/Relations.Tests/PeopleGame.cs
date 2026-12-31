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

    public static Id<Unit> Comes(this TestGame game, Standing standing, Gender gender, params string[] traits) => Comes(game, standing, gender, traits, keepTies: false);

    /// <summary>What was between the others stays as it was.</summary>
    public static Id<Unit> ComesLater(this TestGame game, Gender gender, params string[] traits) => Comes(game, Standing.Merc, gender, traits, keepTies: true);

    private static Id<Unit> Comes(TestGame game, Standing standing, Gender gender, string[] traits, bool keepTies)
    {
        Id<Unit> unit = game.Joins(standing);
        int number = game.Now.Here().Count;
        Key<People> people = Peoples[number % Peoples.Length];
        game.Becomes(unit, who => who with { Gender = gender, People = people, NameList = game.Now.Defs<NameList>().First(list => list.People == people).Key, Background = Backgrounds[number % Backgrounds.Length] });
        game.IsOnly(unit, traits);
        if (!keepTies) game.AreStrangers();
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

    /// <summary>Whom the player has made for themselves.</summary>
    public static Id<Unit> YouCome(this TestGame game, Gender gender, params string[] traits)
    {
        Id<Unit> you = game.Comes(gender, traits);
        game.Becomes(you, who => who with { IsAvatar = true });
        return you;
    }

    /// <summary>Married so many weeks ago, and of this opinion.</summary>
    public static void AreMarried(this TestGame game, Id<Unit> a, Id<Unit> b, int opinion = 100, int since = 4)
    {
        if (game.Now.PairAt(a, b).Romance?.Stage != RomanceStage.Married) game.Do(change => change.Marry(a, b));
        game.Are(a, b, game.Lovers(since, RomanceStage.Married));
        game.Think(a, b, opinion);
    }

    /// <summary>They expect a child, which was just made known.</summary>
    public static Id<Child> Expect(this TestGame game, Id<Unit> a, Id<Unit> b)
    {
        Id<Child> child = default;
        game.Do(change =>
        {
            child = change.NewId<Child>();
            change.Put(RelationState.Children, child, new(child, PairOf.These(a, b), ChildStage.Unannounced, Next: null));
            change.ChildGoesOn(child);
        });
        return child;
    }

    /// <summary>Until it is due, and its event is shown at once.</summary>
    public static void WaitFor(this TestGame game, Id<Child> child)
    {
        while (!game.Now.StillDue(child)) game.MeetAWeek();
        game.Do(change => change.ChildGoesOn(child));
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
