namespace Misfits.Core;

/// <summary>Whom a bonus touches. Each module adds the kinds it knows: one unit, all rooms.</summary>
public abstract record Whom;
/// <summary>What gives it, whom it touches, and how much: the one language of every bonus.</summary>
public sealed record Bonus(Line Why, Whom Whom, Amount Plus, Share Times);

/// <summary>A number of the game that others may raise or lower. Its owner says which "whoms" mean a subject; nobody else has to know.</summary>
public sealed class Stat<TSubject>(string name, Func<Reading, TSubject, IEnumerable<Whom>> whoms) where TSubject : notnull
{
    public string Name => name;
    internal IEnumerable<Whom> Whoms(Reading r, TSubject s) => whoms(r, s);
}
/// <summary>A number with its reasons, for the "why" list.</summary>
public sealed record Sum(Amount Total, Seq<Bonus> Why);

public static class Bonuses
{
    // One giver changed: only its own list is made again, and only those it touches look at their number again.
    private static readonly Derived<(int, string), Seq<Bonus>> Given = new("bonuses of a giver", (r, k) => new(r.Rules.Bonuses(r, k.Item1, k.Item2)));
    private static readonly Derived<string, Index<Whom, Bonus>> ByWhom = new("bonuses of a number", (r, stat) => new(Enumerable.Range(0, r.Rules.Givers).SelectMany(i => r.Get(Given, (i, stat))), b => b.Whom));
    private static readonly Derived<(string, Whom), Seq<Bonus>> ForWhom = new("bonuses for somebody", (r, k) => r.Get(ByWhom, k.Item1).At(k.Item2));

    /// <summary>First all that is added, then all the shares together, rounded once.</summary>
    public static Sum Raise<T>(this Reading r, Stat<T> stat, T subject, Amount basis) where T : notnull
    {
        Seq<Bonus> mine = new(stat.Whoms(r, subject).SelectMany(w => r.Get(ForWhom, (stat.Name, w))));
        Amount plus = basis; Share times = Share.All;
        foreach (Bonus b in mine) { plus += b.Plus; times += b.Times; }
        return new(plus * times, mine);
    }
}
