using Misfits.Core;
using Misfits.Factions;

namespace Misfits.Content;

/// <summary>Whether every faction has something to say to us however much it likes us, and enough that it doesn't repeat itself soon.</summary>
public sealed class EnvoyWordsCheck : WordsCheck
{
    private const int FewestOfAStep = 50;

    private EnvoyWordsCheck(Rules rules, string contentFolder, string language) : base(rules, contentFolder, language) { }

    public static Seq<Fault> Of(Rules rules, string contentFolder, string language)
    {
        EnvoyWordsCheck check = new(rules, contentFolder, language);
        foreach (Faction faction in check.Reading.Defs<Faction>())
            check.Each<string[]>(check.Words, $"{EnvoyWords.Greetings}/{faction.Key}", check.Reading.Defs<FavourStep>().Select(step => step.Key.Name), (_, lines) =>
                lines.SelectMany(line => OfText(line)).Concat(lines.Distinct().Count() < FewestOfAStep ? [$"it needs {FewestOfAStep} different greetings."] : []));
        check.NobodysFiles([EnvoyWords.Greetings], []);
        return check.Faults;
    }
}
