using System.Text.RegularExpressions;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Events;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Records;

namespace Misfits.Content;

/// <summary>Whether every story has its words, and nothing stands in them that nobody fills: {A} where somebody is A, {land} where the event picks one.</summary>
public sealed partial class EventWordsCheck : WordsCheck
{
    private const string Building = "building/";

    private EventWordsCheck(Rules rules, string contentFolder, string language) : base(rules, contentFolder, language) { }

    public static Seq<Fault> Of(Rules rules, string contentFolder, string language)
    {
        EventWordsCheck check = new(rules, contentFolder, language);
        foreach (IGrouping<string, Event> rows in check.Reading.Defs<Event>().GroupBy(row => EventWords.FileOf(row.Key)))
        {
            Dictionary<string, Event> byKey = rows.ToDictionary(row => row.Key.Name);
            check.Each<string[][]>(check.Words, rows.Key, byKey.Keys, (key, told) => check.OfStories(told, byKey[key].Stories, SlotsOf(byKey[key])));
        }
        foreach (IGrouping<string, News> rows in check.Reading.Defs<News>().GroupBy(row => EventWords.FileOf(row.Key)))
        {
            Dictionary<string, News> byKey = rows.ToDictionary(row => row.Key.Name);
            check.Each<EventWords.Written>(check.Words, rows.Key, byKey.Keys, (key, told) =>
                [.. check.OfText(told.Head, [.. SlotsOf(byKey[key]), "A", "B"]), .. check.OfStories(told.Stories, byKey[key].Stories, SlotsOf(byKey[key]))]);
        }
        check.NobodysFiles([EventWords.Events, EventWords.News], []);
        return check.Faults;
    }

    /// <summary>What the whole row fills, whichever story is told.</summary>
    private static string[] SlotsOf(Event row) =>
    [
        .. row.Family is null ? [] : new[] { "C" },
        .. NicknameAfter(row.After),
        .. row.Does.Any(what => what is LaysOnQuests { Land: not null }) ? ["land"] : Array.Empty<string>(),
        .. row.When.Any(asked => asked is InRelation) ? ["other", "Other"] : Array.Empty<string>(),
    ];

    private static string[] SlotsOf(News row) => [.. NicknameAfter(row.After), "skill", "difficulty"];

    private static string[] NicknameAfter(Seq<Condition> after) => after.SelectMany(asked => asked is AnyOf any ? any.These : [asked]).Any(asked => asked is Told { Fact: nameof(EpithetEarned) }) ? ["nickname"] : [];

    private IEnumerable<string> OfStories(string[][] told, Seq<Story> stories, string[] slots)
    {
        if (told.Length != stories.Count) return [$"it has {stories.Count} stories, and words for {told.Length}."];
        return told.Zip(stories, (words, story) => words.Length != 2
            ? ["a story has a title and a text."]
            : words.SelectMany(text => OfText(text, [.. slots, .. story.A is null ? [] : new[] { "A" }, .. story.B is null ? [] : new[] { "B" }, .. story.C is null ? [] : new[] { "C" }]))).SelectMany(faults => faults);
    }

    private IEnumerable<string> OfText(string text, string[] slots) =>
        [.. Slot().Matches(text).Select(found => found.Groups[1].Value).Where(slot => !slots.Contains(slot) && !IsBuilding(slot)).Select(slot => $"nobody fills {{{slot}}}."), .. OfText(Slot().Replace(text, "-"))];

    private bool IsBuilding(string slot) => slot.StartsWith(Building, StringComparison.Ordinal) && Reading.Find(new Key<BuildingKind>(slot[Building.Length..])) is not null;

    [GeneratedRegex(@"\{([^{}]*)\}")]
    private static partial Regex Slot();
}
