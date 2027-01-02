using System.Globalization;
using Misfits.Content;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.People.Items;
using Misfits.Items;
using Misfits.Quests;
using Misfits.Relics;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Journal;

/// <summary>One short line under what was found, with its sign.</summary>
internal sealed record JournalSign(string? Sign, string Says);

/// <summary>What the right page says.</summary>
/// <param name="Star">None: it has none.</param>
internal sealed record JournalText(string Name, string Says, Seq<JournalSign> Signs, Star? Star = null);

/// <summary>How each kind of thing is shown and told. What lies in the big files is read when it is asked for: one file, a few milliseconds.</summary>
internal sealed class JournalWords(KitTools kit, Func<Reading> game, PaperWords stories, string contentFolder, string language)
{
    /// <summary>Under this name the profile keeps who had a look first.</summary>
    public const string Who = "who";

    private readonly QuestWords _quests = new(contentFolder, language);

    /// <summary>The picture of it: whether it is a woodcut, and its name.</summary>
    public (string Key, bool IsCut) PictureOf(JournalEntry entry, string? part) => entry.Chapter switch
    {
        JournalChapter.Buildings when part is not null => (new RoomPictures(kit.Tables).Of(new(entry.What), Tier(part), isBelow: false, new("spring")).Key, false),
        JournalChapter.Items => ("icons/" + ItemLook.SignOf(entry.What, StarOf(entry, part)), true),
        JournalChapter.Relics or JournalChapter.Curios => (entry.PictureOf(part)!, true),
        // A build may be without them: 20 GB (tools/release/packs.txt).
        JournalChapter.Events when !kit.Pictures.Has(entry.PictureOf(part)!) => ("icons/" + (entry.Topic?.Sign ?? "paper-and-events/story"), true),
        _ => entry.PictureOf(part) is { } picture ? (picture, false) : ("icons/" + entry.Sign, true),
    };

    /// <summary>Under its small picture. None: the pictures are enough, as of a face.</summary>
    public string? ShortName(FoundOne one) => one.Entry.Chapter is JournalChapter.Places or JournalChapter.Events ? Of(one, one.Part).Name : null;

