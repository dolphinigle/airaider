using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Events;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Stock;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;
using Bond = Misfits.Relations.Bond;

namespace Misfits.Views;

/// <summary>Where each event stands in the Journal: by the most telling thing it asks for, so that somebody who remembers what it was about finds it again.</summary>
internal static class EventShelves
{
    private const int Huge = 5;

    private enum Shelf { Characters, Backgrounds, Peoples, Ties, Families, Thralls, Buildings, Goods, Places, Enemies, Factions, Seasons, Quests, Company, Huge }

    public static JournalContents Of(Reading reading) => new(JournalChapter.Events,
        Enum.GetValues<Shelf>().Select(shelf => new JournalSection(NameOf(shelf), null)).ToSeq(),
        reading.Defs<Event>().Select(one => (Event: one, At: Place(reading, one))).OrderBy(one => one.At.Shelf).ThenBy(one => one.At.Topic.Key, StringComparer.Ordinal)
            .Select(one => new JournalEntry(JournalChapter.Events, one.Event.Key.Name, (int)one.At.Shelf, one.At.Topic, $"events/{one.Event.Key}-", null)
            {
                Star = one.Event.Star.Whole,
                Parts = one.Event.Stories.Index().Where(story => story.Item.Off is null).Select(story => $"{story.Index + 1}").ToSeq(),
            })
            .Where(entry => entry.Parts.Count > 0).ToSeq());

    private static (Shelf Shelf, JournalTopic Topic) Place(Reading reading, Event one)
    {
        if (one.Family is { } family) return (Shelf.Families, Own(TopicOf(family.Step)));
        if (one.Star.Whole >= Huge) return (Shelf.Huge, Own(one.Side switch { Side.Good => "journal/topics/huge/good", Side.Bad => "journal/topics/huge/bad", _ => "journal/topics/huge/wonder" }));
        Condition[] asks = [.. one.When, .. one.After];
        // The first that any of its conditions answers, in the order of what is remembered best.
        return asks.Select(ask => Best(reading, ask)).OfType<(int Rank, Shelf Shelf, JournalTopic Topic)>().OrderBy(best => best.Rank).Select(best => ((Shelf, JournalTopic)?)(best.Shelf, best.Topic)).FirstOrDefault()
            ?? (Shelf.Company, Own("journal/topics/company/any-week"));
    }

    private static (int Rank, Shelf Shelf, JournalTopic Topic)? Best(Reading reading, Condition ask) => ask switch
    {
        QuestWasAt at => (0, Shelf.Places, Named(reading.Def(at.Place).Country, reading.NameOf(reading.Def(at.Place).Country))),
        QuestWasAgainst against => (1, Shelf.Enemies, Named(against.Enemy, reading.NameOf(against.Enemy))),
        Told { Fact: "RaidCame" or "FortFell" } => (1, Shelf.Enemies, Own("journal/topics/enemies/raids")),
        ToldOfRelation told => (2, Shelf.Factions, Named(told.Kind, reading.NameOf(told.Kind))),
        InRelation within => (2, Shelf.Factions, Named(within.Kind, reading.NameOf(within.Kind))),
        Told { Fact: "RelationDue" or "RelationBrews" or "RelationOver" } => (3, Shelf.Factions, Own("journal/topics/factions/conflicts")),
        LikesUs or SendsFirstEnvoy or Told { Fact: "FirstReady" } => (3, Shelf.Factions, Own("journal/topics/factions/favour")),
        AreTied tied => (4, Shelf.Ties, Own(TopicOf(tied.As))),
        CouldBecomeTied tied => (4, Shelf.Ties, Own(TopicOf(tied.As))),
        WorksIn works => (5, Shelf.Buildings, Named(works.Building, reading.NameOf(works.Building))),
        GoodIsUsed => (6, Shelf.Goods, Own("journal/topics/goods/used")),
        HasPile or RunsLow => (6, Shelf.Goods, Own("journal/topics/goods/stores")),
        HasDisposition has => (7, Shelf.Thralls, Named(has.Disposition, reading.NameOf(has.Disposition))),
        HasTrait has => (8, Shelf.Characters, Named(has.Trait, reading.NameOf(has.Trait))),
        HasBackground has => (9, Shelf.Backgrounds, Named(has.Background, reading.NameOf(has.Background))),
        IsOfPeople of => (10, Shelf.Peoples, Named(of.People, reading.NameOf(of.People))),
        HasBody has => (10, Shelf.Peoples, Named(has.Body, reading.NameOf(has.Body))),
        ThrallsAreMany or PeopleHere or TrainsAnybody => (11, Shelf.Thralls, Own("journal/topics/thralls/all")),
        BuildingStands stands => (12, Shelf.Buildings, Named(stands.Building, reading.NameOf(stands.Building))),
        ToggleIsOn or IsInLesson or Told { Fact: "BuildingBuilt" } => (13, Shelf.Buildings, Own("journal/topics/buildings/the-fort")),
        CanBeMade => (14, Shelf.Goods, Own("journal/topics/goods/made")),
        LandIs land => (15, Shelf.Seasons, Named(land.Kind, reading.NameOf(land.Kind))),
        SeasonIs season => (16, Shelf.Seasons, Named(season.Season, reading.NameOf(season.Season))),
        CountryIs country => (17, Shelf.Seasons, Named(country.Country, reading.NameOf(country.Country))),
        QuestWas or WasInSquad or FellOnQuest or QuestWeatherWas => (18, Shelf.Quests, Own("journal/topics/quests/how-it-went")),
        Told { Fact: "TierReached" } or TierAtLeast => (19, Shelf.Company, Own("journal/topics/company/fame")),
        Told { Fact: "EpithetEarned" } => (19, Shelf.Company, Own("journal/topics/company/epithets")),
        Told { Fact: "UnitRanAway" or "CollectorsCame" } => (19, Shelf.Company, Own("journal/topics/company/trouble")),
        NeedIsServed or NeedWasMet or NeedWasMissed => (20, Shelf.Company, Own("journal/topics/company/needs")),
        _ => null,
    };

