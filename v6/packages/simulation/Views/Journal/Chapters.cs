using Misfits.Core;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Quests;
using Misfits.Relics;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>A part of a chapter: one enemy type, the men of one people.</summary>
/// <param name="Sign">A woodcut's name, or "types/bandits". None: the picture of what was found in it stands for it.</param>
public sealed record JournalSection(Line Name, string? Sign);

/// <summary>What a section is looked through by: a skill, a class of enemies.</summary>
public sealed record JournalTopic(string Key, Line Name, string? Sign);

/// <summary>One thing that can be found.</summary>
/// <param name="What">Its name within the chapter, as <see cref="Found"/> has it.</param>
/// <param name="Section">Its place among the chapter's sections.</param>
/// <param name="Picture">Of something with parts the beginning of their pictures' names. None: it is a woodcut, which <paramref name="Sign"/> names.</param>
public sealed record JournalEntry(JournalChapter Chapter, string What, int Section, JournalTopic? Topic, string? Picture, string? Sign)
{
    /// <summary>It is found bit by bit: the rooms of a place, the tellings of an event, the tiers of a building, the stars of an item.</summary>
    public Seq<string> Parts { get; init; } = [];
    public int Star { get; init; }
    public Rank Rank { get; init; }

    /// <param name="part">Which of its parts.</param>
    public string? PictureOf(string? part) => Parts.Count > 0 && Picture is not null ? Picture + (part ?? Parts[0]) : Picture;

    public string NameOf(string? part) => Found.NameOf(Chapter, part is null ? What : $"{What}/{part}");

    /// <summary>All the names under which something of it is remembered.</summary>
    public IEnumerable<string> Names => Parts.Count == 0 ? [NameOf(null)] : Parts.Select(NameOf);
}

/// <summary>All that a chapter can hold, found or not. It is made of the content alone and stays the same while the game runs.</summary>
public sealed record JournalContents(JournalChapter Chapter, Seq<JournalSection> Sections, Seq<JournalEntry> Entries);

public static class JournalChapters
{
    private const string Skills = "skills-and-attributes/", Goods = "goods/", Buildings = "buildings/";

    public static Seq<JournalChapter> All { get; } = Enum.GetValues<JournalChapter>().ToSeq();

    /// <summary>The Prestige building that opens it. The Zoo opens the map.</summary>
    public static Key<BuildingKind> OpenedBy(JournalChapter? chapter) => new(chapter switch
    {
        null => "zoo",
        JournalChapter.Enemies => "colosseum",
        JournalChapter.Places => "tournament-grounds",
        JournalChapter.Curios or JournalChapter.Relics => "museum",
        JournalChapter.Events => "library",
        JournalChapter.Goods => "garden",
        JournalChapter.Buildings => "guild-hall",
        JournalChapter.People => "salon",
        JournalChapter.Traits => "armory",
        JournalChapter.Items => "port",
        _ => throw new ArgumentOutOfRangeException(nameof(chapter), chapter, "No building opens it."),
    });

    /// <param name="chapter">None: the map.</param>
    public static Line NameOf(JournalChapter? chapter) => Line.Of(chapter switch
    {
        null => "journal/chapters/map",
        JournalChapter.Enemies => "journal/chapters/enemies",
        JournalChapter.Places => "journal/chapters/places",
        JournalChapter.Curios => "journal/chapters/curios",
        JournalChapter.Relics => "journal/chapters/relics",
        JournalChapter.Events => "journal/chapters/events",
        JournalChapter.Goods => "journal/chapters/goods",
        JournalChapter.Buildings => "journal/chapters/buildings",
        JournalChapter.People => "journal/chapters/people",
        JournalChapter.Traits => "journal/chapters/traits",
        JournalChapter.Items => "journal/chapters/items",
        _ => throw new ArgumentOutOfRangeException(nameof(chapter), chapter, "No name for it."),
    });

