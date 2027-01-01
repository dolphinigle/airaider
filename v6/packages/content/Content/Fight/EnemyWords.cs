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

    /// <summary>What this one is called. A boss has a whole name, or a first half and the word it stands before. None: nobody has written one.</summary>
    /// <param name="naming">Thrown with it.</param>
    public (string Name, Key<BossWord>? Word)? NameOf(Reading reading, Key<Enemy> drawn, int naming)
    {
        Enemy enemy = reading.Def(drawn);
        if (enemy.Rank != Rank.Boss) return NamesOfFoes(enemy.Kind) is { Count: > 0 } names ? (names[naming % names.Count], null) : null;
        BossWord[] fit = [.. reading.Defs<BossWord>().Where(word => (!word.ForPeople || enemy.Sex is not null) && (word.OnlyFor is null || word.OnlyFor == enemy.Sex))];
        (string, Key<BossWord>?)[] all = [.. fit.SelectMany(word => NamesOfBosses(enemy.Kind, word.Key)).Select(name => (name, (Key<BossWord>?)null)), .. from first in BeforeBossWords(enemy.Kind) from word in fit select (first, (Key<BossWord>?)word.Key)];
        return all.Length > 0 ? all[naming % all.Length] : null;
    }

    internal static string BossKey(Key<BossWord> word) => $"bosses/{word}";

    private Seq<string> Of(Key<EnemyKind> kind, string key) => (_words.Find<string[]>($"{Names}/{kind}", key) ?? []).ToSeq();
}
