using Misfits.Core;
using Misfits.Fight;

namespace Misfits.Content;

/// <summary>Whether every kind of enemy has names for its foes, and something to stand before the word of a boss. Whole names of bosses are there for some words, never for a word nobody bears.</summary>
public sealed class EnemyWordsCheck : WordsCheck
{
    private EnemyWordsCheck(Rules rules, string contentFolder, string language) : base(rules, contentFolder, language) { }

    public static Seq<Fault> Of(Rules rules, string contentFolder, string language)
    {
        EnemyWordsCheck check = new(rules, contentFolder, language);
        HashSet<string> ofWords = [.. check.Reading.Defs<BossWord>().Select(word => EnemyWords.BossKey(word.Key))];
        foreach (string file in check.Reading.Defs<EnemyKind>().Select(kind => $"{EnemyWords.Names}/{kind.Key}"))
            check.Each<string[]>(check.Words, file, [EnemyWords.Foes, EnemyWords.BossFirsts, .. check.Words.All<string[]>(file).Keys.Where(ofWords.Contains)],
                (_, names) => names.Length == 0 ? ["it needs a name."] : names.SelectMany(text => OfText(text)));
        check.NobodysFiles([EnemyWords.Names], []);
        return check.Faults;
    }
}