    public static JournalContents Journal(this Reading reading, JournalChapter chapter) => chapter switch
    {
        JournalChapter.Enemies => Enemies(reading),
        JournalChapter.Places => new(chapter, Countries(reading), ByCountry(reading, (place, section) =>
            [new(chapter, place.Key.Name, section, null, $"rooms/{place.Picture}-", null) { Parts = place.Rooms.Select(room => room.Key).ToSeq() }])),
        JournalChapter.Curios => new(chapter, Countries(reading), ByCountry(reading, (place, section) =>
            place.Curios.Select(curio => new JournalEntry(chapter, $"{place.Key}/{curio.Key}", section, HeldBy(curio.Holds[0]), $"curios/{place.Picture}-{curio.Key}/before", null)))),
        JournalChapter.Relics => Relics(reading),
        JournalChapter.Events => EventShelves.Of(reading),
        JournalChapter.Goods => new(chapter, reading.Defs<Good>().Select(good => good.Tier).Distinct().Order().Select(tier => new JournalSection(Line.Of("journal/tier", ("tier", Amount.Of(tier))), null)).ToSeq(),
            reading.Defs<Good>().OrderBy(good => good.Tier).Select(good => new JournalEntry(chapter, good.Key.Name, good.Tier - 1, null, null, Goods + good.Key)).ToSeq()),
        JournalChapter.Buildings => new(chapter, [new(Line.Of("journal/buildings"), null)],
            reading.Defs<BuildingKind>().OrderBy(kind => kind.Order).Select(kind => new JournalEntry(chapter, kind.Key.Name, 0, null, null, Buildings + kind.Key)
            {
                Parts = Enumerable.Range(1, BuildingKind.NamedTiers).Select(tier => $"{tier}").ToSeq(),
            }).ToSeq()),
        JournalChapter.People => People(reading),
        JournalChapter.Traits => Traits(reading),
        JournalChapter.Items => new(chapter, [new(Line.Of("journal/items"), null)],
            reading.Defs<ItemKind>().OrderBy(kind => kind.Order).Select(kind => new JournalEntry(chapter, kind.Key.Name, 0, null, null, null)
            {
                Parts = kind.Stars.Count == 0 ? [""] : kind.Stars.Select(star => $"{star}").ToSeq(),
            }).ToSeq()),
        _ => throw new ArgumentOutOfRangeException(nameof(chapter), chapter, "Nothing is collected in it."),
    };

    private static JournalContents Enemies(Reading reading)
    {
        Seq<EnemyKind> kinds = reading.Defs<EnemyKind>();
        Dictionary<Key<EnemyKind>, int> places = kinds.Index().ToDictionary(one => one.Item.Key, one => one.Index);
        Dictionary<Key<FoeClass>, JournalTopic> classes = reading.Defs<FoeClass>().ToDictionary(one => one.Key, one => new JournalTopic(one.Key.Name, reading.NameOf(one.Key), null));
        return new(JournalChapter.Enemies, kinds.Select(kind => new JournalSection(reading.NameOf(kind.Key), $"types/{kind.Key}")).ToSeq(),
            reading.Defs<Enemy>().OrderBy(enemy => places[enemy.Kind]).ThenBy(enemy => enemy.Class).ThenBy(enemy => enemy.Rank)
                .Select(enemy => new JournalEntry(JournalChapter.Enemies, enemy.Key.Name, places[enemy.Kind], classes[enemy.Class], $"enemies/{enemy.Key}", null) { Rank = enemy.Rank }).ToSeq());
    }

    private static Seq<JournalSection> Countries(Reading reading) =>
        reading.Defs<Country>().Select(country => new JournalSection(reading.NameOf(country.Key), $"factions/{reading.Defs<Faction>().First(faction => faction.Country == country.Key).Key}")).ToSeq();

    private static Seq<JournalEntry> ByCountry(Reading reading, Func<Place, int, IEnumerable<JournalEntry>> of)
    {
        Dictionary<Key<Country>, int> sections = reading.Defs<Country>().Index().ToDictionary(one => one.Item.Key, one => one.Index);
        return reading.Defs<Place>().OrderBy(place => sections[place.Country]).SelectMany(place => of(place, sections[place.Country])).ToSeq();
    }

    private static JournalTopic HeldBy(Holds holds) => new($"{(int)holds:00}", Line.Of(holds switch
    {
        Holds.Captive => "journal/holds/captive",
        Holds.Chest => "journal/holds/chest",
        Holds.Gate => "journal/holds/gate",
        Holds.Gold => "journal/holds/gold",
        Holds.Goods => "journal/holds/goods",
        Holds.Healing => "journal/holds/healing",
        Holds.Hurt => "journal/holds/hurt",
        Holds.Item => "journal/holds/item",
        Holds.Recruit => "journal/holds/recruit",
        Holds.Relic => "journal/holds/relic",
        Holds.Strength => "journal/holds/strength",
        Holds.Weakness => "journal/holds/weakness",
        Holds.Wound => "journal/holds/wound",
        _ => throw new ArgumentOutOfRangeException(nameof(holds), holds, "No name for it."),
    }), null);

