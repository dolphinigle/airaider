using Misfits.Core;
using Misfits.Units;

namespace Misfits.Content;

/// <summary>Whether everybody the game can make has their words: lines for each moment, two stories, a name for two archetypes. And whether any is there for nobody.</summary>
public sealed class PeopleWordsCheck
{
    private const int StoriesEach = 2;

    private readonly Reading _reading;
    private readonly BigWords _words, _about;
    private readonly string _language;
    private readonly List<Fault> _faults = [];
    private readonly HashSet<string> _files = [];
    private readonly string[] _skills, _works;

    private PeopleWordsCheck(Rules rules, string contentFolder, string language)
    {
        _reading = rules.Read(rules.Start(0));
        _language = language;
        _words = new(contentFolder, language);
        _about = new(contentFolder, BigWords.About);
        _skills = [.. _reading.Defs<Skill>().Select(skill => skill.Key.Name)];
        _works = [.. _reading.Defs<Skill>().Where(skill => skill.Group != SkillGroup.Combat).Select(skill => skill.Key.Name), .. _reading.Defs<Style>().Select(style => style.Key.Name)];
    }

    public static Seq<Fault> Of(Rules rules, string contentFolder, string language)
    {
        PeopleWordsCheck check = new(rules, contentFolder, language);
        check.Lines();
        check.Captives();
        check.Stories();
        check.PairNames();
        check.AttackWords();
        check.AboutLooks();
        check.NobodysFiles();
        return check._faults.ToSeq();
    }

    private void Lines()
    {
        foreach (Archetype archetype in _reading.Defs<Archetype>()) OfVoice(PeopleWords.FileOf(archetype.Key), Standing.Merc, archetype.Genders);
        foreach (Disposition disposition in _reading.Defs<Disposition>()) OfVoice(PeopleWords.FileOf(disposition.Key), Standing.Thrall, [Gender.Man, Gender.Woman]);
    }

    private void OfVoice(string file, Standing who, Seq<Gender> genders)
    {
        Dictionary<string, Moment> wanted = _reading.Defs<Moment>().Where(moment => moment.Who.Contains(who))
            .SelectMany(moment => DoesAt(moment).Select(does => (Key: PeopleWords.LineKey(moment, does), Moment: moment))).ToDictionary(one => one.Key, one => one.Moment);
        Each<Dictionary<string, string[][]>>(_words, file, wanted.Keys, (key, spoken) => ForGenders(spoken, genders)
            .Concat(spoken.Values.SelectMany(lines => lines.Length == 0 ? ["it has no line."] : lines.SelectMany(line => OfLine(line, hasExpression: wanted[key].Clip is null)))));
    }

    private IEnumerable<string?> DoesAt(Moment moment) => moment.By switch { LinesBy.Voice => new string?[] { null }, LinesBy.Skill => _skills, _ => _works };

    private void Captives()
    {
        foreach (Disposition disposition in _reading.Defs<Disposition>().Where(one => !one.OnlyWhenPicked))
            Each<Dictionary<string, string[]>>(_words, $"{PeopleWords.CaptiveWords}/{disposition.Key}", _works,
                (_, spoken) => ForGenders(spoken, [Gender.Man, Gender.Woman]).Concat(spoken.Values.SelectMany(line => OfLine(line, hasExpression: true))));
    }

    private void Stories()
    {
        string[] wanted = [.. from archetype in _reading.Defs<Archetype>()
                              from gender in archetype.Genders
                              from isCaptive in new[] { false, true }
                              select PeopleWords.StoryKey(archetype.Key, gender, isCaptive)];
        foreach (Background background in _reading.Defs<Background>())
            Each<string[][]>(_words, $"{PeopleWords.Stories}/{background.Key}", wanted, (_, stories) =>
                stories.Length != StoriesEach || stories.Any(story => story.Length != 3) ? [$"it needs {StoriesEach} stories: job, story, last sentence."] : stories.SelectMany(story => story).SelectMany(OfText));
    }

    private void PairNames()
    {
        Seq<Archetype> all = _reading.Defs<Archetype>();
        foreach (Archetype first in all)
            Each<Dictionary<string, string>>(_words, $"{PeopleWords.PairNames}/{first.Key}", all.Where(second => second != first && Both(first, second).Count > 0).Select(second => second.Key.Name),
                (second, names) => ForGenders(names, Both(first, _reading.Def(new Key<Archetype>(second)))).Concat(names.Values.SelectMany(OfText)));

        static Seq<Gender> Both(Archetype a, Archetype b) => a.Genders.Where(gender => b.Genders.Contains(gender)).ToSeq();
    }

