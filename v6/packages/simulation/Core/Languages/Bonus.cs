namespace Misfits.Core;

/// <summary>Whom a bonus touches. Each module adds the kinds it knows: one unit, all rooms.</summary>
public abstract record Whom;

/// <summary>Stands for everything, where a number is only there once: how fast goods spoil.</summary>
public sealed record WholeGame : Whom;

/// <summary>
/// One thing that raises or lowers a number. Plus is in the number's own parts (hundredths, or hundred-thousandths where it is a share).
/// Shares of all bonuses are added up before they count; Times multiplies what comes out, for the few that say so ("on vacation nobody learns").
/// </summary>
public sealed record Bonus(Line Why, Whom Whom)
{
    /// <summary>Only for one of the number's kinds: a skill's level, the work in one building. None: for all of them.</summary>
    public string? Of { get; init; }
    public long Plus { get; init; }
    public Share Share { get; init; }
    public Share Times { get; init; } = Share.All;
}

/// <summary>A bonus as content writes it. Who gives it says why it is there and, unless it stands here, whom it touches.</summary>
public sealed record BonusRow(string Stat)
{
    public string? Of { get; init; }
    public long Plus { get; init; }
    public Share Share { get; init; }
    public Whom? Whom { get; init; }
    public Seq<Condition> When { get; init; } = [];
}

/// <summary>A number with its reasons: the "why" list on the screen.</summary>
public sealed record Sum<TNumber>(TNumber Total, Seq<Bonus> Why) where TNumber : struct;

/// <summary>A number of the game that others may raise or lower. Whoever gives a bonus need not know whose number it is.</summary>
public abstract class Stat
{
    private static readonly Derived<(int Giver, Stat Stat), Seq<Bonus>> Given = new("bonuses of one giver", (reading, key) =>
        reading.Rules.All.Givers[key.Giver](reading, key.Stat).ToSeq());

    private static readonly Derived<(Stat Stat, Whom Whom), Seq<Bonus>> Brought = new("bonuses somebody brings along", (reading, key) =>
        reading.Rules.All.GiversTo.SelectMany(giver => giver(reading, key.Stat, key.Whom)).ToSeq());

    private protected Stat(string name)
    {
        Name = name;
        // One giver changed: only its own list is made again, and only whom it touches looks at their number again.
        Bonuses = new($"bonuses on {name}",
            reading => Enumerable.Range(0, reading.Rules.All.Givers.Count).SelectMany(giver => reading.Get(Given, (giver, this))),
            bonus => (bonus.Whom, bonus.Of));
    }

    public string Name { get; }
    /// <summary>There is only one of it, so whoever gives a bonus need not say whom it touches.</summary>
    internal bool IsOfGame { get; init; }
    internal Index<(Whom Whom, string? Of), Bonus> Bonuses { get; }
    /// <summary>The kind of content its "of" names, or none.</summary>
    internal abstract Type? OfWhat { get; }

    internal IEnumerable<Bonus> BroughtBy(Reading reading, Whom whom, string? of) => reading.Get(Brought, (this, whom)).Where(bonus => bonus.Of == of);

    public static Stat<TheGame, TNumber> OfGame<TNumber>(string name) where TNumber : struct, IWhole<TNumber> =>
        new(name, (_, _) => [new WholeGame()]) { IsOfGame = true };
}

/// <summary>Its owner says which "whoms" mean a subject: for a room, all rooms and each unit working in it.</summary>
public sealed class Stat<TSubject, TNumber>(string name, Func<Reading, TSubject, IEnumerable<Whom>> whoms) : Stat(name)
    where TSubject : notnull where TNumber : struct, IWhole<TNumber>
{
    /// <summary>What the number is told apart by, if by anything: the skill of a level.</summary>
    public Aspect<TSubject>? Of { get; init; }
    internal override Type? OfWhat => Of?.Def;
    internal IEnumerable<Whom> WhomsOf(Reading reading, TSubject subject) => whoms(reading, subject);
}