    public JournalText Of(FoundOne one, string? part)
    {
        (JournalEntry entry, Reading reading) = (one.Entry, game());
        switch (entry.Chapter)
        {
            case JournalChapter.Enemies:
                Enemy enemy = reading.Def(new Key<Enemy>(entry.What));
                EnemyKind kind = reading.Def(enemy.Kind);
                List<JournalSign> signs = [new($"types/{kind.Key}", Say(reading.NameOf(kind.Key)))];
                if (enemy.Rank != Rank.Normal) signs.Add(new(enemy.Rank == Rank.Boss ? "quest-and-route/boss" : "quest-and-route/elite", Say(Line.Of(enemy.Rank == Rank.Boss ? "journal/rank/boss" : "journal/rank/elite"))));
                if (kind.WeakTo is { } weak) signs.Add(new($"damage-types/{weak}", Say(Line.Of("things/weak-to", ("kind", reading.NameOf(weak))))));
                if (kind.Resists is { } resists) signs.Add(new($"damage-types/{resists}", Say(Line.Of("things/resists", ("kind", reading.NameOf(resists))))));
                return new(Say(reading.NameOf(enemy.Class)), Say(reading.WordOf(kind.Key, "line")), signs.ToSeq());
            case JournalChapter.Places:
                Key<Place> place = new(entry.What);
                return new(Say(reading.NameOf(place)), Say(reading.WordOf(place, "about")), [.. part is null ? [] : new[] { new JournalSign("menus-and-layers/map", _quests.RoomName(place, part) ?? "") }, CountryOf(reading, place)]);
            case JournalChapter.Curios:
                int cut = entry.What.IndexOf('/', StringComparison.Ordinal);
                (Key<Place> at, string key) = (new(entry.What[..cut]), entry.What[(cut + 1)..]);
                CurioWords? said = _quests.OfCurio(at, key);
                Curio curio = reading.Def(at).CurioCalled(key)!;
                return new(said?.Name ?? "", said?.After ?? "",
                    [.. curio.Skills.Zip(said?.Does ?? []).Select(way => new JournalSign("skills-and-attributes/" + way.First.Skill, $"{Say(reading.NameOf(way.First.Skill))}: {way.Second}")), CountryOf(reading, at) with { Says = Say(reading.NameOf(at)) }]);
            case JournalChapter.Relics:
                RelicThing thing = reading.Def(new Key<RelicThing>(entry.What));
                return new(Say(reading.NameOf(thing.Key)), Say(reading.WordOf(thing.Key, "story")),
                    [new(null, Say(reading.WordOf(thing.Key, "kind"))), new(null, Say(Line.Of("kit/name", ("name", reading.NameOfEffect(thing.Effect)))))], Star.Of(thing.Star));
            case JournalChapter.Events:
                StoryWords? story = stories.Told(reading, new(entry.What), int.Parse(part!, CultureInfo.InvariantCulture), one.With(part));
                return new(story?.Title ?? "", story?.Text ?? "", [new(null, Say(entry.Topic!.Name))], Star.Of(entry.Star));
            case JournalChapter.Goods:
                Good good = reading.Def(new Key<Good>(entry.What));
                return new(Say(reading.NameOf(good.Key)), Say(reading.WordOf(good.Key, "flavor")), [new(null, Say(Line.Of("journal/tier", ("tier", Amount.Of(good.Tier)))))]);
            case JournalChapter.Buildings:
                Key<BuildingKind> building = new(entry.What);
                return new(Say(reading.NameAtTier(building, Tier(part!))), Say(reading.WordOf(building, "about")), [new("buildings/" + building, Say(Line.Of("journal/tier", ("tier", Amount.Of(Tier(part!))))))]);
            case JournalChapter.People:
                Look look = reading.Def(new Key<Look>(entry.What));
                return new(one.With(null).GetValueOrDefault(Who) ?? Say(entry.Topic!.Name), Say(reading.WordOf(look.Key, "line")),
                    [new("what-a-unit-is-or-does/" + (look.For == Units.Standing.Merc ? "merc" : "thrall"), Say(Line.Of(look.For == Units.Standing.Merc ? "journal/merc" : "journal/thrall"))), new(entry.Topic!.Sign, Say(entry.Topic.Name))]);
            case JournalChapter.Traits:
                Key<Trait> trait = new(entry.What);
                return new(Say(reading.NameOf(trait)), Say(reading.WordOf(trait, "flavor")), []);
            case JournalChapter.Items:
                return Item(reading, entry, StarOf(entry, part));
            default: throw new ArgumentOutOfRangeException(nameof(one), entry.Chapter, "Nothing is told of it.");
        }
    }

    /// <summary>What Find looks through for each thing that was found: its name, then where it stands. Read beside the game: the titles of thousands of stories are on the disk.</summary>
    public Seq<Findable> Findables(JournalContents contents, Seq<FoundOne> found)
    {
        Reading reading = game();
        IReadOnlyDictionary<string, string[]>? titles = contents.Chapter == JournalChapter.Events ? stories.Titles() : null;
        return found.Select(one => new Findable(one.Entry, NameOf(one), $"{(one.Entry.Topic is { } topic ? Say(topic.Name) : "")} {Say(contents.Sections[one.Entry.Section].Name)}")).ToSeq();

        string NameOf(FoundOne one) => titles is null ? Of(one, one.Part).Name
            : string.Join(" / ", one.Parts.Select(part => stories.Named(reading, titles[one.Entry.What][Tier(part) - 1], one.With(part))));
    }

    private JournalText Item(Reading reading, JournalEntry entry, Star? star)
    {
        ItemKind kind = reading.Def(new Key<ItemKind>(entry.What));
        Item item = new(kind.Key, star);
        return new(Say(reading.NameOf(item)), Say(reading.WhatItDoes(item)), [], star);
    }

    /// <summary>The name of an item's row, which has all its stars.</summary>
    public string NameOfKind(JournalEntry entry) => Item(game(), entry, star: null).Name;

    public Star? StarOf(JournalEntry entry, string? part) => game().Def(new Key<ItemKind>(entry.What)).Stars is { Count: > 0 } stars ? stars[Math.Max(0, entry.Parts.AsEnumerable().ToList().IndexOf(part ?? entry.Parts[0]))] : null;

    private JournalSign CountryOf(Reading reading, Key<Place> place)
    {
        Key<Country> country = reading.Def(place).Country;
        return new("factions/" + reading.Defs<Factions.Faction>().First(faction => faction.Country == country).Key, Say(reading.NameOf(country)));
    }

    private string Say(Line line) => kit.Book.Say(line);
    private static int Tier(string part) => int.Parse(part, CultureInfo.InvariantCulture);
}