    private void AttackWords()
    {
        foreach (Style style in _reading.Defs<Style>())
            Each<string[]>(_words, $"{PeopleWords.AttackWords}/{style.Key}", _reading.Defs<Move>().Where(move => move.Classes.Contains(style.Class)).Select(move => move.Key.Name), OfNames);
        Each<string[]>(_words, PeopleWords.BeforeAttacks,
        [
            .. _reading.Defs<Trait>().Where(trait => trait.Group == TraitGroup.Personality).Select(trait => PeopleWords.BeforeKey("traits", trait.Key)),
            .. _reading.Defs<Mod>().Where(mod => !mod.BringsElement).Select(mod => PeopleWords.BeforeKey("mods", mod.Key)),
            .. _reading.Defs<Passive>().Select(passive => PeopleWords.BeforeKey("passives", passive.Key)),
        ], OfNames);

        static IEnumerable<string> OfNames(string key, string[] names) => names.Length == 0 ? ["it needs a name."] : names.SelectMany(OfText);
    }

    private void AboutLooks()
    {
        foreach (var people in _reading.Defs<Look>().Select(look => look.Key.Name.Split('/')).GroupBy(key => key[0], key => key[1]))
            Each<AboutLook>(_about, $"{PeopleWords.AboutLooks}/{people.Key}", people, (_, about) => about is { Name: "" } or { Face: "" } or { Clothes: "" } ? ["it needs a name, a face and clothes."] : []);
    }

    private void NobodysFiles()
    {
        string[] kinds = [PeopleWords.Lines, PeopleWords.CaptiveWords, PeopleWords.Stories, PeopleWords.PairNames, PeopleWords.AttackWords];
        foreach ((BigWords words, string file) in kinds.SelectMany(kind => _words.FilesOf(kind).Select(file => (_words, file))).Concat(_about.FilesOf(PeopleWords.AboutLooks).Select(file => (_about, file))))
            if (!_files.Contains(file)) Add(words, file, "", "Nobody has these words.");
    }

    /// <summary>Every wanted key of a file and no other, and what is wrong with each.</summary>
    private void Each<T>(BigWords words, string file, IEnumerable<string> wanted, Func<string, T, IEnumerable<string>> faults) where T : class
    {
        _files.Add(file);
        IReadOnlyDictionary<string, T> all = words.All<T>(file);
        HashSet<string> keys = [.. wanted];
        foreach (string key in keys.Where(key => !all.ContainsKey(key))) Add(words, file, key, "These words are missing.");
        foreach ((string key, T value) in all)
            foreach (string fault in keys.Contains(key) ? faults(key, value).Distinct() : ["Nothing asks for these words."]) Add(words, file, key, fault);
    }

    private void Add(BigWords words, string file, string key, string what) => _faults.Add(new($"{ContentFolder.Big}/{(words == _about ? BigWords.About : _language)}/{file}.json", 0, key, what));

    private static IEnumerable<string> ForGenders<T>(Dictionary<string, T> by, Seq<Gender> genders) =>
        by.Keys.ToHashSet().SetEquals(genders.Select(PeopleWords.NameOf)) ? [] : [$"it must be there for {string.Join(" and ", genders.Select(PeopleWords.NameOf))}, and nobody else."];

    private IEnumerable<string> OfLine(string[] line, bool hasExpression)
    {
        if (line.Length != (hasExpression ? 2 : 1)) return [hasExpression ? "a line has its expression beside it." : "the moment has a clip of its own, so a line has no expression."];
        return hasExpression && !_reading.Defs<Noise>().Any(noise => noise.Expresses && noise.Key.Name == line[1]) ? [$"no line can be said '{line[1]}'."] : OfText(line[0]);
    }

    private static IEnumerable<string> OfText(string text)
    {
        if (string.IsNullOrWhiteSpace(text)) yield return "a text is empty.";
        if (text.AsSpan().ContainsAny("’‘“”")) yield return "apostrophes and quotation marks are straight here: ' and \".";
        if (text.Replace("{B}", "", StringComparison.Ordinal).AsSpan().ContainsAny('{', '}')) yield return "only {B}, the other person, can stand in such a text.";
    }
}
