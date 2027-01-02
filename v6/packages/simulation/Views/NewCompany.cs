using Misfits.Core;
using Misfits.Factions;
using Misfits.Needs;
using Misfits.NewGame;
using Misfits.Quests;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>What the pages of a new company show. What can be bought for a person the player makes is in <see cref="MakingView"/>.</summary>
/// <param name="WhyNot">Why it can't begin yet.</param>
public sealed record NewCompanyView(Line Scenario, Seq<DifficultyCard> Difficulties, YourselfView You, Wish Wish, SettlingView Home, string Company, FlagView Flag, Line? WhyNot);

/// <param name="Uses">So much of all goods that Morale and Terror would use up.</param>
/// <param name="Manpower">So many more people.</param>
public sealed record DifficultyCard(Key<GameDifficulty> Key, Line Name, Share Uses, Amount Manpower, bool IsPicked);

/// <param name="Title">What they are called before their name: "Captain".</param>
/// <param name="IsMade">And not rolled.</param>
/// <param name="WhyNotMade">Why they can't make one yet.</param>
public sealed record YourselfView(PersonPageView Page, Said Title, bool IsMade, Line? WhyNotMade);

/// <param name="Does">What everybody of these people has more or less of.</param>
public sealed record PeopleToBe(Key<People> Key, Line Name, Seq<FactView> Does);

/// <summary>Where the fort will stand.</summary>
/// <param name="Land">Its own name: "The birch woods".</param>
/// <param name="Kind">Forest. The fort's land is drawn so.</param>
/// <param name="Outline">Of its land, as a path of the map's points.</param>
/// <param name="Gives">What the land does to a fort there.</param>
/// <param name="Faction">Whose country it is.</param>
public sealed record SettlingView(Key<Place> Place, MapPoint Point, Line Land, Key<LandKind> Kind, Line KindName, string Outline, Seq<FactView> Gives, Key<Faction> Faction, Line Country);

/// <summary>A place where a fort can stand.</summary>
public sealed record HomeSpot(Key<Place> Place, MapPoint Point);

/// <summary>Patterns or emblems of one family.</summary>
public sealed record FlagSheet(Line Family, Seq<FlagPart> Parts);

/// <param name="Key">The name of its picture.</param>
public sealed record FlagPart(string Key, Line Name);

/// <param name="Code">#2f6fc0.</param>
public sealed record FlagDye(Key<FlagColour> Key, Line Name, string Code);

public static class NewCompanyShown
{
    private static readonly Key<OwnText> Title = new("title");

    private static readonly Derived<TheGame, NewCompanyView> Whole = new("the pages of a new company", View);
    private static readonly Derived<TheGame, Seq<HomeSpot>> Spots = new("where a fort can stand", (reading, _) =>
        reading.Defs<Place>().Where(place => reading.CantSettle(place.Key) is null).Select(place => new HomeSpot(place.Key, place.Point)).ToSeq());

    /// <summary>Only while the company is being chosen.</summary>
    public static NewCompanyView NewCompanyView(this Reading reading) => reading.Get(Whole);

    public static Seq<PeopleToBe> PeoplesToBe(this Reading reading) =>
        reading.Defs<People>().Select(people => new PeopleToBe(people.Key, reading.NameOf(people.Key), people.Bonuses.Select(row => TopicsShown.Bonus(reading, row, null)).ToSeq())).ToSeq();

    public static Seq<HomeSpot> HomeSpots(this Reading reading) => reading.Get(Spots);

    public static Seq<FlagSheet> PatternSheets(this Reading reading) => Sheets(reading, isOfEmblems: false, reading.Defs<FlagPattern>().OrderBy(one => one.Order).Select(one => (one.Family, new FlagPart(one.Key.Name, reading.NameOf(one.Key)))));

    public static Seq<FlagSheet> EmblemSheets(this Reading reading) => Sheets(reading, isOfEmblems: true, reading.Defs<FlagEmblem>().OrderBy(one => one.Order).Select(one => (one.Family, new FlagPart(one.Key.Name, reading.NameOf(one.Key)))));

    /// <summary>All a flag can be dyed with, in the order they are shown.</summary>
    public static Seq<FlagDye> FlagDyes(this Reading reading) => reading.Defs<FlagColour>().OrderBy(one => one.Order).Select(one => new FlagDye(one.Key, reading.NameOf(one.Key), one.Code)).ToSeq();

    /// <summary>What is told on the first day.</summary>
    public static (Line Title, Line Says) OpeningStory(this Reading reading) =>
        (reading.WordOf(reading.Scenario().Key, "story-title"), reading.WordOf(reading.Scenario().Key, "story") with { With = [new("company", new Word(reading.CompanyName()))] });

    /// <summary>What the player's own person is called before their name.</summary>
    public static Said TitleOfYou(this Reading reading, Id<Unit> you) =>
        reading.OwnWordsOf(you).Texts.TryGetValue(Title, out WrittenText? written) ? new Word(written.Says) : new Phrase(reading.WordOf(reading.Scenario().Key, Scenario.Title));

    private static Seq<FlagSheet> Sheets(Reading reading, bool isOfEmblems, IEnumerable<(Key<FlagFamily> Family, FlagPart Part)> all)
    {
        ILookup<Key<FlagFamily>, FlagPart> parts = all.ToLookup(one => one.Family, one => one.Part);
        return reading.Defs<FlagFamily>().Where(family => family.IsOfEmblems == isOfEmblems).OrderBy(family => family.Order).Select(family => new FlagSheet(reading.NameOf(family.Key), parts[family.Key].ToSeq())).ToSeq();
    }

    private static NewCompanyView View(Reading reading, TheGame _)
    {
        Id<Unit> you = reading.You();
        return new(reading.NameOf(reading.Scenario().Key), reading.Defs<GameDifficulty>().OrderByDescending(one => one.Order).Select(one => Card(reading, one)).ToSeq(),
            new(reading.PersonPage(you), reading.TitleOfYou(you), reading.IsSelfMade(), reading.Refuse(new TakeYourself(IsMade: true))?.Why), reading.WishOf(), Home(reading), reading.CompanyName(), reading.FlagView(reading.CompanyFlag()), reading.Refuse(new Begin())?.Why);
    }

    private static DifficultyCard Card(Reading reading, GameDifficulty difficulty) => new(difficulty.Key, reading.NameOf(difficulty.Key),
        difficulty.Bonuses.Where(row => row.Stat == NeedsModule.ByDifficulty.Name).Aggregate(Share.All, (sum, row) => sum + row.Share),
        new(difficulty.Bonuses.Where(row => row.Stat == WorkModule.Manpower.Name).Sum(row => row.Plus)), reading.GameDifficulty() == difficulty);

    private static SettlingView Home(Reading reading)
    {
        Place place = reading.Def(reading.ChosenHome());
        Land land = reading.Def(place.Land!.Value);
        LandKind kind = reading.Def(land.Kind);
        return new(place.Key, place.Point, reading.NameOf(land.Key), kind.Key, reading.NameOf(kind.Key), land.Outline, kind.Bonuses.Select(row => TopicsShown.Bonus(reading, row, null)).ToSeq(),
            reading.Defs<Faction>().Single(faction => faction.Country == land.Country).Key, reading.NameOf(land.Country));
    }
}
