using Misfits.Core;
using Misfits.Events;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Relics;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>What the Journal collects across all companies (docs/future-todo.md, FT-149). The map isn't here: there is nothing on it to find.</summary>
public enum JournalChapter { Enemies, Places, Curios, Relics, Events, Goods, Buildings, People, Traits, Items }

/// <summary>
/// What a fact adds to the Journal, as names under which the player's profile remembers them: "journal/enemies/bandits-rogue-a". It counts from the first week, whether
/// the building that opens the chapter stands or not.
/// </summary>
public static class Found
{
    /// <summary>The facts that can add something. Nobody needs to ask By about any other.</summary>
    public static Seq<Type> Facts { get; } = [typeof(FightEnded), typeof(QuestWon), typeof(CollectionGrew), typeof(RelicGained), typeof(EventCame), typeof(BuildingBuilt), typeof(TierRaised), typeof(UnitJoined), typeof(StandingChanged)];

    public static string NameOf(JournalChapter chapter, string what) => $"journal/{chapter.ToString().ToLowerInvariant()}/{what}";

    public static IEnumerable<string> By(Reading reading, Fact fact) => fact switch
    {
        // Every drawing of them by itself.
        FightEnded { Record.IsWon: true } ended => ended.Bout.Foes.Select(foe => foe.Drawn).OfType<Key<Enemy>>().Select(drawn => NameOf(JournalChapter.Enemies, drawn.Name)),
        // Every room they went through, once the quest is won. Whoever comes to the fort is beaten in our own rooms.
        QuestWon { Quest: { Origin: not Origin.AtHome } quest } => quest.Rooms.Select(room => room.Where.OfPlace).OfType<string>().Select(room => NameOf(JournalChapter.Places, $"{quest.Place}/{room}")),
        CollectionGrew { Collection: Measure.CuriosMet } met => [NameOf(JournalChapter.Curios, met.What)],
        CollectionGrew { Collection: Measure.GoodsMade } made => [NameOf(JournalChapter.Goods, made.What)],
        CollectionGrew { Collection: Measure.TraitsMet } met => [NameOf(JournalChapter.Traits, met.What)],
        CollectionGrew { Collection: Measure.ItemsGained } gained => [NameOf(JournalChapter.Items, gained.What)],
        RelicGained gained => reading.Relics().Where(relic => relic.Id == gained.Relic).Select(relic => NameOf(JournalChapter.Relics, relic.Thing.Name)),
        EventCame came when reading.NewsStory(came.Story) is { } told => [NameOf(JournalChapter.Events, $"{told.Event}/{told.Story}")],
        BuildingBuilt built => [NameOf(JournalChapter.Buildings, $"{built.Building}/1")],
        TierRaised raised => [NameOf(JournalChapter.Buildings, $"{raised.Building}/{raised.Tier}")],
        UnitJoined joined => Portrait(reading, joined.Unit),
        StandingChanged changed => Portrait(reading, changed.Unit),
        _ => [],
    };

    /// <summary>Mercs and thralls. A captive isn't one of us yet; as a thrall they look otherwise.</summary>
    private static IEnumerable<string> Portrait(Reading reading, Id<Unit> unit) => reading.IsOfTheCompany(unit) ? [NameOf(JournalChapter.People, reading.Unit(unit).Look.Name)] : [];
}