public sealed class Aspect<TSubject>
{
    private Aspect(Type def, Func<TSubject, string> name)
    {
        Def = def;
        Name = name;
    }

    internal Type Def { get; }
    internal Func<TSubject, string> Name { get; }

    public static Aspect<TSubject> By<TDef>(Func<TSubject, Key<TDef>> key) => new(typeof(TDef), subject => key(subject).Name);
}

public static class Bonuses
{
    /// <summary>
    /// All plusses first, then all shares together, then what multiplies; rounded once. Below zero neither shares nor those count, or "10% more"
    /// would make a bad number worse, and "half of it" a better one.
    /// </summary>
    /// <param name="besides">What would count too, were it so: an item somebody is only tried with.</param>
    public static Sum<TNumber> Raise<TSubject, TNumber>(this Reading reading, Stat<TSubject, TNumber> stat, TSubject subject, TNumber basis, Seq<Bonus>? besides = null)
        where TSubject : notnull where TNumber : struct, IWhole<TNumber>
    {
        Seq<Bonus> why = On(reading, stat, subject);
        if (besides is { Count: > 0 }) why = [.. why, .. besides];
        Int128 number = basis.Parts, below = 1;
        Share shares = Share.All;
        foreach (Bonus bonus in why)
        {
            number += bonus.Plus;
            shares += bonus.Share;
        }
        if (number > 0) (number, below) = (number * Math.Max(0, shares.Parts), Share.Whole);
        foreach (Bonus bonus in why)
            if (bonus.Times != Share.All && number > 0) (number, below) = checked((number * bonus.Times.Parts, below * Share.Whole));
        return new(TNumber.FromParts(Rounding.Divide(number, below)), why);
    }

    /// <summary>The same for a number there is only one of.</summary>
    public static Sum<TNumber> Raise<TNumber>(this Reading reading, Stat<TheGame, TNumber> stat, TNumber basis) where TNumber : struct, IWhole<TNumber> =>
        reading.Raise(stat, default, basis);

    /// <summary>Whether any row raises this number. Most raise others, so whoever has many rows asks this before putting a reason into words.</summary>
    public static bool Raise(this Seq<BonusRow> rows, Stat stat)
    {
        foreach (BonusRow row in rows)
            if (row.Stat == stat.Name) return true;
        return false;
    }

    /// <summary>The rows that raise this number, as bonuses of one giver.</summary>
    public static IEnumerable<Bonus> Give(this Reading reading, Stat stat, Seq<BonusRow> rows, Line why, Whom whom, Cast cast, Share size) => !rows.Raise(stat) ? [] : rows
        .Where(row => row.Stat == stat.Name && reading.Holds(row.When, cast))
        .Select(row => new Bonus(why, row.Whom ?? (stat.IsOfGame ? new WholeGame() : whom)) { Of = row.Of, Plus = Rounding.Divide((Int128)row.Plus * size.Parts, Share.Whole), Share = row.Share * size });

    private static Seq<Bonus> On<TSubject, TNumber>(Reading reading, Stat<TSubject, TNumber> stat, TSubject subject)
        where TSubject : notnull where TNumber : struct, IWhole<TNumber>
    {
        List<Bonus> all = [];
        bool isGiven = reading.Get(stat.Bonuses.HasAny);
        foreach (Whom whom in stat.WhomsOf(reading, subject))
        {
            Add(whom, null);
            if (stat.Of is { } of) Add(whom, of.Name(subject));
        }
        return all.ToSeq();

        void Add(Whom whom, string? of)
        {
            if (isGiven) all.AddRange(reading.At(stat.Bonuses, (whom, of)));
            if (reading.Rules.All.Bringers.Contains(whom.GetType())) all.AddRange(stat.BroughtBy(reading, whom, of));
        }
    }
}
