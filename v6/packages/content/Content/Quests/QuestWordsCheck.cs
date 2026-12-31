using Misfits.Core;
using Misfits.Quests;

namespace Misfits.Content;

/// <summary>Whether every place has all its words: its rooms, its curios, a notice from everybody who sends us there, and what their envoy says.</summary>
public sealed class QuestWordsCheck : WordsCheck
{
    private const int NoticesOfPeople = 4, NoticesOfFaction = 2;

    private QuestWordsCheck(Rules rules, string contentFolder, string language) : base(rules, contentFolder, language) { }

    public static Seq<Fault> Of(Rules rules, string contentFolder, string language)
    {
        QuestWordsCheck check = new(rules, contentFolder, language);
        foreach (Place place in check.Reading.Defs<Place>()) check.OfPlace(place);
        check.Each<string[]>(check.Words, QuestWords.Askers, [QuestWords.People, .. check.Reading.Defs<Country>().Select(country => country.Key.Name)], (_, askers) => askers.Length == 0 ? ["nobody asks."] : askers.SelectMany(text => OfText(text)));
        check.NobodysFiles([QuestWords.Places, QuestWords.Notices, QuestWords.Openings], [QuestWords.Places]);
        return check.Faults;
    }

    private void OfPlace(Place place)
    {
        Dictionary<string, int> skills = [];
        foreach (Room room in place.Rooms) skills[room.Key] = 0;
        foreach (Curio curio in place.Curios)
            foreach (string key in new[] { curio.Key, curio.Other }.OfType<string>()) skills[key] = curio.Skills.Count;
        Each<QuestWords.Written>(Words, $"{QuestWords.Places}/{place.Key}", skills.Keys, (key, said) => OfWritten(said, skills[key]));
        Each<string>(About, $"{QuestWords.Places}/{place.Key}", skills.Keys, (_, text) => OfText(text));

        // Nobody sends us against themselves.
        string[] factions = [.. Reading.Defs<Country>().Select(country => country.Key.Name).Where(country => country != place.Enemy.Name)];
        Each<string[]>(Words, $"{QuestWords.Notices}/{place.Key}", [QuestWords.People, .. factions], (from, notices) =>
            notices.Length != CountFor(from) ? [$"it needs {CountFor(from)} notices."] : notices.SelectMany(text => OfText(text)));
        Each<string[][]>(Words, $"{QuestWords.Openings}/{place.Key}", factions, (from, lines) =>
            lines.Length != CountFor(from) ? [$"it needs {CountFor(from)} lines, one for each notice."] : lines.SelectMany(OfOpening));
    }

    private static int CountFor(string from) => from == QuestWords.People ? NoticesOfPeople : NoticesOfFaction;

    private static IEnumerable<string> OfWritten(QuestWords.Written said, int skills)
    {
        if ((said.Does?.Length ?? 0) != skills) yield return $"it must say what is done with each of its {skills} skills.";
        if ((said.After is null) != (skills == 0)) yield return skills == 0 ? "a room has only a name." : "it must say what is seen when it is over.";
        foreach (string fault in new[] { said.Name, said.After }.Concat(said.Does ?? []).OfType<string>().SelectMany(text => OfText(text))) yield return fault;
    }

    private IEnumerable<string> OfOpening(string[] line) =>
        line.Length != 2 ? ["a line has its expression beside it."] : !CanBeSaid(line[1]) ? [$"no line can be said '{line[1]}'."] : OfText(line[0]);
}