    private static JournalContents Relics(Reading reading)
    {
        Seq<RelicEffect> effects = reading.Defs<RelicEffect>();
        Dictionary<Key<RelicEffect>, int> places = effects.Index().ToDictionary(one => one.Item.Key, one => one.Index);
        return new(JournalChapter.Relics, effects.Select(effect => new JournalSection(Line.Of("kit/name", ("name", reading.NameOfEffect(effect.Key))), SignOf(reading, effect))).ToSeq(),
            reading.Defs<RelicThing>().OrderBy(thing => places[thing.Effect]).ThenBy(thing => thing.Star)
                .Select(thing => new JournalEntry(JournalChapter.Relics, thing.Key.Name, places[thing.Effect], null, $"relics/{thing.Key}", null) { Star = thing.Star }).ToSeq());
    }

    /// <summary>That of what it raises: a skill, an attribute, a building; else its own.</summary>
    private static string SignOf(Reading reading, RelicEffect effect) => effect.Key.Name switch
    {
        "hp" or "damage" or "morale" or "terror" => "company-numbers/" + effect.Key,
        var name when reading.Find(new Key<Skill>(name)) is not null || reading.Find(new Key<AttributeKind>(name)) is not null => Skills + name,
        var name when reading.Find(new Key<BuildingKind>(name)) is not null => Buildings + name,
        var name => "relic-effects/" + name,
    };

    /// <summary>The mercs first, then the thralls; of each the women, then the men; of each every people.</summary>
    private static JournalContents People(Reading reading)
    {
        Seq<People> peoples = reading.Defs<People>();
        (Standing Of, Gender Gender, Key<People> People)[] groups =
            [.. from standing in new[] { Standing.Merc, Standing.Thrall } from gender in new[] { Gender.Woman, Gender.Man } from people in peoples select (standing, gender, people.Key)];
        Dictionary<(Standing, Gender, Key<People>), int> places = groups.Index().ToDictionary(one => one.Item, one => one.Index);
        Dictionary<Key<Skill>, JournalTopic> skills = reading.Defs<Skill>().Index().ToDictionary(one => one.Item.Key, one => new JournalTopic($"{one.Index:00}", reading.NameOf(one.Item.Key), Skills + one.Item.Key));
        return new(JournalChapter.People,
            groups.Select(one => new JournalSection(reading.WordOf(one.People, one.Gender == Gender.Woman ? "women" : "men"), null)).ToSeq(),
            reading.Defs<Look>().Where(look => places.ContainsKey((look.For, look.Gender, look.People))).Select(look => (Look: look, Skill: look.Skill ?? reading.Def(look.Style!.Value).Class))
                .OrderBy(one => places[(one.Look.For, one.Look.Gender, one.Look.People)]).ThenBy(one => skills[one.Skill].Key, StringComparer.Ordinal)
                .Select(one => new JournalEntry(JournalChapter.People, one.Look.Key.Name, places[(one.Look.For, one.Look.Gender, one.Look.People)], skills[one.Skill], $"people/{one.Look.Key}/splash", null)).ToSeq());
    }

    private static JournalContents Traits(Reading reading)
    {
        TraitGroup[] groups = Enum.GetValues<TraitGroup>();
        return new(JournalChapter.Traits, groups.Select(group => new JournalSection(NameOf(group), null)).ToSeq(),
            reading.Defs<Trait>().OrderBy(trait => trait.Group).Select(trait => new JournalEntry(JournalChapter.Traits, trait.Key.Name, Array.IndexOf(groups, trait.Group), null, null, SignOf(trait))).ToSeq());
    }

    private static Line NameOf(TraitGroup group) => Line.Of(group switch
    {
        TraitGroup.Body => "journal/traits/body",
        TraitGroup.Looks => "journal/traits/looks",
        TraitGroup.Height => "journal/traits/height",
        TraitGroup.Mark => "journal/traits/mark",
        TraitGroup.Personality => "journal/traits/personality",
        TraitGroup.Mood => "journal/traits/mood",
        TraitGroup.Orientation => "journal/traits/orientation",
        _ => throw new ArgumentOutOfRangeException(nameof(group), group, "No name for it."),
    });

    private static string SignOf(Trait trait) => (trait.Group is TraitGroup.Personality or TraitGroup.Mood ? "personality-and-mood/" : "peoples-bodies-marks/") + trait.Key;
}