    /// <param name="name">A text, whole, so that the check of the content sees who asks for it. Its last word is the topic's key.</param>
    private static JournalTopic Own(string name) => new(name[(name.LastIndexOf('/') + 1)..], Line.Of(name), null);

    private static string TopicOf(FamilyStep step) => step switch
    {
        FamilyStep.Wedding => "journal/topics/families/wedding",
        FamilyStep.Expecting => "journal/topics/families/expecting",
        FamilyStep.Birth => "journal/topics/families/birth",
        FamilyStep.Birthday => "journal/topics/families/birthday",
        FamilyStep.Return => "journal/topics/families/return",
        FamilyStep.OwnBirth => "journal/topics/families/own-birth",
        _ => throw new ArgumentOutOfRangeException(nameof(step), step, "No name for it."),
    };

    private static string TopicOf(Bond bond) => bond switch
    {
        Bond.Friends => "journal/topics/ties/friends",
        Bond.BestFriends => "journal/topics/ties/best-friends",
        Bond.Rivals => "journal/topics/ties/rivals",
        Bond.SwornEnemies => "journal/topics/ties/sworn-enemies",
        Bond.Lovers => "journal/topics/ties/lovers",
        Bond.Engaged => "journal/topics/ties/engaged",
        Bond.Married => "journal/topics/ties/married",
        Bond.FormerCouple => "journal/topics/ties/former-couple",
        Bond.Siblings => "journal/topics/ties/siblings",
        Bond.ParentAndChild => "journal/topics/ties/parent-and-child",
        _ => throw new ArgumentOutOfRangeException(nameof(bond), bond, "No name for it."),
    };

    private static Line NameOf(Shelf shelf) => Line.Of(shelf switch
    {
        Shelf.Characters => "journal/events/characters",
        Shelf.Backgrounds => "journal/events/backgrounds",
        Shelf.Peoples => "journal/events/peoples",
        Shelf.Ties => "journal/events/ties",
        Shelf.Families => "journal/events/families",
        Shelf.Thralls => "journal/events/thralls",
        Shelf.Buildings => "journal/events/buildings",
        Shelf.Goods => "journal/events/goods",
        Shelf.Places => "journal/events/places",
        Shelf.Enemies => "journal/events/enemies",
        Shelf.Factions => "journal/events/factions",
        Shelf.Seasons => "journal/events/seasons",
        Shelf.Quests => "journal/events/quests",
        Shelf.Company => "journal/events/company",
        Shelf.Huge => "journal/events/huge",
        _ => throw new ArgumentOutOfRangeException(nameof(shelf), shelf, "No name for it."),
    });

    private static JournalTopic Named<T>(Key<T> key, Line name) where T : class, IRow<T> => new(key.Name, name, null);
}
