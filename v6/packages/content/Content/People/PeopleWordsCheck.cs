using Misfits.Core;
using Misfits.Units;

namespace Misfits.Content;

/// <summary>Whether everybody the game can make has their words: lines for each moment, two stories, a name for two archetypes. And whether any is there for nobody.</summary>
public sealed class PeopleWordsCheck : WordsCheck
{
    private const int StoriesEach = 2;
    /// <summary>The other person of the moment.</summary>
    private const string OtherPerson = "{B}";

    private readonly string[] _skills, _works;

    private PeopleWordsCheck(Rules rules, string contentFolder, string language) : base(rules, contentFolder, language)
    {
        _skills = [.. Reading.Defs<Skill>().Select(skill => skill.Key.Name)];
        _works = [.. Reading.Defs<Skill>().Where(skill => skill.Group != SkillGroup.Combat).Select(skill => skill.Key.Name), .. Reading.Defs<Style>().Select(style => style.Key.Name)];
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
        check.NobodysFiles([PeopleWords.Lines, PeopleWords.CaptiveWords, PeopleWords.Stories, PeopleWords.PairNames, PeopleWords.AttackWords], [PeopleWords.AboutLooks]);
        return check.Faults;
    }

    private void Lines()
    {
        foreach (Archetype archetype in Reading.Defs<Archetype>()) OfVoice(PeopleWords.FileOf(archetype.Key), Standing.Merc, archetype.Genders);
        foreach (Disposition disposition in Reading.Defs<Disposition>()) OfVoice(PeopleWords.FileOf(disposition.Key), Standing.Thrall, [Gender.Man, Gender.Woman]);
    }

    private void OfVoice(string file, Standing who, Seq<Gender> genders)
    {
        Dictionary<string, Moment> wanted = Reading.Defs<Moment>().Where(moment => moment.Who.Contains(who))
            .SelectMany(moment => DoesAt(moment).Select(does => (Key: PeopleWords.LineKey(moment, does), Moment: moment))).ToDictionary(one => one.Key, one => one.Moment);
        Each<Dictionary<string, string[][]>>(Words, file, wanted.Keys, (key, spoken) => ForGenders(spoken, genders)
            .Concat(spoken.Values.SelectMany(lines => lines.Length == 0 ? ["it has no line."] : lines.SelectMany(line => OfLine(line, hasExpression: wanted[key].Clip is null)))));
    }

    private IEnumerable<string?> DoesAt(Moment moment) => moment.By switch { LinesBy.Voice => new string?[] { null }, LinesBy.Skill => _skills, _ => _works };

    private void Captives()
    {
        foreach (Disposition disposition in Reading.Defs<Disposition>().Where(one => !one.OnlyWhenPicked))
            Each<Dictionary<string, string[]>>(Words, $"{PeopleWords.CaptiveWords}/{disposition.Key}", _works,
                (_, spoken) => ForGenders(spoken, [Gender.Man, Gender.Woman]).Concat(spoken.Values.SelectMany(line => OfLine(line, hasExpression: true))));
    }

    private void Stories()
    {
        string[] wanted = [.. from archetype in Reading.Defs<Archetype>()
                              from gender in archetype.Genders
                              from isCaptive in new[] { false, true }
                              select PeopleWords.StoryKey(archetype.Key, gender, isCaptive)];
        foreach (Background background in Reading.Defs<Background>())
            Each<string[][]>(Words, $"{PeopleWords.Stories}/{background.Key}", wanted, (_, stories) =>
                stories.Length != StoriesEach || stories.Any(story => story.Length != 3) ? [$"it needs {StoriesEach} stories: job, story, last sentence."] : stories.SelectMany(story => story).SelectMany(text => OfText(text, OtherPerson)));
    }

    private void PairNames()
    {
        Seq<Archetype> all = Reading.Defs<Archetype>();
        foreach (Archetype first in all)
            Each<Dictionary<string, string>>(Words, $"{PeopleWords.PairNames}/{first.Key}", all.Where(second => second != first && Both(first, second).Count > 0).Select(second => second.Key.Name),
                (second, names) => ForGenders(names, Both(first, Reading.Def(new Key<Archetype>(second)))).Concat(names.Values.SelectMany(text => OfText(text, OtherPerson))));

        static Seq<Gender> Both(Archetype a, Archetype b) => a.Genders.Where(gender => b.Genders.Contains(gender)).ToSeq();
    }

    private void AttackWords()
    {
        foreach (Style style in Reading.Defs<Style>())
            Each<string[]>(Words, $"{PeopleWords.AttackWords}/{style.Key}", Reading.Defs<Move>().Where(move => move.Classes.Contains(style.Class)).Select(move => move.Key.Name), OfNames);
        Each<string[]>(Words, PeopleWords.BeforeAttacks,
        [
            .. Reading.Defs<Trait>().Where(trait => trait.Group == TraitGroup.Personality).Select(trait => PeopleWords.BeforeKey("traits", trait.Key)),
            .. Reading.Defs<Mod>().Where(mod => !mod.BringsElement).Select(mod => PeopleWords.BeforeKey("mods", mod.Key)),
            .. Reading.Defs<Passive>().Select(passive => PeopleWords.BeforeKey("passives", passive.Key)),
        ], OfNames);

        static IEnumerable<string> OfNames(string key, string[] names) => names.Length == 0 ? ["it needs a name."] : names.SelectMany(text => OfText(text, OtherPerson));
    }

    private void AboutLooks()
    {
        foreach (var people in Reading.Defs<Look>().Select(look => look.Key.Name.Split('/')).GroupBy(key => key[0], key => key[1]))
            Each<AboutLook>(About, $"{PeopleWords.AboutLooks}/{people.Key}", people, (_, about) => about is { Name: "" } or { Face: "" } or { Clothes: "" } ? ["it needs a name, a face and clothes."] : []);
    }

    private static IEnumerable<string> ForGenders<T>(Dictionary<string, T> by, Seq<Gender> genders) =>
        by.Keys.ToHashSet().SetEquals(genders.Select(PeopleWords.NameOf)) ? [] : [$"it must be there for {string.Join(" and ", genders.Select(PeopleWords.NameOf))}, and nobody else."];

    private IEnumerable<string> OfLine(string[] line, bool hasExpression)
    {
        if (line.Length != (hasExpression ? 2 : 1)) return [hasExpression ? "a line has its expression beside it." : "the moment has a clip of its own, so a line has no expression."];
        return hasExpression && !CanBeSaid(line[1]) ? [$"no line can be said '{line[1]}'."] : OfText(line[0], OtherPerson);
    }
}
