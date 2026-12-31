using Misfits.Core;
using Misfits.Fight;

namespace Misfits.Content;

/// <summary>What foes and bosses are called. Taken from the disk when it is asked for.</summary>
public sealed class EnemyWords(string contentFolder, string language)
{
    internal const string Names = "fight/names", Foes = "foes", BossFirsts = "boss-firsts";

    private readonly BigWords _words = new(contentFolder, language);

    public Seq<string> NamesOfFoes(Key<EnemyKind> kind) => Of(kind, Foes);

    /// <summary>Whole names on a word: "The Butcher of Low Street".</summary>
    public Seq<string> NamesOfBosses(Key<EnemyKind> kind, Key<BossWord> word) => Of(kind, BossKey(word));

    /// <summary>What can stand before a word: "Gallows", for "Gallows Butcher".</summary>
    public Seq<string> BeforeBossWords(Key<EnemyKind> kind) => Of(kind, BossFirsts);

    internal static string BossKey(Key<BossWord> word) => $"bosses/{word}";

    private Seq<string> Of(Key<EnemyKind> kind, string key) => (_words.Find<string[]>($"{Names}/{kind}", key) ?? []).ToSeq();
}
